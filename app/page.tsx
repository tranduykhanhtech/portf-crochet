import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalogProducts } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/siteSettings";
import { CrochetShowcase } from "@/components/CrochetShowcase";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteSettings();
  const title = settings.seo?.title?.vi || "Portf Crochet — Thủ công từ sợi len";
  const description =
    settings.seo?.description?.vi ||
    "Trang con thuộc hệ sinh thái portf.io.vn — trưng bày sản phẩm len thủ công.";
  const ogImage = settings.seo?.ogImage || "/images/hero-crochet.jpg";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: "https://crochet.portf.io.vn",
      siteName: "Portf Crochet",
      locale: "vi_VN",
      type: "website",
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

async function ShowcaseLoader() {
  const [{ products }, { settings }] = await Promise.all([
    getCatalogProducts(),
    getSiteSettings(),
  ]);
  return <CrochetShowcase initialProducts={products} siteSettings={settings} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-svh place-items-center bg-[#faf6f1] text-sm text-[#655952]">
          Đang tải...
        </main>
      }
    >
      <ShowcaseLoader />
    </Suspense>
  );
}
