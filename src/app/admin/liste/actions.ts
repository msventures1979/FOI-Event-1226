"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/supabase/admin";
import { generateCode, getEvent } from "@/lib/event";
import { processQueue, sendNow } from "@/lib/mail/queue";
import type { ParticipationType } from "@/lib/types";

/**
 * Aktionen der vereinfachten Gästeliste (admin.frontlineofinnovation.de).
 * Nutzt bewusst dieselben Datenbankfunktionen wie Website und alter Admin
 * (register_guest, decline_guest, sendNow) – keine eigene Platz- oder Mail-Logik.
 */

export type Result = { ok: true; msg: string } | { ok: false; msg: string };

const TYPES: ParticipationType[] = ["own", "taxi", "dinner"];
const ZUGESAGT = ["angemeldet", "bestaetigt", "eingecheckt"];
const t = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function done(msg: string): Result {
  revalidatePath("/admin/liste");
  revalidatePath("/admin/gaeste");
  return { ok: true, msg };
}

async function guest(id: string) {
  const { data } = await db().from("event_guests").select("*, event_registrations(*)").eq("id", id).single();
  if (!data) return null;
  const reg = Array.isArray(data.event_registrations) ? data.event_registrations[0] ?? null : data.event_registrations;
  return { g: data, reg };
}

export type GuestPatch = {
  id: string;
  first_name: string;
  last_name: string;
  company: string;
  email: string;
  du: boolean;
  note: string;
  mobile?: string;
  diet?: string;
  participation_type?: string;
};

/** Stammdaten speichern – verschickt keine Mail. */
export async function saveGuest(p: GuestPatch): Promise<Result> {
  await requireAdmin();
  const cur = await guest(t(p.id, 64));
  if (!cur) return { ok: false, msg: "Gast nicht gefunden." };
  const email = t(p.email).toLowerCase();
  const last = t(p.last_name, 80);
  if (!EMAIL.test(email) || !last) return { ok: false, msg: "Bitte Nachname und eine gültige E-Mail-Adresse angeben." };
  const emailChanged = email !== String(cur.g.email).toLowerCase();

  const { error } = await db()
    .from("event_guests")
    .update({
      first_name: t(p.first_name, 80),
      last_name: last,
      company: t(p.company),
      email,
      du: Boolean(p.du),
      note: t(p.note, 2000),
      bounced: emailChanged ? false : cur.g.bounced,
    })
    .eq("id", cur.g.id);
  if (error) return { ok: false, msg: /duplicate|unique/i.test(error.message) ? "Diese E-Mail-Adresse gehört schon zu einem anderen Gast." : error.message };

  if (cur.reg) {
    const regPatch: Record<string, string> = { mobile: t(p.mobile, 40), diet: t(p.diet, 40) };
    const type = t(p.participation_type, 10) as ParticipationType;
    if (ZUGESAGT.includes(cur.g.status) && TYPES.includes(type) && type !== cur.reg.participation_type) {
      regPatch.participation_type = type;
      regPatch.requested_type = type;
    }
    await db().from("event_registrations").update(regPatch).eq("guest_id", cur.g.id);
  }
  await db()
    .from("status_log")
    .insert({ guest_id: cur.g.id, from_status: emailChanged ? String(cur.g.email) : null, to_status: emailChanged ? `email:${email}` : "bearbeitet", actor: "admin" })
    .then(() => undefined, () => undefined);
  return done("Gespeichert.");
}

/**
 * Zusagen durch die Gastgeber – auch nach Anmeldeschluss und für zuvor Abgesagte.
 * Ablauf wie bisher von Hand: Platz kurz reservieren (Status „angeboten“), dann die
 * reguläre Anmeldefunktion register_guest (Startnummer, Status), dann Bestätigung.
 */
export async function zusagen(id: string, type: string): Promise<Result> {
  await requireAdmin();
  const cur = await guest(t(id, 64));
  if (!cur) return { ok: false, msg: "Gast nicht gefunden." };
  if (ZUGESAGT.includes(cur.g.status)) return { ok: false, msg: "Ist schon zugesagt." };
  const pt = t(type, 10) as ParticipationType;
  if (!TYPES.includes(pt)) return { ok: false, msg: "Bitte Teilnahme wählen." };

  const reserved = cur.g.status === "angeboten" && cur.g.offer_expires_at && new Date(cur.g.offer_expires_at) > new Date();
  if (!reserved) {
    await db()
      .from("event_guests")
      .update({ status: "angeboten", offer_expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), waitlist_position: null })
      .eq("id", cur.g.id);
  }
  // Vorhandene Angaben (z. B. nach früherer Absage) mitgeben, damit register_guest sie nicht leert
  const r = cur.reg;
  const data: Record<string, unknown> = { participation_type: pt };
  if (r) {
    Object.assign(data, {
      mobile: r.mobile, vehicle: r.vehicle, experience: r.experience, license_since: r.license_since, height_cm: r.height_cm,
      diet: r.diet, allergies: r.allergies, companion: r.companion, extra_ride: r.extra_ride, consent_photo: r.consent_photo,
    });
  }
  const { data: res, error } = await db().rpc("register_guest", { p_code: cur.g.code, p_data: data });
  const result = (res as { result?: string } | null)?.result;
  if (error || result !== "angemeldet") {
    return { ok: false, msg: `Zusage hat nicht geklappt (${error?.message ?? result ?? "unbekannt"}). Bitte im Chat melden.` };
  }
  const ev = await getEvent();
  await sendNow(ev.id, cur.g.id, "bestaetigung");
  return done(`${cur.g.first_name} ist zugesagt – Bestätigung ist raus.`);
}

/** Absagen: dieselbe Funktion wie der Absage-Link für Gäste, inkl. Absage-Mail. */
export async function absagen(id: string): Promise<Result> {
  await requireAdmin();
  const cur = await guest(t(id, 64));
  if (!cur) return { ok: false, msg: "Gast nicht gefunden." };
  const { data } = await db().rpc("decline_guest", { p_code: null, p_token: cur.g.manage_token });
  const r = data as { result?: string } | null;
  if (r?.result === "abgesagt" || r?.result === "storniert") {
    const ev = await getEvent();
    await sendNow(ev.id, cur.g.id, "absage");
    await processQueue({ max: 10 }).catch(() => {});
    return done(`${cur.g.first_name} ist abgesagt – Absage-Mail ist raus.`);
  }
  if (r?.result === "already") return { ok: false, msg: "Ist schon abgesagt." };
  return { ok: false, msg: "Absagen ist hier nicht möglich (z. B. schon eingecheckt)." };
}

export async function bestaetigungErneut(id: string): Promise<Result> {
  await requireAdmin();
  const cur = await guest(t(id, 64));
  if (!cur || !ZUGESAGT.includes(cur.g.status)) return { ok: false, msg: "Nur für zugesagte Gäste." };
  const ev = await getEvent();
  await sendNow(ev.id, cur.g.id, "bestaetigung");
  return done(`Bestätigung erneut an ${cur.g.first_name} gesendet.`);
}

export type NewGuest = { first_name: string; last_name: string; email: string; company: string; du: boolean; direkt: boolean; participation_type: string };

export async function neuerGast(n: NewGuest): Promise<Result> {
  await requireAdmin();
  const email = t(n.email).toLowerCase();
  const last = t(n.last_name, 80);
  if (!EMAIL.test(email) || !last) return { ok: false, msg: "Bitte Nachname und eine gültige E-Mail-Adresse angeben." };
  if (n.direkt && !TYPES.includes(t(n.participation_type, 10) as ParticipationType)) return { ok: false, msg: "Bitte Teilnahme wählen." };
  const ev = await getEvent();
  const { data, error } = await db()
    .from("event_guests")
    .insert({ event_id: ev.id, first_name: t(n.first_name, 80), last_name: last, email, company: t(n.company), du: Boolean(n.du), code: generateCode() })
    .select("id")
    .single();
  if (error || !data) return { ok: false, msg: /duplicate|unique/i.test(error?.message ?? "") ? "Diese E-Mail-Adresse steht schon auf der Liste." : error?.message ?? "Fehler" };
  if (n.direkt) {
    const r = await zusagen(data.id, n.participation_type);
    return r.ok ? r : { ok: false, msg: `Angelegt, aber: ${r.msg}` };
  }
  return done(`${t(n.first_name, 80) || last} ist angelegt (noch keine Mail verschickt).`);
}

const MAIL_LABEL: Record<string, string> = {
  interesse: "Save the Date", interesse_erinnerung: "Erinnerung Save the Date", einladung: "Einladung", erinnerung: "Erinnerung",
  bestaetigung: "Bestätigung", absage: "Absage-Mail", warteliste: "Warteliste-Mail", angebot: "Platz-Angebot", letzte_infos: "Letzte Infos", vorabend: "Mail am Vorabend",
};
const STATUS_TEXT: Record<string, string> = {
  angemeldet: "Zugesagt", bestaetigt: "Teilnahme bestätigt", eingecheckt: "Eingecheckt", angeboten: "Platz angeboten",
  abgesagt: "Abgesagt", storniert: "Abgesagt", warteliste: "Auf der Warteliste", verfallen: "Angebot verfallen", eingeladen: "Eingeladen",
};

/** Verlauf für die Gastkarte: verschickte Mails und Statuswechsel. */
export async function verlauf(id: string): Promise<{ d: string; t: string }[]> {
  await requireAdmin();
  const gid = t(id, 64);
  const [{ data: mails }, { data: log }] = await Promise.all([
    db().from("email_log").select("type,status,created_at").eq("guest_id", gid).order("created_at"),
    db().from("status_log").select("to_status,created_at").eq("guest_id", gid).order("created_at"),
  ]);
  const items = [
    ...(mails ?? []).map((m) => ({ at: m.created_at as string, t: `${MAIL_LABEL[m.type] ?? m.type}${m.status === "gesendet" ? " gesendet" : ` (${m.status})`}` })),
    ...(log ?? [])
      .filter((l) => STATUS_TEXT[l.to_status] || l.to_status === "bearbeitet" || String(l.to_status).startsWith("email:"))
      .map((l) => ({ at: l.created_at as string, t: STATUS_TEXT[l.to_status] ?? (l.to_status === "bearbeitet" ? "Angaben geändert" : "E-Mail-Adresse geändert") })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  // Beim Zusagen durch uns wird der Platz intern kurz „angeboten“ – das nicht anzeigen
  const shown = items.filter((i, n) => !(i.t === "Platz angeboten" && items.slice(n + 1).some((x) => x.t === "Zugesagt" && Date.parse(x.at) - Date.parse(i.at) < 120_000)));
  const fmt = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  return shown.map((i) => ({ d: fmt.format(new Date(i.at)), t: i.t }));
}
