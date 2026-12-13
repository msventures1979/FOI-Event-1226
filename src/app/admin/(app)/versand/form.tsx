"use client";

import { startTransition, useActionState, useState } from "react";
import { queueMails } from "../../actions";

const GROUPS: [string, string][] = [
  ["ohne_antwort", "Interessensabfrage: noch keine Antwort"],
  ["dabei_ohne_anmeldung", "„bin dabei“ geklickt, aber nicht angemeldet"],
  ["eingeladen", "Noch nicht reagiert (eingeladen)"],
  ["angemeldet", "Angemeldet / bestätigt"],
  ["angemeldet_ohne_fruehe", "Angemeldet – ohne Paul & emodrom/e4Q/JU-KNOW (Nr. 110–116)"],
  ["warteliste", "Warteliste"],
  ["eingecheckt", "Eingecheckt (nach dem Event)"],
  ["alle", "Alle aktiven Gäste"],
];

export function SendForm({ labels }: { labels: Record<string, string> }) {
  const [state, action, pending] = useActionState(queueMails, { msg: "" });
  const [confirmed, setConfirmed] = useState(false);
  // onSubmit statt form action: Auswahl bleibt erhalten; nach echtem Versand muss erneut bestätigt werden
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("test") !== "on") setConfirmed(false);
    startTransition(() => action(fd));
  };
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 border border-line bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="lbl" htmlFor="type">Mail</label>
          <select id="type" name="type" className="field">
            {Object.entries(labels).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="lbl" htmlFor="group">Empfänger</label>
          <select id="group" name="group" className="field">
            {GROUPS.map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>
      <label className="chk">
        <input type="checkbox" name="test" defaultChecked /> Nur Testmail
      </label>
      <div className="max-w-md">
        <label className="lbl" htmlFor="testTo">Testmail an (leer = an mich)</label>
        <input id="testTo" name="testTo" type="email" className="field" placeholder="z. B. kollege@firma.de" autoComplete="off" />
        <p className="mt-1 text-xs text-dim">Steht die Adresse auf der Gästeliste, zeigt die Testmail deren Namen und persönlichen Link – sonst „Max“ mit Vorschau-Link, über den nichts gespeichert wird.</p>
      </div>
      <label className="chk">
        <input type="checkbox" name="force" /> Erneut senden, auch wenn der Gast diese Mail schon bekommen hat
      </label>
      <label className="chk">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} /> Ich habe Mail und Empfängergruppe geprüft
      </label>
      <button className="btn-gold self-start" disabled={pending || !confirmed}>
        {pending ? "Wird verarbeitet …" : "Ausführen"}
      </button>
      {state.msg && <p className="text-gold">{state.msg}</p>}
    </form>
  );
}
