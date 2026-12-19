# BHF Collection — Design System (Desktop & Mobile Mockup Blueprint)

## Aesthetic Direction
**Calm Luxury Apothecary.** Grounded in warm cream (`#F2EBDA`), alabaster card surfaces (`#FAF6EE`), rich espresso brown (`#382418`) editorial hero and wholesale anchors, and surgical baby blue (`#8CC9FF`) primary conversion actions.

---

## Color System

| Token | Hex / Value | Role |
|---|---|---|
| `--bg-ground` | `#F2EBDA` | Warm Cream — page ground & 100% solid sticky header |
| `--bg-surface` | `#FAF6EE` | Alabaster Cream — product cards, `In Stock Today` card, drawers |
| `--bg-subtle` | `#E8DFCC` | Warm Oat — authenticity callouts & subtle hover fills |
| `--ink-primary` | `#382418` | Rich Espresso Brown — hero band, headings, body ink, logo mark, wholesale band |
| `--ink-secondary` | `#6F584A` | Warm Cocoa — subtitles, breadcrumbs, muted metadata |
| `--hairline` | `rgba(56, 36, 24, 0.14)` | Crisp `1px` architectural borders |
| `--cta-blue` | `#8CC9FF` | Baby Blue — primary conversion buttons, desktop `Bag` pill, `Bestseller` tag, hero *collecting.* underline |
| `--cta-blue-hover` | `#74BDFF` | Baby Blue hover state on fine pointers |

### Strict Squint-Test Rule
Use `#8CC9FF` strictly for:
- Primary conversion buttons (`Shop Collection`, `Add to bag · KES ...`, active `- 1 +` stepper, `Shop Lace & Wigs`, `Proceed to Checkout`, `Place Order`, `Apply for Wholesale`)
- Desktop header `Bag (count)` pill
- `Bestseller` badge on Card #1 of *The edit, authentic & ready.*
- Curved accent underline beneath *`collecting.`* in the hero headline

---

## Header & Homepage Architecture
- **Header:** 100% solid `bg-[#F2EBDA] border-b border-[#382418]/12` (`sticky top-0 z-50`). Desktop single row (`BHF COLLECTION`, `Shop · Lace & Wigs · Complexion · Wholesale`, `• Nairobi & Nationwide`, Baby Blue `Bag (count)`, Account icon). Mobile strict 3-zone grid (`grid-cols-[44px_1fr_auto] h-14 px-3`) with single-line `BHF` + espresso flower mark.
- **Hero:** Compact full-width `#382418` band on desktop (left editorial copy + Baby Blue `Shop Collection` + cream-outlined `Wholesale Hub`; right faded cosmetics imagery + floating `#FAF6EE` `In Stock Today` card with live category counts). Rounded-3xl `#382418` card on mobile with embedded `#FAF6EE` 2×2 `In Stock Today` category tiles.
- **Below-Hero Edit Strip:** `The edit, authentic & ready.` — 3-col desktop preview + `42+ Active essentials` counter; 2-col mobile grid with `Bestseller` tag on Card #1 and unclipped `KES` prices.
- **Below-the-Fold:** Tabbed `Weekly Best Sellers`, Perfect Line Swiss split feature, Dark Espresso Wholesale Band, and minimalist Footer with inline SVG Instagram icon.
