-- Validate new publications at the write boundary, including REST and existing API clients.
create function backend_private.validate_catalogue_product() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.slug is distinct from old.slug then
    raise exception using errcode = '23514', message = 'product_existing_slug';
  end if;
  if tg_op = 'INSERT' and new.slug in ('micropipettes', 'pipette-tips') then
    raise exception using errcode = '23514', message = 'product_reserved_slug';
  end if;
  if not new.is_active then return new; end if;
  if tg_op = 'UPDATE' and old.is_active and
     row(new.brand_id, new.category_id, new.short_description) is not distinct from
     row(old.brand_id, old.category_id, old.short_description) then return new; end if;

  if nullif(btrim(new.short_description), '') is null then
    raise exception using errcode = '23514', message = 'product_public_summary';
  end if;
  perform 1 from public.brands where id = new.brand_id and is_active for share;
  if not found then raise exception using errcode = '23514', message = 'product_public_brand'; end if;
  perform 1 from public.categories where id = new.category_id and is_active for share;
  if not found then raise exception using errcode = '23514', message = 'product_public_category'; end if;
  return new;
end;
$$;
revoke all on function backend_private.validate_catalogue_product() from public, anon, authenticated;
create trigger validate_catalogue_product before insert or update on public.products
for each row execute function backend_private.validate_catalogue_product();

create function public.staff_catalogue_counts()
returns table (section text, total bigint, published bigint)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not backend_private.staff_has_permission('staff:manage') then return; end if;
  return query
    select 'products'::text, count(*), count(*) filter (where is_active) from public.products
    union all select 'brands', count(*), count(*) filter (where is_active) from public.brands
    union all select 'categories', count(*), count(*) filter (where is_active) from public.categories
    union all select 'blog_articles', count(*), count(*) filter (where is_published) from public.blog_articles
    union all select 'resources', count(*), count(*) filter (where is_public) from public.resources
    union all select 'enquiries', count(*), null::bigint from public.enquiries;
end;
$$;
revoke all on function public.staff_catalogue_counts() from public, anon;
grant execute on function public.staff_catalogue_counts() to authenticated;
