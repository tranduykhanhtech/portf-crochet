import { Suspense } from "react";
import { getCatalogProducts } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/siteSettings";
import { CrochetShowcase } from "@/components/CrochetShowcase";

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
        <main className="grid min-h-svh place-items-center bg-[#f7f5ef] text-sm text-[#5b5a54]">
          Đang tải...
        </main>
      }
    >
      <ShowcaseLoader />
    </Suspense>
  );
}
