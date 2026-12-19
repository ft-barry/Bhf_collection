export type ShopCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
};

export type ShopProductImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
};

export type ShopProductVariant = {
  id: string;
  sku: string | null;
  name: string;
  attributes: Record<string, unknown>;
  display_order: number;
};

export type ShopProductPrice = {
  variant_id: string | null;
  currency_code: string;
  sales_channel: "retail" | "wholesale";
  amount: number;
  minimum_quantity: number;
};

export type ShopProduct = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  brand: string | null;
  product_type: string | null;
  origin: string | null;
  subcategory: string | null;
  finish: string | null;
  is_featured: boolean;
  images: ShopProductImage[];
  variants: ShopProductVariant[];
  prices: ShopProductPrice[];
};
