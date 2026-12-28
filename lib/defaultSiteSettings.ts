import type { Locale } from "./types";

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface SiteMetric {
  value: string;
  label_vi: string;
  label_en: string;
}

export interface CareItem {
  number: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  detail_vi: string;
  detail_en: string;
}

export interface MaintenanceConfig {
  enabled: boolean;
  title: LocalizedText;
  message: LocalizedText;
  eta: LocalizedText;
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: LocalizedText;
  ctaLabel: LocalizedText;
  href: string;
}

export interface SeoConfig {
  title: LocalizedText;
  description: LocalizedText;
  ogImage: string;
}

export interface SiteSettings {
  maintenance: MaintenanceConfig;
  announcement: AnnouncementConfig;
  seo: SeoConfig;
  contact: {
    instagramHandle: string;
    instagramUrl: string;
    email: string;
    parentUrl: string;
    siteUrl: string;
    domainLabel: string;
  };
  hero: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    description: LocalizedText;
    secondaryCta: LocalizedText;
    headerCta: LocalizedText;
    imageUrl: string;
    imageEyebrow: LocalizedText;
    imageTitle: LocalizedText;
  };
  overview: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    aside: LocalizedText;
    metrics: SiteMetric[];
  };
  collection: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
  };
  about: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    body1: LocalizedText;
    body2: LocalizedText;
    backCta: LocalizedText;
  };
  care: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    items: CareItem[];
  };
  contactSection: {
    eyebrow: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
    instagramDesc: LocalizedText;
    emailDesc: LocalizedText;
  };
  footer: {
    desc: LocalizedText;
    copyright: LocalizedText;
    tagline: LocalizedText;
  };
}

export const defaultSiteSettings: SiteSettings = {
  maintenance: {
    enabled: false,
    title: {
      vi: "Portf Crochet đang tạm nghỉ bảo trì.",
      en: "Portf Crochet is taking a short break.",
    },
    message: {
      vi: "Tụi mình đang cập nhật thêm mẫu len mới và tối ưu trải nghiệm xem sản phẩm. Bạn vẫn có thể nhắn trực tiếp qua Instagram hoặc Email bên dưới nhé!",
      en: "We are refreshing new handmade pieces and polishing the showcase. You can still reach us directly via Instagram or Email below!",
    },
    eta: {
      vi: "Sẽ quay lại sớm nhất có thể",
      en: "Back online shortly",
    },
  },
  announcement: {
    enabled: false,
    text: {
      vi: "Đang nhận đặt trước các mẫu hoa len & quà tặng thủ công.",
      en: "Now accepting pre-orders for handmade crochet flowers & gifts.",
    },
    ctaLabel: { vi: "Xem ngay", en: "View" },
    href: "#collection",
  },
  seo: {
    title: {
      vi: "Portf Crochet — Thủ công từ sợi len",
      en: "Portf Crochet — Handmade Crochet Studio",
    },
    description: {
      vi: "Trưng bày túi len, hoa len, thú bông amigurumi và phụ kiện thủ công thuộc hệ sinh thái Portf.",
      en: "Handmade crochet bags, flowers, amigurumi, and gifts inside the Portf ecosystem.",
    },
    ogImage: "/images/hero-crochet.jpg",
  },
  contact: {
    instagramHandle: "@dii.khnah",
    instagramUrl: "https://www.instagram.com/dii.khnah/",
    email: "contact@portf.io.vn",
    parentUrl: "https://portf.io.vn",
    siteUrl: "https://crochet.portf.io.vn",
    domainLabel: "crochet.portf.io.vn",
  },
  hero: {
    eyebrow: {
      vi: "Một góc thủ công thuộc Portf",
      en: "A handmade corner of Portf",
    },
    titleLine1: {
      vi: "Đan từng mũi nhỏ.",
      en: "Stitched by hand.",
    },
    titleLine2: {
      vi: "Gói trọn yêu thương.",
      en: "Made to be kept.",
    },
    description: {
      vi: "Portf Crochet trưng bày túi len, hoa len, thú bông amigurumi và phụ kiện thủ công — có sẵn để rước ngay hoặc nhận móc riêng theo ý bạn qua Instagram & Email.",
      en: "Portf Crochet showcases handmade bags, crochet flowers, amigurumi plushies, and everyday accessories—ready to claim or crafted to order via Instagram and Email.",
    },
    secondaryCta: {
      vi: "Xem bộ sưu tập",
      en: "Browse collection",
    },
    headerCta: {
      vi: "Đặt làm riêng",
      en: "Custom order",
    },
    imageUrl: "/images/hero-crochet.jpg",
    imageEyebrow: {
      vi: "Thủ công từ TP. Hồ Chí Minh",
      en: "Handcrafted in Ho Chi Minh City",
    },
    imageTitle: {
      vi: "Sợi cotton mềm · Hoàn thiện bằng tay",
      en: "Soft cotton yarn · Finished stitch by stitch",
    },
  },
  overview: {
    eyebrow: {
      vi: "Tổng quan",
      en: "Overview",
    },
    titleLine1: {
      vi: "Móc bằng tay.",
      en: "Slow-made craft.",
    },
    titleLine2: {
      vi: "Làm để giữ lâu.",
      en: "Built to last.",
    },
    aside: {
      vi: "Thuộc hệ sinh thái sáng tạo của Portf — bắt đầu từ niềm yêu thích thủ công tối giản, mỗi món đồ đều được hoàn thiện chậm rãi và tỉ mỉ.",
      en: "Part of the Portf creative ecosystem—rooted in minimal design, thoughtful materials, and small-batch handmade pieces.",
    },
    metrics: [
      { value: "100%", label_vi: "móc tay thủ công", label_en: "handmade crochet" },
      { value: "04+", label_vi: "nhóm sản phẩm sẵn", label_en: "ready categories" },
      { value: "Custom", label_vi: "làm theo ý tưởng riêng", label_en: "made to your brief" },
      { value: "HCMC", label_vi: "thực hiện tại Việt Nam", label_en: "crafted in Vietnam" },
    ],
  },
  collection: {
    eyebrow: {
      vi: "01 — Bộ sưu tập",
      en: "01 — Collection",
    },
    titleLine1: {
      vi: "Sẵn hàng &",
      en: "Ready pieces &",
    },
    titleLine2: {
      vi: "nhận đặt móc.",
      en: "custom slots.",
    },
    subtitle: {
      vi: "Chọn mẫu bạn thích để xem chi tiết kích thước, chất liệu và nhắn shop giữ hàng hoặc tùy chỉnh màu sắc.",
      en: "Tap any piece to inspect yarn details, dimensions, and lead time—then reach out directly to reserve or customize colors.",
    },
  },
  about: {
    eyebrow: {
      vi: "02 — Về dự án con",
      en: "02 — Sub-project story",
    },
    titleLine1: {
      vi: "Một nhánh sáng tạo",
      en: "A tactile branch of",
    },
    titleLine2: {
      vi: "nuôi dưỡng hệ sinh thái Portf.",
      en: "the Portf ecosystem.",
    },
    body1: {
      vi: "Portf Crochet tạo thêm cơ hội việc làm thủ công linh hoạt cho các bạn sinh viên và chia sẻ lợi nhuận minh bạch với từng người trực tiếp làm nên sản phẩm.",
      en: "Portf Crochet creates flexible handmade work for students and shares profits fairly with everyone behind each stitched piece.",
    },
    body2: {
      vi: "Một phần doanh thu được trích ra để duy trì máy chủ cho các dự án cộng đồng và tiếp tục phát triển portf.io.vn — giữ cho không gian số luôn mở và độc lập.",
      en: "A portion of every order goes toward maintaining servers for community projects and continuing to develop portf.io.vn—keeping the ecosystem open and independent.",
    },
    backCta: {
      vi: "Khám phá trang mẹ portf.io.vn",
      en: "Visit parent site portf.io.vn",
    },
  },
  care: {
    eyebrow: {
      vi: "03 — Hướng dẫn & Hỏi đáp",
      en: "03 — Care & FAQ",
    },
    title: {
      vi: "Chăm sóc sản phẩm len.",
      en: "Keeping your pieces lovely.",
    },
    subtitle: {
      vi: "Vài lưu ý nhỏ giúp túi, hoa len và thú bông giữ phom bền đẹp theo năm tháng.",
      en: "Simple care tips so bags, flowers, and plushies hold their shape over time.",
    },
    items: [
      {
        number: "01",
        title_vi: "Cách giặt túi & phụ kiện len",
        title_en: "Washing bags & accessories",
        summary_vi: "Ưu tiên giặt tay nhẹ nhàng bằng nước mát và xà phòng dịu nhẹ.",
        summary_en: "Hand wash gently in cool water with mild detergent.",
        detail_vi:
          "Không vắt xoắn mạnh để tránh giãn sợi. Ấn nhẹ nước thừa bằng khăn khô rồi phơi phẳng nơi râm mát, tránh nắng gắt trực tiếp.",
        detail_en:
          "Avoid wringing or twisting the fibers. Press out excess water in a clean towel and dry flat in the shade.",
      },
      {
        number: "02",
        title_vi: "Bảo quản hoa len & thú bông",
        title_en: "Caring for flowers & plushies",
        summary_vi: "Tránh ẩm mốc và phủi bụi bằng cọ mềm hoặc lăn bụi nhẹ.",
        summary_en: "Keep dry and gently dust with a soft brush or lint roller.",
        detail_vi:
          "Hoa len có thân kẽm mềm nên có thể uốn lại cánh bất cứ lúc nào. Đặt ở góc khô ráo sẽ giữ màu tươi rất lâu.",
        detail_en:
          "Crochet flowers have flexible wire stems you can reshape anytime. Stored out of harsh sunlight, colors stay bright for years.",
      },
      {
        number: "03",
        title_vi: "Thời gian đặt móc & giao hàng",
        title_en: "Lead times & shipping",
        summary_vi: "Hàng sẵn giao 1–2 ngày; hàng custom từ 4–10 ngày tùy mẫu.",
        summary_en: "In-stock items ship in 1–2 days; custom pieces take 4–10 days.",
        detail_vi:
          "Nội thành TP.HCM nhận nhanh trong ngày với mẫu có sẵn. Các tỉnh thành khác gửi chuyển phát tiêu chuẩn 2–4 ngày làm việc.",
        detail_en:
          "Same-day courier is available within Ho Chi Minh City for ready items. Nationwide delivery takes 2–4 business days.",
      },
    ],
  },
  contactSection: {
    eyebrow: {
      vi: "Sẵn sàng lắng nghe bạn",
      en: "Always happy to chat",
    },
    titleLine1: {
      vi: "Chọn một món xinh.",
      en: "Claim a ready piece.",
    },
    titleLine2: {
      vi: "Hoặc đặt làm riêng.",
      en: "Or dream up your own.",
    },
    subtitle: {
      vi: "Nhắn cho Portf Crochet qua kênh bạn quen dùng nhất:",
      en: "Reach Portf Crochet on the channel you use most:",
    },
    instagramDesc: { vi: "Xem thêm hình & reels", en: "More shots & reels" },
    emailDesc: { vi: "Hợp tác & đặt số lượng lớn", en: "Collabs & bulk orders" },
  },
  footer: {
    desc: {
      vi: "Trang con trưng bày & nhận đặt sản phẩm len thủ công thuộc hệ sinh thái Portf tại TP. Hồ Chí Minh.",
      en: "A handmade crochet showcase and custom studio inside the Portf ecosystem, crafted in Ho Chi Minh City.",
    },
    copyright: {
      vi: "© 2026 Portf Crochet · Thuộc hệ sinh thái portf.io.vn",
      en: "© 2026 Portf Crochet · Part of portf.io.vn",
    },
    tagline: {
      vi: "Thủ công · Tối giản · Có chọn lọc",
      en: "Handmade · Minimal · Small-batch",
    },
  },
};

export function pickText(text: LocalizedText | undefined, locale: Locale, fallback = ""): string {
  if (!text) return fallback;
  return (locale === "vi" ? text.vi : text.en) || text.vi || text.en || fallback;
}

export function mergeSiteSettings(partial?: Partial<SiteSettings> | null): SiteSettings {
  if (!partial) return defaultSiteSettings;
  return {
    maintenance: {
      enabled: Boolean(partial.maintenance?.enabled),
      title: partial.maintenance?.title ?? defaultSiteSettings.maintenance.title,
      message: partial.maintenance?.message ?? defaultSiteSettings.maintenance.message,
      eta: partial.maintenance?.eta ?? defaultSiteSettings.maintenance.eta,
    },
    announcement: {
      enabled: Boolean(partial.announcement?.enabled),
      text: partial.announcement?.text ?? defaultSiteSettings.announcement.text,
      ctaLabel: partial.announcement?.ctaLabel ?? defaultSiteSettings.announcement.ctaLabel,
      href: partial.announcement?.href ?? defaultSiteSettings.announcement.href,
    },
    seo: {
      title: partial.seo?.title ?? defaultSiteSettings.seo.title,
      description: partial.seo?.description ?? defaultSiteSettings.seo.description,
      ogImage: partial.seo?.ogImage ?? defaultSiteSettings.seo.ogImage,
    },
    contact: { ...defaultSiteSettings.contact, ...(partial.contact ?? {}) },
    hero: { ...defaultSiteSettings.hero, ...(partial.hero ?? {}) },
    overview: {
      ...defaultSiteSettings.overview,
      ...(partial.overview ?? {}),
      metrics:
        Array.isArray(partial.overview?.metrics) && partial.overview.metrics.length > 0
          ? partial.overview.metrics
          : defaultSiteSettings.overview.metrics,
    },
    collection: { ...defaultSiteSettings.collection, ...(partial.collection ?? {}) },
    about: { ...defaultSiteSettings.about, ...(partial.about ?? {}) },
    care: {
      ...defaultSiteSettings.care,
      ...(partial.care ?? {}),
      items:
        Array.isArray(partial.care?.items) && partial.care.items.length > 0
          ? partial.care.items
          : defaultSiteSettings.care.items,
    },
    contactSection: {
      ...defaultSiteSettings.contactSection,
      ...(partial.contactSection ?? {}),
    },
    footer: { ...defaultSiteSettings.footer, ...(partial.footer ?? {}) },
  };
}
