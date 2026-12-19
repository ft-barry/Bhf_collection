import { createClient } from "@/lib/supabase/server";
import type {
  ShopCategory,
  ShopProduct,
  ShopProductImage,
  ShopProductPrice,
  ShopProductVariant,
} from "./types";

export async function getShopCategories(): Promise<ShopCategory[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description, image_url, display_order")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Shop categories query failed:", error.message);
      return [];
    }

    return (data ?? []) as ShopCategory[];
  } catch (error) {
    console.error("Shop categories error:", error);
    return [];
  }
}

export async function getShopProducts(): Promise<ShopProduct[]> {
  try {
    const supabase = await createClient();

    const { data: products, error } = await supabase
      .from("products")
      .select(
        "id, category_id, name, slug, short_description, description, brand, product_type, origin, subcategory, finish, is_featured"
      )
      .eq("status", "active")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Shop products query failed:", error.message);
      return [];
    }

    if (!products?.length) return [];

    const productIds = products.map((product) => product.id);

    const [
      { data: images, error: imagesError },
      { data: variants, error: variantsError },
      { data: prices, error: pricesError },
    ] = await Promise.all([
      supabase
        .from("product_images")
        .select("id, product_id, image_url, alt_text, is_primary, display_order")
        .in("product_id", productIds)
        .order("display_order", { ascending: true }),

      supabase
        .from("product_variants")
        .select("id, product_id, sku, name, attributes, display_order")
        .in("product_id", productIds)
        .eq("is_active", true)
        .order("display_order", { ascending: true }),

      supabase
        .from("product_prices")
        .select(
          "product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity"
        )
        .in("product_id", productIds),
    ]);

    if (imagesError) {
      console.error("Shop product images query failed:", imagesError.message);
    }

    if (variantsError) {
      console.error("Shop product variants query failed:", variantsError.message);
    }

    if (pricesError) {
      console.error("Shop prices query failed:", pricesError.message);
    }

    return products.map((product) => ({
      ...product,
      images: (images ?? [])
        .filter((image) => image.product_id === product.id)
        .map(({ id, image_url, alt_text, is_primary, display_order }) => ({
          id,
          image_url,
          alt_text,
          is_primary,
          display_order,
        })) as ShopProductImage[],
      variants: (variants ?? [])
        .filter((variant) => variant.product_id === product.id)
        .map(({ id, sku, name, attributes, display_order }) => ({
          id,
          sku,
          name,
          attributes: (attributes ?? {}) as Record<string, unknown>,
          display_order,
        })) as ShopProductVariant[],
      prices: (prices ?? [])
        .filter((price) => price.product_id === product.id)
        .map(
          ({
            variant_id,
            currency_code,
            sales_channel,
            amount,
            minimum_quantity,
          }) => ({
            variant_id,
            currency_code,
            sales_channel,
            amount: Number(amount),
            minimum_quantity,
          })
        ) as ShopProductPrice[],
    })) as ShopProduct[];
  } catch (error) {
    console.error("Shop products error:", error);
    return [];
  }
}

export type ShopProductDetailResult = {
  product: ShopProduct;
  category: ShopCategory | null;
  related: ShopProduct[];
};

export async function getShopProductBySlug(
  slug: string
): Promise<ShopProductDetailResult | null> {
  try {
    const supabase = await createClient();

    const { data: productRow, error } = await supabase
      .from("products")
      .select(
        "id, category_id, name, slug, short_description, description, brand, product_type, origin, subcategory, finish, is_featured"
      )
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();

    if (error || !productRow) {
      if (error) {
        console.error("Shop product detail query failed:", error.message);
      }
      return null;
    }

    const [
      { data: images },
      { data: variants },
      { data: prices },
      { data: categoryRow },
      { data: relatedRows },
    ] = await Promise.all([
      supabase
        .from("product_images")
        .select("id, image_url, alt_text, is_primary, display_order")
        .eq("product_id", productRow.id)
        .order("display_order", { ascending: true }),

      supabase
        .from("product_variants")
        .select("id, sku, name, attributes, display_order")
        .eq("product_id", productRow.id)
        .eq("is_active", true)
        .order("display_order", { ascending: true }),

      supabase
        .from("product_prices")
        .select(
          "variant_id, currency_code, sales_channel, amount, minimum_quantity"
        )
        .eq("product_id", productRow.id),

      productRow.category_id
        ? supabase
            .from("categories")
            .select("id, name, slug, description, image_url, display_order")
            .eq("id", productRow.category_id)
            .eq("is_active", true)
            .maybeSingle()
        : Promise.resolve({ data: null }),

      productRow.category_id
        ? supabase
            .from("products")
            .select(
              "id, category_id, name, slug, short_description, description, brand, product_type, origin, subcategory, finish, is_featured"
            )
            .eq("status", "active")
            .eq("category_id", productRow.category_id)
            .neq("id", productRow.id)
            .order("is_featured", { ascending: false })
            .order("created_at", { ascending: false })
            .limit(4)
        : Promise.resolve({ data: [] }),
    ]);

    const relatedBase = (relatedRows ?? []) as Omit<
      ShopProduct,
      "images" | "variants" | "prices"
    >[];
    const relatedIds = relatedBase.map((r) => r.id);

    let related: ShopProduct[] = [];
    if (relatedIds.length > 0) {
      const [{ data: relImages }, { data: relPrices }] = await Promise.all([
        supabase
          .from("product_images")
          .select("id, product_id, image_url, alt_text, is_primary, display_order")
          .in("product_id", relatedIds)
          .order("display_order", { ascending: true }),
        supabase
          .from("product_prices")
          .select(
            "product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity"
          )
          .in("product_id", relatedIds),
      ]);

      related = relatedBase.map((rel) => ({
        ...rel,
        images: (relImages ?? [])
          .filter((img) => img.product_id === rel.id)
          .map(({ id, image_url, alt_text, is_primary, display_order }) => ({
            id,
            image_url,
            alt_text,
            is_primary,
            display_order,
          })) as ShopProductImage[],
        variants: [],
        prices: (relPrices ?? [])
          .filter((p) => p.product_id === rel.id)
          .map(
            ({
              variant_id,
              currency_code,
              sales_channel,
              amount,
              minimum_quantity,
            }) => ({
              variant_id,
              currency_code,
              sales_channel,
              amount: Number(amount),
              minimum_quantity,
            })
          ) as ShopProductPrice[],
      }));
    }

    const product: ShopProduct = {
      ...productRow,
      images: (images ?? []) as ShopProductImage[],
      variants: (variants ?? []).map((v) => ({
        ...v,
        attributes: (v.attributes ?? {}) as Record<string, unknown>,
      })) as ShopProductVariant[],
      prices: (prices ?? []).map((p) => ({
        ...p,
        amount: Number(p.amount),
      })) as ShopProductPrice[],
    };

    return {
      product,
      category: (categoryRow ?? null) as ShopCategory | null,
      related,
    };
  } catch (error) {
    console.error("Shop product detail error:", error);
    return null;
  }
}
