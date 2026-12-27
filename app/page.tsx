import { Suspense } from "react";
import { getCatalogProducts } from "@/lib/catalog";
import { defaultSiteSettings } from "@/lib/defaultSiteSettings";
import { seedProducts } from "@/lib/seedProducts";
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
        <CrochetShowcase
          initialProducts={seedProducts}
          siteSettings={defaultSiteSettings}
        />
      }
    >
      <ShowcaseLoader />
    </Suspense>
  );
}
