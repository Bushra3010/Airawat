-- Splits "Shop by category" on the home page into Antique and Modern. Editable in Admin → Categories.
alter table public.categories add column if not exists style text not null default 'modern'
  check (style in ('antique', 'modern'));

update public.categories set style = 'antique'
where slug in ('rocking-chairs', 'sofa-chairs', 'wall-shelves', 'book-shelves');
