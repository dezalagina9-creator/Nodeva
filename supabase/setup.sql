-- Nodeva site: جداول الموقع + صلاحية الأدمن الوحيد
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  company_name text, tagline text, about text, whatsapp text, email text, phone text,
  address text, commercial_register text, tax_id text, socials jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
create table if not exists public.site_apps (
  id uuid primary key default gen_random_uuid(),
  name text not null, kind text not null default 'app', status text not null default 'available',
  summary text, description text, url text, cover_url text, accent text not null default '#3fd8e8',
  tags text[] not null default '{}', sort_order int not null default 100, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists site_apps_pub_idx on public.site_apps (published, sort_order);
create table if not exists public.site_admins (email text primary key);

create or replace function public.site_is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.site_admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
grant execute on function public.site_is_admin() to anon, authenticated;

alter table public.site_settings enable row level security;
alter table public.site_apps enable row level security;
alter table public.site_admins enable row level security;
drop policy if exists s_read on public.site_settings; create policy s_read on public.site_settings for select using (true);
drop policy if exists s_ins on public.site_settings; create policy s_ins on public.site_settings for insert to authenticated with check (public.site_is_admin());
drop policy if exists s_upd on public.site_settings; create policy s_upd on public.site_settings for update to authenticated using (public.site_is_admin()) with check (public.site_is_admin());
drop policy if exists a_read on public.site_apps; create policy a_read on public.site_apps for select using (published or public.site_is_admin());
drop policy if exists a_ins on public.site_apps; create policy a_ins on public.site_apps for insert to authenticated with check (public.site_is_admin());
drop policy if exists a_upd on public.site_apps; create policy a_upd on public.site_apps for update to authenticated using (public.site_is_admin()) with check (public.site_is_admin());
drop policy if exists a_del on public.site_apps; create policy a_del on public.site_apps for delete to authenticated using (public.site_is_admin());

insert into storage.buckets (id, name, public) values ('site', 'site', true) on conflict (id) do nothing;
drop policy if exists site_read on storage.objects; create policy site_read on storage.objects for select using (bucket_id = 'site');
drop policy if exists site_ins on storage.objects; create policy site_ins on storage.objects for insert to authenticated with check (bucket_id = 'site' and public.site_is_admin());
drop policy if exists site_upd on storage.objects; create policy site_upd on storage.objects for update to authenticated using (bucket_id = 'site' and public.site_is_admin());
drop policy if exists site_del on storage.objects; create policy site_del on storage.objects for delete to authenticated using (bucket_id = 'site' and public.site_is_admin());

insert into public.site_settings (id, company_name, tagline, about, whatsapp, phone)
values (1, 'Nodeva', 'برمجة وتسويق إلكتروني', 'Nodeva شركة برمجة وتسويق إلكتروني: بنصمّم وننفّذ برامج وتطبيقات لإدارة الشغل، وبنساعدك توصّل لعملائك بحملات ومحتوى.', '201033316070', '01033316070')
on conflict (id) do nothing;
insert into public.site_apps (name, kind, status, summary, description, url, accent, tags, sort_order)
select * from (values
 ('Nodeva ERP', 'program', 'available', 'حسابات ومخازن وموارد بشرية وتصنيع وفاتورة إلكترونية في نظام واحد.', 'حسابات ومخازن وموارد بشرية وتصنيع وفاتورة إلكترونية في نظام واحد.', 'https://nodeva93.vercel.app', '#2f8f5b', array['إدارة الشركات والمصانع'], 10),
 ('Nodeva Cashier', 'app', 'soon', 'بيع سريع وفواتير ومخزون ورقابة على الورديات.', 'بيع سريع وفواتير ومخزون ورقابة على الورديات.', null, '#3b5bff', array['الكاشير ونقاط البيع'], 20),
 ('Nodeva Pharmacy', 'program', 'request', 'أصناف وتواريخ صلاحية وروشتات وحدّ أدنى للمخزون.', 'أصناف وتواريخ صلاحية وروشتات وحدّ أدنى للمخزون.', null, '#14a37f', array['الصيدليات'], 30),
 ('Nodeva Estate', 'program', 'request', 'وحدات وعقود وتحصيل أقساط وتقارير ملّاك.', 'وحدات وعقود وتحصيل أقساط وتقارير ملّاك.', null, '#7a2cf0', array['العقارات'], 40),
 ('Nodeva Contractors', 'program', 'request', 'مشاريع ومستخلصات ومقاولين باطن وتكاليف فعلية.', 'مشاريع ومستخلصات ومقاولين باطن وتكاليف فعلية.', null, '#ff7a4d', array['المقاولات'], 50),
 ('Nodeva Restaurants', 'program', 'request', 'طلبات وأصناف ووصفات وتكلفة وجبات وفروع.', 'طلبات وأصناف ووصفات وتكلفة وجبات وفروع.', null, '#ff2d87', array['المطاعم والكافيهات'], 60),
 ('Nodeva Clinic', 'program', 'request', 'مواعيد وملفات مرضى وفواتير وخدمات.', 'مواعيد وملفات مرضى وفواتير وخدمات.', null, '#0aa5c0', array['العيادات والمراكز الطبية'], 70),
 ('Nodeva School', 'program', 'request', 'طلاب ورسوم وحضور ودرجات وأولياء أمور.', 'طلاب ورسوم وحضور ودرجات وأولياء أمور.', null, '#3b5bff', array['المدارس والمعاهد'], 80),
 ('Nodeva Hotel', 'program', 'request', 'غرف وحجوزات وإشغال وخدمات.', 'غرف وحجوزات وإشغال وخدمات.', null, '#7a2cf0', array['الفنادق والشاليهات'], 90),
 ('Nodeva Factory', 'program', 'request', 'أوامر تشغيل وخامات وتكلفة إنتاج وجودة.', 'أوامر تشغيل وخامات وتكلفة إنتاج وجودة.', null, '#2f8f5b', array['المصانع والإنتاج'], 100),
 ('Nodeva Warehouse', 'program', 'request', 'أرصدة وجرد وأرفف وحركات بين المخازن.', 'أرصدة وجرد وأرفف وحركات بين المخازن.', null, '#ff7a4d', array['المخازن والمستودعات'], 110),
 ('Nodeva HR', 'program', 'request', 'موظفين وحضور وبصمة ومرتبات وإجازات.', 'موظفين وحضور وبصمة ومرتبات وإجازات.', null, '#14a37f', array['الموارد البشرية'], 120),
 ('Nodeva Accounts', 'program', 'request', 'دليل حسابات وقيود وميزان مراجعة وتقارير مالية.', 'دليل حسابات وقيود وميزان مراجعة وتقارير مالية.', null, '#3b5bff', array['الحسابات والمحاسبة'], 130),
 ('Nodeva Fleet', 'program', 'request', 'مركبات وسائقين ورحلات ووقود وصيانة.', 'مركبات وسائقين ورحلات ووقود وصيانة.', null, '#0aa5c0', array['النقل والأساطيل'], 140),
 ('Nodeva Gym', 'program', 'request', 'اشتراكات وحضور ومدربين وتجديدات.', 'اشتراكات وحضور ومدربين وتجديدات.', null, '#ff2d87', array['الجيم والنوادي'], 150),
 ('Nodeva Salon', 'program', 'request', 'حجوزات وخدمات وعمولات عاملين ومنتجات.', 'حجوزات وخدمات وعمولات عاملين ومنتجات.', null, '#7a2cf0', array['الصالونات ومراكز التجميل'], 160),
 ('Nodeva Retail', 'program', 'request', 'أصناف وباركود وعروض وموردين وفروع.', 'أصناف وباركود وعروض وموردين وفروع.', null, '#ff7a4d', array['السوبر ماركت والتجزئة'], 170),
 ('Nodeva Garage', 'program', 'request', 'أوامر شغل وقطع غيار وعملاء ومتابعة سيارات.', 'أوامر شغل وقطع غيار وعملاء ومتابعة سيارات.', null, '#3b5bff', array['ورش وخدمات السيارات'], 180),
 ('Nodeva Distribution', 'program', 'request', 'مندوبين وخطوط سير وتحصيل وطلبات عملاء.', 'مندوبين وخطوط سير وتحصيل وطلبات عملاء.', null, '#2f8f5b', array['الجملة والتوزيع'], 190),
 ('Nodeva CRM', 'program', 'request', 'عملاء محتملين وصفقات ومتابعات وتقارير.', 'عملاء محتملين وصفقات ومتابعات وتقارير.', null, '#14a37f', array['العملاء والمبيعات'], 200),
 ('التسويق الإلكتروني', 'service', 'available', 'حملات ممولة وإدارة صفحات وصناعة محتوى ومتابعة نتائج.', 'حملات ممولة وإدارة صفحات وصناعة محتوى ومتابعة نتائج.', null, '#ff2d87', array['إعلانات ومحتوى وسوشيال ميديا'], 210)
) v(name, kind, status, summary, description, url, accent, tags, sort_order)
where not exists (select 1 from public.site_apps);


-- ===== v2: leads / posts / jobs / en =====
alter table site_apps add column if not exists en jsonb;
create table if not exists site_leads(id uuid primary key default gen_random_uuid(), created_at timestamptz default now(), name text not null, email text, phone text, country text, company text, employees text, service text, budget text, message text, status text default 'new', note text);
create table if not exists site_posts(id uuid primary key default gen_random_uuid(), slug text unique, title_ar text, title_en text, excerpt_ar text, excerpt_en text, body_ar text, body_en text, cover_url text, published boolean default false, published_at timestamptz default now(), updated_at timestamptz default now());
create table if not exists site_jobs(id uuid primary key default gen_random_uuid(), title_ar text, title_en text, kind text, location text, desc_ar text, desc_en text, published boolean default true, sort_order int default 100, updated_at timestamptz default now());
-- (RLS policies are in the applied migration nodeva_site_v2_leads_posts_jobs)
alter table site_apps add column if not exists gallery jsonb not null default '[]'::jsonb;
alter table site_settings add column if not exists google_client_id text;
