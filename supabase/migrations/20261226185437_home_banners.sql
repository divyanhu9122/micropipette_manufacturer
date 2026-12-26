begin;
-- Home page banners. The same draft/publish rules as other catalogue content.
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 160),
  label text check (length(label) <= 80),
  description text check (length(description) <= 400),
  image_url text check (image_url ~ '^(/[^/\\[:space:]]|https://)'),
  button_text text check (length(button_text) <= 40),
  button_link text check (button_link ~ '^(/([^/\\[:space:]]|$)|https://)'),
  second_button_text text check (length(second_button_text) <= 40),
  second_button_link text check (second_button_link ~ '^(/([^/\\[:space:]]|$)|https://)'),
  sort_order integer not null default 0,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.banners enable row level security;
revoke all on public.banners from public, anon, authenticated;
grant select on public.banners to anon, authenticated;
grant all on public.banners to service_role;
grant insert (title,label,description,image_url,button_text,button_link,second_button_text,second_button_link,sort_order,is_active),
  update (title,label,description,image_url,button_text,button_link,second_button_text,second_button_link,sort_order,is_active),
  delete on public.banners to authenticated;
create policy public_read on public.banners for select to anon using (is_active);
create policy staff_read on public.banners for select to authenticated using (
  is_active or (select backend_private.staff_has_permission('content:read'))
);
create policy staff_insert on public.banners for insert to authenticated with check (
  (select backend_private.staff_has_permission('content:write'))
  and (not is_active or (select backend_private.staff_has_permission('content:publish')))
);
create policy staff_update on public.banners for update to authenticated using (
  (select backend_private.staff_has_permission('content:write'))
  and (not is_active or (select backend_private.staff_has_permission('content:publish')))
) with check (
  (select backend_private.staff_has_permission('content:write'))
  and (not is_active or (select backend_private.staff_has_permission('content:publish')))
);
create policy staff_delete on public.banners for delete to authenticated using (
  (select backend_private.staff_has_permission('content:publish'))
);

-- The four banners the website already shows, so staff can edit them.
insert into public.banners(sort_order,is_active,label,title,description,image_url,button_text,button_link,second_button_text,second_button_link) values
(1,true,'PRECISION ENGINEERED. GLOBALLY TRUSTED.','Global Micropipette Manufacturing & Laboratory Solutions','Advanced micropipettes and lab instruments for distributors, laboratories, institutions and OEM partners worldwide.','/images/hero/durax-banner-1920.webp','Get Quote →','/request-quote','Catalogues & Documents →','/resources'),
(2,true,'PRODUCT PORTFOLIO','One Portal for Micropipettes, Tips, Controllers and More','Explore organized product categories, technical information and faster enquiry paths from one unified manufacturer platform.','/images/hero/durax-banner-1920.webp','Explore Products →','/products','Catalogues & Documents →','/resources'),
(3,true,'OUR BRANDS','LABXE, SSCIENCES and DANWER Under One Strong B2B Structure','Three focused brands connected through one global platform for product discovery, OEM enquiries and distributor partnerships.','/images/hero/micropipette-range-1920.webp','Browse Brands →','/brands','Catalogues & Documents →','/resources'),
(4,true,'OEM / PRIVATE LABEL','Build Your Own Micropipette Brand With Custom Printing','Custom company-name printing, logo branding, private-label packaging and structured OEM support for global buyers.','/images/hero/purflo-dispenser-1920.webp','OEM Inquiries →','/request-quote','Catalogues & Documents →','/resources');

create trigger record_audit after insert or update or delete on public.banners
  for each row execute function backend_private.record_audit();
create trigger touch_updated_at before update on public.banners
  for each row execute function backend_private.touch_updated_at();

-- Every earlier rule is kept; only the banner line is new.
alter policy cms_media_public_read on storage.objects using (
  (bucket_id='images' and (
    exists(select 1 from public.products p where p.is_active and ('/api/media/images/'||storage.objects.name)=any(p.images))
    or exists(select 1 from public.brands b where b.is_active and b.logo_url='/api/media/images/'||storage.objects.name)
    or exists(select 1 from public.blog_articles a where a.is_published and a.cover_image='/api/media/images/'||storage.objects.name)
    or exists(select 1 from public.pages p where p.is_active and p.image_url='/api/media/images/'||storage.objects.name)
    or exists(select 1 from public.banners h where h.is_active and h.image_url='/api/media/images/'||storage.objects.name)
    or exists(select 1 from public.settings s where s.is_public and (
      s.value->>'logo'='/api/media/images/'||storage.objects.name or s.value->>'favicon'='/api/media/images/'||storage.objects.name or s.value->>'image'='/api/media/images/'||storage.objects.name
    ))
  )) or (bucket_id='documents' and (
    exists(select 1 from public.resources r where r.is_public and r.file_url='/api/media/documents/'||storage.objects.name)
    or exists(select 1 from public.products p where p.is_active and p.datasheet_url='/api/media/documents/'||storage.objects.name)
    or exists(select 1 from public.settings s where s.is_public and s.key='navigation' and s.value->>'catalogueUrl'='/api/media/documents/'||storage.objects.name)
  ))
);
commit;
