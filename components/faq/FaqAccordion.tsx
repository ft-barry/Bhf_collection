"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { EASE_OUT } from "@/components/ui/MotionPrimitives";
import { SITE_CONTACT } from "@/lib/site-config";

type FaqItem = {
  id: string;
  category: string;
  question: string;
  answer: string[];
  links?: Array<{ label: string; href: string; external?: boolean }>;
};

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "authenticity",
    category: "Authenticity & Sourcing",
    question: "Are all BHF Collection products 100% authentic?",
    answer: [
      "Yes. Every item in our catalogue is sourced directly through verified authentic channels—never counterfeits, grey-market imitations, or testers.",
      "Our edit brings together USA and Canada makeup icons (including Milani, L'Oréal, Beauty Creations, L.A. Girl, and CoverGirl), melanin-rich African complexion houses (Josephine's Collection and Avour Beauty), skincare essentials, and authentic Perfect Line Swiss 2-in-1 Lace Wig Grid & Knot Concealer plus lace care.",
    ],
    links: [{ label: "Browse the Shop", href: "/shop" }],
  },
  {
    id: "delivery",
    category: "Delivery",
    question: "How does Nairobi & nationwide Kenya delivery work?",
    answer: [
      "We dispatch orders from Nairobi across Nairobi County and to towns nationwide across Kenya.",
      "As soon as you place your order on the website, your selected items and shades are reserved from live inventory. Please provide an accurate street/estate address, landmark, and reachable Kenyan phone number at checkout so our team and courier partners can coordinate handoff smoothly.",
    ],
    links: [{ label: "Delivery & Handoff Terms", href: "/policies/terms" }],
  },
  {
    id: "payments",
    category: "Payments & Currency",
    question: "Which payment methods do you accept, and what currency are prices in?",
    answer: [
      "All product prices, wholesale tiers, and checkout totals are strictly in Kenyan Shillings (KES)—never USD or hidden foreign-currency conversions.",
      "We support M-Pesa as well as Visa and Mastercard payments in KES. Your authoritative order total is confirmed under your BHF order number at checkout.",
    ],
  },
  {
    id: "wholesale-vs-mix-match",
    category: "Wholesale & Bulk Pricing",
    question:
      "How does the 3+ Mix-and-Match Wholesale Rate differ from an approved Salon Wholesale Hub account?",
    answer: [
      "3+ Mix-and-Match Wholesale Rate (Open to Everyone): Any retail shopper can add 3 or more pieces of the same eligible product—mixing any shades or variants of that product—and our bag and checkout automatically unlock that product's wholesale KES unit price.",
      "Approved Salon Wholesale Hub Account: Designed for makeup artists, hairstylists, salons, and resellers who restock regularly. Once approved via our Wholesale Hub, your account unlocks trade pricing across eligible wholesale lines and dedicated restocking support without needing to hit 3 pieces on every single SKU.",
    ],
    links: [
      { label: "Apply for Salon Wholesale Hub", href: "/wholesale" },
      { label: "Shop All Products", href: "/shop" },
    ],
  },
  {
    id: "returns-damaged",
    category: "Returns & Order Support",
    question:
      "What is your 7-day return policy, and what if an item arrives damaged or wrong?",
    answer: [
      `Unopened, unused, factory-sealed items in original undamaged packaging may be returned or exchanged within ${SITE_CONTACT.returnWindowDays} days of delivery. For hygiene and safety reasons, opened, swatched, or unsealed makeup, skincare, and lip products—and cut, bleached, installed, or worn lace wigs—cannot be returned or refunded.`,
      `If your parcel arrives damaged, leaked, or with an incorrect item or shade, report it within 48 hours of delivery with clear photo proof via email (${SITE_CONTACT.email}), WhatsApp (${SITE_CONTACT.phone}), or our Contact page so we can arrange a prompt replacement or KES refund.`,
    ],
    links: [
      {
        label: `Read ${SITE_CONTACT.returnWindowDays}-Day Returns Policy`,
        href: "/policies/returns",
      },
      { label: "Contact Support", href: "/contact" },
    ],
  },
];

export default function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <div className="space-y-3.5">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-trigger-${item.id}`;

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-[#382418]/12 bg-[#faf6ee] transition-colors"
          >
            <button
              id={buttonId}
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="pressable flex min-h-14 w-full items-start justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-6"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  0{index + 1} · {item.category}
                </p>
                <h2 className="mt-1.5 font-serif text-[21px] leading-snug font-medium text-[#382418] sm:text-[24px]">
                  {item.question}
                </h2>
              </div>

              <span
                className={`mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#382418]/14 bg-[#f2ebda] text-[#382418] transition-transform duration-200 ease-out ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              >
                <ChevronDown size={16} strokeWidth={1.7} />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-[#382418]/10 px-5 pt-4 pb-6 sm:px-7 sm:pb-7">
                    <div className="space-y-3 text-[15px] leading-relaxed text-[#6f584a]">
                      {item.answer.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>

                    {item.links && item.links.length > 0 && (
                      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                        {item.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            className="link-underline text-[13px]"
                          >
                            {link.label}
                            <ArrowRight size={13} />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
