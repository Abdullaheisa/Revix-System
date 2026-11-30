"use client";

import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformAdminDashboard } from "@/components/platform-admin/PlatformAdminDashboard";

export default function PlatformAdminPage() {
  return (
    <PlatformAdminShell>
      {({ isRtl }) => <PlatformAdminDashboard isRtl={isRtl} />}
    </PlatformAdminShell>
  );
}
