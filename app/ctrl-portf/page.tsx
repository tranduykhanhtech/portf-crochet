import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalogProducts } from "@/lib/catalog";
import { defaultSiteSettings } from "@/lib/defaultSiteSettings";
import { seedProducts } from "@/lib/seedProducts";
import { getSiteSettings } from "@/lib/siteSettings";
import { AdminConsole } from "@/components/AdminConsole";

export const metadata: Metadata = {
  title: "Admin — Portf Crochet",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

async function AdminLoader() {
  const [{ products }, { settings }] = await Promise.all([
    getCatalogProducts(),
    getSiteSettings(),
  ]);
  return <AdminConsole initialProducts={products} initialSettings={settings} />;
}

export default function HiddenAdminPage() {
  return (
    <Suspense
      fallback={
        <AdminConsole
          initialProducts={seedProducts}
          initialSettings={defaultSiteSettings}
        />
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
