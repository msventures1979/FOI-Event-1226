import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/supabase/admin";
import { getEvent, getFreeSlots } from "@/lib/event";
import { Liste, type Row } from "./liste";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "FOI Backoffice", robots: { index: false } };

type Raw = Record<string, unknown> & { event_registrations: unknown; event_interest: unknown };
const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

export default async function Page() {
  const email = await requireAdmin();
  const ev = await getEvent();
  const [{ data }, slots] = await Promise.all([
    db()
      .from("event_guests")
      .select("id,first_name,last_name,title,company,email,linkedin,du,note,status,offer_expires_at,waitlist_position,bounced,event_registrations(participation_type,requested_type,mobile,diet,start_number,created_at),event_interest(answer)")
      .eq("event_id", ev.id)
      .order("last_name")
      .limit(3000),
    getFreeSlots(ev.id),
  ]);

  const rows: Row[] = ((data ?? []) as Raw[]).map((g) => {
    const reg = one(g.event_registrations as Row["reg"] | Row["reg"][] | null);
    const int = one(g.event_interest as { answer: string } | { answer: string }[] | null);
    return {
      id: String(g.id),
      first_name: String(g.first_name ?? ""),
      last_name: String(g.last_name ?? ""),
      title: String(g.title ?? ""),
      company: String(g.company ?? ""),
      email: String(g.email ?? ""),
      linkedin: String(g.linkedin ?? ""),
      du: Boolean(g.du),
      note: String(g.note ?? ""),
      status: String(g.status),
      offer_expires_at: (g.offer_expires_at as string | null) ?? null,
      waitlist_position: (g.waitlist_position as number | null) ?? null,
      bounced: Boolean(g.bounced),
      reg: reg ?? null,
      interest: int?.answer ?? null,
    };
  });

  const date = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(ev.starts_at));
  return <Liste rows={rows} eventName={`FOI Racing · ${date}`} capacity={slots.total} free={slots.free} admin={email} />;
}
