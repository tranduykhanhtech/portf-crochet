"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Globe, Mail, Search } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { categoryLabels, copy, statusLabels } from "@/lib/i18n";
import { pickText, type SiteSettings } from "@/lib/defaultSiteSettings";
import {
  buildMailtoHref,
  formatUsdApprox,
  formatVnd,
  siteConfig,
} from "@/lib/siteConfig";
import type { CrochetProduct, ProductCategory } from "@/lib/types";
import {
  ArrowIcon,
  ArrowUpRightIcon,
  InstagramMark,
} from "./BrandIcons";
import { ProductModal } from "./ProductModal";
import { MaintenanceView } from "./MaintenanceView";

const categories: Array<ProductCategory | "all"> = [
  "all",
  "bags",
  "flowers",
  "amigurumi",
  "accessories",
  "custom",
];

const statusBadgeStyles: Record<CrochetProduct["status"], string> = {
  in_stock: "bg-[#f5d8c8] text-[#231b17] border-[#231b17]/15",
  made_to_order: "bg-[#231b17] text-white border-[#231b17]",
  custom_only: "bg-[#e6d7c8] text-[#231b17] border-[#231b17]/15",
  sold_out: "bg-white/90 text-[#655952] border-black/15",
};

interface CrochetShowcaseProps {
  initialProducts: CrochetProduct[];
  siteSettings: SiteSettings;
}

function MobileNavigation({
  activeSection,
  parentUrl,
}: {
  activeSection: string;
  parentUrl: string;
}) {
  const { locale, toggleLocale } = useLanguage();
  const t = copy[locale];
  const [isOpen, setIsOpen] = useState(false);

  const items = [
    { id: "top", label: locale === "vi" ? "Đầu" : "Top", href: "#top" },
    { id: "collection", label: locale === "vi" ? "Mẫu" : "Shop", href: "#collection" },
    { id: "about", label: locale === "vi" ? "Portf" : "Story", href: "#about" },
    { id: "care", label: locale === "vi" ? "Hỏi" : "Care", href: "#care" },
    { id: "contact", label: locale === "vi" ? "Nhắn" : "Chat", href: "#contact" },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-[60] size-14 lg:hidden">
      <nav
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
        className={`absolute bottom-[4.25rem] right-0 flex flex-col items-center gap-1.5 ${
          isOpen ? "" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={toggleLocale}
          className="flex size-12 cursor-pointer items-center justify-center rounded-full border border-[#231b17] bg-[#faf6f1] text-[0.65rem] font-semibold uppercase text-[#231b17] shadow-md transition-[transform,opacity] duration-200"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? "translate3d(0,0,0) scale(1)" : "translate3d(0,10px,0) scale(0.95)",
          }}
          tabIndex={isOpen ? 0 : -1}
          aria-label="Switch language"
        >
          {locale === "vi" ? "EN" : "VI"}
        </button>

        {items.map((item) => (
          <a
            key={item.id}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={`flex size-12 flex-col items-center justify-center rounded-full border text-[0.55rem] font-semibold shadow-md transition-[transform,opacity] duration-200 ${
              activeSection === item.id
                ? "border-[#231b17] bg-[#f5d8c8] text-[#231b17]"
                : "border-[#231b17] bg-[#231b17] text-white"
            }`}
            style={{
              opacity: isOpen ? 1 : 0,
              transform: isOpen ? "translate3d(0,0,0) scale(1)" : "translate3d(0,10px,0) scale(0.95)",
            }}
            tabIndex={isOpen ? 0 : -1}
          >
            {item.label}
          </a>
        ))}

        <a
          href={parentUrl}
          target="_blank"
          rel="noreferrer"
          className="flex size-12 items-center justify-center rounded-full border border-[#231b17] bg-[#e6d7c8] text-[0.5rem] font-semibold text-[#231b17] shadow-md transition-[transform,opacity] duration-200"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? "translate3d(0,0,0) scale(1)" : "translate3d(0,10px,0) scale(0.95)",
          }}
          tabIndex={isOpen ? 0 : -1}
          title={t.backToParent}
        >
          Portf↗
        </a>
      </nav>

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="relative z-10 grid size-14 cursor-pointer place-items-center rounded-full border-2 border-[#231b17] bg-[#f5d8c8] text-[#231b17] shadow-md"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close menu" : "Open menu"}
      >
        <span className="relative z-10 block h-4 w-5" aria-hidden="true">
          <span
            className={`absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ${
              isOpen ? "translate-y-[7px] rotate-45" : ""
            }`}
          />
          <span
            className={`absolute left-0 top-[7px] h-0.5 w-5 rounded-full bg-current transition-[transform,opacity] duration-200 ${
              isOpen ? "scale-x-0 opacity-0" : ""
            }`}
          />
          <span
            className={`absolute bottom-0 left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ${
              isOpen ? "-translate-y-[7px] -rotate-45" : ""
            }`}
          />
        </span>
      </button>
    </div>
  );
}

export function CrochetShowcase({ initialProducts, siteSettings }: CrochetShowcaseProps) {
  const { locale, toggleLocale } = useLanguage();
  const t = copy[locale];
  const s = siteSettings;

  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<CrochetProduct | null>(null);
  const [openCare, setOpenCare] = useState<string | null>(s.care.items[0]?.number ?? "01");
  const [activeSection, setActiveSection] = useState("top");
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Active section tracker & scroll-to-top visibility
  useEffect(() => {
    if (s.maintenance?.enabled) return;
    const sectionIds = ["top", "overview", "collection", "about", "care", "contact"];
    const updateActive = () => {
      const marker = window.scrollY + 130;
      let current = sectionIds[0];
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) current = id;
      });
      setActiveSection(current);
      setShowScrollTop(window.scrollY > window.innerHeight * 0.65);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [s.maintenance?.enabled]);

  // Scroll reveal observer mirroring portf.io.vn
  useEffect(() => {
    if (s.maintenance?.enabled) return;
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [s.maintenance?.enabled]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialProducts.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.title_vi.toLowerCase().includes(q) ||
        item.title_en.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.material_vi.toLowerCase().includes(q) ||
        item.material_en.toLowerCase().includes(q) ||
        item.summary_vi.toLowerCase().includes(q) ||
        item.summary_en.toLowerCase().includes(q)
      );
    });
  }, [initialProducts, activeCategory, searchQuery]);

  if (s.maintenance?.enabled) {
    return <MaintenanceView settings={s} />;
  }

  return (
    <main className="overflow-x-clip bg-[#faf6f1] text-[#231b17]">
      {s.announcement?.enabled && pickText(s.announcement.text, locale) && (
        <div className="bg-[#c46547] px-4 py-2 text-center text-xs font-medium text-white">
          <span>{pickText(s.announcement.text, locale)}</span>
          {pickText(s.announcement.ctaLabel, locale) && s.announcement.href && (
            <a
              href={s.announcement.href}
              className="ml-2.5 inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-0.5 text-[0.7rem] font-semibold text-white underline-offset-2 transition hover:bg-white/30"
            >
              {pickText(s.announcement.ctaLabel, locale)} →
            </a>
          )}
        </div>
      )}
      {/* Sticky Frosted Header matching portf.io.vn */}
      <header className="sticky inset-x-0 top-0 z-50 border-b border-black/10 bg-[#faf6f1]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-4 md:px-10 lg:px-16">
          <div className="flex shrink-0 items-center gap-3">
            <a href="#top" className="block" aria-label="Portf Crochet — Home">
              <Image
                src="/portf-crochet-logo.png"
                alt="Portf Crochet"
                width={162}
                height={60}
                priority
                className="h-10 w-auto md:h-11"
              />
            </a>
            <a
              href={s.contact.parentUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-full border border-black/12 bg-[#efe5da]/75 px-3 py-1 text-[0.68rem] font-medium text-[#655952] transition hover:border-[#231b17] hover:bg-[#231b17] hover:text-white xl:inline-flex"
              title={t.backToParent}
            >
              <span>portf.io.vn</span>
              <ArrowUpRightIcon className="size-3" />
            </a>
          </div>

          <nav
            className="hidden flex-1 items-center justify-center gap-5 px-4 text-[0.92rem] font-medium lg:flex xl:gap-6"
            aria-label="Main navigation"
          >
            <a
              href="#top"
              className={`nav-link ${activeSection === "top" ? "nav-link-active" : ""}`}
            >
              {t.nav.home}
            </a>
            <a
              href="#collection"
              className={`nav-link ${activeSection === "collection" ? "nav-link-active" : ""}`}
            >
              {t.nav.collection}
            </a>
            <a
              href="#about"
              className={`nav-link ${activeSection === "about" ? "nav-link-active" : ""}`}
            >
              {t.nav.about}
            </a>
            <a
              href="#care"
              className={`nav-link ${activeSection === "care" ? "nav-link-active" : ""}`}
            >
              {t.nav.care}
            </a>
            <a
              href="#contact"
              className={`nav-link ${activeSection === "contact" ? "nav-link-active" : ""}`}
            >
              {t.nav.contact}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black/15 bg-white/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#231b17] transition hover:border-[#231b17] hover:bg-[#efe5da]"
              aria-label="Toggle language VI / EN"
            >
              <Globe className="size-3.5" />
              <span>{locale === "vi" ? "VI" : "EN"}</span>
              <span className="text-black/30">|</span>
              <span className="text-black/45">{locale === "vi" ? "EN" : "VI"}</span>
            </button>

            <a
              href="#contact"
              className="primary-cta group hidden items-center gap-2 rounded-full border border-[#231b17] bg-[#231b17] px-5 py-2.5 text-sm font-medium text-white sm:inline-flex"
            >
              <span>{pickText(s.hero.headerCta, locale)}</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                <ArrowIcon />
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section mirroring portf.io.vn split layout */}
      <section
        id="top"
        className="mx-auto grid max-w-[1440px] items-center gap-8 px-6 pb-12 pt-10 md:px-10 lg:min-h-[calc(100svh-84px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:px-16 lg:py-6"
      >
        <div className="flex h-full flex-col justify-center">
          <div className="hero-enter hero-enter-1 mb-5 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em]">
            <span className="h-[1.5px] w-8 border-t-2 border-dashed border-[#c46547]" />
            <span className="text-[#c46547]">{pickText(s.hero.eyebrow, locale)}</span>
            <a
              href={s.contact.parentUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-black/15 bg-[#efe5da] px-2.5 py-0.5 text-[0.65rem] tracking-[0.06em] text-[#655952] transition hover:bg-[#231b17] hover:text-white"
            >
              by Portf ↗
            </a>
          </div>

          <h1 className="hero-enter hero-enter-2 max-w-[760px] text-[clamp(3rem,6.8vw,6.8rem)] font-medium leading-[0.94] tracking-[-0.055em]">
            {pickText(s.hero.titleLine1, locale)}
            <br />
            <span className="font-serif font-normal italic tracking-[-0.03em] text-[#655952]">
              {pickText(s.hero.titleLine2, locale)}
            </span>
          </h1>

          <div className="hero-enter hero-enter-3 mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-md text-base leading-7 text-[#655952]">
              {pickText(s.hero.description, locale)}
            </p>
            <a
              href="#collection"
              className="group flex shrink-0 items-center gap-3 border-b border-[#231b17] pb-2 text-sm font-semibold"
            >
              {pickText(s.hero.secondaryCta, locale)}
              <span className="transition-transform group-hover:translate-x-1">
                <ArrowIcon />
              </span>
            </a>
          </div>
        </div>

        <div className="hero-enter hero-enter-2 relative min-h-[380px] overflow-hidden rounded-[2rem] border border-[#c46547]/15 bg-[#efe5da] lg:h-[min(620px,calc(100svh-130px))] lg:min-h-0">
          <Image
            src={s.hero.imageUrl || "/images/hero-crochet.jpg"}
            alt={pickText(s.hero.imageTitle, locale)}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/65 via-black/25 to-transparent p-6 pt-28 text-white md:p-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-white/75">
                {pickText(s.hero.imageEyebrow, locale)}
              </p>
              <p className="mt-2 text-xl font-medium">{pickText(s.hero.imageTitle, locale)}</p>
            </div>
            <a
              href="#collection"
              aria-label={t.hero.imageAria}
              className="group grid size-12 shrink-0 place-items-center rounded-full bg-[#f5d8c8] text-[#231b17] transition hover:scale-105 hover:bg-white"
            >
              <span className="transition-transform group-hover:translate-x-1">
                <ArrowIcon />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Dark Overview Metrics Strip */}
      <section
        id="overview"
        className="scroll-mt-[80px] bg-[#231b17] px-6 py-20 text-white md:px-10 lg:px-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1440px]" data-reveal>
          <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:items-end">
            <p className="text-xs font-semibold uppercase tracking-[0.19em] text-white/50">
              {pickText(s.overview.eyebrow, locale)}
            </p>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="max-w-3xl text-4xl font-medium leading-[1.02] tracking-[-0.045em] md:text-6xl">
                {pickText(s.overview.titleLine1, locale)}{" "}
                <span className="font-serif font-normal italic text-white/55">
                  {pickText(s.overview.titleLine2, locale)}
                </span>
              </h2>
              <p className="max-w-xs text-sm leading-6 text-white/55">
                {pickText(s.overview.aside, locale)}
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 border-y border-white/15 md:grid-cols-4 md:divide-x md:divide-white/15">
            {s.overview.metrics.map((metric, index) => (
              <div
                key={`${metric.value}-${index}`}
                className={`py-8 pl-4 md:py-10 md:pl-7 ${
                  index > 1 ? "border-t border-white/15 md:border-t-0" : ""
                }`}
              >
                <p className="text-3xl font-medium tracking-[-0.04em] md:text-5xl">
                  {metric.value}
                </p>
                <p className="mt-2 text-xs text-white/55 md:text-sm">
                  {locale === "vi" ? metric.label_vi : metric.label_en}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Collection Section */}
      <section
        id="collection"
        className="scroll-mt-[80px] bg-[#efe5da] px-6 py-20 md:px-10 lg:px-16 lg:py-24"
      >
        <div className="mx-auto max-w-[1440px]" data-reveal>
          <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:items-end">
            <p className="text-xs font-semibold uppercase tracking-[0.19em]">
              {pickText(s.collection.eyebrow, locale)}
            </p>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="max-w-2xl text-4xl font-medium leading-[1.02] tracking-[-0.045em] md:text-6xl">
                {pickText(s.collection.titleLine1, locale)}{" "}
                <span className="font-serif font-normal italic">
                  {pickText(s.collection.titleLine2, locale)}
                </span>
              </h2>
              <p className="max-w-sm text-sm leading-6 text-[#6d5f57]">
                {pickText(s.collection.subtitle, locale)}
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-10 flex flex-col gap-4 border-y border-dashed border-[#231b17]/20 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition ${
                      isActive
                        ? "border-[#231b17] bg-[#231b17] text-white"
                        : "border-black/15 bg-[#faf6f1] text-[#231b17] hover:border-[#231b17]"
                    }`}
                  >
                    {categoryLabels[cat][locale]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#85766d]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.collection.searchPlaceholder}
                  className="w-full rounded-full border border-black/15 bg-[#faf6f1] py-2 pl-10 pr-4 text-xs text-[#231b17] placeholder:text-[#85766d] focus:border-[#231b17] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6d5f57]">
            <p>
              {t.collection.showingPrefix}{" "}
              <strong className="font-semibold text-[#231b17]">{filteredProducts.length}</strong>{" "}
              {t.collection.showingSuffix}
            </p>
          </div>

          {/* Product Grid */}
          {initialProducts.length === 0 ? (
            <div className="mt-10 rounded-[1.5rem] border border-dashed border-black/20 bg-[#faf6f1] px-6 py-16 text-center">
              <p className="text-lg font-medium">
                {locale === "vi"
                  ? "Bộ sưu tập đang được cập nhật"
                  : "Our collection is being updated"}
              </p>
              <p className="mt-2 text-sm text-[#6d5f57]">
                {locale === "vi"
                  ? "Nhắn trực tiếp qua Instagram hoặc Email bên dưới để hỏi các mẫu mới nhất nhé."
                  : "Message us on Instagram or Email below to see the latest handmade pieces."}
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-[1.5rem] border border-dashed border-black/20 bg-[#faf6f1] px-6 py-16 text-center">
              <p className="text-lg font-medium">{t.collection.emptyTitle}</p>
              <p className="mt-2 text-sm text-[#6d5f57]">{t.collection.emptyDesc}</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setSearchQuery("");
                }}
                className="mt-5 cursor-pointer rounded-full bg-[#231b17] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#f5d8c8] hover:text-[#231b17]"
              >
                {t.collection.resetFilter}
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const title = locale === "vi" ? product.title_vi : product.title_en;
                const summary = locale === "vi" ? product.summary_vi : product.summary_en;
                const priceNote = locale === "vi" ? product.price_note_vi : product.price_note_en;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-black/8 bg-[#faf6f1] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProduct(product)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedProduct(product);
                        }
                      }}
                      className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#e6d7c8]"
                    >
                      <Image
                        src={product.image_url}
                        alt={title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <span
                        className={`absolute left-3.5 top-3.5 rounded-full border px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.08em] ${statusBadgeStyles[product.status]}`}
                      >
                        {statusLabels[product.status][locale]}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#85766d]">
                          <span>{categoryLabels[product.category][locale]}</span>
                          <span>{product.code}</span>
                        </div>
                        <h3 className="mt-3 text-xl font-medium leading-snug tracking-[-0.025em]">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="cursor-pointer text-left hover:underline"
                          >
                            {title}
                          </button>
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#655952]">
                          {summary}
                        </p>
                      </div>

                      <div className="stitch-rule mt-5 flex items-center justify-between gap-3 pt-4">
                        <div>
                          <p className="text-base font-semibold tracking-[-0.015em]">
                            {product.price_vnd
                              ? formatVnd(product.price_vnd)
                              : priceNote || statusLabels[product.status][locale]}
                          </p>
                          {product.price_vnd && locale === "en" && (
                            <p className="text-[0.7rem] text-[#85766d]">
                              {formatUsdApprox(product.price_vnd)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#231b17] bg-transparent px-4 py-2 text-xs font-semibold text-[#231b17] transition group-hover:bg-[#231b17] group-hover:text-white"
                        >
                          <span>{t.collection.viewDetail}</span>
                          <ArrowIcon className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Story / Ecosystem Section linking clearly back to Portf */}
      <section
        id="about"
        className="scroll-mt-[80px] bg-[#231b17] px-6 py-20 text-white md:px-10 lg:px-16 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[0.7fr_1.3fr]" data-reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.19em] text-white/50">
            {pickText(s.about.eyebrow, locale)}
          </p>
          <div>
            <h2 className="max-w-4xl text-[clamp(2.2rem,4.6vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.045em]">
              {pickText(s.about.titleLine1, locale)}{" "}
              <span className="font-serif font-normal italic text-white/55">
                {pickText(s.about.titleLine2, locale)}
              </span>
            </h2>
            <div className="mt-10 grid gap-8 border-t border-white/15 pt-8 md:grid-cols-2">
              <p className="text-base leading-7 text-white/65">
                {pickText(s.about.body1, locale)}
              </p>
              <p className="text-base leading-7 text-white/65">
                {pickText(s.about.body2, locale)}
              </p>
            </div>
            <a
              href={s.contact.parentUrl}
              target="_blank"
              rel="noreferrer"
              className="group mt-8 inline-flex items-center gap-3 border-b border-white pb-2 text-sm font-semibold text-white transition hover:border-[#f5d8c8] hover:text-[#f5d8c8]"
            >
              <span>{pickText(s.about.backCta, locale)}</span>
              <ArrowUpRightIcon className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Care Guide & FAQ Accordion */}
      <section
        id="care"
        className="scroll-mt-[80px] bg-white px-6 py-20 md:px-10 lg:px-16 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1440px]" data-reveal>
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.19em]">
                {pickText(s.care.eyebrow, locale)}
              </p>
              <h2 className="mt-4 text-4xl font-medium tracking-[-0.045em] md:text-6xl">
                {pickText(s.care.title, locale)}
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[#6d5f57]">
              {pickText(s.care.subtitle, locale)}
            </p>
          </div>

          <div className="border-t border-black">
            {s.care.items.map((item) => {
              const isOpen = openCare === item.number;
              return (
                <article
                  key={item.number}
                  className="group border-b border-black/20 transition-colors md:hover:bg-[#faf6f1]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenCare((curr) => (curr === item.number ? null : item.number))}
                    className="grid w-full cursor-pointer gap-4 py-7 text-left md:grid-cols-[0.22fr_0.78fr_1fr] md:items-center"
                  >
                    <span className="text-xs text-[#85766d]">{item.number}</span>
                    <h3 className="text-xl font-medium tracking-[-0.025em] md:text-2xl">
                      {locale === "vi" ? item.title_vi : item.title_en}
                    </h3>
                    <span className="flex items-center justify-between gap-6">
                      <span className="max-w-lg text-sm leading-6 text-[#6d5f57]">
                        {locale === "vi" ? item.summary_vi : item.summary_en}
                      </span>
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-full border transition duration-300 ${
                          isOpen
                            ? "rotate-90 border-black bg-black text-white"
                            : "border-black/20 group-hover:border-black group-hover:bg-black group-hover:text-white"
                        }`}
                      >
                        <ArrowIcon className="size-4" />
                      </span>
                    </span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-7 text-sm leading-7 text-[#655952] md:ml-[22%]">
                        {locale === "vi" ? item.detail_vi : item.detail_en}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Band */}
      <section
        id="contact"
        className="relative scroll-mt-[80px] overflow-hidden bg-[#e6d7c8] px-6 py-20 md:px-10 lg:px-16 lg:py-24"
      >
        <div className="pointer-events-none absolute -right-24 -top-40 size-[32rem] rounded-full border border-black/10" />
        <div className="pointer-events-none absolute -right-5 -top-20 size-[22rem] rounded-full border border-black/10" />

        <div className="relative mx-auto w-full max-w-[1440px]" data-reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.19em]">
            {pickText(s.contactSection.eyebrow, locale)}
          </p>
          <h2 className="mt-6 max-w-4xl text-[clamp(2.6rem,6vw,6rem)] font-medium leading-[0.95] tracking-[-0.055em]">
            {pickText(s.contactSection.titleLine1, locale)}{" "}
            <span className="font-serif font-normal italic">
              {pickText(s.contactSection.titleLine2, locale)}
            </span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-[#655952]">
            {pickText(s.contactSection.subtitle, locale)}
          </p>

          <div className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">
            <a
              href={s.contact.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col justify-between rounded-[1.25rem] border border-[#231b17]/15 bg-[#faf6f1] p-6 transition hover:-translate-y-1 hover:bg-[#231b17] hover:text-white"
            >
              <div className="flex items-center justify-between">
                <InstagramMark className="size-6" />
                <ArrowUpRightIcon className="size-4 opacity-50 transition group-hover:opacity-100" />
              </div>
              <div className="mt-8">
                <p className="text-lg font-medium">Instagram</p>
                <p className="mt-1 text-xs text-[#6d5f57] group-hover:text-white/65">
                  {s.contact.instagramHandle} · {pickText(s.contactSection.instagramDesc, locale)}
                </p>
              </div>
            </a>

            <a
              href={buildMailtoHref("[Portf Crochet] Inquiry", "", s.contact.email)}
              className="group flex flex-col justify-between rounded-[1.25rem] border border-[#231b17]/15 bg-[#faf6f1] p-6 transition hover:-translate-y-1 hover:bg-[#231b17] hover:text-white"
            >
              <div className="flex items-center justify-between">
                <Mail className="size-6" />
                <ArrowUpRightIcon className="size-4 opacity-50 transition group-hover:opacity-100" />
              </div>
              <div className="mt-8">
                <p className="text-lg font-medium">Email</p>
                <p className="mt-1 text-xs text-[#6d5f57] group-hover:text-white/65">
                  {s.contact.email}
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Ecosystem Footer — clean, zero admin links */}
      <footer className="bg-[#231b17] text-white">
        <div className="mx-auto max-w-[1440px] px-6 py-12 md:px-10 lg:px-16">
          <div className="flex flex-col justify-between gap-10 border-b border-white/15 pb-12 md:flex-row">
            <div>
              <span className="inline-flex rounded-lg bg-[#faf6f1] px-2.5 py-2">
                <Image
                  src="/portf-crochet-logo.png"
                  alt="Portf Crochet"
                  width={135}
                  height={50}
                  className="h-10 w-auto"
                />
              </span>
              <p className="mt-4 max-w-xs text-sm leading-6 text-white/55">
                {pickText(s.footer.desc, locale)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3 sm:gap-12">
              <div className="flex flex-col items-start gap-3">
                <p className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/35">
                  {t.footer.colExplore}
                </p>
                <a className="text-white/70 transition hover:text-white" href="#collection">
                  {t.nav.collection}
                </a>
                <a className="text-white/70 transition hover:text-white" href="#about">
                  {t.nav.about}
                </a>
                <a className="text-white/70 transition hover:text-white" href="#care">
                  {t.nav.care}
                </a>
                <a className="text-white/70 transition hover:text-white" href="#contact">
                  {t.nav.contact}
                </a>
              </div>

              <div className="flex flex-col items-start gap-3">
                <p className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/35">
                  {t.footer.colEcosystem}
                </p>
                <a
                  href={s.contact.parentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-white/70 transition hover:text-[#f5d8c8]"
                >
                  {t.footer.parentSiteLabel}
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
                <span className="text-white/45">{t.footer.thisSiteLabel}</span>
              </div>

              <div className="flex flex-col items-start gap-3">
                <p className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/35">
                  {t.footer.colLegal}
                </p>
                {siteConfig.legalLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-white/70 transition hover:text-white"
                  >
                    {t.footer[link.labelKey]}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-6 text-xs text-white/40 sm:flex-row">
            <p>{pickText(s.footer.copyright, locale)}</p>
            <p>{pickText(s.footer.tagline, locale)}</p>
          </div>
        </div>
      </footer>

      <MobileNavigation activeSection={activeSection} parentUrl={s.contact.parentUrl} />

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="scroll-top-enter fixed bottom-6 right-6 z-40 hidden size-12 cursor-pointer place-items-center rounded-full border border-white/20 bg-[#231b17] text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#f5d8c8] hover:text-[#231b17] lg:grid"
          aria-label="Scroll to top"
        >
          <span className="-rotate-90">
            <ArrowIcon />
          </span>
        </button>
      )}

      <ProductModal
        product={selectedProduct}
        contact={s.contact}
        onClose={() => setSelectedProduct(null)}
      />
    </main>
  );
}
