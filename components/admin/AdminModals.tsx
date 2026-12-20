"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import {
  createProductAction,
  createVariantAction,
} from "@/app/admin/actions";

export type AdminCategoryOption = {
  id: string;
  name: string;
  slug: string;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

const modalInput =
  "min-h-11 w-full rounded-xl border border-[#382418]/18 bg-white px-3.5 py-2.5 text-[14px] text-[#382418] outline-none transition-colors focus:border-[#382418]";

export function AddProductModal({
  open,
  categories,
  onClose,
  onSuccess,
}: {
  open: boolean;
  categories: AdminCategoryOption[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [brand, setBrand] = useState("");
  const [origin, setOrigin] = useState("");
  const [description, setDescription] = useState("");
  const [variantLabel, setVariantLabel] = useState("Standard");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [wholesaleMinQty, setWholesaleMinQty] = useState("3");
  const [isFeatured, setIsFeatured] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const resolvedCategoryId = categoryId || categories[0]?.id || "";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsedRetail = Number(retailPrice);
    const parsedWholesale =
      wholesalePrice.trim().length > 0 ? Number(wholesalePrice) : null;
    const parsedQty = Number.parseInt(quantity, 10);
    const parsedMinQty = Number.parseInt(wholesaleMinQty, 10) || 3;

    if (!Number.isFinite(parsedRetail) || parsedRetail <= 0) {
      setError("Enter a valid positive retail price in KES.");
      return;
    }
    if (
      parsedWholesale !== null &&
      (!Number.isFinite(parsedWholesale) || parsedWholesale <= 0)
    ) {
      setError("Wholesale price must be a positive KES amount (or leave blank).");
      return;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      setError("Initial stock must be 0 or greater.");
      return;
    }

    startTransition(async () => {
      const res = await createProductAction({
        name,
        slug: slug || slugify(name),
        categoryId: resolvedCategoryId,
        brand: brand || null,
        origin: origin || null,
        description: description || null,
        variantLabel: variantLabel.trim() || "Standard",
        sku: sku || null,
        quantityOnHand: parsedQty,
        retailPrice: parsedRetail,
        wholesalePrice: parsedWholesale,
        wholesaleMinQty: parsedMinQty,
        isFeatured,
      });

      if (!res.ok) {
        setError(res.message);
        return;
      }

      // Reset form cleanly
      setName("");
      setSlug("");
      setSlugEdited(false);
      setBrand("");
      setOrigin("");
      setDescription("");
      setVariantLabel("Standard");
      setSku("");
      setQuantity("10");
      setRetailPrice("");
      setWholesalePrice("");
      setWholesaleMinQty("3");
      setIsFeatured(false);
      onSuccess(res.message);
    });
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-end justify-center bg-[#382418]/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#382418]/18 bg-[#faf6ee] p-5 text-[#382418] sm:rounded-3xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#382418]/12 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
              Catalogue Management
            </p>
            <h2
              id="add-product-modal-title"
              className="mt-1 font-serif text-[28px] leading-tight font-medium text-[#382418]"
            >
              Add New Product
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6f584a] hover:bg-[#e8dfcc] hover:text-[#382418]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-prod-name"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Product Name *
              </label>
              <input
                id="new-prod-name"
                type="text"
                required
                minLength={2}
                maxLength={200}
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugEdited) setSlug(slugify(val));
                }}
                placeholder="e.g. Velvet Matte Lip Gloss"
                className={modalInput}
              />
            </div>

            <div>
              <label
                htmlFor="new-prod-slug"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                URL Slug *
              </label>
              <input
                id="new-prod-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="velvet-matte-lip-gloss"
                className={modalInput}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="new-prod-category"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Category *
              </label>
              <select
                id="new-prod-category"
                required
                value={resolvedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={modalInput}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-prod-brand"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Brand
              </label>
              <input
                id="new-prod-brand"
                type="text"
                maxLength={120}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Milani"
                className={modalInput}
              />
            </div>

            <div>
              <label
                htmlFor="new-prod-origin"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Origin
              </label>
              <select
                id="new-prod-origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className={modalInput}
              >
                <option value="">Not specified</option>
                <option value="USA_CANADA">USA / Canada</option>
                <option value="NIGERIA">Nigeria / Africa</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-prod-desc"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
            >
              Description
            </label>
            <textarea
              id="new-prod-desc"
              rows={2}
              maxLength={10000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Finish, size (e.g. 30 mL), key benefits, or shade notes..."
              className={`${modalInput} resize-y`}
            />
          </div>

          <div className="rounded-2xl border border-[#382418]/12 bg-[#f2ebda]/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
              Initial Shade / Size, Stock &amp; KES Pricing
            </p>
            <div className="mt-3 grid gap-3.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="new-prod-variant"
                  className="mb-1 block text-[11px] font-medium text-[#382418]"
                >
                  Shade / Size Label *
                </label>
                <input
                  id="new-prod-variant"
                  type="text"
                  required
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                  placeholder="e.g. Standard or Medium"
                  className={modalInput}
                />
              </div>

              <div>
                <label
                  htmlFor="new-prod-sku"
                  className="mb-1 block text-[11px] font-medium text-[#382418]"
                >
                  SKU (optional)
                </label>
                <input
                  id="new-prod-sku"
                  type="text"
                  maxLength={80}
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. BHF-LIP-01"
                  className={modalInput}
                />
              </div>

              <div>
                <label
                  htmlFor="new-prod-qty"
                  className="mb-1 block text-[11px] font-medium text-[#382418]"
                >
                  Opening Stock *
                </label>
                <input
                  id="new-prod-qty"
                  type="number"
                  min={0}
                  max={100000}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className={`${modalInput} tabular-nums`}
                />
              </div>
            </div>

            <div className="mt-3.5 grid gap-3.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="new-prod-retail"
                  className="mb-1 block text-[11px] font-medium text-[#382418]"
                >
                  Retail Price (KES) *
                </label>
                <input
                  id="new-prod-retail"
                  type="number"
                  min={1}
                  step="1"
                  required
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(e.target.value)}
                  placeholder="e.g. 1800"
                  className={`${modalInput} tabular-nums`}
                />
              </div>

              <div>
                <label
                  htmlFor="new-prod-wholesale"
                  className="mb-1 block text-[11px] font-medium text-[#382418]"
                >
                  3+ Wholesale (KES)
                </label>
                <input
                  id="new-prod-wholesale"
                  type="number"
                  min={1}
                  step="1"
                  value={wholesalePrice}
                  onChange={(e) => setWholesalePrice(e.target.value)}
                  placeholder="Optional"
                  className={`${modalInput} tabular-nums`}
                />
              </div>

              <div>
                <label
                  htmlFor="new-prod-minqty"
                  className="mb-1 block text-[11px] font-medium text-[#382418]"
                >
                  Wholesale Min Qty
                </label>
                <input
                  id="new-prod-minqty"
                  type="number"
                  min={1}
                  max={10000}
                  value={wholesaleMinQty}
                  onChange={(e) => setWholesaleMinQty(e.target.value)}
                  className={`${modalInput} tabular-nums`}
                />
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#382418]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-[#382418]/40 accent-[#382418]"
            />
            <span>Feature this product on the homepage</span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#8e2a2a]/25 bg-[#8e2a2a]/6 px-4 py-3 text-[13px] text-[#8e2a2a]"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#382418]/12 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="btn-secondary text-[13px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn-cta text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={15} />
              {isPending ? "Creating product..." : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddVariantModal({
  product,
  onClose,
  onSuccess,
}: {
  product: {
    id: string;
    name: string;
    retail_kes: number | null;
    wholesale_kes: number | null;
    wholesale_min_qty: number;
  } | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [retailPrice, setRetailPrice] = useState(
    product?.retail_kes ? String(product.retail_kes) : ""
  );
  const [wholesalePrice, setWholesalePrice] = useState(
    product?.wholesale_kes ? String(product.wholesale_kes) : ""
  );
  const [wholesaleMinQty, setWholesaleMinQty] = useState(
    String(product?.wholesale_min_qty || 3)
  );

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsedRetail = Number(retailPrice);
    const parsedWholesale =
      wholesalePrice.trim().length > 0 ? Number(wholesalePrice) : null;
    const parsedQty = Number.parseInt(quantity, 10);
    const parsedMinQty = Number.parseInt(wholesaleMinQty, 10) || 3;

    if (!Number.isFinite(parsedRetail) || parsedRetail <= 0) {
      setError("Enter a valid positive retail KES price.");
      return;
    }
    if (
      parsedWholesale !== null &&
      (!Number.isFinite(parsedWholesale) || parsedWholesale <= 0)
    ) {
      setError("Wholesale KES price must be positive (or leave blank).");
      return;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      setError("Opening stock must be 0 or greater.");
      return;
    }

    startTransition(async () => {
      const res = await createVariantAction({
        productId: product.id,
        name,
        sku: sku || null,
        quantityOnHand: parsedQty,
        retailPrice: parsedRetail,
        wholesalePrice: parsedWholesale,
        wholesaleMinQty: parsedMinQty,
      });

      if (!res.ok) {
        setError(res.message);
        return;
      }

      onSuccess(res.message);
    });
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-end justify-center bg-[#382418]/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-variant-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#382418]/18 bg-[#faf6ee] p-5 text-[#382418] sm:rounded-3xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#382418]/12 pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
              Add Shade / Variant
            </p>
            <h2
              id="add-variant-modal-title"
              className="mt-1 truncate font-serif text-[24px] leading-tight font-medium text-[#382418]"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6f584a] hover:bg-[#e8dfcc] hover:text-[#382418]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="var-label"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Shade / Size / Pack *
              </label>
              <input
                id="var-label"
                type="text"
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. 09 Ghana or Dark"
                className={modalInput}
              />
            </div>

            <div>
              <label
                htmlFor="var-sku"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                SKU (optional)
              </label>
              <input
                id="var-sku"
                type="text"
                maxLength={80}
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. JOS-09"
                className={modalInput}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="var-qty"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Stock *
              </label>
              <input
                id="var-qty"
                type="number"
                min={0}
                max={100000}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className={`${modalInput} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="var-retail"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                Retail (KES) *
              </label>
              <input
                id="var-retail"
                type="number"
                min={1}
                step="1"
                required
                value={retailPrice}
                onChange={(e) => setRetailPrice(e.target.value)}
                className={`${modalInput} tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="var-wholesale"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
              >
                3+ Whls (KES)
              </label>
              <input
                id="var-wholesale"
                type="number"
                min={1}
                step="1"
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                placeholder="Optional"
                className={`${modalInput} tabular-nums`}
              />
            </div>
          </div>

          <div className="max-w-44">
            <label
              htmlFor="var-minqty"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#382418]"
            >
              Wholesale Min Qty
            </label>
            <input
              id="var-minqty"
              type="number"
              min={1}
              max={10000}
              value={wholesaleMinQty}
              onChange={(e) => setWholesaleMinQty(e.target.value)}
              className={`${modalInput} tabular-nums`}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#8e2a2a]/25 bg-[#8e2a2a]/6 px-4 py-3 text-[13px] text-[#8e2a2a]"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#382418]/12 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="btn-secondary text-[13px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn-cta text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={15} />
              {isPending ? "Adding..." : "Add Shade / Variant"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
