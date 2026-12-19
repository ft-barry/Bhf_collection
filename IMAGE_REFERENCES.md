# Image Source & Media Reference

All local storefront photography is stored as optimized WebP files under `public/images/`, with production product uploads supported via the public `product-images` bucket in Supabase Storage (`5 MB` limit, `webp/jpeg/png/avif`, public read, staff-only write RLS).

## 1. Brand Assets (`public/images/brand/`)

| Local Asset | Subject | Source | Usage |
| --- | --- | --- | --- |
| `BHF-logo.png` | BHF COLLECTION brand emblem | Client brand asset | Floating Header & Footer |

## 2. Editorial & Campaign Photography (`public/images/bhf/`)

| Local Asset | Subject | Source Library | Original URL | License |
| --- | --- | --- | --- | --- |
| `hero-royal.webp` | Regal portrait of a Black model with metallic gold eyeshadow, bronze-gold lips, and sculpted braided bun | Pexels | https://www.pexels.com/photo/elegant-portrait-of-woman-with-gold-makeup-30589139/ | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `cat-makeup.webp` | Sculpted gold lip-motif luxury lipsticks in rose-magenta and berry shades on marble | Pexels | https://www.pexels.com/photo/elegant-lipstick-collection-on-marble-surface-28968483/ | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `cat-lace-wigs.webp` | Black beauty model in tailored emerald suit with sleek straight lace-front hair | Pexels | https://images.pexels.com/photos/17849453/pexels-photo-17849453.jpeg | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `editorial-crown.webp` | Regal Black beauty model wearing a radiant gold sunburst crown and shimmer makeup | Pexels | https://www.pexels.com/photo/portrait-of-woman-in-crown-on-black-studio-background-12878583/ | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `editorial-poise.webp` | High-fashion African model with luminous skin and sequin neckline | Pexels | https://www.pexels.com/photo/elegant-african-woman-with-bold-makeup-in-lagos-38256837/ | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `editorial-gold.webp` | High-fashion artistic portrait of an African model with gilded gold-leaf makeup | Pexels | https://www.pexels.com/photo/artistic-portrait-of-african-model-with-bold-makeup-33324176/ | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `studio-royal.webp` | Side-profile studio portrait of a Black beauty model holding a ruby and gold crown | Pexels | https://www.pexels.com/photo/photo-of-woman-holding-crown-3674236/ | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |
| `community-duo.webp` | Editorial duo of two Black beauty models with statement afro hair, gold jewelry, and bold red lips | Pexels | https://images.pexels.com/photos/17533400/pexels-photo-17533400.jpeg | [Pexels License](https://www.pexels.com/license/) (Free for commercial use) |

## 3. Bespoke Studio Product Placeholders (`public/images/products/` — `960×1200` 4:5 WebP)

Generated specifically for BHF COLLECTION's Minimal Luxe aesthetic as clean, unbranded starter imagery until real per-SKU brand photography is uploaded to the Supabase Storage `product-images` bucket.

| Local Asset | Subject | Mapped Categories / Products | Origin |
| --- | --- | --- | --- |
| `foundation-luxe.webp` | Glass foundation bottles on warm alabaster/travertine stone | `face` category cover, foundations, Featured fallback #1 | Bespoke AI studio generation (unbranded) |
| `complexion-prep.webp` | Concealers, primer, frosted setting spray & baking powder on marble | `wholesale-hub` cover, complexion prep SKUs | Bespoke AI studio generation (unbranded) |
| `blush-palette.webp` | Sculpted rose & berry blush palette on warm ivory stone | `bundles-deals` cover, blush palettes, Featured fallback #4 | Bespoke AI studio generation (unbranded) |
| `eyeshadow-palette.webp` | Warm neutral & gold multi-pan eyeshadow palette on alabaster stone | `eyes` category cover, eyeshadow palettes | Bespoke AI studio generation (unbranded) |
| `eye-glam.webp` | Liquid shimmer shadows, mascara, brow pomade & eyeliner still life | Eye glam, mascara, brows & liners | Bespoke AI studio generation (unbranded) |
| `lip-collection.webp` | Diamond lip glosses & sculpted satin lipsticks on cream stone | `lips` category cover, lip SKUs, Featured fallback #2 | Bespoke AI studio generation (unbranded) |
| `nails-gel.webp` | Glossy ruby rose, champagne pearl & sheer nude gel nail polish bottles on travertine | `nails` category cover & nail polish SKU | Bespoke AI studio generation (unbranded) |
| `skincare-serum.webp` | Frosted glass hyaluronic acid facial serum dropper bottle on alabaster stone | `skincare` category cover & facial serum SKU | Bespoke AI studio generation (unbranded) |
| `lace-wig-care.webp` | Lace grid concealer bottle & parting stick essentials on cream marble | `hair-wig-care` category cover, wig care SKUs, Featured fallback #3 | Bespoke AI studio generation (unbranded) |
| `brushes-tools.webp` | Metallic & matte black makeup brushes and velvet puff on warm stone | `tools-accessories` category cover & beauty tools | Bespoke AI studio generation (unbranded) |
| `nails-skincare.webp` | Legacy combined nails & serum still life (superseded by `nails-gel.webp` & `skincare-serum.webp`) | Retained as archive asset | Bespoke AI studio generation (unbranded) |
