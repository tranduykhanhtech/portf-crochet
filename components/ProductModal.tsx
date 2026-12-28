"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Copy, Mail, X } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { categoryLabels, copy, statusLabels } from "@/lib/i18n";
import {
  buildMailtoHref,
  formatUsdApprox,
  formatVnd,
  siteConfig,
} from "@/lib/siteConfig";
import type { SiteSettings } from "@/lib/defaultSiteSettings";
import type { CrochetProduct } from "@/lib/types";
import { InstagramMark } from "./BrandIcons";

interface ProductModalProps {
  product: CrochetProduct | null;
  contact?: SiteSettings["contact"];
  onClose: () => void;
}

const statusStyles: Record<CrochetProduct["status"], string> = {
  in_stock: "bg-[#f5d8c8] text-[#231b17] border-[#231b17]/15",
  made_to_order: "bg-[#231b17] text-white border-[#231b17]",
  custom_only: "bg-[#e6d7c8] text-[#231b17] border-[#231b17]/15",
  sold_out: "bg-black/10 text-[#655952] border-black/10",
};

export function ProductModal({
  product,
  contact,
  onClose,
}: ProductModalProps) {
  const activeContact = contact ?? siteConfig.contact;
  const { locale } = useLanguage();
  const t = copy[locale];
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copied = product ? copiedId === product.id : false;

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const title = locale === "vi" ? product.title_vi : product.title_en;
  const description = locale === "vi" ? product.description_vi : product.description_en;
  const material = locale === "vi" ? product.material_vi : product.material_en;
  const size = locale === "vi" ? product.size_vi : product.size_en;
  const leadTime = locale === "vi" ? product.lead_time_vi : product.lead_time_en;
  const priceNote = locale === "vi" ? product.price_note_vi : product.price_note_en;
  const orderMessage = t.productModal.prefillTemplate(title, product.code);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopiedId(product.id);
      setTimeout(() => setCopiedId((curr) => (curr === product.id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="modal-enter relative max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-[1.75rem] border border-black/10 bg-[#faf6f1] text-[#231b17] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.productModal.close}
          className="absolute right-4 top-4 z-10 grid size-10 cursor-pointer place-items-center rounded-full border border-black/15 bg-[#faf6f1]/90 text-[#231b17] backdrop-blur transition hover:bg-[#231b17] hover:text-white"
        >
          <X className="size-4" />
        </button>

        <div className="grid md:grid-cols-[0.95fr_1.05fr]">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe5da] md:aspect-auto md:min-h-[460px]">
            <Image
              src={product.image_url}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover"
            />
            <span
              className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.08em] ${statusStyles[product.status]}`}
            >
              {statusLabels[product.status][locale]}
            </span>
          </div>

          <div className="flex flex-col justify-between p-6 md:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 pr-10 text-xs font-semibold uppercase tracking-[0.14em] text-[#85766d]">
                <span>{categoryLabels[product.category][locale]}</span>
                <span>·</span>
                <span>
                  {t.productModal.code}: {product.code}
                </span>
              </div>

              <h3 className="mt-3 text-2xl font-medium leading-tight tracking-[-0.035em] md:text-3xl">
                {title}
              </h3>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <p className="text-xl font-semibold tracking-[-0.02em]">
                  {product.price_vnd
                    ? formatVnd(product.price_vnd)
                    : priceNote || statusLabels[product.status][locale]}
                </p>
                {product.price_vnd && (
                  <span className="text-xs text-[#85766d]">
                    {priceNote ? priceNote : locale === "en" ? formatUsdApprox(product.price_vnd) : ""}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-6 text-[#655952]">{description}</p>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-black/10 py-4 text-xs">
                <div>
                  <dt className="uppercase tracking-[0.12em] text-[#85766d]">
                    {t.productModal.material}
                  </dt>
                  <dd className="mt-1 font-medium text-[#231b17]">{material}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.12em] text-[#85766d]">
                    {t.productModal.size}
                  </dt>
                  <dd className="mt-1 font-medium text-[#231b17]">{size}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="uppercase tracking-[0.12em] text-[#85766d]">
                    {t.productModal.leadTime}
                  </dt>
                  <dd className="mt-1 font-medium text-[#231b17]">{leadTime}</dd>
                </div>
              </dl>

              {product.colors.length > 0 && (
                <div className="mt-4">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#85766d]">
                    {t.productModal.colors}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {product.colors.map((color) => (
                      <span
                        key={color}
                        className="rounded-full border border-black/15 bg-white px-3 py-1 text-xs text-[#231b17]"
                      >
                        {color}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-black/10 pt-5">
              <p className="text-sm font-semibold">{t.productModal.orderTitle}</p>
              <p className="mt-1 text-xs text-[#6d5f57]">{t.productModal.orderHint}</p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <a
                  href={activeContact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#231b17] bg-[#231b17] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#f5d8c8] hover:text-[#231b17]"
                >
                  <InstagramMark className="size-4" />
                  Instagram
                </a>
                <a
                  href={buildMailtoHref(
                    `[Portf Crochet] ${product.code} — ${title}`,
                    orderMessage,
                    activeContact.email
                  )}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#231b17]/20 bg-white px-4 py-2.5 text-xs font-medium text-[#231b17] transition hover:border-[#231b17] hover:bg-[#efe5da]"
                >
                  <Mail className="size-4" />
                  Email
                </a>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-black/25 bg-transparent px-4 py-2 text-xs font-medium text-[#655952] transition hover:border-black hover:text-[#231b17]"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? t.productModal.copied : t.productModal.copyMessage}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
