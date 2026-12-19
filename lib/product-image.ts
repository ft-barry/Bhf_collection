import type { ShopProduct, ShopProductPrice } from "@/lib/shop/types";

/**
 * Verified studio product packshots on disk under public/images/products/.
 */
const PACKSHOTS = {
  foundation: "/images/products/foundation-luxe.webp",
  complexion: "/images/products/complexion-prep.webp",
  blush: "/images/products/blush-palette.webp",
  lace: "/images/products/lace-wig-care.webp",
  lips: "/images/products/lip-collection.webp",
  eyeshadow: "/images/products/eyeshadow-palette.webp",
  eyeGlam: "/images/products/eye-glam.webp",
  nails: "/images/products/nails-gel.webp",
  skincare: "/images/products/skincare-serum.webp",
  tools: "/images/products/brushes-tools.webp",
} as const;

/**
 * Verified editorial campaign assets on disk under public/images/bhf/ & products/.
 */
export const EDITORIAL_ASSETS = {
  heroCosmetics: "/images/bhf/hero-flatlay-espresso.jpg",
  heroPortrait: "/images/bhf/hero-velvet-berry.jpg",
  laceWigCraft: "/images/bhf/cat-lace-wigs.webp",
  complexionStory: "/images/bhf/editorial-poise.webp",
  lipsStory: "/images/bhf/cat-makeup.webp",
  wholesaleBackbar: "/images/bhf/community-duo.webp",
  bottomEditorial: "/images/bhf/community-duo.webp",
} as const;

type ProductImageCandidate = Pick<
  ShopProduct,
  "slug" | "name" | "brand" | "product_type" | "subcategory" | "images"
>;

/**
 * Deterministically resolves a product's studio packshot.
 * Uses live Supabase image_url when present and valid; otherwise maps by
 * product slug, name, product_type, and subcategory to verified local assets.
 */
export function getProductImageUrl(product: ProductImageCandidate): string {
  const primary =
    product.images?.find((img) => img.is_primary) ?? product.images?.[0];

  if (
    primary?.image_url &&
    (primary.image_url.startsWith("https://") ||
      primary.image_url.startsWith("http://") ||
      primary.image_url.startsWith("/images/"))
  ) {
    return primary.image_url;
  }

  const key = [
    product.slug,
    product.name,
    product.product_type,
    product.subcategory,
    product.brand,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/(lace|wig|knot|perfect-line|parting|hair)/.test(key)) {
    return PACKSHOTS.lace;
  }
  if (/(foundation|screen-queen|infallible|second-skin)/.test(key)) {
    return PACKSHOTS.foundation;
  }
  if (/(blush|highlight|cheek|juicy|rose-petals)/.test(key)) {
    return PACKSHOTS.blush;
  }
  if (/(concealer|pro-conceal|primer|powder|setting|banana|baking)/.test(key)) {
    return PACKSHOTS.complexion;
  }
  if (/(lip|lipstick|lipgloss|lip-gloss|lip-oil|gloss|balm|adorbs)/.test(key)) {
    return PACKSHOTS.lips;
  }
  if (/(palette|eyeshadow|ombre|bare-with-me|angelic|splash|storybook|4-play|four-play)/.test(key)) {
    return PACKSHOTS.eyeshadow;
  }
  if (/(mascara|brow|liner|eyeliner|glitter|metallic|eye|lash)/.test(key)) {
    return PACKSHOTS.eyeGlam;
  }
  if (/(nail|polish|gel-glow)/.test(key)) {
    return PACKSHOTS.nails;
  }
  if (/(serum|skin|hyaluronic|cleanser|toner|mask|cream|oil)/.test(key)) {
    return PACKSHOTS.skincare;
  }
  if (/(brush|sponge|puff|tool|accessor|rhinestone|jewel|bundle|kit|wholesale)/.test(key)) {
    return PACKSHOTS.tools;
  }

  return PACKSHOTS.foundation;
}

/**
 * Formats any monetary amount strictly in KES (Kenya Shillings).
 */
export function formatKes(amount: number): string {
  return `KES ${Math.round(Number(amount)).toLocaleString("en-KE")}`;
}

/**
 * Resolves the active retail and wholesale KES prices for a product/variant.
 */
export function resolveProductPrices(
  product: ShopProduct,
  variantId?: string | null
): {
  retail: ShopProductPrice | undefined;
  wholesale: ShopProductPrice | undefined;
} {
  const pickChannel = (channel: "retail" | "wholesale") => {
    const channelPrices = product.prices.filter(
      (p) => p.sales_channel === channel
    );
    if (!channelPrices.length) return undefined;

    if (variantId) {
      const exactKes = channelPrices.find(
        (p) => p.variant_id === variantId && p.currency_code === "KES"
      );
      if (exactKes) return exactKes;
      const exactAny = channelPrices.find((p) => p.variant_id === variantId);
      if (exactAny) return exactAny;
    }

    return (
      channelPrices.find(
        (p) => p.variant_id === null && p.currency_code === "KES"
      ) ??
      channelPrices.find((p) => p.currency_code === "KES") ??
      channelPrices[0]
    );
  };

  return {
    retail: pickChannel("retail"),
    wholesale: pickChannel("wholesale"),
  };
}

/**
 * Interleaves products by resolved image URL so adjacent cards in homepage rows
 * never repeat the same studio packshot side-by-side.
 */
export function interleaveProductsByImage(
  products: ShopProduct[],
  limit: number,
  offset = 0
): ShopProduct[] {
  if (!products.length || limit <= 0) return [];

  const buckets = new Map<string, ShopProduct[]>();
  for (const product of products) {
    const img = getProductImageUrl(product);
    const list = buckets.get(img) ?? [];
    list.push(product);
    buckets.set(img, list);
  }

  const keys = Array.from(buckets.keys());
  const rotatedKeys =
    offset > 0 && keys.length > 0
      ? [...keys.slice(offset % keys.length), ...keys.slice(0, offset % keys.length)]
      : keys;

  const interleaved: ShopProduct[] = [];
  let added = true;
  let round = 0;

  while (added && interleaved.length < products.length) {
    added = false;
    for (const key of rotatedKeys) {
      const list = buckets.get(key);
      if (list && round < list.length) {
        const candidate = list[round];
        const prev = interleaved[interleaved.length - 1];
        if (!prev || getProductImageUrl(prev) !== key || rotatedKeys.length === 1) {
          interleaved.push(candidate);
        } else {
          interleaved.push(candidate);
        }
        added = true;
      }
    }
    round += 1;
  }

  return interleaved.slice(0, limit);
}
