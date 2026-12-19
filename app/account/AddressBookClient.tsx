"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, MapPin, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import type { SavedAddress } from "@/lib/addresses";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
} from "./address-actions";

type DraftAddress = {
  id: string | null;
  recipient_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  region: string;
  delivery_instructions: string;
  is_default: boolean;
};

function createEmptyDraft(
  defaultName: string,
  defaultPhone: string,
  isFirst: boolean
): DraftAddress {
  return {
    id: null,
    recipient_name: defaultName,
    phone: defaultPhone,
    address_line_1: "",
    address_line_2: "",
    city: "Nairobi",
    region: "Nairobi County",
    delivery_instructions: "",
    is_default: isFirst,
  };
}

export default function AddressBookClient({
  initialAddresses,
  defaultName,
  defaultPhone,
}: {
  initialAddresses: SavedAddress[];
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<SavedAddress[]>(initialAddresses);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<DraftAddress>(() =>
    createEmptyDraft(defaultName, defaultPhone, initialAddresses.length === 0)
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const openAddForm = () => {
    setNotice(null);
    setConfirmDeleteId(null);
    setDraft(
      createEmptyDraft(defaultName, defaultPhone, addresses.length === 0)
    );
    setFormOpen(true);
  };

  const openEditForm = (addr: SavedAddress) => {
    setNotice(null);
    setConfirmDeleteId(null);
    setDraft({
      id: addr.id,
      recipient_name: addr.recipient_name,
      phone: addr.phone,
      address_line_1: addr.address_line_1,
      address_line_2: addr.address_line_2 ?? "",
      city: addr.city,
      region: addr.region ?? "",
      delivery_instructions: addr.delivery_instructions ?? "",
      is_default: addr.is_default,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    startTransition(async () => {
      const result = await saveAddressAction({
        id: draft.id,
        recipient_name: draft.recipient_name,
        phone: draft.phone,
        address_line_1: draft.address_line_1,
        address_line_2: draft.address_line_2 || null,
        city: draft.city,
        region: draft.region || null,
        delivery_instructions: draft.delivery_instructions || null,
        is_default: draft.is_default,
      });

      setNotice({ ok: result.ok, text: result.message });
      if (result.ok) {
        if (result.addresses) {
          setAddresses(result.addresses);
        }
        setFormOpen(false);
        router.refresh();
      }
    });
  };

  const handleSetDefault = (addressId: string) => {
    setNotice(null);
    setConfirmDeleteId(null);

    startTransition(async () => {
      const result = await setDefaultAddressAction(addressId);
      setNotice({ ok: result.ok, text: result.message });
      if (result.ok) {
        if (result.addresses) setAddresses(result.addresses);
        router.refresh();
      }
    });
  };

  const handleDelete = (addressId: string) => {
    setNotice(null);

    startTransition(async () => {
      const result = await deleteAddressAction(addressId);
      setNotice({ ok: result.ok, text: result.message });
      setConfirmDeleteId(null);
      if (result.ok) {
        if (result.addresses) setAddresses(result.addresses);
        if (draft.id === addressId) setFormOpen(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#382418]/14 pb-4">
        <div>
          <h2 className="font-serif text-[28px] font-medium text-[#382418]">
            Saved Delivery Addresses
          </h2>
          <p className="mt-1 text-[13px] text-[#6f584a]">
            Your default Kenya address auto-fills at checkout for faster orders.
          </p>
        </div>

        {!formOpen && (
          <button
            type="button"
            onClick={openAddForm}
            className="btn-secondary min-h-10 px-4 py-2 text-[13px]"
          >
            <Plus size={14} />
            Add Address
          </button>
        )}
      </div>

      {notice && (
        <div
          role={notice.ok ? "status" : "alert"}
          aria-live="polite"
          className={`mt-5 rounded-xl border px-4 py-3 text-[13px] ${
            notice.ok
              ? "border-[#24563e]/25 bg-[#24563e]/6 text-[#24563e]"
              : "border-[#8e2a2a]/25 bg-[#8e2a2a]/5 text-[#8e2a2a]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Add / Edit Form */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="mt-6 rounded-2xl border border-[#382418]/18 bg-[#faf6ee] p-5 sm:p-7"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#382418]/12 pb-4">
            <h3 className="font-serif text-[22px] font-medium text-[#382418]">
              {draft.id ? "Edit Delivery Address" : "Add Delivery Address"}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close address form"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#6f584a] hover:bg-[#e8dfcc] hover:text-[#382418]"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="addr-recipient"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
                >
                  Recipient full name
                </label>
                <input
                  id="addr-recipient"
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={draft.recipient_name}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      recipient_name: e.target.value,
                    }))
                  }
                  placeholder="Full name"
                  className="field-bhf"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-phone"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
                >
                  Kenya phone (M-Pesa / delivery)
                </label>
                <input
                  id="addr-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  minLength={5}
                  maxLength={30}
                  value={draft.phone}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="e.g. 0712 345 678"
                  className="field-bhf"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="addr-line1"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
              >
                Street, estate or building
              </label>
              <input
                id="addr-line1"
                type="text"
                required
                minLength={3}
                maxLength={200}
                value={draft.address_line_1}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    address_line_1: e.target.value,
                  }))
                }
                placeholder="e.g. Westlands Road, Mpaka Plaza"
                className="field-bhf"
              />
            </div>

            <div>
              <label
                htmlFor="addr-line2"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
              >
                Apartment, floor or landmark{" "}
                <span className="normal-case tracking-normal text-[#6f584a]">
                  (optional)
                </span>
              </label>
              <input
                id="addr-line2"
                type="text"
                maxLength={200}
                value={draft.address_line_2}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    address_line_2: e.target.value,
                  }))
                }
                placeholder="e.g. Suite 4B, near Sarit"
                className="field-bhf"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="addr-city"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
                >
                  Town / City
                </label>
                <input
                  id="addr-city"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={draft.city}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, city: e.target.value }))
                  }
                  placeholder="Nairobi"
                  className="field-bhf"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-region"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
                >
                  County / Region
                </label>
                <input
                  id="addr-region"
                  type="text"
                  maxLength={100}
                  value={draft.region}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, region: e.target.value }))
                  }
                  placeholder="Nairobi County"
                  className="field-bhf"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="addr-notes"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
              >
                Delivery notes{" "}
                <span className="normal-case tracking-normal text-[#6f584a]">
                  (optional)
                </span>
              </label>
              <textarea
                id="addr-notes"
                rows={2}
                maxLength={500}
                value={draft.delivery_instructions}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    delivery_instructions: e.target.value,
                  }))
                }
                placeholder="Gate code, preferred delivery window, or rider instructions..."
                className="field-bhf resize-y"
              />
            </div>

            <label
              htmlFor="addr-default"
              className="flex cursor-pointer items-center gap-2.5 pt-1 text-[13px] text-[#382418]"
            >
              <input
                id="addr-default"
                type="checkbox"
                checked={draft.is_default}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    is_default: e.target.checked,
                  }))
                }
                className="h-4 w-4 cursor-pointer rounded border-[#382418]/40 accent-[#382418]"
              />
              <span>Set as my default delivery address</span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="btn-cta text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Check size={14} />
                {isPending
                  ? "Saving..."
                  : draft.id
                    ? "Update Address"
                    : "Save Address"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                disabled={isPending}
                className="btn-secondary text-[13px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Address Cards */}
      {addresses.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => {
            const isDeleting = confirmDeleteId === addr.id;

            return (
              <article
                key={addr.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  addr.is_default
                    ? "border-[#382418]/35 bg-[#faf6ee]"
                    : "border-[#382418]/14 bg-[#faf6ee]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-serif text-[19px] leading-snug font-medium text-[#382418]">
                      {addr.recipient_name}
                    </p>
                    {addr.is_default && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e8dfcc] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#382418]">
                        <Star size={10} className="fill-[#382418]" />
                        Default
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-[13px] font-medium text-[#382418]/85">
                    {addr.phone}
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#6f584a]">
                    {addr.address_line_1}
                    {addr.address_line_2 ? `, ${addr.address_line_2}` : ""}
                  </p>
                  <p className="text-[13px] text-[#6f584a]">
                    {addr.city}
                    {addr.region ? `, ${addr.region}` : ""} · Kenya
                  </p>

                  {addr.delivery_instructions && (
                    <p className="mt-2.5 rounded-lg bg-[#e8dfcc]/60 px-3 py-2 text-[12px] leading-relaxed text-[#382418]/85">
                      {addr.delivery_instructions}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#382418]/10 pt-3.5 text-[12px]">
                  {!addr.is_default && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSetDefault(addr.id)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#382418]/18 bg-[#f2ebda] px-3 py-1 font-medium text-[#382418] transition-colors hover:bg-[#e8dfcc] disabled:opacity-60"
                    >
                      <Star size={12} />
                      Set Default
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEditForm(addr)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#382418]/14 px-3 py-1 font-medium text-[#382418] transition-colors hover:bg-[#e8dfcc] disabled:opacity-60"
                  >
                    <Pencil size={12} />
                    Edit
                  </button>

                  {isDeleting ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(addr.id)}
                        className="inline-flex min-h-9 items-center rounded-full bg-[#8e2a2a] px-3 py-1 font-medium text-white hover:opacity-90 disabled:opacity-60"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-9 items-center rounded-full px-2.5 py-1 text-[#6f584a] hover:text-[#382418]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setConfirmDeleteId(addr.id)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full px-2.5 py-1 font-medium text-[#6f584a] transition-colors hover:bg-[#8e2a2a]/8 hover:text-[#8e2a2a] disabled:opacity-60"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        !formOpen && (
          <div className="mt-6 rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
              <MapPin size={18} strokeWidth={1.6} />
            </div>
            <h3 className="mt-4 font-serif text-[22px] font-medium text-[#382418]">
              No saved delivery addresses yet.
            </h3>
            <p className="mt-1.5 max-w-md text-[14px] leading-relaxed text-[#6f584a]">
              Save your home, salon, or Nairobi pickup location once so checkout
              fills automatically every time you order.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={openAddForm}
                className="btn-cta text-[13px]"
              >
                <Plus size={14} />
                Add Delivery Address
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
