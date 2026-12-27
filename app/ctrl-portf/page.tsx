import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalogProducts } from "@/lib/catalog";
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
        <main className="grid min-h-svh place-items-center bg-[#f7f5ef] text-sm text-[#5b5a54]">
          Đang tải dữ liệu...
        </main>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
