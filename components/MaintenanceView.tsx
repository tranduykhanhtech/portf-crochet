"use client";

import Image from "next/image";
import { Globe, Mail } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { pickText, type SiteSettings } from "@/lib/defaultSiteSettings";
import { buildMailtoHref } from "@/lib/siteConfig";
import { ArrowUpRightIcon, InstagramMark } from "./BrandIcons";

export function MaintenanceView({ settings }: { settings: SiteSettings }) {
  const { locale, toggleLocale } = useLanguage();
  const m = settings.maintenance;

  return (
    <main className="grid min-h-svh place-items-center bg-[#231b17] px-6 py-12 text-[#faf6f1]">
      <div className="w-full max-w-xl rounded-[2rem] border border-white/12 bg-white/[0.04] p-8 backdrop-blur md:p-12">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex rounded-xl bg-[#faf6f1] px-3 py-2">
            <Image
              src="/portf-crochet-logo.png"
              alt="Portf Crochet"
              width={118}
              height={44}
              className="h-8 w-auto"
            />
          </span>
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold uppercase text-white/80 hover:border-[#f5d8c8] hover:text-[#f5d8c8]"
          >
            <Globe className="size-3.5" />
            {locale.toUpperCase()}
          </button>
        </div>

        <p className="mt-10 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#f5d8c8]">
          <span className="h-[1.5px] w-7 border-t-2 border-dashed border-[#c46547]" />
          {pickText(m.eta, locale)}
        </p>

        <h1 className="mt-4 text-3xl font-medium leading-tight tracking-[-0.035em] md:text-5xl">
          {pickText(m.title, locale)}
        </h1>

        <p className="mt-4 text-sm leading-7 text-white/70">
          {pickText(m.message, locale)}
        </p>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-white/12 pt-6">
          <a
            href={settings.contact.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#f5d8c8] px-5 py-2.5 text-xs font-semibold text-[#231b17] transition hover:bg-white"
          >
            <InstagramMark className="size-4" />
            Instagram ({settings.contact.instagramHandle})
          </a>
          <a
            href={buildMailtoHref("[Portf Crochet] Inquiry", "", settings.contact.email)}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-[#f5d8c8] hover:text-[#f5d8c8]"
          >
            <Mail className="size-4" />
            {settings.contact.email}
          </a>
        </div>

        <a
          href={settings.contact.parentUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/50 transition hover:text-white"
        >
          portf.io.vn <ArrowUpRightIcon className="size-3" />
        </a>
      </div>
    </main>
  );
}
