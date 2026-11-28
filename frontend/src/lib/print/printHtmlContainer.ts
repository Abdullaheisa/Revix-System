export function printHtmlDocument(options: {
  bodyHtml: string;
  title: string;
  extraCss?: string;
}): void {
  const escapedTitle = options.title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const stylesHtml = Array.from(
    document.querySelectorAll("style, link[rel='stylesheet']"),
  )
    .map((el) => el.outerHTML)
    .join("\n");

  const fullHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <base href="${window.location.origin}/" />
  <title>${escapedTitle}</title>
  ${stylesHtml}
  <style>
    @page { size: A4 portrait; margin: 0; }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    ${options.extraCss ?? ""}
  </style>
</head>
<body>${options.bodyHtml}</body>
</html>`;

  // Prefer a dedicated print window so browsers never fall back to printing the parent page.
  const printWin = window.open("", "_blank", "width=960,height=900");
  if (printWin) {
    const winDoc = printWin.document;
    winDoc.open();
    winDoc.write(fullHtml);
    winDoc.close();

    let printed = false;
    const triggerWinPrint = () => {
      if (printed) return;
      printed = true;
      printWin.focus();
      printWin.print();
    };

    printWin.addEventListener("afterprint", () => {
      printWin.close();
    });

    const fontsReady = winDoc.fonts?.ready ?? Promise.resolve();
    Promise.race([
      fontsReady,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]).then(() => {
      setTimeout(triggerWinPrint, 250);
    });
    return;
  }

  // Fallback to off-screen A4 iframe when popups are blocked.
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.left = "-9999px";
  iframe.style.top = "0";
  iframe.style.width = "210mm";
  iframe.style.height = "297mm";
  iframe.style.visibility = "hidden";
  iframe.style.pointerEvents = "none";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(fullHtml);
  doc.close();

  const prevTitle = document.title;
  document.title = options.title;

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = prevTitle;
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };

  iframe.contentWindow?.addEventListener("afterprint", cleanup);
  setTimeout(cleanup, 60000);

  const fontsReady = doc.fonts?.ready ?? Promise.resolve();
  Promise.race([
    fontsReady,
    new Promise((resolve) => setTimeout(resolve, 600)),
  ]).then(() => {
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }, 250);
  });
}

export function printHtmlElementInIframe(options: {
  elementId: string;
  title: string;
  pageCss?: string;
}): void {
  const container = document.getElementById(options.elementId);
  if (!container) return;

  printHtmlDocument({
    bodyHtml: container.outerHTML,
    title: options.title,
    extraCss: options.pageCss,
  });
}
