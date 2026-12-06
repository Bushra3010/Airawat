"use client";

import Link from "@/components/AppLink";
import { useEffect, useState } from "react";
import { Download, MessageCircle, Phone, Trash2 } from "lucide-react";
import { friendlyError } from "@/lib/admin";
import { browserClient } from "@/lib/supabase-browser";
import { Button, Notice, PageHeader, Skeleton } from "@/components/admin/ui";

type Enquiry = { id: string; name: string; phone: string; email: string | null; interest: string; message: string; page: string; status: "new" | "contacted" | "closed"; created_at: string };
const STATUSES = [["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"]] as const;

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Contact form enquiries from the keyword landing pages. */
export default function EnquiriesPage() {
  const [rows, setRows] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [show, setShow] = useState<"open" | "all">("open");

  useEffect(() => {
    browserClient().from("enquiries").select("*").order("created_at", { ascending: false }).limit(2000)
      .then(({ data, error }) => (error ? setError(friendlyError(error.message)) : setRows(data as Enquiry[])));
  }, []);

  const setStatus = async (r: Enquiry, status: Enquiry["status"]) => {
    const { error } = await browserClient().from("enquiries").update({ status }).eq("id", r.id);
    if (error) return setError(friendlyError(error.message));
    setRows((all) => all?.map((x) => (x.id === r.id ? { ...x, status } : x)) ?? null);
  };

  const remove = async (r: Enquiry) => {
    if (!confirm(`Delete the enquiry from ${r.name}? This can't be undone.`)) return;
    const { error } = await browserClient().from("enquiries").delete().eq("id", r.id);
    if (error) return setError(friendlyError(error.message));
    setRows((all) => all?.filter((x) => x.id !== r.id) ?? null);
  };

  const exportCsv = () => {
    if (!rows?.length) return;
    const lines = [["Date", "Name", "Mobile", "Email", "Looking for", "Message", "Page", "Status"],
      ...rows.map((r) => [r.created_at, r.name, `+91${r.phone}`, r.email ?? "", r.interest, r.message, r.page, r.status])];
    const csv = lines.map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `airawat-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const shown = (rows ?? []).filter((r) => show === "all" || r.status !== "closed");
  const fresh = (rows ?? []).filter((r) => r.status === "new").length;

  return (
    <>
      <PageHeader
        title="Enquiries"
        sub={rows ? `${fresh} new · ${rows.length} in total. Sent from the contact form on the keyword landing pages.` : "Sent from the contact form on the keyword landing pages."}
        action={<Button variant="outline" onClick={exportCsv} disabled={!rows?.length}><Download size={16} /> Download CSV</Button>}
      />
      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}
      <div role="group" aria-label="Show" className="mb-4 flex w-fit overflow-hidden rounded-md border border-border bg-surface text-sm">
        {[["open", "Open"], ["all", "All"]].map(([v, l]) => (
          <button key={v} onClick={() => setShow(v as "open" | "all")} aria-pressed={show === v} className={`px-3 py-1.5 ${show === v ? "bg-accent text-on-accent" : "hover:bg-surface-alt"}`}>{l}</button>
        ))}
      </div>
      {!rows && !error ? <Skeleton rows={5} /> : !shown.length ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">No enquiries {show === "open" ? "waiting" : "yet"}. They appear here when someone sends the contact form.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className={`rounded-lg border bg-surface p-4 md:p-5 ${r.status === "new" ? "border-accent/40" : "border-border"}`}>
              <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
                <div className="mr-auto">
                  <p className="font-semibold">{r.name} <span className="ml-1 font-normal tabular-nums text-muted">+91 {r.phone.slice(0, 5)} {r.phone.slice(5)}</span></p>
                  <p className="text-xs text-muted">{fmt(r.created_at)}{r.email ? ` · ${r.email}` : ""}{r.page ? <> · from <Link href={r.page} className="underline">{r.page}</Link></> : null}</p>
                </div>
                <select value={r.status} onChange={(e) => setStatus(r, e.target.value as Enquiry["status"])} aria-label={`Status of ${r.name}'s enquiry`} className="h-9 rounded-md border border-border bg-surface px-2 pr-8 text-sm">
                  {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <a href={`tel:+91${r.phone}`} aria-label={`Call ${r.name}`} className="grid h-9 w-9 place-items-center rounded text-accent hover:bg-surface-alt"><Phone size={16} /></a>
                <a href={`https://wa.me/91${r.phone}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.name}`} className="grid h-9 w-9 place-items-center rounded text-accent hover:bg-surface-alt"><MessageCircle size={16} /></a>
                <button onClick={() => remove(r)} aria-label={`Delete ${r.name}'s enquiry`} className="grid h-9 w-9 place-items-center rounded text-danger hover:bg-danger/10"><Trash2 size={16} /></button>
              </div>
              {r.interest && <p className="mt-3 text-sm"><span className="text-muted">Looking for:</span> {r.interest}</p>}
              {r.message && <p className="mt-1 whitespace-pre-line text-sm">{r.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
