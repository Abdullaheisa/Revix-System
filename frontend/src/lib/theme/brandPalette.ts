export function sanitizeHexColor(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : "#14532D";
}

function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const aR = parseInt(hexA.slice(1, 3), 16);
  const aG = parseInt(hexA.slice(3, 5), 16);
  const aB = parseInt(hexA.slice(5, 7), 16);
  const bR = parseInt(hexB.slice(1, 3), 16);
  const bG = parseInt(hexB.slice(3, 5), 16);
  const bB = parseInt(hexB.slice(5, 7), 16);
  const r = Math.max(0, Math.min(255, Math.round(aR * (1 - ratioB) + bR * ratioB)));
  const g = Math.max(0, Math.min(255, Math.round(aG * (1 - ratioB) + bG * ratioB)));
  const b = Math.max(0, Math.min(255, Math.round(aB * (1 - ratioB) + bB * ratioB)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function buildBrandPalette(rawHex?: string | null) {
  const hex = sanitizeHexColor(rawHex);
  return {
    base: hex,
    dark: mixHex(hex, "#000000", 0.22),
    darker: mixHex(hex, "#000000", 0.38),
    mid: mixHex(hex, "#FFFFFF", 0.16),
    bright: mixHex(hex, "#FFFFFF", 0.34),
    border: mixHex(hex, "#FFFFFF", 0.68),
    tint: mixHex(hex, "#FFFFFF", 0.9),
    soft: mixHex(hex, "#FFFFFF", 0.94),
  };
}

export function buildBrandOverrideCss(scopeClass: string, rawHex?: string | null): string {
  const s = `.${scopeClass}`;
  const p = buildBrandPalette(rawHex);
  const isCustomBrand = p.base.toLowerCase() !== "#14532d";

  return `
    ${s} {
      --sf-brand: ${p.base};
      --sf-brand-dark: ${p.dark};
      --sf-brand-darker: ${p.darker};
      --sf-brand-mid: ${p.mid};
      --sf-brand-bright: ${p.bright};
      --sf-brand-border: ${p.border};
      --sf-brand-tint: ${p.tint};
      --sf-brand-soft: ${p.soft};
      --color-revix-primary: ${p.base};
      --color-revix-primary-hover: ${p.dark};
      --color-revix-primary-pressed: ${p.darker};
      --color-revix-tint: ${p.tint};
      --color-revix-surface: ${p.soft};
      --revix-primary: ${p.base};
      --revix-primary-hover: ${p.dark};
      --revix-primary-pressed: ${p.darker};
      --revix-tint: ${p.tint};
      --revix-surface: ${p.soft};
    }
    ${
      isCustomBrand
        ? `
    ${s} {
      --color-emerald-50: ${p.soft};
      --color-emerald-100: ${p.tint};
      --color-emerald-200: ${p.border};
      --color-emerald-300: ${p.border};
      --color-emerald-400: ${p.bright};
      --color-emerald-500: ${p.mid};
      --color-emerald-600: ${p.base};
      --color-emerald-700: ${p.base};
      --color-emerald-800: ${p.dark};
      --color-emerald-900: ${p.darker};
      --color-emerald-950: ${p.darker};
      --color-green-50: ${p.soft};
      --color-green-100: ${p.tint};
      --color-green-200: ${p.border};
      --color-green-300: ${p.border};
      --color-green-400: ${p.bright};
      --color-green-500: ${p.mid};
      --color-green-600: ${p.base};
      --color-green-700: ${p.base};
      --color-green-800: ${p.dark};
      --color-green-900: ${p.darker};
      --color-green-950: ${p.darker};
      --color-teal-50: ${p.soft};
      --color-teal-100: ${p.tint};
      --color-teal-500: ${p.mid};
      --color-teal-600: ${p.base};
      --color-teal-700: ${p.dark};
    }
    ${s} .bg-\\[\\#14532D\\],
    ${s} .bg-\\[\\#166534\\],
    ${s} .bg-\\[\\#15803d\\],
    ${s} .bg-\\[\\#059669\\],
    ${s} .bg-\\[\\#10B981\\],
    ${s} .bg-\\[\\#00D26A\\],
    ${s} .bg-revix-primary,
    ${s} .group:hover .group-hover\\:bg-\\[\\#14532D\\],
    ${s} .group:hover .group-hover\\:bg-revix-primary { background-color: ${p.base} !important; }
    ${s} .hover\\:bg-\\[\\#0f3d20\\]:hover,
    ${s} .hover\\:bg-\\[\\#14532D\\]:hover,
    ${s} .hover\\:bg-\\[\\#166534\\]:hover,
    ${s} .hover\\:bg-\\[\\#0D3B1F\\]:hover,
    ${s} .hover\\:bg-revix-primary:hover { background-color: ${p.dark} !important; }
    ${s} .bg-\\[\\#edf4ef\\],
    ${s} .bg-\\[\\#ECFDF5\\],
    ${s} .bg-\\[\\#D1FAE5\\],
    ${s} .bg-revix-tint,
    ${s} .hover\\:bg-revix-tint:hover { background-color: ${p.tint} !important; }
    ${s} .text-\\[\\#14532D\\],
    ${s} .text-\\[\\#166534\\],
    ${s} .text-\\[\\#15803d\\],
    ${s} .text-\\[\\#059669\\],
    ${s} .text-\\[\\#047857\\],
    ${s} .text-\\[\\#065F46\\],
    ${s} .text-\\[\\#0D3B1F\\],
    ${s} .text-revix-primary,
    ${s} .hover\\:text-\\[\\#14532D\\]:hover,
    ${s} .hover\\:text-revix-primary:hover,
    ${s} .group:hover .group-hover\\:text-\\[\\#14532D\\],
    ${s} .group:hover .group-hover\\:text-revix-primary { color: ${p.base} !important; }
    ${s} .text-\\[\\#00D26A\\],
    ${s} .text-\\[\\#10B981\\],
    ${s} .text-\\[\\#34D399\\],
    ${s} .group:hover .group-hover\\:text-\\[\\#00D26A\\] { color: ${p.bright} !important; }
    ${s} .via-\\[\\#00D26A\\] { --tw-gradient-via: ${p.bright} !important; }
    ${s} .from-\\[\\#14532D\\] { --tw-gradient-from: ${p.base} !important; }
    ${s} .to-\\[\\#14532D\\] { --tw-gradient-to: ${p.base} !important; }
    ${s} .border-\\[\\#14532D\\],
    ${s} .border-\\[\\#166534\\],
    ${s} .border-\\[\\#059669\\],
    ${s} .border-\\[\\#0D3B1F\\],
    ${s} .border-revix-primary,
    ${s} .hover\\:border-\\[\\#14532D\\]:hover,
    ${s} .hover\\:border-revix-primary:hover,
    ${s} .group:hover .group-hover\\:border-\\[\\#14532D\\] { border-color: ${p.base} !important; }
    ${s} .focus-visible\\:outline-\\[\\#14532D\\]:focus-visible,
    ${s} .focus-visible\\:outline-revix-primary:focus-visible { outline-color: ${p.base} !important; }
    ${s} input[type="checkbox"] { accent-color: ${p.base}; }
    `
        : ""
    }
  `;
}
