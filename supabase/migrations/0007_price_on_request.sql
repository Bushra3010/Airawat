-- Price on request: the shop hides the price and Add to cart and asks customers to enquire.
-- Such products can never be ordered online; the trigger stops place_order() whatever the browser sends.
alter table public.products add column if not exists price_on_request boolean not null default false;

create or replace function public.reject_price_on_request()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.products where id = new.product_id and price_on_request) then
    raise exception '% is price on request. Please call or WhatsApp us to order it.', new.product_name;
  end if;
  return new;
end;
$$;

drop trigger if exists order_lines_price_on_request on public.order_lines;
create trigger order_lines_price_on_request before insert on public.order_lines
  for each row execute function public.reject_price_on_request();
