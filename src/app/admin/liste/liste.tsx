"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { absagen, bestaetigungErneut, neuerGast, saveGuest, verlauf, zusagen, type Result } from "./actions";

export type Row = {
  id: string;
  first_name: string;
  last_name: string;
  title: string;
  company: string;
  email: string;
  linkedin: string;
  du: boolean;
  note: string;
  status: string;
  offer_expires_at: string | null;
  waitlist_position: number | null;
  bounced: boolean;
  reg: { participation_type: string | null; requested_type: string | null; mobile: string; diet: string; start_number: number | null; created_at: string | null } | null;
  interest: string | null;
};

type Gruppe = "zugesagt" | "offen" | "keine" | "abgesagt";
const GRUPPE: Record<string, Gruppe> = {
  angemeldet: "zugesagt", bestaetigt: "zugesagt", eingecheckt: "zugesagt",
  angeboten: "offen", warteliste: "offen",
  eingeladen: "keine",
  abgesagt: "abgesagt", storniert: "abgesagt", verfallen: "abgesagt",
};
const LABEL: Record<Gruppe, string> = { zugesagt: "Zugesagt", offen: "Offen", keine: "Keine Antwort", abgesagt: "Abgesagt" };
const BADGE: Record<Gruppe, string> = {
  zugesagt: "border-gold bg-gold/15 text-gold-light",
  offen: "border-[#6b6b6b] text-white",
  keine: "border-[#333] text-[#bbb]",
  abgesagt: "border-[#333] text-dim",
};
const TEIL: Record<string, string> = { own: "Eigener Wagen", taxi: "Drift-Beifahrer", dinner: "Nur Dinner" };
const INTEREST: Record<string, string> = { dabei: "Save the Date: dabei", interessiert: "Save the Date: interessiert", nicht: "Save the Date: nicht dabei" };
const fmt = (iso: string) =>
  new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

function hint(r: Row): string {
  if (r.bounced) return "E-Mail kommt nicht an";
  if (r.status === "angeboten" && r.offer_expires_at) return `Platz reserviert bis ${fmt(r.offer_expires_at)}`;
  if (r.status === "warteliste") return `Warteliste${r.waitlist_position ? ` · Platz ${r.waitlist_position}` : ""}`;
  if (r.status === "verfallen") return "Angebot verfallen";
  if (r.status === "eingecheckt") return "Eingecheckt";
  if (r.status === "eingeladen" && r.interest) return INTEREST[r.interest] ?? "";
  return "";
}
const name = (r: Row) => `${r.title ? r.title + " " : ""}${r.first_name} ${r.last_name}`.trim();

export function Liste({ rows, eventName, capacity, free, admin }: { rows: Row[]; eventName: string; capacity: number; free: number; admin: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Gruppe | "alle">("zugesagt");
  const [sort, setSort] = useState<"neu" | "name">("neu");
  const [selId, setSelId] = useState<string | null>(null);
  const [neu, setNeu] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), toast.ok ? 4500 : 12000);
    return () => clearTimeout(id);
  }, [toast]);

  const searched = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) => `${r.first_name} ${r.last_name} ${r.company} ${r.email}`.toLowerCase().includes(term));
  }, [rows, q]);
  const count = (g: Gruppe | "alle") => (g === "alle" ? searched.length : searched.filter((r) => GRUPPE[r.status] === g).length);
  const byName = (a: Row, b: Row) => `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`, "de");
  const shown = searched
    .filter((r) => filter === "alle" || GRUPPE[r.status] === filter)
    .sort((a, b) => (sort === "name" ? byName(a, b) : (b.reg?.created_at ?? "").localeCompare(a.reg?.created_at ?? "") || byName(a, b)));
  const head = (key: "name" | "neu", label: string) => (
    <button onClick={() => setSort(key)} className={`text-left uppercase tracking-[0.08em] hover:text-white ${sort === key ? "text-gold" : ""}`}>
      {label} {sort === key ? (key === "neu" ? "↓" : "↑") : ""}
    </button>
  );
  const zu = rows.filter((r) => GRUPPE[r.status] === "zugesagt").length;
  const offen = rows.filter((r) => GRUPPE[r.status] === "offen").length;
  const sel = rows.find((r) => r.id === selId) ?? null;

  const after = (r: Result) => {
    setToast(r);
    if (!r.ok) return;
    // außerhalb der laufenden Transition neu laden (sonst bleibt die Liste nach Mail-Aktionen stehen)
    setTimeout(() => router.refresh(), 0);
    setTimeout(() => router.refresh(), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <span className="font-display text-[15px] font-semibold uppercase tracking-[0.18em] text-gold">FOI · Backoffice</span>
          <span className="text-sm text-[#ccc]">{eventName}</span>
          <span className="flex-1" />
          <Link href="/admin/checkin" className="text-sm text-dim no-underline hover:text-white">Check-in</Link>
          <Link href="/admin" className="text-sm text-dim no-underline hover:text-white">Alter Admin</Link>
          <span className="text-xs text-dim">{admin}</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 pb-16 pt-7">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Zugesagt" value={zu} gold />
          <Stat label="Offen" value={offen} />
          <Stat label="Freie Plätze" value={free} sub={`von ${capacity}`} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="q" className="sr-only">Suche</label>
          <input
            id="q"
            className="field !mt-0 min-w-0 flex-[1_1_320px] !py-3.5 !text-base"
            placeholder="Name, Firma oder E-Mail suchen …"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (e.target.value && filter !== "alle") setFilter("alle");
            }}
          />
          {/* Download-Route, kein Seitenwechsel */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/export/teilnehmer" className="btn-ghost no-underline">Excel</a>
          <button className="btn-gold" onClick={() => { setNeu(true); setSelId(null); }}>+ Gast</button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["zugesagt", "offen", "keine", "abgesagt", "alle"] as const).map((g) => (
            <button
              key={g}
              onClick={() => setFilter(g)}
              className={`min-h-[44px] rounded-full border px-4 text-[13px] ${filter === g ? "border-white bg-white text-black" : "border-line-strong text-white hover:border-[#555]"}`}
            >
              {g === "alle" ? "Alle" : LABEL[g]} · {count(g)}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-[10px] border border-line">
          <div className="min-w-[820px]">
            <div className="grid grid-cols-[2.3fr_1.2fr_1.5fr_1fr_0.5fr_0.5fr] gap-3 border-b border-line px-4 py-3 text-xs uppercase tracking-[0.08em] text-dim">
              {head("name", "Name")}<span>Teilnahme</span><span>Status</span>{head("neu", "Angemeldet")}<span>Nr.</span><span>Anrede</span>
            </div>
            {shown.map((r) => {
              const g = GRUPPE[r.status] ?? "keine";
              const h = hint(r);
              return (
                <button
                  key={r.id}
                  onClick={() => { setSelId(r.id); setNeu(false); }}
                  className={`grid min-h-[56px] w-full grid-cols-[2.3fr_1.2fr_1.5fr_1fr_0.5fr_0.5fr] items-center gap-3 border-b border-[#1a1a1a] px-4 py-2.5 text-left hover:bg-[#151515] ${selId === r.id ? "bg-[#151515]" : ""}`}
                >
                  <span className="flex flex-col">
                    <span className="font-medium">
                      {name(r)}
                      {r.linkedin && (
                        <span
                          role="link"
                          tabIndex={0}
                          title="LinkedIn-Profil öffnen"
                          onClick={(e) => { e.stopPropagation(); window.open(r.linkedin, "_blank", "noopener"); }}
                          onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); e.preventDefault(); window.open(r.linkedin, "_blank", "noopener"); } }}
                          className="ml-2 inline-block cursor-pointer rounded-sm bg-[#0a66c2] px-1 align-middle text-[10px] font-bold leading-4 text-white"
                        >
                          in
                        </span>
                      )}
                    </span>
                    <span className="text-[13px] text-dim">{r.company || "—"}</span>
                  </span>
                  <span className="text-[14px]">{r.reg?.participation_type ? TEIL[r.reg.participation_type] : "—"}</span>
                  <span className="flex flex-col items-start gap-0.5">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs ${BADGE[g]}`}>{LABEL[g]}</span>
                    {h && <span className="text-xs text-dim">{h}</span>}
                  </span>
                  <span className="text-[14px] text-dim">{r.reg?.created_at ? fmt(r.reg.created_at) : "—"}</span>
                  <span className="text-dim">{r.reg?.start_number ?? "—"}</span>
                  <span className="text-dim">{r.du ? "Du" : "Sie"}</span>
                </button>
              );
            })}
            {shown.length === 0 && <div className="px-4 py-12 text-center text-dim">Keine Treffer.</div>}
          </div>
        </div>
      </main>

      {(sel || neu) && (
        <>
          <div className="fixed inset-0 z-10 bg-black/60" onClick={() => { setSelId(null); setNeu(false); }} />
          <aside className="fixed inset-y-0 right-0 z-20 flex w-[480px] max-w-full flex-col gap-5 overflow-y-auto border-l border-line-strong bg-[#111] p-6">
            {neu ? (
              <NeuForm onClose={() => setNeu(false)} onDone={(r) => { after(r); if (r.ok) setNeu(false); }} />
            ) : (
              sel && <Karte key={sel.id + sel.status} r={sel} onClose={() => setSelId(null)} onDone={after} />
            )}
          </aside>
        </>
      )}

      {toast && (
        <div role="status" className={`fixed bottom-6 left-1/2 z-30 max-w-[90%] -translate-x-1/2 rounded-lg px-5 py-3 font-medium ${toast.ok ? "bg-white text-black" : "bg-[#5c1d1d] text-white"}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, sub, gold }: { label: string; value: number; sub?: string; gold?: boolean }) {
  return (
    <div className="rounded-[10px] border border-line px-4 py-3">
      <div className="text-[13px] text-dim">{label}</div>
      <div className={`font-display text-4xl font-semibold leading-tight ${gold ? "text-gold" : ""}`}>{value}</div>
      {sub && <div className="text-xs text-dim">{sub}</div>}
    </div>
  );
}

function Kopf({ title, sub, onClose }: { title: string; sub: string; onClose: () => void }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-1">
        <h2 className="font-display text-3xl font-semibold leading-tight">{title}</h2>
        <div className="mt-1 text-dim">{sub}</div>
      </div>
      <button aria-label="Schließen" onClick={onClose} className="h-11 w-11 rounded-md border border-line-strong text-lg hover:border-[#555]">×</button>
    </div>
  );
}

function DuSie({ du, set }: { du: boolean; set: (v: boolean) => void }) {
  const cls = (on: boolean) => `min-h-[44px] flex-1 rounded-md border ${on ? "border-gold bg-gold font-semibold text-black" : "border-line-strong text-white"}`;
  return (
    <div>
      <span className="lbl">Anrede in Mails</span>
      <div className="flex gap-2">
        <button type="button" className={cls(du)} onClick={() => set(true)}>Du</button>
        <button type="button" className={cls(!du)} onClick={() => set(false)}>Sie</button>
      </div>
    </div>
  );
}

function TeilSelect({ value, set, id }: { value: string; set: (v: string) => void; id: string }) {
  return (
    <div>
      <label className="lbl" htmlFor={id}>Teilnahme</label>
      <select id={id} className="field" value={value} onChange={(e) => set(e.target.value)}>
        <option value="">bitte wählen</option>
        <option value="own">Eigener Wagen</option>
        <option value="taxi">Drift-Beifahrer</option>
        <option value="dinner">Nur Dinner</option>
      </select>
    </div>
  );
}

function Karte({ r, onClose, onDone }: { r: Row; onClose: () => void; onDone: (r: Result) => void }) {
  const g = GRUPPE[r.status] ?? "keine";
  const [f, setF] = useState({
    first_name: r.first_name, last_name: r.last_name, company: r.company, email: r.email, linkedin: r.linkedin, du: r.du, note: r.note,
    mobile: r.reg?.mobile ?? "", diet: r.reg?.diet ?? "", participation_type: r.reg?.participation_type ?? "",
  });
  const [ask, setAsk] = useState<null | "zusagen" | "absagen" | "erneut">(null);
  const [typ, setTyp] = useState(r.reg?.participation_type ?? r.reg?.requested_type ?? "");
  const [hist, setHist] = useState<{ d: string; t: string }[] | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    verlauf(r.id).then(setHist).catch(() => setHist([]));
  }, [r.id, r.status]);

  const run = (fn: () => Promise<Result>) => start(async () => { const res = await fn(); setAsk(null); onDone(res); });
  const h = hint(r);
  const sub = [r.company || "—", r.reg?.start_number ? `Startnummer ${r.reg.start_number}` : ""].filter(Boolean).join(" · ");
  const vn = r.first_name || r.last_name;

  return (
    <>
      <Kopf title={name(r)} sub={sub} onClose={onClose} />
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2.5 py-0.5 text-xs ${BADGE[g]}`}>{LABEL[g]}</span>
        {h && <span className="text-[13px] text-dim">{h}</span>}
      </div>

      {!ask && (
        <div className="flex flex-wrap gap-2">
          {g !== "zugesagt" && <button className="btn-gold" onClick={() => setAsk("zusagen")}>{g === "abgesagt" ? "Doch zusagen" : "Zusagen"}</button>}
          {g === "zugesagt" && <button className="btn-ghost" onClick={() => setAsk("erneut")}>Bestätigung nochmal senden</button>}
          {g !== "abgesagt" && r.status !== "eingecheckt" && <button className="btn-ghost" onClick={() => setAsk("absagen")}>Absagen</button>}
        </div>
      )}
      {ask && (
        <div className="flex flex-col gap-3 rounded-lg border border-gold/60 bg-gold/5 p-4">
          {ask === "zusagen" && (
            <>
              <TeilSelect id="typ" value={typ} set={setTyp} />
              <p className="m-0 text-[14px]">{vn} wird zugesagt und bekommt sofort die Bestätigungsmail ({r.du ? "Du" : "Sie"}).</p>
            </>
          )}
          {ask === "absagen" && <p className="m-0 text-[14px]">{vn} wird abgesagt und bekommt sofort die Absage-Mail. Der Platz wird frei.</p>}
          {ask === "erneut" && <p className="m-0 text-[14px]">Die Bestätigungsmail geht noch einmal an {r.email}.</p>}
          <div className="flex gap-2">
            <button
              className="btn-gold"
              disabled={pending || (ask === "zusagen" && !typ)}
              onClick={() => run(() => (ask === "zusagen" ? zusagen(r.id, typ) : ask === "absagen" ? absagen(r.id) : bestaetigungErneut(r.id)))}
            >
              {pending ? "Einen Moment …" : ask === "zusagen" ? "Ja, zusagen und senden" : ask === "absagen" ? "Ja, absagen" : "Ja, senden"}
            </button>
            <button className="btn-ghost" disabled={pending} onClick={() => setAsk(null)}>Abbrechen</button>
          </div>
        </div>
      )}

      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => { e.preventDefault(); run(() => saveGuest({ id: r.id, ...f })); }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div><label className="lbl" htmlFor="vn">Vorname</label><input id="vn" className="field" value={f.first_name} onChange={set("first_name")} /></div>
          <div><label className="lbl" htmlFor="nn">Nachname</label><input id="nn" className="field" value={f.last_name} onChange={set("last_name")} /></div>
        </div>
        <div><label className="lbl" htmlFor="fi">Firma</label><input id="fi" className="field" value={f.company} onChange={set("company")} /></div>
        <div><label className="lbl" htmlFor="em">E-Mail</label><input id="em" type="email" className="field" value={f.email} onChange={set("email")} /></div>
        <div>
          <label className="lbl" htmlFor="li">LinkedIn</label>
          <input id="li" type="url" className="field" placeholder="https://www.linkedin.com/in/…" value={f.linkedin} onChange={set("linkedin")} />
          {r.linkedin && <a href={r.linkedin} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs">Profil öffnen ↗</a>}
        </div>
        {r.reg && (
          <div className="grid grid-cols-2 gap-3">
            <div><label className="lbl" htmlFor="mo">Mobil</label><input id="mo" className="field" value={f.mobile} onChange={set("mobile")} /></div>
            <div>
              <label className="lbl" htmlFor="es">Essen</label>
              <select id="es" className="field" value={f.diet} onChange={set("diet")}>
                <option value="">keine Angabe</option>
                <option value="Fleisch">Fleisch</option>
                <option value="Vegetarisch">Vegetarisch</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>
          </div>
        )}
        {g === "zugesagt" && <TeilSelect id="tn" value={f.participation_type} set={(v) => setF({ ...f, participation_type: v })} />}
        <DuSie du={f.du} set={(v) => setF({ ...f, du: v })} />
        <div><label className="lbl" htmlFor="no">Notiz</label><textarea id="no" rows={2} className="field" value={f.note} onChange={set("note")} /></div>
        <div className="flex items-center gap-3">
          <button className="btn-ghost" disabled={pending}>Speichern</button>
          <span className="text-xs text-dim">Speichern verschickt keine Mail.</span>
        </div>
      </form>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <span className="text-xs uppercase tracking-[0.08em] text-dim">Verlauf</span>
        {hist === null && <span className="text-[13px] text-dim">lädt …</span>}
        {hist?.length === 0 && <span className="text-[13px] text-dim">Noch nichts.</span>}
        {hist?.map((v, i) => (
          <div key={i} className="flex gap-3 text-[13px]"><span className="w-[100px] shrink-0 text-dim">{v.d}</span><span>{v.t}</span></div>
        ))}
      </div>
    </>
  );
}

function NeuForm({ onClose, onDone }: { onClose: () => void; onDone: (r: Result) => void }) {
  const [f, setF] = useState({ first_name: "", last_name: "", email: "", company: "", du: false, direkt: true, participation_type: "" });
  const [pending, start] = useTransition();
  const set = (k: "first_name" | "last_name" | "email" | "company") => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); start(async () => onDone(await neuerGast(f))); }}>
      <Kopf title="Neuer Gast" sub="FOI Racing" onClose={onClose} />
      <div className="grid grid-cols-2 gap-3">
        <div><label className="lbl" htmlFor="nvn">Vorname</label><input id="nvn" className="field" value={f.first_name} onChange={set("first_name")} /></div>
        <div><label className="lbl" htmlFor="nnn">Nachname</label><input id="nnn" required className="field" value={f.last_name} onChange={set("last_name")} /></div>
      </div>
      <div><label className="lbl" htmlFor="nem">E-Mail</label><input id="nem" type="email" required className="field" value={f.email} onChange={set("email")} /></div>
      <div><label className="lbl" htmlFor="nfi">Firma</label><input id="nfi" className="field" value={f.company} onChange={set("company")} /></div>
      <DuSie du={f.du} set={(v) => setF({ ...f, du: v })} />
      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" className="h-5 w-5 accent-[#e6941a]" checked={f.direkt} onChange={(e) => setF({ ...f, direkt: e.target.checked })} />
        Gleich zusagen und Bestätigung senden
      </label>
      {f.direkt && <TeilSelect id="ntn" value={f.participation_type} set={(v) => setF({ ...f, participation_type: v })} />}
      <button className="btn-gold" disabled={pending || (f.direkt && !f.participation_type)}>
        {pending ? "Einen Moment …" : f.direkt ? "Anlegen, zusagen und Bestätigung senden" : "Anlegen (ohne Mail)"}
      </button>
    </form>
  );
}
