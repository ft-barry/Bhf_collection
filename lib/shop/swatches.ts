export type VariantSwatch = {
  hex: string;
  isLight: boolean;
};

const SHADE_KEYWORDS: Array<{ match: RegExp; hex: string; isLight?: boolean }> = [
  // Deep / rich neutrals & browns
  { match: /\b(jet|obsidian|black|onyx|noir|carbon)\b/i, hex: "#1b191a" },
  { match: /\b(charcoal|slate|graphite|smoke)\b/i, hex: "#3d3a3c" },
  { match: /\b(espresso|ebony|darkest|deepest)\b/i, hex: "#3a241b" },
  { match: /\b(cocoa|chocolate|mahogany|truffle|fudge)\b/i, hex: "#5a3527" },
  { match: /\b(mocha|chestnut|walnut|dark brown|deep)\b/i, hex: "#6f4431" },
  { match: /\b(brown|auburn|umber|cinnamon|spice)\b/i, hex: "#82523a" },
  { match: /\b(bronze|copper|toffee|caramel)\b/i, hex: "#a66c47" },
  { match: /\b(amber|honey|golden|warm tan|tan)\b/i, hex: "#c28a58" },
  { match: /\b(sand|almond|natural|medium|buff|bisque)\b/i, hex: "#d6ae88" },
  { match: /\b(beige|oat|nude|cashmere|soft)\b/i, hex: "#dec0a4", isLight: true },
  { match: /\b(ivory|porcelain|fair|light|vanilla|cream)\b/i, hex: "#f0dfd0", isLight: true },
  { match: /\b(banana|butter|yellow|turmeric)\b/i, hex: "#e8ca7a", isLight: true },
  { match: /\b(translucent|clear|crystal|diamond|glass|sheer|white)\b/i, hex: "#f6f4f0", isLight: true },

  // Metallics & golds
  { match: /\b(champagne|pearl|shimmer|iridescent|glow)\b/i, hex: "#ebd7bd", isLight: true },
  { match: /\b(rose gold|pink gold)\b/i, hex: "#d7a19a" },
  { match: /\b(gold|gilded|metallic|sunburst)\b/i, hex: "#c8a258" },
  { match: /\b(silver|platinum|chrome)\b/i, hex: "#c8cacf", isLight: true },

  // Reds, berries, roses & pinks
  { match: /\b(wine|burgundy|oxblood|plum|aubergine|mulberry)\b/i, hex: "#6a2037" },
  { match: /\b(berry|cranberry|merlot|sangria|cherry)\b/i, hex: "#932345" },
  { match: /\b(ruby|crimson|scarlet|red|velvet red)\b/i, hex: "#b52137" },
  { match: /\b(magenta|fuchsia|hot pink)\b/i, hex: "#c40665" },
  { match: /\b(mauve|dusty rose|rosewood|rose)\b/i, hex: "#c27a84" },
  { match: /\b(blush|petal|pink|ballet|sugar)\b/i, hex: "#e2a4b0", isLight: true },
  { match: /\b(coral|terracotta|peach|apricot|sunset)\b/i, hex: "#d97a63" },

  // Expressive accents
  { match: /\b(purple|violet|lilac|lavender)\b/i, hex: "#8e6aa3" },
  { match: /\b(emerald|green|cucumber|olive|mint)\b/i, hex: "#5f8c74" },
  { match: /\b(blue|cobalt|navy|sapphire|teal)\b/i, hex: "#3d628c" },
];

const HEX_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function isHexLight(hex: string): boolean {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.78;
}

export function resolveVariantSwatch(variant: {
  name: string;
  attributes?: Record<string, unknown>;
}): VariantSwatch {
  const rawHex =
    (typeof variant.attributes?.hex === "string" && variant.attributes.hex) ||
    (typeof variant.attributes?.color_hex === "string" &&
      variant.attributes.color_hex) ||
    (typeof variant.attributes?.swatch === "string" &&
      variant.attributes.swatch) ||
    null;

  if (rawHex && HEX_PATTERN.test(rawHex.trim())) {
    const clean = rawHex.trim();
    return { hex: clean, isLight: isHexLight(clean) };
  }

  const label = [
    variant.name,
    typeof variant.attributes?.shade === "string"
      ? variant.attributes.shade
      : "",
    typeof variant.attributes?.color === "string"
      ? variant.attributes.color
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  for (const entry of SHADE_KEYWORDS) {
    if (entry.match.test(label)) {
      return {
        hex: entry.hex,
        isLight: entry.isLight ?? isHexLight(entry.hex),
      };
    }
  }

  // Graceful warm-neutral fallback
  return { hex: "#d6cabf", isLight: true };
}
