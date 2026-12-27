export const siteConfig = {
  brandName: "Portf Crochet",
  parentName: "Portf",
  parentUrl: "https://portf.io.vn",
  siteUrl: "https://crochet.portf.io.vn",
  domainLabel: "crochet.portf.io.vn",
  locationVi: "TP. Hồ Chí Minh, Việt Nam",
  locationEn: "Ho Chi Minh City, Vietnam",
  // Replace these placeholders with your real shop handles/numbers
  contact: {
    instagramHandle: "@dii.khnah",
    instagramUrl: "https://www.instagram.com/dii.khnah/",
    email: "contact@portf.io.vn",
  },
  legalLinks: [
    { href: "https://portf.io.vn/privacy-policy/", labelKey: "privacyPolicy" as const },
    { href: "https://portf.io.vn/customer-privacy-commitment/", labelKey: "privacyCommitment" as const },
    { href: "https://portf.io.vn/terms-of-service/", labelKey: "termsOfService" as const },
  ],
};

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "₫";
}

export function formatUsdApprox(amountVnd: number): string {
  const usd = Math.max(1, Math.round(amountVnd / 25000));
  return `~$${usd}`;
}

export function buildMailtoHref(subject: string, body: string, emailOverride?: string): string {
  const params = new URLSearchParams({ subject, body });
  return `mailto:${emailOverride || siteConfig.contact.email}?${params.toString()}`;
}
