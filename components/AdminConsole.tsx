"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  Edit3,
  ExternalLink,
  HelpCircle,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Package,
  PanelBottom,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  type CareItem,
  type LocalizedText,
  type SiteSettings,
} from "@/lib/defaultSiteSettings";
import { categoryLabels, statusLabels } from "@/lib/i18n";
import { formatVnd } from "@/lib/siteConfig";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type {
  CrochetProduct,
  CrochetSampleRequest,
  ProductCategory,
  ProductStatus,
} from "@/lib/types";

const PRESET_IMAGES = [
  "/images/hero-crochet.jpg",
  "/images/product-tote.jpg",
  "/images/product-wallet.jpg",
  "/images/product-flowers.jpg",
  "/images/product-amigurumi.jpg",
  "/images/product-accessories.jpg",
  "/images/product-bucket-hat.jpg",
];

type AdminSection =
  | "hero"
  | "overview"
  | "collection_header"
  | "about"
  | "care"
  | "footer"
  | "products"
  | "contact"
  | "samples";

interface NavItem {
  id: AdminSection;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "content" | "store";
}

interface AdminConsoleProps {
  initialProducts: CrochetProduct[];
  initialSettings: SiteSettings;
}

const emptyProductForm = {
  id: "",
  code: "PC-NEW-01",
  category: "bags" as ProductCategory,
  status: "in_stock" as ProductStatus,
  title_vi: "",
  title_en: "",
  summary_vi: "",
  summary_en: "",
  description_vi: "",
  description_en: "",
  price_vnd: "",
  price_note_vi: "",
  price_note_en: "",
  material_vi: "Sợi cotton thủ công",
  material_en: "Handmade cotton yarn",
  size_vi: "Theo mẫu",
  size_en: "Standard",
  lead_time_vi: "Có sẵn · Giao 1–2 ngày",
  lead_time_en: "In stock · Ships in 1–2 days",
  colors: "Kem, Xanh sage",
  image_url: "/images/product-tote.jpg",
  sort_order: "10",
  featured: true,
};

function FieldLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-[#5b5a54]">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-black/15 bg-[#f7f5ef] px-3.5 py-2 text-sm text-[#11110f] focus:border-[#11110f] focus:outline-none";

function BilingualInputs({
  label,
  value,
  multiline,
  onChange,
}: {
  label: string;
  value: LocalizedText;
  multiline?: boolean;
  onChange: (next: LocalizedText) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <FieldLabel label={`${label} (VI)`}>
        {multiline ? (
          <textarea
            rows={2}
            value={value.vi}
            onChange={(e) => onChange({ ...value, vi: e.target.value })}
            className={inputCls}
          />
        ) : (
          <input
            type="text"
            value={value.vi}
            onChange={(e) => onChange({ ...value, vi: e.target.value })}
            className={inputCls}
          />
        )}
      </FieldLabel>
      <FieldLabel label={`${label} (EN)`}>
        {multiline ? (
          <textarea
            rows={2}
            value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className={inputCls}
          />
        ) : (
          <input
            type="text"
            value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className={inputCls}
          />
        )}
      </FieldLabel>
    </div>
  );
}

export function AdminConsole({ initialProducts, initialSettings }: AdminConsoleProps) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<AdminSection>("hero");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [products, setProducts] = useState<CrochetProduct[]>(initialProducts);
  const [samples, setSamples] = useState<CrochetSampleRequest[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Product editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [productForm, setProductForm] = useState(emptyProductForm);

  const navItems: NavItem[] = [
    {
      id: "hero",
      label: "Hero (Mở đầu)",
      desc: "Chỉnh tiêu đề, mô tả, nút CTA và ảnh bìa đầu trang.",
      icon: Sparkles,
      group: "content",
    },
    {
      id: "overview",
      label: "Tổng quan",
      desc: "Chỉnh tiêu đề khối đen và 4 con số nổi bật.",
      icon: BarChart3,
      group: "content",
    },
    {
      id: "collection_header",
      label: "Tiêu đề bộ sưu tập",
      desc: "Chỉnh nhãn, tiêu đề và mô tả ngắn của mục 01.",
      icon: LayoutGrid,
      group: "content",
    },
    {
      id: "about",
      label: "Câu chuyện",
      desc: "Chỉnh nội dung mục 02 về sứ mệnh & dự án con.",
      icon: BookOpen,
      group: "content",
    },
    {
      id: "care",
      label: "Hướng dẫn & FAQ",
      desc: "Thêm, sửa hoặc xóa các câu hỏi thường gặp ở mục 03.",
      icon: HelpCircle,
      group: "content",
    },
    {
      id: "footer",
      label: "Chân trang",
      desc: "Chỉnh mô tả, bản quyền và tagline ở cuối trang.",
      icon: PanelBottom,
      group: "content",
    },
    {
      id: "products",
      label: `Sản phẩm (${products.length})`,
      desc: "Thêm mới, chỉnh sửa chi tiết, đổi trạng thái hoặc xóa mẫu.",
      icon: Package,
      group: "store",
    },
    {
      id: "contact",
      label: "Liên hệ & MXH",
      desc: "Quản lý Instagram, Email, link trang mẹ và tiêu đề khu vực Liên hệ.",
      icon: Phone,
      group: "store",
    },
    {
      id: "samples",
      label: `Mẫu khách gửi (${samples.length})`,
      desc: "Xem danh sách yêu cầu và cập nhật trạng thái xử lý.",
      icon: BookmarkCheck,
      group: "store",
    },
  ];

  const currentNav = navItems.find((item) => item.id === activeTab) ?? navItems[0];
  const isSettingsTab =
    activeTab === "hero" ||
    activeTab === "overview" ||
    activeTab === "collection_header" ||
    activeTab === "about" ||
    activeTab === "care" ||
    activeTab === "footer" ||
    activeTab === "contact";

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) {
      queueMicrotask(() => setAuthReady(true));
      return;
    }

    client.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthReady(true);
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const authHeaders = useCallback((): Record<string, string> => {
    if (!session?.access_token) return {};
    return { Authorization: `Bearer ${session.access_token}` };
  }, [session]);

  const fetchSamples = useCallback(async () => {
    if (!session?.access_token) return;
    try {
      const res = await fetch("/api/samples", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.samples)) setSamples(data.samples);
    } catch {
      // Ignore quietly
    }
  }, [session]);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products)) setProducts(data.products);
    } catch {
      // Ignore quietly
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    queueMicrotask(() => {
      void fetchSamples();
    });
  }, [session, fetchSamples]);

  const switchTab = (next: AdminSection) => {
    setActiveTab(next);
    setSidebarOpen(false);
    setNotice(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabaseBrowserClient();
    if (!client) {
      setAuthError("Hệ thống đăng nhập chưa sẵn sàng.");
      return;
    }

    setAuthLoading(true);
    setAuthError(null);
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setAuthLoading(false);

    if (error || !data.session) {
      setAuthError("Email hoặc mật khẩu chưa đúng. Vui lòng thử lại.");
      return;
    }

    setSession(data.session);
    setPassword("");
  };

  const handleLogout = async () => {
    const client = getSupabaseBrowserClient();
    if (client) await client.auth.signOut();
    setSession(null);
    setSamples([]);
  };

  const uploadImageFile = async (file: File, onUrl: (url: string) => void) => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    setUploading(true);
    setNotice(null);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `media/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await client.storage
        .from("crochet-media")
        .upload(filePath, file, { upsert: true });
      if (error) throw error;
      const { data } = client.storage.from("crochet-media").getPublicUrl(filePath);
      onUrl(data.publicUrl);
      setNotice({ kind: "ok", text: "Đã tải ảnh lên thành công!" });
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof Error ? err.message : "Chưa tải được ảnh lên.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lưu thất bại");
      router.refresh();
      setNotice({ kind: "ok", text: "Đã lưu & xuất bản thay đổi!" });
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof Error ? err.message : "Chưa lưu được thay đổi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const openCreateProduct = () => {
    setProductForm(emptyProductForm);
    setEditorOpen(true);
  };

  const openEditProduct = (p: CrochetProduct) => {
    setProductForm({
      id: p.id,
      code: p.code,
      category: p.category,
      status: p.status,
      title_vi: p.title_vi,
      title_en: p.title_en,
      summary_vi: p.summary_vi,
      summary_en: p.summary_en,
      description_vi: p.description_vi,
      description_en: p.description_en,
      price_vnd: p.price_vnd ? String(p.price_vnd) : "",
      price_note_vi: p.price_note_vi || "",
      price_note_en: p.price_note_en || "",
      material_vi: p.material_vi,
      material_en: p.material_en,
      size_vi: p.size_vi,
      size_en: p.size_en,
      lead_time_vi: p.lead_time_vi,
      lead_time_en: p.lead_time_en,
      colors: p.colors.join(", "),
      image_url: p.image_url,
      sort_order: String(p.sort_order ?? 10),
      featured: p.featured,
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);

    const isEditing = Boolean(productForm.id);
    const method = isEditing ? "PATCH" : "POST";

    const payload = {
      ...(isEditing ? { id: productForm.id } : {}),
      code: productForm.code.trim(),
      category: productForm.category,
      status: productForm.status,
      title_vi: productForm.title_vi.trim(),
      title_en: productForm.title_en.trim() || productForm.title_vi.trim(),
      summary_vi: productForm.summary_vi.trim(),
      summary_en: productForm.summary_en.trim() || productForm.summary_vi.trim(),
      description_vi: productForm.description_vi.trim() || productForm.summary_vi.trim(),
      description_en:
        productForm.description_en.trim() ||
        productForm.summary_en.trim() ||
        productForm.summary_vi.trim(),
      price_vnd: productForm.price_vnd ? Number(productForm.price_vnd) : null,
      price_note_vi: productForm.price_note_vi.trim() || null,
      price_note_en: productForm.price_note_en.trim() || null,
      material_vi: productForm.material_vi.trim(),
      material_en: productForm.material_en.trim(),
      size_vi: productForm.size_vi.trim(),
      size_en: productForm.size_en.trim(),
      lead_time_vi: productForm.lead_time_vi.trim(),
      lead_time_en: productForm.lead_time_en.trim(),
      colors: productForm.colors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      image_url: productForm.image_url.trim() || "/images/product-tote.jpg",
      sort_order: Number(productForm.sort_order) || 10,
      featured: productForm.featured,
    };

    try {
      const res = await fetch("/api/products", {
        method,
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lưu sản phẩm thất bại");

      await refreshProducts();
      router.refresh();
      setEditorOpen(false);
      setNotice({
        kind: "ok",
        text: isEditing ? "Đã cập nhật sản phẩm!" : "Đã thêm sản phẩm mới!",
      });
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof Error ? err.message : "Chưa lưu được sản phẩm.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (id: string, nextStatus: ProductStatus) => {
    setNotice(null);
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cập nhật thất bại");
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p)));
      router.refresh();
      setNotice({ kind: "ok", text: "Đã cập nhật trạng thái." });
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof Error ? err.message : "Cập nhật thất bại.",
      });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa sản phẩm này?")) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xóa thất bại");
      setProducts((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
      setNotice({ kind: "ok", text: "Đã xóa sản phẩm." });
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof Error ? err.message : "Xóa thất bại.",
      });
    }
  };

  const handleSampleStatus = async (
    id: string,
    nextStatus: "new" | "reviewed" | "quoted" | "done"
  ) => {
    setNotice(null);
    try {
      const res = await fetch("/api/samples", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cập nhật thất bại");
      setSamples((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof Error ? err.message : "Cập nhật thất bại.",
      });
    }
  };

  if (!authReady) {
    return (
      <main className="grid min-h-svh place-items-center bg-[#f7f5ef] text-sm text-[#5b5a54]">
        Đang kiểm tra phiên đăng nhập...
      </main>
    );
  }

  // LOGIN GATE
  if (!session) {
    return (
      <main className="grid min-h-svh place-items-center bg-[#11110f] px-6 text-white">
        <div className="w-full max-w-md rounded-[1.75rem] border border-white/15 bg-[#191916] p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-[#f2ff5a] text-[#11110f]">
              <Lock className="size-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-[-0.02em]">Quản trị nội dung</h1>
              <p className="text-xs text-white/50">Portf Crochet · Khu vực riêng tư</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-white/70">Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@portf.io.vn"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f2ff5a] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-white/70">Mật khẩu</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#f2ff5a] focus:outline-none"
              />
            </label>

            {authError && (
              <p className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full cursor-pointer rounded-full bg-[#f2ff5a] px-6 py-3 text-sm font-semibold text-[#11110f] transition hover:bg-white disabled:opacity-60"
            >
              {authLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link href="/" className="text-xs text-white/50 transition hover:text-white">
              ← Quay về trang chủ
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const contentMenu = navItems.filter((item) => item.group === "content");
  const storeMenu = navItems.filter((item) => item.group === "store");

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex rounded-lg bg-[#f7f5ef] px-2 py-1">
              <Image
                src="/portf-crochet-logo.png"
                alt="Portf Crochet"
                width={98}
                height={36}
                className="h-7 w-auto"
              />
            </span>
            <span className="rounded-full bg-[#f2ff5a] px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-[#11110f]">
              Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="grid size-8 cursor-pointer place-items-center rounded-full border border-white/15 text-white/70 lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-6 px-3 py-5" aria-label="Admin menu">
          <div>
            <p className="mb-2 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/35">
              Nội dung trang
            </p>
            <div className="space-y-1">
              {contentMenu.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                      active
                        ? "bg-[#f2ff5a] text-[#11110f]"
                        : "text-white/70 hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/35">
              Cửa hàng & Khách hàng
            </p>
            <div className="space-y-1">
              {storeMenu.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                      active
                        ? "bg-[#f2ff5a] text-[#11110f]"
                        : "text-white/70 hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="space-y-2 border-t border-white/10 p-4">
        <p className="truncate px-2 text-[0.68rem] text-white/45">{session.user.email}</p>
        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/10"
        >
          Xem trang web
          <ExternalLink className="size-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-transparent px-3 py-2 text-xs font-medium text-white/75 transition hover:border-red-400/50 hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="size-3.5" />
          Đăng xuất
        </button>
      </div>
    </div>
  );

  // AUTHENTICATED SIDEBAR WORKSPACE
  return (
    <div className="flex min-h-svh bg-[#f7f5ef] text-[#11110f]">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 bg-[#11110f] text-white lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 max-w-[82vw] bg-[#11110f] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Focused Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 bg-[#f7f5ef]/95 px-6 py-4 backdrop-blur-xl md:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-black/15 bg-white lg:hidden"
              aria-label="Mở menu"
            >
              <Menu className="size-4" />
            </button>
            <div>
              <h1 className="text-lg font-semibold tracking-[-0.02em] md:text-xl">
                {currentNav.label}
              </h1>
              <p className="text-xs text-[#66645e]">{currentNav.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isSettingsTab && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveSettings}
                className="primary-cta inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#11110f] bg-[#11110f] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
              >
                <Save className="size-3.5" />
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            )}

            {activeTab === "products" && (
              <button
                type="button"
                onClick={openCreateProduct}
                className="primary-cta inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#11110f] bg-[#11110f] px-5 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="size-3.5" />
                Thêm sản phẩm
              </button>
            )}

            {activeTab === "samples" && (
              <button
                type="button"
                onClick={() => void fetchSamples()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-[#11110f]"
              >
                <RefreshCw className="size-3.5" />
                Làm mới
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-8 md:px-10">
          {notice && (
            <div
              className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                notice.kind === "err"
                  ? "border-red-300 bg-red-50 text-red-700"
                  : "border-[#11110f]/20 bg-[#f2ff5a]/65 text-[#11110f]"
              }`}
            >
              {notice.kind === "ok" && <CheckCircle2 className="size-4 shrink-0" />}
              {notice.text}
            </div>
          )}

          {/* SINGLE TASK 1: HERO */}
          {activeTab === "hero" && (
            <section className="space-y-4 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <BilingualInputs
                label="Nhãn nhỏ (Eyebrow)"
                value={settings.hero.eyebrow}
                onChange={(eyebrow) =>
                  setSettings({ ...settings, hero: { ...settings.hero, eyebrow } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 1"
                value={settings.hero.titleLine1}
                onChange={(titleLine1) =>
                  setSettings({ ...settings, hero: { ...settings.hero, titleLine1 } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 2 (in nghiêng)"
                value={settings.hero.titleLine2}
                onChange={(titleLine2) =>
                  setSettings({ ...settings, hero: { ...settings.hero, titleLine2 } })
                }
              />
              <BilingualInputs
                label="Mô tả ngắn"
                multiline
                value={settings.hero.description}
                onChange={(description) =>
                  setSettings({ ...settings, hero: { ...settings.hero, description } })
                }
              />
              <BilingualInputs
                label="Nút CTA Header"
                value={settings.hero.headerCta}
                onChange={(headerCta) =>
                  setSettings({ ...settings, hero: { ...settings.hero, headerCta } })
                }
              />
              <BilingualInputs
                label="Link phụ dưới Hero"
                value={settings.hero.secondaryCta}
                onChange={(secondaryCta) =>
                  setSettings({ ...settings, hero: { ...settings.hero, secondaryCta } })
                }
              />
              <BilingualInputs
                label="Chú thích nhỏ trên ảnh Hero"
                value={settings.hero.imageEyebrow}
                onChange={(imageEyebrow) =>
                  setSettings({ ...settings, hero: { ...settings.hero, imageEyebrow } })
                }
              />
              <BilingualInputs
                label="Tiêu đề trên ảnh Hero"
                value={settings.hero.imageTitle}
                onChange={(imageTitle) =>
                  setSettings({ ...settings, hero: { ...settings.hero, imageTitle } })
                }
              />
              <div className="border-t border-black/10 pt-4">
                <span className="text-xs font-medium text-[#5b5a54]">Ảnh Hero</span>
                <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#e9e4d8]">
                    <Image
                      src={settings.hero.imageUrl || "/images/hero-crochet.jpg"}
                      alt="Hero preview"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={settings.hero.imageUrl}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            hero: { ...settings.hero, imageUrl: e.target.value },
                          })
                        }
                        className={`${inputCls} min-w-[200px] flex-1`}
                      />
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/20 bg-[#e9e4d8] px-4 py-2 text-xs font-medium hover:bg-[#11110f] hover:text-white">
                        <Upload className="size-3.5" />
                        {uploading ? "Đang tải..." : "Tải ảnh mới"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void uploadImageFile(file, (url) =>
                                setSettings((prev) => ({
                                  ...prev,
                                  hero: { ...prev.hero, imageUrl: url },
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SINGLE TASK 2: OVERVIEW */}
          {activeTab === "overview" && (
            <section className="space-y-5 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <BilingualInputs
                label="Eyebrow"
                value={settings.overview.eyebrow}
                onChange={(eyebrow) =>
                  setSettings({ ...settings, overview: { ...settings.overview, eyebrow } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 1"
                value={settings.overview.titleLine1}
                onChange={(titleLine1) =>
                  setSettings({ ...settings, overview: { ...settings.overview, titleLine1 } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 2 (in nghiêng)"
                value={settings.overview.titleLine2}
                onChange={(titleLine2) =>
                  setSettings({ ...settings, overview: { ...settings.overview, titleLine2 } })
                }
              />
              <BilingualInputs
                label="Đoạn mô tả bên phải"
                multiline
                value={settings.overview.aside}
                onChange={(aside) =>
                  setSettings({ ...settings, overview: { ...settings.overview, aside } })
                }
              />
              <div className="border-t border-black/10 pt-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#77756c]">
                  4 chỉ số nổi bật
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {settings.overview.metrics.map((metric, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-xl border border-black/10 bg-[#f7f5ef] p-4"
                    >
                      <input
                        value={metric.value}
                        onChange={(e) => {
                          const next = [...settings.overview.metrics];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setSettings({
                            ...settings,
                            overview: { ...settings.overview, metrics: next },
                          });
                        }}
                        className="w-full rounded-lg border border-black/15 bg-white px-3 py-1.5 text-sm font-semibold"
                        placeholder="100%"
                      />
                      <input
                        value={metric.label_vi}
                        onChange={(e) => {
                          const next = [...settings.overview.metrics];
                          next[idx] = { ...next[idx], label_vi: e.target.value };
                          setSettings({
                            ...settings,
                            overview: { ...settings.overview, metrics: next },
                          });
                        }}
                        className="w-full rounded-lg border border-black/10 bg-white px-3 py-1.5 text-xs"
                        placeholder="Nhãn VI"
                      />
                      <input
                        value={metric.label_en}
                        onChange={(e) => {
                          const next = [...settings.overview.metrics];
                          next[idx] = { ...next[idx], label_en: e.target.value };
                          setSettings({
                            ...settings,
                            overview: { ...settings.overview, metrics: next },
                          });
                        }}
                        className="w-full rounded-lg border border-black/10 bg-white px-3 py-1.5 text-xs"
                        placeholder="Label EN"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SINGLE TASK 3: COLLECTION HEADER */}
          {activeTab === "collection_header" && (
            <section className="space-y-4 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <BilingualInputs
                label="Eyebrow"
                value={settings.collection.eyebrow}
                onChange={(eyebrow) =>
                  setSettings({ ...settings, collection: { ...settings.collection, eyebrow } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 1"
                value={settings.collection.titleLine1}
                onChange={(titleLine1) =>
                  setSettings({ ...settings, collection: { ...settings.collection, titleLine1 } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 2 (in nghiêng)"
                value={settings.collection.titleLine2}
                onChange={(titleLine2) =>
                  setSettings({ ...settings, collection: { ...settings.collection, titleLine2 } })
                }
              />
              <BilingualInputs
                label="Mô tả phụ"
                multiline
                value={settings.collection.subtitle}
                onChange={(subtitle) =>
                  setSettings({ ...settings, collection: { ...settings.collection, subtitle } })
                }
              />
            </section>
          )}

          {/* SINGLE TASK 4: ABOUT / STORY */}
          {activeTab === "about" && (
            <section className="space-y-4 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <BilingualInputs
                label="Eyebrow"
                value={settings.about.eyebrow}
                onChange={(eyebrow) =>
                  setSettings({ ...settings, about: { ...settings.about, eyebrow } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 1"
                value={settings.about.titleLine1}
                onChange={(titleLine1) =>
                  setSettings({ ...settings, about: { ...settings.about, titleLine1 } })
                }
              />
              <BilingualInputs
                label="Tiêu đề dòng 2 (in nghiêng)"
                value={settings.about.titleLine2}
                onChange={(titleLine2) =>
                  setSettings({ ...settings, about: { ...settings.about, titleLine2 } })
                }
              />
              <BilingualInputs
                label="Đoạn 1"
                multiline
                value={settings.about.body1}
                onChange={(body1) =>
                  setSettings({ ...settings, about: { ...settings.about, body1 } })
                }
              />
              <BilingualInputs
                label="Đoạn 2"
                multiline
                value={settings.about.body2}
                onChange={(body2) =>
                  setSettings({ ...settings, about: { ...settings.about, body2 } })
                }
              />
              <BilingualInputs
                label="Nhãn link về trang mẹ"
                value={settings.about.backCta}
                onChange={(backCta) =>
                  setSettings({ ...settings, about: { ...settings.about, backCta } })
                }
              />
            </section>
          )}

          {/* SINGLE TASK 5: CARE & FAQ */}
          {activeTab === "care" && (
            <section className="space-y-5 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <BilingualInputs
                label="Eyebrow"
                value={settings.care.eyebrow}
                onChange={(eyebrow) =>
                  setSettings({ ...settings, care: { ...settings.care, eyebrow } })
                }
              />
              <BilingualInputs
                label="Tiêu đề"
                value={settings.care.title}
                onChange={(title) =>
                  setSettings({ ...settings, care: { ...settings.care, title } })
                }
              />
              <BilingualInputs
                label="Phụ đề"
                value={settings.care.subtitle}
                onChange={(subtitle) =>
                  setSettings({ ...settings, care: { ...settings.care, subtitle } })
                }
              />

              <div className="border-t border-black/10 pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#77756c]">
                    Danh sách câu hỏi ({settings.care.items.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const num = String(settings.care.items.length + 1).padStart(2, "0");
                      const newItem: CareItem = {
                        number: num,
                        title_vi: "Câu hỏi mới",
                        title_en: "New question",
                        summary_vi: "Tóm tắt ngắn",
                        summary_en: "Short summary",
                        detail_vi: "Nội dung chi tiết...",
                        detail_en: "Detailed answer...",
                      };
                      setSettings({
                        ...settings,
                        care: { ...settings.care, items: [...settings.care.items, newItem] },
                      });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#11110f] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#f2ff5a]"
                  >
                    <Plus className="size-3.5" /> Thêm mục
                  </button>
                </div>

                <div className="space-y-4">
                  {settings.care.items.map((item, idx) => (
                    <div
                      key={`${item.number}-${idx}`}
                      className="space-y-3 rounded-2xl border border-black/10 bg-[#f7f5ef] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#77756c]">
                          Mục {item.number}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = settings.care.items
                              .filter((_, i) => i !== idx)
                              .map((it, i) => ({
                                ...it,
                                number: String(i + 1).padStart(2, "0"),
                              }));
                            setSettings({ ...settings, care: { ...settings.care, items: next } });
                          }}
                          className="cursor-pointer text-xs text-red-600 hover:underline"
                        >
                          Xóa mục
                        </button>
                      </div>
                      <BilingualInputs
                        label="Tiêu đề"
                        value={{ vi: item.title_vi, en: item.title_en }}
                        onChange={(v) => {
                          const next = [...settings.care.items];
                          next[idx] = { ...next[idx], title_vi: v.vi, title_en: v.en };
                          setSettings({ ...settings, care: { ...settings.care, items: next } });
                        }}
                      />
                      <BilingualInputs
                        label="Tóm tắt"
                        value={{ vi: item.summary_vi, en: item.summary_en }}
                        onChange={(v) => {
                          const next = [...settings.care.items];
                          next[idx] = { ...next[idx], summary_vi: v.vi, summary_en: v.en };
                          setSettings({ ...settings, care: { ...settings.care, items: next } });
                        }}
                      />
                      <BilingualInputs
                        label="Chi tiết"
                        multiline
                        value={{ vi: item.detail_vi, en: item.detail_en }}
                        onChange={(v) => {
                          const next = [...settings.care.items];
                          next[idx] = { ...next[idx], detail_vi: v.vi, detail_en: v.en };
                          setSettings({ ...settings, care: { ...settings.care, items: next } });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SINGLE TASK 6: FOOTER */}
          {activeTab === "footer" && (
            <section className="space-y-4 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <BilingualInputs
                label="Mô tả ngắn"
                multiline
                value={settings.footer.desc}
                onChange={(desc) =>
                  setSettings({ ...settings, footer: { ...settings.footer, desc } })
                }
              />
              <BilingualInputs
                label="Copyright"
                value={settings.footer.copyright}
                onChange={(copyright) =>
                  setSettings({ ...settings, footer: { ...settings.footer, copyright } })
                }
              />
              <BilingualInputs
                label="Tagline"
                value={settings.footer.tagline}
                onChange={(tagline) =>
                  setSettings({ ...settings, footer: { ...settings.footer, tagline } })
                }
              />
            </section>
          )}

          {/* SINGLE TASK 7: PRODUCTS */}
          {activeTab === "products" && (
            products.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-black/20 bg-white px-6 py-16 text-center">
                <p className="text-base font-semibold">Chưa có sản phẩm nào</p>
                <p className="mt-2 text-xs text-[#66645e]">
                  Nhấn nút bên dưới để thêm sản phẩm thật đầu tiên vào hệ thống.
                </p>
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={openCreateProduct}
                    className="primary-cta inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#11110f] bg-[#11110f] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="size-3.5" /> Thêm sản phẩm mới
                  </button>
                </div>
              </div>
            ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-black/10 bg-white p-4"
                >
                  <div className="flex gap-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[#e9e4d8]">
                      <Image
                        src={p.image_url}
                        alt={p.title_vi}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#77756c]">
                        {p.code} · {categoryLabels[p.category].vi}
                      </p>
                      <h3 className="mt-1 truncate text-sm font-semibold">{p.title_vi}</h3>
                      <p className="mt-0.5 text-xs text-[#5b5a54]">
                        {p.price_vnd ? formatVnd(p.price_vnd) : p.price_note_vi || "Báo giá riêng"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-black/10 pt-3">
                    <select
                      value={p.status}
                      onChange={(e) => handleQuickStatus(p.id, e.target.value as ProductStatus)}
                      className="rounded-full border border-black/15 bg-[#f7f5ef] px-2.5 py-1 text-[0.7rem] font-medium"
                    >
                      {(
                        ["in_stock", "made_to_order", "custom_only", "sold_out"] as ProductStatus[]
                      ).map((st) => (
                        <option key={st} value={st}>
                          {statusLabels[st].vi}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/15 px-3 py-1 text-[0.7rem] font-medium hover:bg-[#11110f] hover:text-white"
                      >
                        <Edit3 className="size-3" /> Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="grid size-7 cursor-pointer place-items-center rounded-full border border-black/10 text-[#77756c] hover:border-red-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Xóa"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            )
          )}

          {/* SINGLE TASK 8: CONTACT & SOCIAL */}
          {activeTab === "contact" && (
            <section className="space-y-6 rounded-[1.5rem] border border-black/10 bg-white p-6 md:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <FieldLabel label="Instagram handle (@...)">
                  <input
                    value={settings.contact.instagramHandle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, instagramHandle: e.target.value },
                      })
                    }
                    className={inputCls}
                  />
                </FieldLabel>
                <FieldLabel label="Link Instagram">
                  <input
                    value={settings.contact.instagramUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, instagramUrl: e.target.value },
                      })
                    }
                    className={inputCls}
                  />
                </FieldLabel>
                <FieldLabel label="Email liên hệ">
                  <input
                    type="email"
                    value={settings.contact.email}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, email: e.target.value },
                      })
                    }
                    className={inputCls}
                  />
                </FieldLabel>
                <FieldLabel label="Trang mẹ (URL)">
                  <input
                    value={settings.contact.parentUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: { ...settings.contact, parentUrl: e.target.value },
                      })
                    }
                    className={inputCls}
                  />
                </FieldLabel>
              </div>

              <div className="space-y-4 border-t border-black/10 pt-6">
                <BilingualInputs
                  label="Eyebrow"
                  value={settings.contactSection.eyebrow}
                  onChange={(eyebrow) =>
                    setSettings({
                      ...settings,
                      contactSection: { ...settings.contactSection, eyebrow },
                    })
                  }
                />
                <BilingualInputs
                  label="Tiêu đề dòng 1"
                  value={settings.contactSection.titleLine1}
                  onChange={(titleLine1) =>
                    setSettings({
                      ...settings,
                      contactSection: { ...settings.contactSection, titleLine1 },
                    })
                  }
                />
                <BilingualInputs
                  label="Tiêu đề dòng 2 (in nghiêng)"
                  value={settings.contactSection.titleLine2}
                  onChange={(titleLine2) =>
                    setSettings({
                      ...settings,
                      contactSection: { ...settings.contactSection, titleLine2 },
                    })
                  }
                />
                <BilingualInputs
                  label="Phụ đề"
                  value={settings.contactSection.subtitle}
                  onChange={(subtitle) =>
                    setSettings({
                      ...settings,
                      contactSection: { ...settings.contactSection, subtitle },
                    })
                  }
                />
                <BilingualInputs
                  label="Mô tả Instagram"
                  value={settings.contactSection.instagramDesc}
                  onChange={(instagramDesc) =>
                    setSettings({
                      ...settings,
                      contactSection: { ...settings.contactSection, instagramDesc },
                    })
                  }
                />
                <BilingualInputs
                  label="Mô tả Email"
                  value={settings.contactSection.emailDesc}
                  onChange={(emailDesc) =>
                    setSettings({
                      ...settings,
                      contactSection: { ...settings.contactSection, emailDesc },
                    })
                  }
                />
              </div>
            </section>
          )}

          {/* SINGLE TASK 9: SAMPLES */}
          {activeTab === "samples" && (
            <div className="space-y-3">
              {samples.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/20 bg-white px-6 py-16 text-center text-sm text-[#66645e]">
                  Chưa có mẫu yêu cầu nào được gửi.
                </div>
              ) : (
                samples.map((sample) => (
                  <article
                    key={sample.id || sample.sample_title}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-black/10 bg-white p-5 md:flex-row md:items-center"
                  >
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#77756c]">
                        {sample.contact_channel} · {sample.category}
                      </p>
                      <h3 className="mt-1 text-base font-semibold">{sample.sample_title}</h3>
                      <p className="mt-1 text-xs text-[#5b5a54]">
                        {sample.customer_name} — {sample.contact_value}
                        {sample.preferred_colors ? ` · ${sample.preferred_colors}` : ""}
                      </p>
                      {sample.notes && <p className="mt-1 text-xs text-[#66645e]">{sample.notes}</p>}
                    </div>
                    {sample.id && (
                      <select
                        value={sample.status || "new"}
                        onChange={(e) =>
                          handleSampleStatus(
                            sample.id!,
                            e.target.value as "new" | "reviewed" | "quoted" | "done"
                          )
                        }
                        className="w-fit rounded-full border border-[#11110f]/15 bg-[#f2ff5a] px-3 py-1.5 text-xs font-semibold uppercase"
                      >
                        <option value="new">Mới</option>
                        <option value="reviewed">Đã xem</option>
                        <option value="quoted">Đã báo giá</option>
                        <option value="done">Hoàn tất</option>
                      </select>
                    )}
                  </article>
                ))
              )}
            </div>
          )}
        </main>
      </div>

      {/* Product Create / Full Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="modal-enter max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] border border-black/10 bg-white p-6 shadow-2xl md:p-8"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <h2 className="text-lg font-semibold">
                {productForm.id ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="grid size-9 cursor-pointer place-items-center rounded-full border border-black/15 hover:bg-[#11110f] hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FieldLabel label="Mã mẫu">
                <input
                  required
                  value={productForm.code}
                  onChange={(e) => setProductForm({ ...productForm, code: e.target.value })}
                  className={inputCls}
                />
              </FieldLabel>
              <FieldLabel label="Danh mục">
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value as ProductCategory })
                  }
                  className={inputCls}
                >
                  {(
                    ["bags", "flowers", "amigurumi", "accessories", "custom"] as ProductCategory[]
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {categoryLabels[cat].vi}
                    </option>
                  ))}
                </select>
              </FieldLabel>
              <FieldLabel label="Trạng thái">
                <select
                  value={productForm.status}
                  onChange={(e) =>
                    setProductForm({ ...productForm, status: e.target.value as ProductStatus })
                  }
                  className={inputCls}
                >
                  {(
                    ["in_stock", "made_to_order", "custom_only", "sold_out"] as ProductStatus[]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {statusLabels[st].vi}
                    </option>
                  ))}
                </select>
              </FieldLabel>

              <FieldLabel label="Tên (VI) *">
                <input
                  required
                  value={productForm.title_vi}
                  onChange={(e) => setProductForm({ ...productForm, title_vi: e.target.value })}
                  className={inputCls}
                />
              </FieldLabel>
              <FieldLabel label="Title (EN)">
                <input
                  value={productForm.title_en}
                  onChange={(e) => setProductForm({ ...productForm, title_en: e.target.value })}
                  className={inputCls}
                />
              </FieldLabel>
              <FieldLabel label="Giá (VND)">
                <input
                  type="number"
                  min="0"
                  value={productForm.price_vnd}
                  onChange={(e) => setProductForm({ ...productForm, price_vnd: e.target.value })}
                  className={inputCls}
                />
              </FieldLabel>

              <FieldLabel label="Ghi chú giá (VI)">
                <input
                  value={productForm.price_note_vi}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price_note_vi: e.target.value })
                  }
                  className={inputCls}
                />
              </FieldLabel>
              <FieldLabel label="Price note (EN)">
                <input
                  value={productForm.price_note_en}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price_note_en: e.target.value })
                  }
                  className={inputCls}
                />
              </FieldLabel>
              <FieldLabel label="Thứ tự hiển thị">
                <input
                  type="number"
                  value={productForm.sort_order}
                  onChange={(e) => setProductForm({ ...productForm, sort_order: e.target.value })}
                  className={inputCls}
                />
              </FieldLabel>

              <div className="sm:col-span-2 lg:col-span-3">
                <BilingualInputs
                  label="Tóm tắt ngắn"
                  value={{ vi: productForm.summary_vi, en: productForm.summary_en }}
                  onChange={(v) =>
                    setProductForm({ ...productForm, summary_vi: v.vi, summary_en: v.en })
                  }
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <BilingualInputs
                  label="Mô tả chi tiết"
                  multiline
                  value={{ vi: productForm.description_vi, en: productForm.description_en }}
                  onChange={(v) =>
                    setProductForm({
                      ...productForm,
                      description_vi: v.vi,
                      description_en: v.en,
                    })
                  }
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <BilingualInputs
                  label="Chất liệu"
                  value={{ vi: productForm.material_vi, en: productForm.material_en }}
                  onChange={(v) =>
                    setProductForm({ ...productForm, material_vi: v.vi, material_en: v.en })
                  }
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <BilingualInputs
                  label="Kích thước"
                  value={{ vi: productForm.size_vi, en: productForm.size_en }}
                  onChange={(v) =>
                    setProductForm({ ...productForm, size_vi: v.vi, size_en: v.en })
                  }
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <BilingualInputs
                  label="Thời gian hoàn thiện"
                  value={{ vi: productForm.lead_time_vi, en: productForm.lead_time_en }}
                  onChange={(v) =>
                    setProductForm({ ...productForm, lead_time_vi: v.vi, lead_time_en: v.en })
                  }
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <FieldLabel label="Bảng màu (cách nhau dấu phẩy)">
                  <input
                    value={productForm.colors}
                    onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                    className={inputCls}
                  />
                </FieldLabel>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <span className="text-xs font-medium text-[#5b5a54]">Ảnh sản phẩm</span>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <input
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    className={`${inputCls} min-w-[220px] flex-1`}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/20 bg-[#e9e4d8] px-4 py-2 text-xs font-medium hover:bg-[#11110f] hover:text-white">
                    <Upload className="size-3.5" />
                    {uploading ? "Đang tải..." : "Tải ảnh lên"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void uploadImageFile(file, (url) =>
                            setProductForm((prev) => ({ ...prev, image_url: url }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setProductForm({ ...productForm, image_url: url })}
                      className={`relative size-11 cursor-pointer overflow-hidden rounded-lg border-2 ${
                        productForm.image_url === url
                          ? "border-[#11110f]"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image src={url} alt="" fill className="object-cover" sizes="44px" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-black/10 pt-5">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="cursor-pointer rounded-full border border-black/15 px-5 py-2.5 text-xs font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="primary-cta cursor-pointer rounded-full border border-[#11110f] bg-[#11110f] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : productForm.id ? "Cập nhật" : "Thêm mới"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
