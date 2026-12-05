import fs from "node:fs";
import os from "node:os";
import v8 from "node:v8";
import { monitorEventLoopDelay, type IntervalHistogram } from "node:perf_hooks";

export interface TelemetryHistoryPoint {
  ts: string;
  cpuPercent: number;
  rssBytes: number;
  heapUsedBytes: number;
  eventLoopP99Ms: number;
}

export interface LiveProcessTelemetrySnapshot {
  allocationMode: "container" | "process_heap";
  vcpuCount: number;
  hostCpuCores: number;
  cpuModel: string;
  processCpuPercent: number;
  eventLoopMeanMs: number;
  eventLoopP99Ms: number;
  processRssBytes: number;
  heapUsedBytes: number;
  heapTotalBytes: number;
  heapLimitBytes: number;
  externalBytes: number;
  effectiveRamUsedBytes: number;
  effectiveRamLimitBytes: number;
  hostRamTotalBytes: number;
  hostRamUsedBytes: number;
  uptimeSeconds: number;
  history: TelemetryHistoryPoint[];
}

const MAX_HISTORY_POINTS = 24; // ~1 minute at 2.5s intervals

function readNumberFile(filePath: string): number | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8").trim();
    if (!raw || raw === "max") return null;
    const val = Number(raw);
    // Ignore absurdly huge sentinel values (~2^63) used by Linux cgroup v1 when unlimited
    if (!Number.isFinite(val) || val <= 0 || val > 1024 ** 5) return null;
    return val;
  } catch {
    return null;
  }
}

function resolveSelfCgroupMemoryPaths(): {
  limitPaths: string[];
  currentPaths: string[];
} {
  const limitPaths: string[] = [];
  const currentPaths: string[] = [];

  try {
    if (fs.existsSync("/proc/self/cgroup")) {
      const lines = fs.readFileSync("/proc/self/cgroup", "utf8").split("\n");
      for (const line of lines) {
        const parts = line.trim().split(":");
        if (parts.length < 3) continue;
        const controllers = parts[1];
        const relPath = parts.slice(2).join(":").replace(/^\/+/, "");
        if (controllers === "" && relPath) {
          // cgroup v2 unified hierarchy
          limitPaths.push(`/sys/fs/cgroup/${relPath}/memory.max`);
          currentPaths.push(`/sys/fs/cgroup/${relPath}/memory.current`);
        } else if (controllers.split(",").includes("memory") && relPath) {
          // cgroup v1 memory controller
          limitPaths.push(`/sys/fs/cgroup/memory/${relPath}/memory.limit_in_bytes`);
          currentPaths.push(`/sys/fs/cgroup/memory/${relPath}/memory.usage_in_bytes`);
        }
      }
    }
  } catch {
    // Ignore /proc read errors on non-Linux
  }

  // Always include root cgroup paths as fallback
  limitPaths.push(
    "/sys/fs/cgroup/memory.max",
    "/sys/fs/cgroup/memory/memory.limit_in_bytes",
  );
  currentPaths.push(
    "/sys/fs/cgroup/memory.current",
    "/sys/fs/cgroup/memory/memory.usage_in_bytes",
  );

  return { limitPaths, currentPaths };
}

function detectContainerMemory(
  hostTotalBytes: number,
  rssBytes: number,
): { limitBytes: number; usedBytes: number } | null {
  // 1. Prefer Node 20/22/24 native cgroup-aware constrainedMemory()
  const nativeConstrained =
    typeof process.constrainedMemory === "function"
      ? process.constrainedMemory()
      : 0;

  const { limitPaths, currentPaths } = resolveSelfCgroupMemoryPaths();

  let limitBytes: number | null =
    nativeConstrained && nativeConstrained > 0 && nativeConstrained < hostTotalBytes
      ? nativeConstrained
      : null;

  if (limitBytes == null) {
    for (const p of limitPaths) {
      const v = readNumberFile(p);
      if (v != null && v < hostTotalBytes) {
        limitBytes = v;
        break;
      }
    }
  }

  if (limitBytes == null) return null;

  let usedBytes: number | null = null;
  for (const p of currentPaths) {
    const v = readNumberFile(p);
    if (v != null && v <= limitBytes * 2) {
      usedBytes = v;
      break;
    }
  }

  // Fallback to native availableMemory() if cgroup current wasn't readable
  if (usedBytes == null && typeof process.availableMemory === "function") {
    const avail = process.availableMemory();
    if (avail > 0 && avail <= limitBytes) {
      usedBytes = Math.max(rssBytes, limitBytes - avail);
    }
  }

  return {
    limitBytes,
    usedBytes: Math.min(limitBytes, Math.max(rssBytes, usedBytes ?? rssBytes)),
  };
}

function detectEffectiveVcpus(hostCores: number): number {
  // Node 20+ os.availableParallelism() respects cgroup CPU quotas & CPU affinity
  const parallel =
    typeof os.availableParallelism === "function"
      ? os.availableParallelism()
      : hostCores;

  // Also check fractional cgroup v2 quota (e.g. 0.5 vCPU on Render Starter)
  try {
    if (fs.existsSync("/sys/fs/cgroup/cpu.max")) {
      const [qRaw, pRaw] = fs
        .readFileSync("/sys/fs/cgroup/cpu.max", "utf8")
        .trim()
        .split(/\s+/);
      if (qRaw && qRaw !== "max" && pRaw) {
        const quota = Number(qRaw);
        const period = Number(pRaw);
        if (quota > 0 && period > 0) {
          return Number(Math.min(hostCores, quota / period).toFixed(2));
        }
      }
    }
  } catch {
    // Ignore
  }

  return Math.max(1, Math.min(hostCores, parallel));
}

class ServerTelemetryMonitor {
  private histogram: IntervalHistogram;
  private lastCpuUsage = process.cpuUsage();
  private lastSampleNs = process.hrtime.bigint();
  private currentCpuPercent = 0;
  private history: TelemetryHistoryPoint[] = [];
  private timer: NodeJS.Timeout | null = null;

  constructor() {
    this.histogram = monitorEventLoopDelay({ resolution: 20 });
    this.histogram.enable();
    this.sampleNow();
    this.timer = setInterval(() => this.sampleNow(), 2500);
    this.timer.unref();
  }

  private sampleNow(): void {
    const nowNs = process.hrtime.bigint();
    const elapsedUs = Number(nowNs - this.lastSampleNs) / 1000;
    const cpuDelta = process.cpuUsage(this.lastCpuUsage);
    this.lastCpuUsage = process.cpuUsage();
    this.lastSampleNs = nowNs;

    const hostCores = Math.max(1, os.cpus().length);
    const vcpus = Math.max(0.25, detectEffectiveVcpus(hostCores));

    if (elapsedUs > 10_000) {
      const usedUs = cpuDelta.user + cpuDelta.system;
      const rawPct = (usedUs / (elapsedUs * vcpus)) * 100;
      this.currentCpuPercent = Number(
        Math.min(100, Math.max(0, rawPct)).toFixed(1),
      );
    }

    const mem = process.memoryUsage();
    const p99Ms = Number((this.histogram.percentile(99) / 1e6).toFixed(2));

    this.history.push({
      ts: new Date().toISOString(),
      cpuPercent: this.currentCpuPercent,
      rssBytes: mem.rss,
      heapUsedBytes: mem.heapUsed,
      eventLoopP99Ms: Number.isFinite(p99Ms) ? p99Ms : 0,
    });
    if (this.history.length > MAX_HISTORY_POINTS) {
      this.history.shift();
    }
  }

  public getSnapshot(): LiveProcessTelemetrySnapshot {
    const hostCores = Math.max(1, os.cpus().length);
    const cpuModel = os.cpus()[0]?.model?.trim() || "vCPU";
    const vcpuCount = detectEffectiveVcpus(hostCores);

    const mem = process.memoryUsage();
    const heapStats = v8.getHeapStatistics();
    const heapLimitBytes = heapStats.heap_size_limit || mem.heapTotal;

    const hostRamTotalBytes = os.totalmem();
    const hostRamUsedBytes = Math.max(0, hostRamTotalBytes - os.freemem());

    const containerMem = detectContainerMemory(hostRamTotalBytes, mem.rss);

    // If inside a constrained container, measure against container RAM cap.
    // Otherwise (local dev PC or unconstrained host), measure Revix's actual RSS/Heap
    // against Node's V8 heap ceiling + native overhead so host OS apps (Chrome, hypervisor)
    // never distort Revix's RAM percentage!
    const allocationMode = containerMem ? "container" : "process_heap";
    const effectiveRamUsedBytes = containerMem ? containerMem.usedBytes : mem.rss;
    const effectiveRamLimitBytes = containerMem
      ? containerMem.limitBytes
      : Math.max(heapLimitBytes, mem.rss);

    const meanMs = Number((this.histogram.mean / 1e6).toFixed(2));
    const p99Ms = Number((this.histogram.percentile(99) / 1e6).toFixed(2));

    return {
      allocationMode,
      vcpuCount,
      hostCpuCores: hostCores,
      cpuModel,
      processCpuPercent: this.currentCpuPercent,
      eventLoopMeanMs: Number.isFinite(meanMs) ? meanMs : 0,
      eventLoopP99Ms: Number.isFinite(p99Ms) ? p99Ms : 0,
      processRssBytes: mem.rss,
      heapUsedBytes: mem.heapUsed,
      heapTotalBytes: mem.heapTotal,
      heapLimitBytes,
      externalBytes: (mem.external || 0) + (mem.arrayBuffers || 0),
      effectiveRamUsedBytes,
      effectiveRamLimitBytes,
      hostRamTotalBytes,
      hostRamUsedBytes,
      uptimeSeconds: Math.floor(process.uptime()),
      history: [...this.history],
    };
  }
}

export const serverTelemetryMonitor = new ServerTelemetryMonitor();
