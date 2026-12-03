// Second photo batch (Downloads/New folder): four new categories, the rest added to existing ones.
// Copies photos to public/catalog/<category>/ and writes supabase/add-categories-2.sql for the SQL editor.
// Run: node scripts/add-categories-2.mjs <photo folder>
// Products have no price (the admin sets it), are marked price on request, and show in the shop.
import { copyFileSync, mkdirSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SRC = process.argv[2];
if (!SRC || !existsSync(SRC)) throw new Error("Pass the photo folder, e.g. node scripts/add-categories-2.mjs ~/Downloads/'New folder'");

// Photos are named like 1000003433.jpg.jpeg; ids below drop the leading "1000".
const byId = new Map();
for (const f of readdirSync(SRC)) {
  if (f.includes("(1)")) continue; // exact duplicates of another file
  const m = f.match(/^1000(\d{6})\./);
  if (m) byId.set(m[1], f);
}
const ids = (s) => s.trim().split(/\s+/);

// New categories. Existing ones (beds, dining, sofas, tables, storage, study, book-shelves, wall-shelves)
// only get the sub-categories listed here added to their filter chips.
const NEW_CATS = [
  { slug: "tv-unit-designs", name: "TV Unit Designs", room: "Living", style: "modern", cover: "007728", blurb: "Wall units and panelling around the TV, designed and built to fit your wall.", subs: ["Wall Units"] },
  { slug: "temples", name: "Temples", room: "Pooja Room", style: "antique", cover: "006421", blurb: "Hand-carved wooden mandirs for a calm corner of the home.", subs: ["Home Mandir"] },
  { slug: "sideboards", name: "Sideboards & Cabinets", room: "Living", style: "antique", cover: "005437", blurb: "Carved sideboards and cabinets in solid sheesham, with room for everything.", subs: ["Sideboards", "Cabinets"] },
  { slug: "shoe-racks", name: "Shoe Racks", room: "Storage", style: "antique", cover: "005405", blurb: "Jaali-front shoe cabinets that keep the entrance tidy.", subs: ["Shoe Cabinets"] },
];

// [category, product noun, sub-category, photo ids]; "a+b" is one product with several photos.
const GROUPS = [
  ["tv-unit-designs", "TV Unit", "Wall Units", `007720 007721 007722 007723 007724 007725 007726 007727 007728 007729 007730 007731 007732
    007733 007734 007735 007736 007737 007738 007739 007740 007741 007742 007743 007744 007745 007746 007747 007748 007749 007750
    007751 007752 007753 007754 007755 007756 007757 007758 007759 007760 007761 007762 007763 007764 007765`],
  ["temples", "Temple", "Home Mandir", `006421+006424 006420+006422`],
  ["sideboards", "Sideboard", "Sideboards", `003491+003492+003493+003494 005437 005421 005422 005433 005458`],
  ["sideboards", "Cabinet", "Cabinets", `005392 005397 005424 005435`],
  ["shoe-racks", "Shoe Rack", "Shoe Cabinets", `005405 005404 005406`],

  ["beds", "Bed", "Four Poster", `005402 005410 005436`],
  ["beds", "Bed", "Bunk Beds", `005428`],
  ["beds", "Bed", "With Storage", `004321 004322 004469 004488 004491 004492 005361 005384 005387 005389 005394 005409 005411 005412
    005414 005417 005419 005430 008496+008497+008498 008501 008537 008532`],
  ["beds", "Bed", "Wooden Beds", `003441 003686+003846+003847+003848 003683+003684+003685 004320 005467 008494 008499 008500 008502
    008503 008504+008507 008505 008506 008508+008509 008510 008511 008512 008513 008514 008515 008516 008517 008518 008519 008520
    008521 008522 008524 008526 008527 008528 008529 008533 008534+008535 008536 008538 008539 008542 008544 008545 008546`],

  ["dining", "Dining Set", "6 Seater", `003482+003483+003484 004481 004493 005385 005386 005401 005413 005420 005439`],
  ["dining", "Dining Set", "4 Seater", `003503 005468`],
  ["dining", "Dining Table", "Dining Tables", `003495+003500 005431`],
  ["dining", "Dining Chair", "Chairs", `003487+003488+003490+003501 003502`],
  ["dining", "Dining Bench", "Benches", `003486+003498`],

  ["sofas", "Sofa", "3 Seater", `003442+003443 004480`],
  ["sofas", "Sofa Set", "Sofa Sets", `003841+003797+003823+003842+003843 005388`],
  ["sofas", "Diwan", "Diwan", `005438`],
  ["sofas", "Sofa Cum Bed", "Sofa Cum Bed", `005457`],

  ["tables", "Coffee Table", "Coffee Tables", `003433 003438 003446+003447 004486`],
  ["tables", "Side Table", "Side Tables", `003444+003497 005462`],

  ["storage", "TV Unit", "TV Units", `005423`],
  ["storage", "Wardrobe", "Wardrobes", `005465`],
  ["study", "Study Table", "Desks", `005390 005391 005393 005403 005407 005408 005432 005434`],
  ["book-shelves", "Book Shelf", "Bookcases", `003437 005429`],
  ["wall-shelves", "Mirror", "Mirrors", `005466`],
];

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const file = (id) => `1000${id}.jpg`;
const used = new Set();
const groupRows = [];
GROUPS.forEach(([cat, noun, sub, list], gi) => {
  mkdirSync(join("public/catalog", cat), { recursive: true });
  for (const token of ids(list)) for (const id of token.split("+")) {
    const src = byId.get(id);
    if (!src) throw new Error(`No photo for ${id}`);
    if (used.has(id)) throw new Error(`${id} used twice`);
    used.add(id);
    copyFileSync(join(SRC, src), join("public/catalog", cat, file(id)));
  }
  groupRows.push(`(${[q(cat), q(noun), gi, q(sub), q(ids(list).join(" "))].join(", ")})`);
});
const unused = [...byId.keys()].filter((id) => !used.has(id));

// Which sub-categories each category needs, in first-use order.
const subsFor = {};
for (const [cat, , sub] of GROUPS) (subsFor[cat] ??= []).includes(sub) || subsFor[cat].push(sub);
const existing = Object.keys(subsFor).filter((c) => !NEW_CATS.some((n) => n.slug === c));

const sql = `-- Generated by scripts/add-categories-2.mjs. Adds ${NEW_CATS.length} categories and ${used.size} photos as products
-- (no price, price on request, visible). Safe to re-run: existing slugs are left alone.
begin;

insert into public.categories (slug, name, room, blurb, image, subs, style, position)
select v.slug, v.name, v.room, v.blurb, v.image, v.subs, v.style, (select coalesce(max(position), -1) from public.categories) + v.n
from (values
${NEW_CATS.map((c, i) => `(${[q(c.slug), q(c.name), q(c.room), q(c.blurb), q(`/catalog/${c.slug}/${file(c.cover)}`), `array[${c.subs.map(q).join(", ")}]`, q(c.style), i + 1].join(", ")})`).join(",\n")}
) as v(slug, name, room, blurb, image, subs, style, n)
on conflict (slug) do nothing;

-- New sub-categories (filter chips) on existing categories.
${existing.map((c) => `update public.categories set subs = subs || array(select s from unnest(array[${subsFor[c].map(q).join(", ")}]) s where s <> all(subs)) where slug = ${q(c)};`).join("\n")}

with g(cat, noun, gi, sub, ids) as (values
${groupRows.join(",\n")}
), items as (
  select cat, noun, sub, string_to_array(t.tok, '+') as photo_ids,
         row_number() over (partition by cat order by gi, t.o) as n
  from g, unnest(string_to_array(ids, ' ')) with ordinality as t(tok, o)
), base as (
  -- continue numbering and ordering after what each category already has
  select i.*,
    (select count(*) from public.products p where p.slug like i.cat || '-design-%') as num0,
    (select coalesce(max(position), -1) + 1 from public.products p where p.category_slug = i.cat) as pos0
  from items i
)
insert into public.products (slug, category_slug, name, sub, material, finish, colour, design,
  price_paise, mrp_paise, images, dims, summary, position, price_on_request, active)
select cat || '-design-' || lpad((num0 + n)::text, 2, '0'), cat, noun || ' Design ' || lpad((num0 + n)::text, 2, '0'), sub,
  'Solid Wood', 'Natural', 'Brown', 'Classic', null, null,
  array(select '/catalog/' || cat || '/1000' || x || '.jpg' from unnest(photo_ids) x), '',
  'Made in our Baner workshop. Call or WhatsApp us for the price, wood and finish options.',
  pos0 + n - 1, true, true
from base
on conflict (slug) do nothing;

-- Every product needs one option and one size.
insert into public.product_variants (product_id, group_name, name, swatch, delta_paise, position)
select p.id, 'Finish', 'Natural', '#9a6b3f', 0, 0 from public.products p
where not exists (select 1 from public.product_variants v where v.product_id = p.id);

insert into public.product_sizes (product_id, name, delta_paise, position)
select p.id, 'Standard', 0, 0 from public.products p
where not exists (select 1 from public.product_sizes s where s.product_id = p.id);

commit;

select category_slug, count(*) filter (where price_on_request) as on_request, count(*) as total
from public.products group by 1 order by 1;
`;
writeFileSync("supabase/add-categories-2.sql", sql);
console.log(`${NEW_CATS.length} new categories, ${groupRows.length} groups, ${used.size} photos copied; not used: ${unused.join(" ") || "none"}`);
