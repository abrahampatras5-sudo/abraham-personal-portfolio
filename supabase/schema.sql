-- Run this entire script in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.services (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text default '',
 icon text default '✳',
 price_pkr numeric,
 price_usd numeric,
 active boolean not null default true,
 sort_order integer not null default 0,
 created_at timestamptz not null default now()
);
create table if not exists public.projects (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 category text not null default 'General',
 description text default '',
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.project_images (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 storage_path text not null,
 image_url text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.reviews (
 id uuid primary key default gen_random_uuid(),
 customer_name text not null,
 rating integer not null default 5 check(rating between 1 and 5),
 message text not null,
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 customer_name text not null,
 customer_phone text not null,
 customer_email text,
 service_id uuid references public.services(id) on delete set null,
 currency text not null default 'PKR' check(currency in ('PKR','USD')),
 budget text,
 details text not null,
 status text not null default 'New',
 created_at timestamptz not null default now()
);
create table if not exists public.order_attachments (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 storage_path text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
 key text primary key,
 value text not null default ''
);

alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.reviews enable row level security;
alter table public.orders enable row level security;
alter table public.order_attachments enable row level security;
alter table public.site_settings enable row level security;

-- Public can read only active services, published projects/reviews and settings.
drop policy if exists "public read active services" on public.services;
create policy "public read active services" on public.services for select using (active = true or auth.role()='authenticated');
drop policy if exists "admin manage services" on public.services;
create policy "admin manage services" on public.services for all to authenticated using (true) with check (true);

drop policy if exists "public read published projects" on public.projects;
create policy "public read published projects" on public.projects for select using (published = true or auth.role()='authenticated');
drop policy if exists "admin manage projects" on public.projects;
create policy "admin manage projects" on public.projects for all to authenticated using (true) with check (true);

drop policy if exists "public read images for published projects" on public.project_images;
create policy "public read images for published projects" on public.project_images for select using (
 exists(select 1 from public.projects p where p.id=project_id and p.published=true) or auth.role()='authenticated'
);
drop policy if exists "admin manage project images" on public.project_images;
create policy "admin manage project images" on public.project_images for all to authenticated using (true) with check (true);

drop policy if exists "public read published reviews" on public.reviews;
create policy "public read published reviews" on public.reviews for select using (published=true or auth.role()='authenticated');
drop policy if exists "admin manage reviews" on public.reviews;
create policy "admin manage reviews" on public.reviews for all to authenticated using (true) with check (true);

-- Anyone can submit an order; only authenticated admin can read/update/delete.
drop policy if exists "public create orders" on public.orders;
create policy "public create orders" on public.orders for insert to anon, authenticated with check (true);
drop policy if exists "admin manage orders" on public.orders;
create policy "admin manage orders" on public.orders for all to authenticated using (true) with check (true);

drop policy if exists "public create order attachments" on public.order_attachments;
create policy "public create order attachments" on public.order_attachments for insert to anon, authenticated with check (true);
drop policy if exists "admin manage order attachments" on public.order_attachments;
create policy "admin manage order attachments" on public.order_attachments for all to authenticated using (true) with check (true);

drop policy if exists "public read site settings" on public.site_settings;
create policy "public read site settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "admin manage site settings" on public.site_settings;
create policy "admin manage site settings" on public.site_settings for all to authenticated using (true) with check (true);

-- Storage buckets. Create as public for portfolio images and private for customer attachments.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-media','portfolio-media',true,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict(id) do nothing;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('order-attachments','order-attachments',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do nothing;

drop policy if exists "public view portfolio media" on storage.objects;
create policy "public view portfolio media" on storage.objects for select using(bucket_id='portfolio-media');
drop policy if exists "admin upload portfolio media" on storage.objects;
create policy "admin upload portfolio media" on storage.objects for insert to authenticated with check(bucket_id='portfolio-media');
drop policy if exists "admin update portfolio media" on storage.objects;
create policy "admin update portfolio media" on storage.objects for update to authenticated using(bucket_id='portfolio-media') with check(bucket_id='portfolio-media');
drop policy if exists "admin delete portfolio media" on storage.objects;
create policy "admin delete portfolio media" on storage.objects for delete to authenticated using(bucket_id='portfolio-media');

drop policy if exists "public upload order attachments" on storage.objects;
create policy "public upload order attachments" on storage.objects for insert to anon, authenticated with check(bucket_id='order-attachments');
drop policy if exists "admin read order attachments" on storage.objects;
create policy "admin read order attachments" on storage.objects for select to authenticated using(bucket_id='order-attachments');
drop policy if exists "admin delete order attachments" on storage.objects;
create policy "admin delete order attachments" on storage.objects for delete to authenticated using(bucket_id='order-attachments');

-- Starter services and settings. Prices are blank until you set them in Admin.
insert into public.services(title,description,icon,sort_order) values
('Graphic Designing','Logo design, social media creatives, flyers, banners and visual branding.','✳',1),
('Social Media Marketing','Facebook and Instagram marketing, Meta Ads and campaign support.','◎',2),
('Social Media Management','Account management, content planning and audience engagement.','◉',3),
('Shopify E-Commerce Store Developer','Shopify setup, customization, redesign and product listing.','◈',4),
('Website Developer','Business, portfolio and e-commerce website development.','</>',5)
on conflict do nothing;

insert into public.site_settings(key,value) values
('site_name','Personal Name'),
('hero_intro','I create thoughtful visual identities, responsive websites and digital experiences that help businesses grow.'),
('about_intro','I am a digital creative with an interest in design, web development, social media and e-commerce.'),
('about_short','I enjoy the space where design and technology meet. I keep learning, building and improving through hands-on projects.'),
('contact_email',''),
('whatsapp_number',''),
('instagram_url',''),
('facebook_url',''),
('logo_text','PN')
on conflict(key) do nothing;
