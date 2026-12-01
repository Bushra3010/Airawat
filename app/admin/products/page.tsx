"use client";

import Link from "@/components/AppLink";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { formatINR, img } from "@/lib/catalog";
import { friendlyError, refreshSite, rupees } from "@/lib/admin";
import { browserClient } from "@/lib/supabase-browser";
import { Badge, Button, ButtonLink, Notice, PageHeader, Skeleton, inputCls } from "@/components/admin/ui";

type Row = { id: string; slug: string; name: string; category_slug: string; price_paise: number | null; mrp_paise: number | null; images: string[]; active: boolean; deal: boolean; updated_at: string };

function Products() {
  const router = useRouter();
  const sp = useSearchParams();
  const show = sp.get("show") ?? "all";
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cats, setCats] = useState<{ slug: string; name: string }[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);

  useEffect(() => {
    const sb = browserClient();
    Promise.all([
      sb.from("products").select("id, slug, name, category_slug, price_paise, mrp_paise, images, active, deal, updated_at").order("position"),
      sb.from("categories").select("slug, name").order("position"),
    ]).then(([p, c]) => {
      if (p.error || c.error) return setError((p.error ?? c.error)!.message);
      setRows(p.data as Row[]);
      setCats(c.data ?? []);
    });
  }, []);

  const catName = useMemo(() => Object.fromEntries(cats.map((c) => [c.slug, c.name])), [cats]);
  const shown = (rows ?? []).filter((r) =>
    (show === "all" || (show === "hidden" ? !r.active : r.active)) &&
    (!cat || r.category_slug === cat) &&
    (!q || r.name.toLowerCase().includes(q.toLowerCase())),
  );
  const setShow = (v: string) => router.replace(v === "all" ? "/admin/products" : `/admin/products?show=${v}`);

  const pickedShown = shown.filter((r) => picked.has(r.id));
  const allPicked = shown.length > 0 && pickedShown.length === shown.length;
  const toggle = (id: string) => setPicked((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleAll = () => setPicked(allPicked ? new Set() : new Set(shown.map((r) => r.id)));
  const label = (list: Row[]) => (list.length === 1 ? `“${list[0].name}”` : `${list.length} products`);

  /** Show or hide products in the shop. They stay in the admin either way. */
  const setActive = async (list: Row[], active: boolean) => {
    if (!list.length) return;
    setBusy(true);
    setMsg(null);
    const ids = list.map((r) => r.id);
    const { error } = await browserClient().from("products").update({ active }).in("id", ids);
    if (error) { setBusy(false); return setMsg({ kind: "error", text: friendlyError(error.message) }); }
    setRows((all) => all?.map((r) => (ids.includes(r.id) ? { ...r, active } : r)) ?? null);
    setPicked(new Set());
    const refreshed = await refreshSite();
    setBusy(false);
    setMsg({ kind: "ok", text: `${active ? "Showing" : "Hid"} ${label(list)}${active ? " in the shop" : " from the shop"}.${refreshed ? " The shop updates in about 5 minutes." : ""}` });
  };

  /** Delete products for good. Ones that appear in past orders can't be deleted, only hidden. */
  const remove = async (list: Row[]) => {
    if (!list.length) return;
    if (!confirm(`Delete ${label(list)} permanently? This can't be undone.\n\nTo take ${list.length === 1 ? "it" : "them"} off the shop but keep ${list.length === 1 ? "it" : "them"}, use Hide instead.`)) return;
    setBusy(true);
    setMsg(null);
    const sb = browserClient();
    const deleted: string[] = [];
    const inOrders: Row[] = [];
    let failure = "";
    // One request when possible; one at a time if some of them are in orders.
    const all = await sb.from("products").delete().in("id", list.map((r) => r.id)).select("id");
    if (!all.error) deleted.push(...(all.data ?? []).map((r) => r.id as string));
    else {
      for (const r of list) {
        const { data, error } = await sb.from("products").delete().eq("id", r.id).select("id");
        if (!error) deleted.push(...(data ?? []).map((d) => d.id as string));
        else if (/order_lines/.test(error.message)) inOrders.push(r);
        else failure = friendlyError(error.message);
      }
    }
    setRows((rs) => rs?.filter((r) => !deleted.includes(r.id)) ?? null);
    setPicked(new Set());
    const refreshed = deleted.length ? await refreshSite() : false;
    setBusy(false);
    const parts = [
      deleted.length ? `Deleted ${deleted.length === 1 && list.length === 1 ? label(list) : `${deleted.length} product${deleted.length === 1 ? "" : "s"}`}.${refreshed ? " The shop updates in about 5 minutes." : ""}` : "",
      inOrders.length ? `${label(inOrders)} ${inOrders.length === 1 ? "appears" : "appear"} in past orders, so ${inOrders.length === 1 ? "it" : "they"} can't be deleted. Hide ${inOrders.length === 1 ? "it" : "them"} instead.` : "",
      failure,
      !all.error && deleted.length < list.length ? "Some products weren't deleted. Refresh the page and try again." : "",
    ].filter(Boolean);
    setMsg({ kind: inOrders.length || failure || deleted.length < list.length ? "error" : "ok", text: parts.join(" ") });
  };

  return (
    <>
      <PageHeader title="Products" sub={rows ? `${rows.length} products, ${rows.filter((r) => !r.active).length} hidden` : undefined} action={<ButtonLink href="/admin/products/new"><Plus size={16} /> New product</ButtonLink>} />
      {error && <Notice kind="error">{error}</Notice>}
      {msg && <div className="mb-4"><Notice kind={msg.kind}>{msg.text}</Notice></div>}

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search size={16} className="absolute left-3 top-3 text-muted" />
          <label htmlFor="psearch" className="sr-only">Search products</label>
          <input id="psearch" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" className={`${inputCls} pl-9`} />
        </div>
        <label className="sr-only" htmlFor="pcat">Category</label>
        <select id="pcat" value={cat} onChange={(e) => setCat(e.target.value)} className={`${inputCls} w-auto`}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <div role="group" aria-label="Visibility" className="flex overflow-hidden rounded-md border border-border bg-surface text-sm">
          {[["all", "All"], ["live", "In shop"], ["hidden", "Hidden"]].map(([v, l]) => (
            <button key={v} onClick={() => setShow(v)} aria-pressed={show === v} className={`px-3 ${show === v ? "bg-accent text-on-accent" : "hover:bg-surface-alt"}`}>{l}</button>
          ))}
        </div>
      </div>

      {pickedShown.length > 0 && (
        <div className="sticky top-2 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-accent/30 bg-surface p-2 pl-4 shadow-card">
          <span className="mr-auto text-sm font-semibold">{pickedShown.length} selected</span>
          <Button variant="outline" disabled={busy} onClick={() => setActive(pickedShown, false)}><EyeOff size={16} /> Hide</Button>
          <Button variant="outline" disabled={busy} onClick={() => setActive(pickedShown, true)}><Eye size={16} /> Show in shop</Button>
          <Button variant="danger" disabled={busy} onClick={() => remove(pickedShown)}><Trash2 size={16} /> Delete</Button>
          <Button variant="ghost" disabled={busy} onClick={() => setPicked(new Set())} aria-label="Clear selection"><X size={16} /></Button>
        </div>
      )}

      {!rows && !error ? <Skeleton rows={6} /> : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="w-10 py-3 pl-4"><input type="checkbox" checked={allPicked} onChange={toggleAll} disabled={!shown.length} aria-label="Select all shown products" className="h-4 w-4 accent-[var(--color-accent)]" /></th>
                <th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3 text-right">Price</th><th className="px-4 py-3 text-right">MRP</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {shown.map((r) => (
                <tr key={r.id} className={picked.has(r.id) ? "bg-accent/5" : "hover:bg-surface-alt/50"}>
                  <td className="py-2.5 pl-4"><input type="checkbox" checked={picked.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Select ${r.name}`} className="h-4 w-4 accent-[var(--color-accent)]" /></td>
                  <td className="px-4 py-2.5">
                    <Link href={`/admin/products/${r.id}`} className="flex items-center gap-3 font-medium hover:text-accent">
                      <span className="h-11 w-14 shrink-0 overflow-hidden rounded bg-surface-alt">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {r.images[0] && <img src={img(r.images[0], 120)} alt="" className="h-full w-full object-cover" />}
                      </span>
                      {r.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-muted">{catName[r.category_slug] ?? r.category_slug}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{r.price_paise ? formatINR(rupees(r.price_paise)) : <span className="text-muted">Not set</span>}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-muted">{r.mrp_paise ? formatINR(rupees(r.mrp_paise)) : "—"}</td>
                  <td className="space-x-1 px-4 py-2.5">{r.active ? <Badge tone="good">In shop</Badge> : <Badge>Hidden</Badge>}{r.deal && <Badge tone="warn">Deal</Badge>}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                    <button onClick={() => setActive([r], !r.active)} disabled={busy} title={r.active ? "Hide from shop" : "Show in shop"} aria-label={`${r.active ? "Hide" : "Show"} ${r.name}`}
                      className="inline-grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-surface-alt hover:text-ink disabled:opacity-40">
                      {r.active ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button onClick={() => remove([r])} disabled={busy} title="Delete" aria-label={`Delete ${r.name}`}
                      className="ml-1 inline-grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-40">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No products match.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function ProductsPage() {
  return <Suspense><Products /></Suspense>;
}
