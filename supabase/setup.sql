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

insert into public.site_settings (id, company_name, tagline, about, whatsapp)
values (1, 'Nodeva', 'نبني برمجيات وتطبيقات بتشتغل', 'Nodeva شركة برمجة بتصمّم وتطوّر تطبيقات وبرامج وأنظمة، وبتقدّم خدمات التسويق الإلكتروني.', '201033316070')
on conflict (id) do nothing;
insert into public.site_apps (name, kind, status, summary, description, url, accent, tags, sort_order)
select * from (values
 ('Nodeva ERP', 'program', 'available', 'نظام إدارة موارد وتشغيل للشركات والمصانع.', 'حسابات ومخازن وموارد بشرية وتصنيع وفاتورة إلكترونية في نظام واحد، يشتغل على السحابة أو على سيرفر داخل شركتك.', 'https://black-system-e6716c12.vercel.app', '#3fd8e8', array['ERP','SCADA','سحابة'], 10),
 ('Nodeva Cashier', 'app', 'soon', 'برنامج كاشير للمحلات والمطاعم.', 'بيع سريع، مخزون، ورقابة على الورديات. قيد التطوير.', null, '#7c8cff', array['كاشير','نقاط بيع'], 20),
 ('التسويق الإلكتروني', 'service', 'available', 'حملات إعلانية ومحتوى وإدارة صفحات.', 'إعلانات ممولة، إدارة سوشيال ميديا، محتوى ومتابعة نتائج.', null, '#ffb454', array['إعلانات','سوشيال ميديا'], 30)
) v(name, kind, status, summary, description, url, accent, tags, sort_order)
where not exists (select 1 from public.site_apps);
