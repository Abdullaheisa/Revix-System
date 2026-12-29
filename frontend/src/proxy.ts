import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { SYSTEM_ENABLED } from "../../system-switch";
import { routing } from "./i18n/routing";
import { getMarkdownForPath } from "./lib/agent/siteMarkdown";

const handleI18nRouting = createMiddleware(routing);

const SYSTEM_PAUSED_HTML = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Revix System — النظام متوقف مؤقتاً</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #0b1120;
      color: #f8fafc;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      padding: 24px;
    }
    .card {
      max-width: 460px;
      width: 100%;
      background: #111827;
      border: 1px solid #1f2937;
      border-radius: 16px;
      padding: 36px 28px;
      text-align: center;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(239, 68, 68, 0.14);
      color: #f87171;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 18px;
    }
    h1 { font-size: 22px; margin-bottom: 10px; }
    p { color: #94a3b8; font-size: 15px; line-height: 1.7; }
    .en { direction: ltr; margin-top: 16px; padding-top: 16px; border-top: 1px solid #1f2937; font-size: 14px; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">503 • Service Paused</span>
    <h1>النظام متوقف مؤقتاً</h1>
    <p>تم إيقاف النظام مؤقتاً ولا يمكن إجراء أي عمليات أو حفظ بيانات في الوقت الحالي.</p>
    <p class="en">System is temporarily paused. All operations and data writes are currently disabled.</p>
  </main>
</body>
</html>`;

/**
 * Next.js 16 request proxy entrypoint.
 * Serves Markdown for AI agents when Accept: text/markdown is requested on public pages,
 * and handles `/en` (default at `/`) and `/ar` locale routing.
 */
export function proxy(request: NextRequest) {
  if (!SYSTEM_ENABLED) {
    return new NextResponse(SYSTEM_PAUSED_HTML, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Retry-After": "3600",
      },
    });
  }

  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/markdown")) {
    const md = getMarkdownForPath(request.nextUrl.pathname);
    if (md) {
      return new NextResponse(md, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          Vary: "Accept",
        },
      });
    }
  }
  return handleI18nRouting(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
