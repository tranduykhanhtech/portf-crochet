import type { Metadata } from "next";
import { Be_Vietnam_Pro, Playfair_Display } from "next/font/google";
import { LanguageProvider } from "@/lib/language";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://crochet.portf.io.vn"),
  title: "Portf Crochet — Thủ công từ sợi len | A Portf Sub-project",
  description:
    "Trang con thuộc hệ sinh thái portf.io.vn — trưng bày và nhận móc len thủ công: túi xách, hoa len, thú bông amigurumi, phụ kiện và đặt làm theo yêu cầu.",
  icons: {
    icon: "/portf-crochet-icon.png",
    apple: "/portf-crochet-icon.png",
  },
  openGraph: {
    title: "Portf Crochet — Handmade Crochet Studio",
    description:
      "Handmade bags, crochet flowers, amigurumi, and custom gifts inside the Portf ecosystem.",
    url: "https://crochet.portf.io.vn",
    siteName: "Portf Crochet",
    locale: "vi_VN",
    type: "website",
    images: [{ url: "/images/hero-crochet.jpg", alt: "Portf Crochet handmade studio" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-clip bg-[#faf6f1] text-[#231b17] font-sans">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
