-- Portf Crochet (crochet.portf.io.vn) — Supabase Schema
-- Run this SQL inside your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

-- 1. Showcase Products Table
create table if not exists public.crochet_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code text not null,
  category text not null check (category in ('bags', 'flowers', 'amigurumi', 'accessories', 'custom')),
  status text not null default 'in_stock' check (status in ('in_stock', 'made_to_order', 'custom_only', 'sold_out')),
  title_vi text not null,
  title_en text not null,
  summary_vi text not null default '',
  summary_en text not null default '',
  description_vi text not null default '',
  description_en text not null default '',
  price_vnd integer,
  price_note_vi text,
  price_note_en text,
  image_url text not null,
  gallery_urls text[] default '{}',
  material_vi text not null default '',
  material_en text not null default '',
  size_vi text not null default '',
  size_en text not null default '',
  lead_time_vi text not null default '',
  lead_time_en text not null default '',
  colors text[] not null default '{}',
  featured boolean not null default false,
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

-- 2. Saved Custom Sample Requests Table
create table if not exists public.crochet_samples (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.crochet_products(id) on delete set null,
  product_code text,
  customer_name text not null,
  contact_channel text not null check (contact_channel in ('zalo', 'messenger', 'instagram', 'email')),
  contact_value text not null,
  sample_title text not null,
  category text not null default 'custom' check (category in ('bags', 'flowers', 'amigurumi', 'accessories', 'custom')),
  preferred_colors text not null default '',
  reference_url text,
  notes text not null default '',
  status text not null default 'new' check (status in ('new', 'reviewed', 'quoted', 'done')),
  created_at timestamptz not null default now()
);

-- 3. Row Level Security (RLS)
alter table public.crochet_products enable row level security;
alter table public.crochet_samples enable row level security;

-- Public visitors can read showcase products
drop policy if exists "Public can read crochet products" on public.crochet_products;
create policy "Public can read crochet products"
  on public.crochet_products
  for select
  using (true);

-- Public visitors can submit/save custom sample ideas
drop policy if exists "Public can insert custom samples" on public.crochet_samples;
create policy "Public can insert custom samples"
  on public.crochet_samples
  for insert
  with check (true);

-- Only authenticated users (or service role API routes) can manage products & read samples
drop policy if exists "Authenticated manage products" on public.crochet_products;
create policy "Authenticated manage products"
  on public.crochet_products
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated read and update samples" on public.crochet_samples;
create policy "Authenticated read and update samples"
  on public.crochet_samples
  for all
  to authenticated
  using (true)
  with check (true);

-- 4. Site Content & Settings Table (powers full website editing from hidden admin)
create table if not exists public.crochet_site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.crochet_site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.crochet_site_settings;
create policy "Public can read site settings"
  on public.crochet_site_settings
  for select
  using (true);

drop policy if exists "Authenticated manage site settings" on public.crochet_site_settings;
create policy "Authenticated manage site settings"
  on public.crochet_site_settings
  for all
  to authenticated
  using (true)
  with check (true);

-- 5. Optional Public Storage Bucket for Product & Hero Photos
insert into storage.buckets (id, name, public)
values ('crochet-media', 'crochet-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view crochet media" on storage.objects;
create policy "Public can view crochet media"
  on storage.objects
  for select
  using (bucket_id = 'crochet-media');

drop policy if exists "Authenticated can upload crochet media" on storage.objects;
create policy "Authenticated can upload crochet media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'crochet-media');

drop policy if exists "Authenticated can update crochet media" on storage.objects;
create policy "Authenticated can update crochet media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'crochet-media');

drop policy if exists "Authenticated can delete crochet media" on storage.objects;
create policy "Authenticated can delete crochet media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'crochet-media');

-- 5. Seed Sample Showcase Products
insert into public.crochet_products (
  slug, code, category, status,
  title_vi, title_en, summary_vi, summary_en,
  description_vi, description_en, price_vnd, price_note_vi, price_note_en,
  image_url, material_vi, material_en, size_vi, size_en,
  lead_time_vi, lead_time_en, colors, featured, sort_order
)
values
(
  'tui-tote-waffle-kem-yen-mach', 'PC-BAG-01', 'bags', 'in_stock',
  'Túi Tote Waffle Kem Yến Mạch', 'Oatmeal Waffle Crochet Tote',
  'Mũi đan waffle dày dặn, giữ phom tốt, đựng vừa laptop 13 inch.',
  'Thick waffle-stitch texture with structured drape that fits a 13-inch laptop.',
  'Chiếc túi tote được móc tay hoàn toàn từ sợi cotton pha mềm nhưng đứng phom, phù hợp đi học, đi cà phê hoặc dạo phố cuối tuần.',
  'Hand-crocheted from soft yet structured cotton-blend yarn, ideal for daily classes, coffee runs, or weekend errands.',
  320000, null, null,
  '/images/product-tote.jpg',
  'Sợi cotton dệt 4mm', '4mm braided cotton yarn',
  '34 × 30 × 10 cm', '34 × 30 × 10 cm',
  'Có sẵn · Giao 1–2 ngày', 'In stock · Ships in 1–2 days',
  array['Kem sữa', 'Yến mạch', 'Xanh sage'], true, 1
),
(
  'vi-mini-cuc-go-olive', 'PC-BAG-02', 'bags', 'in_stock',
  'Ví Mini Cúc Gỗ Olive & Kem', 'Olive & Cream Button Card Pouch',
  'Nhỏ gọn đựng thẻ, tai nghe, tiền lẻ kèm cúc gỗ tự nhiên.',
  'Compact pouch for cards, earbuds, and coins finished with a wooden button.',
  'Mẫu ví móc nhỏ nhắn với mũi đơn khít, không lọt vật nhỏ. Cúc gỗ mộc khâu tay chắc chắn.',
  'Tightly stitched mini card pouch finished with a hand-sewn natural wooden button.',
  135000, null, null,
  '/images/product-wallet.jpg',
  'Len milk cotton 125g', 'Soft milk cotton yarn',
  '11 × 8 cm', '11 × 8 cm',
  'Có sẵn · Giao 1–2 ngày', 'In stock · Ships in 1–2 days',
  array['Xanh olive', 'Kem mộc', 'Nâu cacao'], true, 2
),
(
  'bo-hoa-tulip-cuc-hoa-mi', 'PC-FLW-01', 'flowers', 'in_stock',
  'Bó Hoa Tulip & Cúc Họa Mi Len', 'Butter Tulip & Daisy Bouquet',
  'Gói giấy kraft tối giản, giữ trọn nét tươi lâu làm quà tặng.',
  'Minimal kraft-wrapped crochet bouquet made to last as a keepsake gift.',
  'Sự kết hợp dịu nhẹ giữa tulip vàng bơ, cúc trắng và lá xanh sage, đi kèm thiệp giấy nhỏ viết tay theo yêu cầu.',
  'A calm arrangement of butter-yellow tulips, cream daisies, and sage leaves with an optional handwritten note.',
  240000, null, null,
  '/images/product-flowers.jpg',
  'Len cotton Hàn & kẽm bọc', 'Combed cotton yarn & floral wire',
  'Cao ~32 cm · 5–7 cành', '~32 cm tall · 5–7 stems',
  'Có sẵn · Nhận gói theo màu', 'Ready to ship · Custom colors available',
  array['Vàng bơ', 'Kem trắng', 'Xanh sage'], true, 3
),
(
  'thu-bong-tho-gau-len-ecru', 'PC-AMG-01', 'amigurumi', 'made_to_order',
  'Thỏ & Gấu Amigurumi Tông Ecru', 'Ecru Bunny & Bear Amigurumi',
  'Thú bông nhồi gòn mềm mịn, khâu chi tiết tỉ mỉ, an toàn.',
  'Soft-stuffed minimalist plush companions stitched with careful hand detail.',
  'Cặp thú bông len mang bảng màu trung tính êm mắt, thích hợp trang trí bàn làm việc hoặc làm quà sinh nhật.',
  'Neutral-toned plush friends crafted for desks, bookshelves, or thoughtful birthday gifts.',
  260000, '260.000₫ / bé · 490.000₫ / cặp', '260,000₫ each · 490,000₫ pair',
  '/images/product-amigurumi.jpg',
  'Sợi cotton mềm & gòn bi loại 1', 'Soft cotton yarn & hypoallergenic fill',
  'Cao 16–18 cm', '16–18 cm tall',
  'Móc mới trong 3–5 ngày', 'Made to order in 3–5 days',
  array['Ecru', 'Nâu taupe'], true, 4
),
(
  'set-phu-kien-hoa-cuc-lot-ly', 'PC-ACC-01', 'accessories', 'in_stock',
  'Set Móc Khóa Hoa, Lót Ly & Scrunchie', 'Daisy Keychain, Coaster & Scrunchie Set',
  'Bộ phụ kiện len xinh xắn cho góc bàn học hoặc tặng bạn bè.',
  'A small everyday bundle made for cozy desks or easy gifting.',
  'Bao gồm móc khóa hoa cúc kem, 2 lót ly viền sò tông yến mạch – than chì và 1 dây buộc tóc scrunchie xanh sage.',
  'Includes a cream daisy keychain, two scalloped coasters, and a soft sage scrunchie.',
  165000, null, null,
  '/images/product-accessories.jpg',
  'Len cotton 50g & khoen kim loại', 'Cotton yarn & brass keyring',
  'Lót ly Ø 10 cm · Set 4 món', 'Coaster Ø 10 cm · 4-piece set',
  'Có sẵn · Giao 1–2 ngày', 'In stock · Ships in 1–2 days',
  array['Kem', 'Xanh sage', 'Than chì'], false, 5
),
(
  'mu-bucket-caro-kem-than', 'PC-ACC-02', 'accessories', 'made_to_order',
  'Mũ Bucket Caro Kem – Than Chì', 'Checkered Cream & Charcoal Bucket Hat',
  'Phom mềm thoáng khí, điểm nhấn tối giản cho chuyến đi biển.',
  'Breathable hand-crocheted brim with a clean monochrome checkerboard.',
  'Lấy cảm hứng từ bảng màu Portf (#f7f5ef & #11110f), có thể gấp gọn mà không mất dáng.',
  'Inspired by Portf''s own palette (#f7f5ef & #11110f), packs flat without losing its shape.',
  280000, null, null,
  '/images/product-bucket-hat.jpg',
  'Sợi cotton thoáng mát', 'Breathable cotton yarn',
  'Vòng đầu 55–58 cm', 'Head 55–58 cm',
  'Móc mới trong 3–4 ngày', 'Made to order in 3–4 days',
  array['Kem – Than chì'], true, 6
),
(
  'dat-moc-theo-mau-rieng', 'PC-CST-01', 'custom', 'custom_only',
  'Nhận Móc Len Theo Yêu Cầu Riêng', 'Custom Made-to-Order Crochet',
  'Gửi ảnh mẫu, bảng màu và kích thước — tụi mình báo giá & thực hiện.',
  'Share your reference photo, color palette, and size for a tailored quote.',
  'Từ túi xách phối màu riêng, hoa cưới cầm tay đến thú bông theo nhân vật hoặc quà tặng sự kiện.',
  'From custom color-blocked totes and bridal bouquets to character plushies or small-batch event gifts.',
  null, 'Báo giá theo mẫu & kích thước', 'Quoted by design & size',
  '/images/hero-crochet.jpg',
  'Tùy chọn cotton / milk / chunky / nhung', 'Choice of cotton, milk, chunky, or velvet yarn',
  'Theo yêu cầu khách hàng', 'Made to your specifications',
  'Thường 4–10 ngày tùy độ chi tiết', 'Typically 4–10 days depending on detail',
  array['Bảng màu tùy chọn'], true, 7
)
on conflict (slug) do nothing;
