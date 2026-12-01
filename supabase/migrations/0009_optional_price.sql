-- Prices are set by the admin. A price-on-request product may have no price yet; every other product
-- still needs one (and can't be ordered without it, see 0007's order_lines trigger).
alter table public.products alter column price_paise drop not null;
alter table public.products alter column mrp_paise drop not null;
alter table public.products drop constraint if exists products_price_paise_check;
alter table public.products drop constraint if exists products_mrp_paise_check;
alter table public.products add constraint products_price_paise_check
  check ((price_paise is not null and price_paise > 0) or (price_paise is null and price_on_request));
alter table public.products add constraint products_mrp_paise_check
  check ((mrp_paise is not null and price_paise is not null and mrp_paise >= price_paise) or (mrp_paise is null and price_on_request));

-- Clear the ₹1 placeholders on the photo-library drafts.
update public.products set price_paise = null, mrp_paise = null
where price_on_request and price_paise = 100 and mrp_paise = 100;

select conname, pg_get_constraintdef(oid) from pg_constraint
where conrelid = 'public.products'::regclass and contype = 'c' order by 1;
