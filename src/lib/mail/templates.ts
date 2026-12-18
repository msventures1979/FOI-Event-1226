import { briefanrede, PARTICIPATION, type Guest, type ParticipationType } from "../types";
import { ablauf, ankunft, gcalAnmeldung } from "../ics";

export type MailType =
  | "interesse"
  | "interesse_danke"
  | "interesse_erinnerung"
  | "save_the_date"
  | "einladung"
  | "erinnerung"
  | "bestaetigung"
  | "warteliste"
  | "platz_frei"
  | "absage"
  | "letzte_infos"
  | "vorabend"
  | "danke"
  | "weihnachten"
  | "nachfrage";

export const MAIL_LABEL: Record<MailType, string> = {
  interesse: "0 · Save the Date mit Interessensabfrage (Nov.)",
  interesse_danke: "0b · Bestätigung der Vormerkung (automatisch)",
  interesse_erinnerung: "0c · Erinnerung an die Interessensabfrage",
  save_the_date: "1 · Save the Date",
  einladung: "2 · Einladung mit persönlichem Link",
  erinnerung: "3 · Erinnerung an die Anmeldung",
  bestaetigung: "4 · Anmeldebestätigung",
  warteliste: "5 · Warteliste",
  platz_frei: "6 · Platz frei geworden",
  absage: "7 · Absagebestätigung",
  letzte_infos: "8 · Ablauf & Charity-Auktion",
  nachfrage: "9 · Nachfrage: „bin dabei“ geklickt, nicht angemeldet",
  vorabend: "11 · Erinnerung am Vortag (3 Fassungen je Teilnahme)",
  danke: "10 · Danke & Fotos",
  weihnachten: "12 · Alle Bilder online & Weihnachtsgrüße",
};

export interface MailContext {
  guest: Pick<Guest, "salutation" | "title" | "first_name" | "last_name" | "code" | "manage_token"> & Partial<Pick<Guest, "status" | "du">>;
  siteUrl: string;
  participationType?: ParticipationType | null;
  offerExpiresAt?: string | null;
  freeSlots?: number | null;
  /** Für die Bestätigung der Interessensabfrage */
  interest?: { answer: string; mode: string; track_group: string; vehicle: string; waitlist?: number } | null;
  /** Einladung: false = direkt eingeladen, ohne Vormerkung über das Save the Date */
  vorgemerkt?: boolean;
  /** Einladung: Gast hatte beim Save the Date nur „interessiert“ angegeben – persönliches Nachfassen */
  nachfass?: boolean | "erneut";
}

export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
  /** Abweichender Absender (z. B. neutral für das Save the Date) */
  from?: string;
  /** Abmelde-Link für die Kopfzeilen List-Unsubscribe (Massenmails) */
  unsubscribe?: string;
}

/** Beide Gastgeber stehen immer gemeinsam im Absender (Wunsch Matthias/Süleyman, Nov. 2026). */
export const HOSTS_FROM = `"Matthias Storch & Süleyman Acar | Frontline of Innovation" <info@frontlineofinnovation.de>`;

/** Für das Save the Date: nichts darf auf Auto/Rennen hindeuten – auch nicht Absender, Links oder Bildadressen. */
export const TEASER_FROM = HOSTS_FROM;
const TEASER_ASSETS = "https://foi-event-1226.vercel.app";


/** Absender der Erinnerung: persönlich, echtes Postfach (= Antwortadresse) */
export const PERSONAL_FROM = HOSTS_FROM;

/** Absender der Interessensabfrage */
export const INTEREST_FROM = "FOI Weihnachtsfeier <weihnachtsfeier@frontlineofinnovation.de>";

const GRUSS = "Herzliche Grüße aus Mannheim\nMatthias Storch und Süleyman Acar";
/** Partner mit Link und dunklem Logo für helle Mails (Logos liegen unter /images/mail/) */
export const PARTNERS: { name: string; href: string; logo: string; w: number; h: number }[] = [
  { name: "School of Racing", href: "https://www.school-of-racing.de", logo: "school-of-racing-k5.png", w: 67, h: 56 },
  { name: "KOS Klima", href: "https://kosklima.de", logo: "kos-klima-k5.png", w: 120, h: 56 },
  { name: "UNZER", href: "https://www.unzer.com/de/", logo: "unzer-k5.png", w: 104, h: 56 },
  { name: "billiger.de", href: "https://www.billiger.de", logo: "billiger-k5.png", w: 90, h: 56 },
  { name: "ox8 Corporate Finance", href: "https://ox8-cf.com", logo: "ox8-k5.png", w: 71, h: 56 },
  { name: "COVADO", href: "https://covado.de/", logo: "covado-k5.png", w: 116, h: 56 },
  { name: "ROHDE BAIER", href: "https://rohdebaier.de/", logo: "rohde-baier-k5.png", w: 124, h: 56 },
  { name: "Motorworld Inn Hockenheimring", href: "https://hockenheimring.motorworld-inn.de/", logo: "motorworld-inn-k5.png", w: 72, h: 56 },
  { name: "e4Qualification", href: "https://e4qualification.com/", logo: "e4qualification-k5.png", w: 118, h: 56 },
  { name: "Hockenheimring", href: "https://www.hockenheimring.de/", logo: "hockenheimring-k5.png", w: 118, h: 56 },
  { name: "MARKTFORM", href: "https://marktform.com/", logo: "marktform-k5.png", w: 118, h: 56 },
];

const FAKTEN_ZEILEN = [
  "Montag, 14. Dezember 2026 · Hockenheimring",
  "",
  "Ihre Ankunft, je nachdem, wie Sie dabei sind:",
  "· Mit dem eigenen Wagen: 13:00 Uhr – um 13:45 Uhr folgt das Drivers Briefing, die Teilnahme ist Pflicht",
  "· Als Drift-Beifahrer: 14:15 Uhr",
  "· Nur zum Dinner: 17:00 Uhr",
  "",
  "Auf der Strecke: 14:30 bis 16:30 Uhr",
  "Early Dinner mit Charity-Auktion: ab 18:00 Uhr im Restaurant",
];
const FAKTEN = FAKTEN_ZEILEN.join("\n");
const FAKTEN_DU = FAKTEN_ZEILEN.map((z) => (z.startsWith("Ihre Ankunft") ? "Deine Ankunft, je nachdem, wie du dabei bist:" : z)).join("\n");

type Block =
  | { p: string }
  | { ps: string }
  | { hero: { kicker: string; line1: string; line2: string; image?: string; href?: string } }
  | { facts: string }
  | { h: string }
  | { partners: true }
  | { code: string }
  | { buttons: { label: string; href: string; primary?: boolean; subtle?: boolean }[] };

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " Uhr";
}

export function renderMail(type: MailType, ctx: MailContext): RenderedMail {
  const g = ctx.guest;
  // Gäste, die die Gastgeber duzen (Spalte event_guests.du) – betrifft Einladung, Bestätigung und Absage
  const du = !!g.du;
  // Einheitlich wie im Save the Date: „Hallo Vorname,“ – Text in der Sie-Form. Ohne Vorname förmliche Anrede.
  let anrede = g.first_name?.trim() ? `Hallo ${g.first_name.trim()},` : `${briefanrede(g)},`;
  // Persönlicher Link – kein Code nötig
  const anmelden = `${ctx.siteUrl}/anmeldung?t=${g.manage_token}`;
  const absagen = `${ctx.siteUrl}/absage?code=${encodeURIComponent(g.code)}`;
  const verwalten = `${ctx.siteUrl}/meine-teilnahme/${g.manage_token}`;
  const art = ctx.participationType ? PARTICIPATION[ctx.participationType].title : "";

  let subject = "";
  let preheader = "";
  let from: string | undefined = HOSTS_FROM; // beide Gastgeber im Absender (Standard für alle Mails)
  let assets = ctx.siteUrl;
  let footer = "Frontline of Innovation · in Zusammenarbeit mit School of Racing · mit freundlicher Unterstützung von KOS Klima, UNZER, billiger.de, ox8 Corporate Finance, COVADO, ROHDE BAIER, Motorworld Inn, e4Qualification, Hockenheimring und MARKTFORM";
  let blocks: Block[] = [];
  let gruss = GRUSS;
  let unsubscribe: string | undefined;
  let plain = false;

  switch (type) {
    case "interesse": {
      const link = `${ctx.siteUrl}/dabei/${g.manage_token}`;
      if (g.first_name?.trim()) anrede = `Hallo ${g.first_name.trim()},`;
      subject = "Weihnachtsfeier mit Vollgas – sind Sie dabei?";
      preheader = "14. Dezember, Hockenheimring: Ihre Runde auf der Strecke, danach Dinner im Restaurant.";
      from = INTEREST_FROM;
      footer = "Frontline of Innovation · gemeinsam mit School of Racing";
      gruss = "Herzliche Grüße\nMatthias Storch und Süleyman Acar\nmit Paul Muck, School of Racing";
      blocks = [
        { hero: { kicker: "Persönliche Einladung · Save the Date · 14. Dezember 2026", line1: "Weihnachtsfeier", line2: "mit Vollgas.", image: `${ctx.siteUrl}/images/mail-hero.jpg`, href: link } },
        { p: "stellen Sie sich einen kalten Dezembernachmittag vor. Der Motor läuft warm, vor Ihnen liegt der Hockenheimring: Sie fahren mit Ihrem eigenen Auto auf die Strecke. Für alle, die zum ersten Mal Rennstreckenluft schnuppern, bieten wir geführtes Fahren mit Funkgeräten an – mit hilfreichen Tipps direkt ins Auto, damit Sie sich Runde für Runde mit der Strecke vertraut machen. Oder Sie lassen sich von einem Profi als Beifahrer quer durch die Kurven driften. Danach wird es gemütlich: Dinner im Restaurant, mit den Menschen, die Frontline of Innovation ausmachen." },
        { p: "So stellen wir uns unsere erste FOI-Weihnachtsfeier vor. Und wir haben richtig Lust darauf." },
        { p: "Wir laden dazu ausschließlich persönlich ein – einen kleinen Kreis aus unserem Netzwerk. Für Sie entstehen keine Kosten: Strecke, Drift-Fahrten und Dinner tragen wir gemeinsam mit unseren Partnern." },
        { p: "Noch ist nicht alles in trockenen Tüchern – und ehrlich gesagt hängt es auch an Ihnen. Sagen Sie uns mit einem Klick, ob Sie dabei sein möchten. Dann wissen wir, für wen wir Gas geben." },
        { facts: "Montag, 14. Dezember 2026 · Hockenheimring\nAb 13 Uhr · auf der Strecke ab 14:30 Uhr · Early Dinner um 18 Uhr\nNur auf persönliche Einladung · für Sie kostenfrei · 100 Plätze" },
        { buttons: [{ label: "Ich will auf die Strecke", href: link, primary: true }, { label: "Diesmal nicht", href: `${link}?antwort=nicht` }] },
        { p: "Ihre Antwort ist unverbindlich. Sobald das Event steht, erhalten alle, die sich vorgemerkt haben, als Erste die verbindliche Einladung." },
        { p: "Den Termin können Sie sich gleich im Kalender freihalten:" },
        { buttons: [{ label: "Outlook / Apple Kalender", href: `${ctx.siteUrl}/api/ics/weihnachtsfeier?t=${encodeURIComponent(g.manage_token)}` }, { label: "Google Kalender", href: `${ctx.siteUrl}/api/ics/google?t=${encodeURIComponent(g.manage_token)}` }] },
      ];
      break;
    }
    case "interesse_erinnerung": {
      // Bewusst schlicht wie eine persönliche Mail: kein Bild, ein Link, kein Druck im Betreff (Spamfilter)
      const link = `${ctx.siteUrl}/dabei/${g.manage_token}`;
      if (g.first_name?.trim()) anrede = `Hallo ${g.first_name.trim()},`;
      const cap = 100;
      const free = typeof ctx.freeSlots === "number" ? Math.max(0, ctx.freeSlots) : null;
      const taken = free === null ? null : cap - free;
      subject = "Kurze Erinnerung: Weihnachtsfeier am 14. Dezember";
      preheader = "Ein Klick genügt – Ihre Antwort hilft uns bei der Planung.";
      from = PERSONAL_FROM;
      gruss = "Herzliche Grüße\nMatthias Storch und Süleyman Acar";
      unsubscribe = `${ctx.siteUrl}/api/abmelden?t=${encodeURIComponent(g.manage_token)}`;
      blocks = [
        { p: "vor ein paar Tagen haben wir Sie zu unserer ersten FOI-Weihnachtsfeier eingeladen: am Montag, 14. Dezember, am Hockenheimring. Sie fahren mit Ihrem eigenen Auto auf der Strecke oder sitzen bei einem Profi im Drift-Wagen, danach essen wir gemeinsam im Restaurant." },
        {
          p:
            taken !== null && taken > 0
              ? free === 0
                ? `${taken} Gäste haben sich bereits vorgemerkt, damit sind alle ${cap} Plätze vergeben. Wer jetzt zusagt, kommt auf die Warteliste.`
                : `${taken} Gäste haben sich bereits vorgemerkt – insgesamt haben wir maximal ${cap} Plätze.`
              : `Insgesamt haben wir maximal ${cap} Plätze.`,
        },
        { p: "Falls unsere Mail untergegangen ist, hier ist Ihr persönlicher Link:" },
        { buttons: [{ label: "Zu meiner Antwort", href: link, primary: true }] },
        { p: "Ihre Antwort ist unverbindlich. Die offizielle Einladung folgt, sobald wir alles geklärt haben – alle, die sich vorgemerkt haben, erhalten sie als Erste." },
      ];
      plain = true;
      break;
    }
    case "interesse_danke": {
      const link = `${ctx.siteUrl}/dabei/${g.manage_token}`;
      const i = ctx.interest;
      if (!i || i.answer === "nicht") throw new Error("Keine Vormerkung vorhanden");
      if (g.first_name?.trim()) anrede = `Hallo ${g.first_name.trim()},`;
      const dabei = i.answer === "dabei";
      subject = dabei && i.waitlist ? "Sie stehen auf der Warteliste – FOI-Weihnachtsfeier am 14. Dezember" : dabei ? "Sie sind vorgemerkt – FOI-Weihnachtsfeier am 14. Dezember" : "Danke für Ihr Interesse – FOI-Weihnachtsfeier am 14. Dezember";
      preheader = dabei ? "Ihr Platz ist vorgemerkt. Die verbindliche Einladung bekommen Sie als Erste." : "Wir halten Sie auf dem Laufenden.";
      from = INTEREST_FROM;
      footer = "Frontline of Innovation · gemeinsam mit School of Racing";
      gruss = "Herzliche Grüße\nMatthias Storch und Süleyman Acar\nmit Paul Muck, School of Racing";
      const MODE: Record<string, string> = { own: "Mit eigenem Fahrzeug", taxi: "Als Drift-Beifahrer", dinner: "Nur zum Dinner", offen: "Entscheiden Sie später" };
      const GROUP: Record<string, string> = { rookie: "Rookie", performance: "Performance", race: "Race" };
      const strecke = [MODE[i.mode], GROUP[i.track_group]].filter(Boolean).join(" · ");
      const angaben = [`Ihre Antwort: ${dabei ? "Ich bin dabei" : "Interessiert, noch nicht sicher"}`, strecke && `Auf der Strecke: ${strecke}`, i.vehicle && `Fahrzeug: ${i.vehicle}`].filter(Boolean).join("\n");
      blocks = [
        {
          p: !dabei
            ? "danke für Ihre Rückmeldung – schön, dass Sie Interesse haben. Wir haben Sie vorgemerkt und halten Sie auf dem Laufenden."
            : i.waitlist
              ? `danke für Ihre Zusage – wir freuen uns sehr! Alle Plätze sind bereits vorgemerkt; Sie stehen auf Platz ${i.waitlist} der Warteliste. Wird ein Platz frei, rücken Sie automatisch nach.`
              : "danke für Ihre Zusage – wir freuen uns sehr! Ihr Platz für die FOI-Weihnachtsfeier am Hockenheimring ist vorgemerkt.",
        },
        { facts: angaben },
        { p: "Sobald das Event steht, bekommen Sie als Erste die verbindliche Einladung. Bis dahin halten Sie sich den Termin am besten schon frei:" },
        { buttons: [{ label: "Outlook / Apple Kalender", href: `${ctx.siteUrl}/api/ics/weihnachtsfeier?t=${encodeURIComponent(g.manage_token)}`, primary: true }, { label: "Google Kalender", href: `${ctx.siteUrl}/api/ics/google?t=${encodeURIComponent(g.manage_token)}` }] },
        { p: "Sie möchten etwas ändern? Über Ihren persönlichen Link können Sie Ihre Antwort jederzeit anpassen:" },
        { buttons: [{ label: "Antwort ändern", href: `${link}?aendern=1` }] },
      ];
      break;
    }
    case "save_the_date": {
      // Bewusst neutral: kein Bild, kein Ort, kein Link zur Event-Seite
      const gcal =
        "https://calendar.google.com/calendar/render?action=TEMPLATE" +
        "&text=" + encodeURIComponent("Frontline of Innovation – Die Weihnachtsfeier der anderen Art") +
        "&dates=20261214/20261215" +
        "&details=" + encodeURIComponent("Save the Date. Die persönliche Einladung mit allen Details folgt im November.");
      subject = "14.12. – mehr verraten wir noch nicht";
      preheader = "Die Weihnachtsfeier der anderen Art: Bitte merken Sie sich den Termin schon heute vor.";
      from = TEASER_FROM;
      assets = TEASER_ASSETS;
      footer = "Frontline of Innovation";
      blocks = [
        { hero: { kicker: "Save the Date · Montag, 14. Dezember 2026", line1: "Die Weihnachtsfeier", line2: "der anderen Art." } },
        { p: "das Jahr neigt sich dem Ende zu – und wir möchten es gern gemeinsam mit Ihnen ausklingen lassen. Allerdings nicht ganz so, wie man es von einer Weihnachtsfeier erwartet." },
        { p: "Was genau wir vorhaben, verraten wir noch nicht. Nur so viel: Es wird ein Nachmittag und Abend, wie Sie ihn mit der Frontline of Innovation noch nicht erlebt haben – mit guten Gesprächen, ein paar Überraschungen und einem Zweck, der über den Tag hinausgeht." },
        { facts: "Montag, 14. Dezember 2026 · Nachmittag und Abend\nIn der Region Rhein-Neckar\nDie Teilnahme ist auf 100 Gäste beschränkt\nIhre persönliche Einladung mit allen Details folgt im November" },
        { p: "Bitte merken Sie sich den Termin schon heute vor – wir würden uns sehr freuen, wenn Sie dabei sind. Den Kalendereintrag finden Sie auch im Anhang dieser Mail." },
        { buttons: [{ label: "In Outlook / Apple Kalender eintragen", href: `${TEASER_ASSETS}/api/ics/save-the-date`, primary: true }, { label: "Google Kalender", href: gcal }] },
        { ps: "P.S. Einen kleinen Hinweis, was Sie erwartet, schicken wir Ihnen kurzfristig. Und wenn Sie sich den Termin schon notiert haben, freuen wir uns über eine kurze Antwort auf diese Mail." },
      ];
      break;
    }
    case "einladung": {
      // Erste Welle: Platz ist reserviert (status „angeboten“ mit Frist) – sonst normale Einladung
      const reserviert = g.status === "angeboten" && ctx.offerExpiresAt;
      subject = reserviert
        ? ctx.nachfass ? (du ? "Wir haben einen Platz für dich: FOI Racing am 14. Dezember" : "Wir haben einen Platz für Sie: FOI Racing am 14. Dezember") : du ? "Dein Platz ist reserviert: FOI Racing am 14. Dezember" : "Ihr Platz ist reserviert: FOI Racing am 14. Dezember"
        : "Ihre Einladung: FOI Racing am 14. Dezember";
      preheader = reserviert ? (du ? "Jetzt verbindlich anmelden – dein persönlicher Link ist in dieser Mail." : "Jetzt verbindlich anmelden – Ihr persönlicher Link ist in dieser Mail.") : "";
      blocks = reserviert && du
        ? [
            ctx.nachfass === "erneut"
              ? { p: "unsere Einladung zur Weihnachtsfeier der anderen Art ist vielleicht im Trubel untergegangen – die Anmeldefrist ist inzwischen abgelaufen. Ein paar Plätze haben wir aber noch, und wir würden uns sehr freuen, wenn du am 14. Dezember dabei bist: FOI Racing auf dem Hockenheimring, mit Runden auf der Strecke, Drift-Fahrten mit Profis am Steuer und einem Early Dinner im Restaurant." }
              : ctx.nachfass
              ? { p: "auf unser Save the Date hattest du uns geantwortet, dass du grundsätzlich Interesse hast. Ein paar Plätze haben wir noch – und wir würden uns sehr freuen, wenn du am 14. Dezember dabei bist: FOI Racing auf dem Hockenheimring, mit Runden auf der Strecke, Drift-Fahrten mit Profis am Steuer und einem Early Dinner im Restaurant." }
              : { p: "wir möchten dich ganz persönlich zu unserer Weihnachtsfeier der anderen Art einladen: FOI Racing auf dem Hockenheimring – mit Runden auf der Strecke, Drift-Fahrten mit Profis am Steuer und einem Early Dinner im Restaurant." },
            { facts: FAKTEN_DU },
            { p: `Dein Platz ist für dich reserviert – bis ${fmtDate(ctx.offerExpiresAt!)}. Bitte melde dich bis dahin über deinen persönlichen Link verbindlich an, das dauert nur zwei Minuten. Danach geben wir den Platz an den nächsten Gast auf der Warteliste weiter.` },
            { p: "Bei der Anmeldung wählst du, wie du dabei sein möchtest: mit dem eigenen Wagen auf der Strecke, als Beifahrer im Drift-Wagen mit einem Profi am Steuer oder nur zum Early Dinner am Abend." },
            { buttons: [{ label: "Jetzt verbindlich anmelden", href: anmelden, primary: true }, { label: "Ich kann leider nicht dabei sein", href: absagen, subtle: true }] },
            { p: "Den kompletten Ablauf, Infos zur Charity-Auktion und Antworten auf häufige Fragen findest du auf unserer Event-Seite." },
            { buttons: [{ label: "Programm & Ablauf ansehen", href: ctx.siteUrl }] },
            { partners: true },
            { ps: "Der Link gilt nur für dich persönlich. Über denselben Link siehst du später deine Anmeldung und kannst bei Bedarf absagen." },
          ]
        : reserviert
        ? [
            ctx.nachfass === "erneut"
              ? { p: "unsere Einladung zur Weihnachtsfeier der anderen Art ist vielleicht im Trubel untergegangen – die Anmeldefrist ist inzwischen abgelaufen. Ein paar Plätze haben wir aber noch, und wir würden uns sehr freuen, wenn Sie am 14. Dezember dabei sind: FOI Racing auf dem Hockenheimring, mit Runden auf der Strecke, Drift-Fahrten mit Profis am Steuer und einem Early Dinner im Restaurant." }
              : ctx.nachfass
              ? { p: "auf unser Save the Date hatten Sie uns geantwortet, dass Sie grundsätzlich Interesse haben. Ein paar Plätze haben wir noch – und wir würden uns sehr freuen, wenn Sie am 14. Dezember dabei sind: FOI Racing auf dem Hockenheimring, mit Runden auf der Strecke, Drift-Fahrten mit Profis am Steuer und einem Early Dinner im Restaurant." }
              : ctx.vorgemerkt === false
              ? { p: "wir möchten Sie ganz persönlich zu unserer Weihnachtsfeier der anderen Art einladen: FOI Racing auf dem Hockenheimring – mit Runden auf der Strecke, Drift-Fahrten mit Profis am Steuer und einem Early Dinner im Restaurant." }
              : { p: "vielen Dank, dass Sie sich für unsere Weihnachtsfeier der anderen Art vorgemerkt haben. Jetzt wird es offiziell: Wir laden Sie herzlich ein zu FOI Racing auf dem Hockenheimring." },
            { facts: FAKTEN },
            { p: `Ihr Platz ist für Sie reserviert – bis ${fmtDate(ctx.offerExpiresAt!)}. Bitte melden Sie sich bis dahin über Ihren persönlichen Link verbindlich an, das dauert nur zwei Minuten. Danach geben wir den Platz an den nächsten Gast auf der Warteliste weiter.` },
            { p: "Bei der Anmeldung wählen Sie, wie Sie dabei sein möchten: mit dem eigenen Wagen auf der Strecke, als Beifahrer im Drift-Wagen mit einem Profi am Steuer oder nur zum Early Dinner am Abend." },
            { buttons: [{ label: "Jetzt verbindlich anmelden", href: anmelden, primary: true }, { label: "Ich kann leider nicht dabei sein", href: absagen, subtle: true }] },
            { p: "Den kompletten Ablauf, Infos zur Charity-Auktion und Antworten auf häufige Fragen finden Sie auf unserer Event-Seite." },
            { buttons: [{ label: "Programm & Ablauf ansehen", href: ctx.siteUrl }] },
            { partners: true },
            { ps: "Der Link gilt nur für Sie persönlich. Über denselben Link sehen Sie später Ihre Anmeldung und können bei Bedarf absagen." },
          ]
        : [
            { p: "wir laden Sie herzlich zur Weihnachtsfeier der anderen Art ein: FOI Racing auf dem Hockenheimring." },
            { facts: FAKTEN },
            { p: "Sie fahren Ihren eigenen Wagen – für Einsteiger geführt per Funk –, steigen als Beifahrer in den Drift-Wagen oder kommen nur zum Dinner am Abend. Die Teilnahme ist für Sie kostenfrei. Es gibt 100 Plätze; sie werden in der Reihenfolge der Anmeldung vergeben." },
            { buttons: [{ label: "Jetzt anmelden", href: anmelden, primary: true }, { label: "Ich kann leider nicht dabei sein", href: absagen, subtle: true }] },
            { ps: "Der Link gilt nur für Sie persönlich." },
          ];
      break;
    }
    case "erinnerung": {
      const reserviert = g.status === "angeboten" && ctx.offerExpiresAt;
      subject = reserviert ? "Bitte bestätigen: Ihr Platz bei FOI Racing am 14. Dezember" : "Erinnerung: Ihr Platz bei FOI Racing";
      if (reserviert) preheader = `Ihr Platz ist bis ${fmtDate(ctx.offerExpiresAt as string)} reserviert – jetzt verbindlich anmelden.`;
      blocks = reserviert
        ? [
            { p: "schön, dass Sie bei der FOI-Weihnachtsfeier am Hockenheimring dabei sein möchten! Ein kurzer, freundlicher Hinweis: Ihre Rückmeldung auf unser Save the Date war zunächst eine unverbindliche Vormerkung. Damit Ihr Platz sicher ist, brauchen wir noch Ihre verbindliche Anmeldung." },
            { p: `Ihr Platz ist bis ${fmtDate(ctx.offerExpiresAt as string)} für Sie reserviert. Danach geben wir ihn an die Warteliste weiter – alle Plätze sind vergeben und die Nachfrage ist groß.` },
            { p: "Ein kleiner Vorgeschmack darauf, was Sie am 14. Dezember erwartet:" },
            { facts: [
                "13:00 Uhr · Ankunft der Selbstfahrer, um 13:45 Uhr folgt das Drivers Briefing",
                "14:15 Uhr · Ankunft der Drift-Beifahrer",
                "14:30 Uhr · Ab auf die Strecke: Runden im eigenen Wagen – oder auf dem Beifahrersitz, während ein Profi Sie quer durch die Kurven driftet",
                "16:30 Uhr · Letzte Runden, dann geht es ins Restaurant",
                "17:00 Uhr · Empfang im Restaurant, jetzt kommen auch die Dinner-Gäste dazu",
                "18:00 Uhr · Early Dinner mit Charity-Auktion und guten Gesprächen",
              ].join("\n") },
            { p: "Die Anmeldung dauert nur zwei Minuten: Teilnahmeart wählen, ein paar Angaben, fertig." },
            { buttons: [{ label: "Jetzt verbindlich anmelden", href: anmelden, primary: true }, { label: "Ich kann leider nicht dabei sein", href: absagen, subtle: true }] },
            { p: "Und falls es bei Ihnen doch nicht passt, sagen Sie uns gern kurz über den Link Bescheid – dann freut sich jemand von der Warteliste über Ihren Platz." },
            { ps: "Der Link gilt nur für Sie persönlich." },
            { partners: true },
          ]
        : [
            { p: "Ihre Einladung zur FOI-Weihnachtsfeier am 14. Dezember ist noch offen. " + (ctx.freeSlots != null && ctx.freeSlots < 20 ? `Es sind noch ${ctx.freeSlots} Plätze frei.` : "Die Plätze sind begrenzt.") },
            { buttons: [{ label: "Jetzt anmelden", href: anmelden, primary: true }, { label: "Ich kann leider nicht dabei sein", href: absagen, subtle: true }] },
          ];
      break;
    }
    case "bestaetigung":
      subject = "Anmeldung bestätigt: FOI Racing am 14. Dezember";
      blocks = du ? [
        { p: "vielen Dank für deine Anmeldung – wir freuen uns sehr auf dich! Dein Platz ist verbindlich für dich reserviert." },
        { facts: `Deine Teilnahme: ${art}\nMontag, 14. Dezember 2026\nHockenheimring, Am Motodrom, 68766 Hockenheim` },
        { p: "So läuft der Tag für dich:" },
        { facts: ablauf(ctx.participationType).join("\n") },
        ...(ctx.participationType === "own"
          ? [{ p: "Für die Fahrt mit dem eigenen Wagen füllst du vorab eine Verzichtserklärung der School of Racing aus. Die Unterlagen schicken wir dir in Kürze gesondert zu." }]
          : []),
        { p: "Programm, Anfahrt und Antworten auf häufige Fragen findest du jederzeit auf racing.frontlineofinnovation.de. Treffpunkt, Parken und die letzten Details schicken wir dir zusätzlich eine Woche vor dem Termin." },
        { buttons: [{ label: "Programm & Anfahrt ansehen", href: ctx.siteUrl }] },
        { partners: true },
        { buttons: [
          { label: "In Outlook / Apple Kalender eintragen", href: `${ctx.siteUrl}/api/ics/${g.manage_token}`, primary: true },
          { label: "Google Kalender", href: gcalAnmeldung(verwalten, ctx.participationType) },
        ] },
        { p: "Den Kalendereintrag findest du auch im Anhang. Hast du dir den Termin schon eingetragen, wird er damit aktualisiert." },
        { buttons: [{ label: "Meine Teilnahme ansehen", href: verwalten }] },
        { ps: "Falls sich deine Pläne ändern, sag bitte über „Meine Teilnahme“ ab – dann geben wir deinen Platz an den nächsten Gast auf der Warteliste weiter." },
      ] : [
        { p: "vielen Dank für Ihre Anmeldung – wir freuen uns sehr auf Sie! Ihr Platz ist verbindlich für Sie reserviert." },
        { facts: `Ihre Teilnahme: ${art}\nMontag, 14. Dezember 2026\nHockenheimring, Am Motodrom, 68766 Hockenheim` },
        { p: "So läuft der Tag für Sie:" },
        { facts: ablauf(ctx.participationType).join("\n") },
        ...(ctx.participationType === "own"
          ? [{ p: "Für die Fahrt mit dem eigenen Wagen füllen Sie vorab eine Verzichtserklärung der School of Racing aus. Die Unterlagen schicken wir Ihnen in Kürze gesondert zu." }]
          : []),
        { p: "Programm, Anfahrt und Antworten auf häufige Fragen finden Sie jederzeit auf racing.frontlineofinnovation.de. Treffpunkt, Parken und die letzten Details schicken wir Ihnen zusätzlich eine Woche vor dem Termin." },
        { buttons: [{ label: "Programm & Anfahrt ansehen", href: ctx.siteUrl }] },
        { partners: true },
        { buttons: [
          { label: "In Outlook / Apple Kalender eintragen", href: `${ctx.siteUrl}/api/ics/${g.manage_token}`, primary: true },
          { label: "Google Kalender", href: gcalAnmeldung(verwalten, ctx.participationType) },
        ] },
        { p: "Den Kalendereintrag finden Sie auch im Anhang. Haben Sie sich den Termin schon nach der Vormerkung eingetragen, wird er damit aktualisiert." },
        { buttons: [{ label: "Meine Teilnahme ansehen", href: verwalten }] },
        { ps: "Falls sich Ihre Pläne ändern, sagen Sie bitte über „Meine Teilnahme“ ab – dann geben wir Ihren Platz an den nächsten Gast auf der Warteliste weiter." },
      ];
      break;
    case "warteliste":
      subject = "Warteliste: FOI Racing am 14. Dezember";
      blocks = [
        { p: "vielen Dank für Ihre Anmeldung. Die Plätze für Ihre Wahl sind derzeit vergeben; wir haben Sie auf die Warteliste gesetzt." },
        { p: "Sobald ein Platz frei wird, schreiben wir Ihnen. Sie haben dann einige Zeit, ihn anzunehmen." },
        { buttons: [{ label: "Meine Anmeldung ansehen", href: verwalten }] },
      ];
      break;
    case "platz_frei":
      subject = "Ein Platz ist frei: FOI Racing am 14. Dezember";
      blocks = [
        { p: `für Sie ist ein Platz bei FOI Racing frei geworden${art ? ` (${art})` : ""}.` },
        { p: ctx.offerExpiresAt ? `Der Platz ist bis ${fmtDate(ctx.offerExpiresAt)} für Sie reserviert. Bitte melden Sie sich bis dahin über Ihren persönlichen Link an – danach geht er an den nächsten Gast auf der Warteliste.` : "Bitte melden Sie sich zeitnah an." },
        { buttons: [{ label: "Platz annehmen", href: anmelden, primary: true }, { label: "Ich kann leider nicht dabei sein", href: absagen, subtle: true }] },
      ];
      break;
    case "absage":
      subject = du ? "Deine Absage: FOI Racing am 14. Dezember" : "Ihre Absage: FOI Racing am 14. Dezember";
      blocks = du
        ? [
            { p: "schade, dass du diesmal nicht dabei sein kannst. Deine Absage ist bei uns angekommen" + (g.status === "storniert" ? "; dein Platz geht an einen anderen Gast." : ".") },
            { p: "Wir freuen uns, dich bei einer der nächsten Runden der Frontline of Innovation zu sehen." },
          ]
        : [
        { p: "schade, dass Sie diesmal nicht dabei sein können. Ihre Absage ist bei uns angekommen" + (g.status === "storniert" ? "; Ihr Platz geht an einen anderen Gast." : ".") },
        { p: "Wir freuen uns, Sie bei einer der nächsten Runden der Frontline of Innovation zu sehen." },
      ];
      break;
    case "letzte_infos": {
      const S = du
        ? { ihr: "Deine", sie: "du", Sie: "Du", ihnen: "dir", Ihnen: "Dir", ihren: "deinen", seien: "sei", sagen: "sag", koennen: "kannst", finden: "findest", erhalten: "Wer eine der beiden Fotografien ersteigert, erhält eine Spendenquittung." }
        : { ihr: "Ihre", sie: "Sie", Sie: "Sie", ihnen: "Ihnen", Ihnen: "Ihnen", ihren: "Ihren", seien: "seien Sie", sagen: "sagen Sie", koennen: "können Sie", finden: "finden Sie", erhalten: "Wer eine der beiden Fotografien ersteigert, erhält eine Spendenquittung." };
      subject = du ? "FOI Racing am Montag: Dein Ablauf und die Charity-Auktion" : "FOI Racing am Montag: Ihr Ablauf und die Charity-Auktion";
      preheader = "Am 14. Dezember am Hockenheimring – Ablauf, drei Auktionslose und alles Wichtige auf einen Blick.";
      blocks = [
        { p: `am Montag ist es so weit: Wir sehen uns am Hockenheimring – diesmal nicht zum klassischen FOI-Dinner, sondern zu einer Weihnachtsfeier der anderen Art. Damit ${S.sie} gut planen ${du ? "kannst" : "können"}, hier ${du ? "dein" : "Ihr"} Ablauf auf einen Blick.` },
        { facts: `${S.ihr} Teilnahme: ${art}\nMontag, 14. Dezember 2026 · Hockenheimring, Am Motodrom, 68766 Hockenheim\n\n${ablauf(ctx.participationType).join("\n")}` },
        { p: ctx.participationType === "dinner"
            ? "Dresscode: Business Casual, gern sportlich – Krawatte darf zu Hause bleiben."
            : `Dresscode: Business Casual, gern sportlich – Krawatte darf zu Hause bleiben. Für den Nachmittag an der Strecke ${du ? "pack" : "packen Sie"} bitte warme, wetterfeste Kleidung ein.` },
        ...(ctx.participationType !== "dinner"
          ? [
              { p: `Geparkt wird auf dem Parkplatz Fahrerlager, der Check-in ist im Erdgeschoss des Baden-Württemberg-Centers. Wegbeschreibung und Durchfahrtsschein ${du ? "findest du" : "finden Sie"} hier. Den Schein einfach ausdrucken und hinter die Windschutzscheibe legen – oder digital auf dem Handy vorzeigen.` } as Block,
              { buttons: [{ label: "Anreise & Durchfahrtsschein (PDF)", href: `${ctx.siteUrl}/downloads/FOI-Racing_Anreise_14-12-2026.pdf` }] } as Block,
            ]
          : [{ p: `Anfahrt: Hockenheimring, Am Motodrom 1, 68766 Hockenheim. Parken ${du ? "kannst du" : "können Sie"} direkt vor dem Restaurant.` } as Block]),
        ...(ctx.participationType !== "dinner"
          ? ([
              { h: "Zwei E-Mails von der School of Racing" },
              { p: du
                  ? "Im Laufe des Tages bekommst du noch zwei E-Mails von unserem Partner School of Racing, der den Fahrbetrieb am Hockenheimring organisiert:"
                  : "Im Laufe des Tages bekommen Sie noch zwei E-Mails von unserem Partner School of Racing, der den Fahrbetrieb am Hockenheimring organisiert:" },
              { facts: du
                  ? "**Dein Ticket für den 14. Dezember 2026**, abgeschickt von info@school-of-racing.de. Bitte zeig es beim Check-in einfach auf deinem Smartphone vor – ausdrucken musst du es nicht.\n\n**Dein Haftungsverzicht zur digitalen Unterschrift**, direkt vom Signaturanbieter Scrive. Du kannst ihn ganz einfach am PC oder Smartphone ausfüllen und unterschreiben."
                  : "**Ihr Ticket für den 14. Dezember 2026**, abgeschickt von info@school-of-racing.de. Bitte zeigen Sie es beim Check-in einfach auf Ihrem Smartphone vor – ausdrucken müssen Sie es nicht.\n\n**Ihr Haftungsverzicht zur digitalen Unterschrift**, direkt vom Signaturanbieter Scrive. Sie können ihn ganz einfach am PC oder Smartphone ausfüllen und unterschreiben." },
              { p: du
                  ? "Bitte unterschreib den Haftungsverzicht vor dem Veranstaltungstag – ohne ihn ist eine Teilnahme nicht möglich. Falls du eine der beiden E-Mails nicht findest, schau bitte auch in deinem Spam-Ordner nach."
                  : "Bitte unterschreiben Sie den Haftungsverzicht vor dem Veranstaltungstag – ohne ihn ist eine Teilnahme nicht möglich. Falls Sie eine der beiden E-Mails nicht finden, schauen Sie bitte auch in Ihrem Spam-Ordner nach." },
            ] as Block[])
          : []),
        { h: "Ein Abend für den guten Zweck" },
        { p: "Beim Early Dinner versteigert Maik Käbisch drei besondere Lose:" },
        { facts: [
            "**Horst Hamann** – eine signierte Luftaufnahme des Empire State Building. Der Mannheimer Fotograf ist selbst da und erzählt die Geschichte hinter dem Bild.",
            "",
            "**Palazzo Mannheim** – ein 10er-Tisch in der Manege, für das Team, die Familie oder die besten Kunden.",
            "",
            "**Christian Borth** – „A Study in Contrast“: ein Konzeptauto in der Steilkurve von Sitges-Terramar, in Schwarz-Weiß.",
          ].join("\n") },
        { p: `Der Erlös geht je zur Hälfte an den Förderverein der Marie-Marcks-Schule in Heidelberg und an die Freezone Straßenkids in Mannheim. Geboten wird ganz einfach mit der Bieterkarte und ${du ? "deiner" : "Ihrer"} Startnummer. ${S.erhalten}` },
        { p: `Programm, Anfahrt und häufige Fragen ${S.finden} auf racing.frontlineofinnovation.de.` },
        { buttons: [{ label: "Programm & Anfahrt ansehen", href: ctx.siteUrl, primary: true }] },
        { partners: true },
        { p: `Sollte ${S.ihnen} doch etwas dazwischenkommen, ${S.sagen} bitte kurz über den Link ab. Dann geben wir ${S.ihren} Platz an einen Gast von der Warteliste weiter.` },
        { buttons: [{ label: "Ich kann leider doch nicht dabei sein", href: `${verwalten}?absagen=1` }] },
        { p: du ? "Wir freuen uns auf dich!" : "Wir freuen uns auf Sie!" },
      ];
      break;
    }
    case "nachfrage":
      // Gäste, die im Save the Date „bin dabei“ geklickt, sich danach aber nicht verbindlich angemeldet haben (Antwort per Mail an info@)
      subject = du ? "FOI Racing am 14.12. – bist Du dabei?" : "FOI Racing am 14.12. – sind Sie dabei?";
      blocks = du
        ? [
            { p: "beim Save the Date zu unserer FOI Racing-Weihnachtsfeier am Hockenheimring hattest Du „Ich bin dabei“ angeklickt – danke Dir! Eine verbindliche Anmeldung ist danach allerdings nicht bei uns angekommen, deshalb ist Dein reservierter Platz inzwischen verfallen." },
            { p: "Da uns dazu ein paar Nachfragen erreicht haben, wollen wir kurz nachhaken: Bist Du am Montag, 14. Dezember, dabei?" },
            { p: "Falls ja, antworte einfach auf diese Mail – **bis spätestens morgen, Freitag, 11. Dezember, 12 Uhr** – mit Deiner Mobilnummer und Deiner Teilnahme:" },
            { facts: "Selbst fahren (eigener Wagen)\nNur Dinner" },
            { p: "Die Plätze als Drift-Beifahrer sind leider schon komplett ausgebucht. Wir buchen Dich dann direkt ein." },
            { p: "Wir freuen uns, wenn es klappt!" },
          ]
        : [
            { p: "beim Save the Date zu unserer FOI Racing-Weihnachtsfeier am Hockenheimring hatten Sie „Ich bin dabei“ angeklickt – herzlichen Dank dafür. Eine verbindliche Anmeldung ist danach allerdings nicht bei uns eingegangen, sodass Ihr reservierter Platz inzwischen verfallen ist." },
            { p: "Da uns dazu einige Nachfragen erreicht haben, möchten wir kurz nachhaken: Sind Sie am Montag, 14. Dezember, dabei?" },
            { p: "Falls ja, antworten Sie bitte einfach auf diese Mail – **bis spätestens morgen, Freitag, 11. Dezember, 12 Uhr** – mit Ihrer Mobilnummer und Ihrer Teilnahme:" },
            { facts: "Selbst fahren (eigener Wagen)\nNur Dinner" },
            { p: "Die Plätze als Drift-Beifahrer sind leider bereits komplett ausgebucht. Wir buchen Sie dann direkt ein." },
            { p: "Wir würden uns sehr freuen, Sie am Ring zu begrüßen." },
          ];
      break;
    case "vorabend": {
      // Erinnerung am Sonntag vor dem Event – drei Fassungen je Teilnahmeart, Text abgestimmt mit Paul Muck (Doc „Erinnerungsmails 14.12.“)
      const pt = ctx.participationType ?? "dinner";
      const fahrt = pt !== "dinner";
      subject = pt === "dinner"
        ? (du ? "Morgen ist es so weit: Dein Abend am Hockenheimring" : "Morgen ist es so weit: Ihr Abend am Hockenheimring")
        : (du ? "Morgen geht’s los: Dein Tag am Hockenheimring" : "Morgen geht’s los: Ihr Tag am Hockenheimring");
      preheader = "Ablauf, Anfahrt und alles Wichtige für Montag, 14. Dezember, am Hockenheimring.";
      const wofuer = pt === "own"
        ? (du ? "deinen Tag mit dem eigenen Wagen" : "Ihren Tag mit dem eigenen Wagen")
        : pt === "taxi"
          ? (du ? "deinen Nachmittag als Drift-Beifahrer" : "Ihren Nachmittag als Drift-Beifahrer")
          : (du ? "deinen Abend" : "Ihren Abend");
      const zeilen = pt === "own"
        ? [
            "13:15 bis 13:30 Uhr – Ankunft und Check-in im Baden-Württemberg-Center, Erdgeschoss",
            "13:45 Uhr – Drivers Briefing, die Teilnahme ist Pflicht",
            "14:30 bis 16:30 Uhr – auf der Strecke",
            "17:00 Uhr – Empfang im Restaurant MotorWorld Inn",
            "18:00 Uhr – Early Dinner mit Charity-Auktion",
          ]
        : pt === "taxi"
          ? [
              "14:15 Uhr – Ankunft und Check-in im Baden-Württemberg-Center, Erdgeschoss",
              `14:30 bis 16:30 Uhr – auf der Strecke: Ein Profi nimmt ${du ? "dich" : "Sie"} mit und driftet quer durch die Kurven`,
              "17:00 Uhr – Empfang im Restaurant MotorWorld Inn",
              "18:00 Uhr – Early Dinner mit Charity-Auktion",
            ]
          : ["17:00 Uhr – Ankunft und Empfang im Restaurant MotorWorld Inn", "18:00 Uhr – Early Dinner mit Charity-Auktion"];
      const merken = [
        du
          ? "Dein Ticket der School of Racing (Mail von info@school-of-racing.de) – beim Check-in einfach auf dem Smartphone vorzeigen"
          : "Ihr Ticket der School of Racing (Mail von info@school-of-racing.de) – beim Check-in einfach auf dem Smartphone vorzeigen",
        `den Haftungsverzicht über Scrive – falls noch nicht geschehen, bitte heute noch unterschreiben; ohne ihn ist keine ${pt === "own" ? "Fahrt" : "Mitfahrt"} möglich`,
        ...(pt === "own" ? [du ? "deinen Führerschein" : "Ihren Führerschein"] : []),
        "warme, wetterfeste Kleidung für den Nachmittag; Dresscode für den Abend: Business Casual, gern sportlich",
      ];
      blocks = [
        { p: du
            ? `morgen ist es so weit – wir freuen uns sehr, dich am Hockenheimring zu begrüßen. Hier noch einmal alles Wichtige für ${wofuer}.`
            : `morgen ist es so weit – wir freuen uns sehr, Sie am Hockenheimring zu begrüßen. Hier noch einmal alles Wichtige für ${wofuer}.` },
        { p: du ? "**Dein Ablauf am Montag, 14. Dezember**" : "**Ihr Ablauf am Montag, 14. Dezember**" },
        { facts: zeilen.join("\n") },
        ...(fahrt
          ? ([
              { p: "**Anfahrt und Parken:** Navi-Adresse Am Motodrom 1, 68766 Hockenheim. Geparkt wird auf dem Parkplatz Fahrerlager. Den Durchfahrtsschein bitte ausdrucken und hinter die Windschutzscheibe legen oder auf dem Handy vorzeigen." },
              { buttons: [{ label: "Anreise & Durchfahrtsschein (PDF)", href: `${ctx.siteUrl}/downloads/FOI-Racing_Anreise_14-12-2026.pdf` }] },
              { p: du ? "**Bitte denk an:**" : "**Bitte denken Sie an:**" },
              { facts: merken.map((z) => `· ${z}`).join("\n") },
              { p: du
                  ? "Falls du eine der Mails der School of Racing nicht findest, schau bitte auch im Spam-Ordner nach."
                  : "Falls Sie eine der Mails der School of Racing nicht finden, schauen Sie bitte auch im Spam-Ordner nach." },
            ] as Block[])
          : ([
              { p: `**Anfahrt und Parken:** Navi-Adresse Am Motodrom 1, 68766 Hockenheim. Parken ${du ? "kannst du" : "können Sie"} direkt vor dem MotorWorld Inn.` },
              { p: "**Dresscode:** Business Casual, gern sportlich – die Krawatte darf zu Hause bleiben." },
            ] as Block[])),
        { p: `**Am Abend:** Beim Early Dinner versteigert Maik Käbisch drei besondere Lose – eine signierte Fotografie von Horst Hamann, „A Study in Contrast“ von Christian Borth (signiert) und einen 10er-Tisch im Palazzo Mannheim, gestiftet von KOS Klima. Der Erlös geht je zur Hälfte an die Freezone Straßenkids Mannheim und den Förderverein der Marie-Marcks-Schule. Geboten wird mit der Bieterkarte und ${du ? "deiner" : "Ihrer"} Startnummer – sie steht auf ${du ? "deinem" : "Ihrem"} Namensschild.` },
        { p: du
            ? "Alle Infos zum Tag findest du auch auf racing.frontlineofinnovation.de. Bei Fragen am Tag erreichst du uns unter 0151 467 26 137 (Matthias Storch) oder 01525 353 72 65 (Süleyman Acar). Sollte doch etwas dazwischenkommen, sag bitte kurz über den Link ab."
            : "Alle Infos zum Tag finden Sie auch auf racing.frontlineofinnovation.de. Bei Fragen am Tag erreichen Sie uns unter 0151 467 26 137 (Matthias Storch) oder 01525 353 72 65 (Süleyman Acar). Sollte doch etwas dazwischenkommen, sagen Sie bitte kurz über den Link ab." },
        { buttons: [{ label: "Ich kann leider doch nicht dabei sein", href: `${verwalten}?absagen=1` }] },
        { p: du ? "Wir freuen uns auf dich!" : "Wir freuen uns auf Sie!" },
      ];
      gruss = "Herzliche Grüße\nMatthias Storch, Süleyman Acar und Paul Muck";
      break;
    }
    case "weihnachten": {
      // Alle Bilder online, Dank an die Partner, Weihnachtsgrüße (18.12.) – Text abgestimmt mit Matthias im Chat
      subject = "Frohe Weihnachten – und alle Bilder vom Hockenheimring";
      preheader = "Über 360 Bilder und der Film zum Tag – dazu ein Dank an unsere Partner.";
      const archiv = "https://frontlineofinnovation.de/archiv/racing-edition-2026?utm_source=foi-mail&utm_medium=email&utm_campaign=weihnachten-2026";
      const partner = "Ein Tag wie dieser ist nur möglich, weil Partner an unsere Idee glauben. Ihnen möchten wir zum Jahresende noch einmal ausdrücklich danken: unserem Hauptsponsor **KOS Klima**, **Paul Muck und der School of Racing** sowie **UNZER, billiger.de, ox8 Corporate Finance, COVADO, ROHDE BAIER, dem MotorWorld Inn, e4 Qualification, dem Hockenheimring** und **MARKTFORM**.";
      blocks = du
        ? [
            { p: "kurz vor den Feiertagen noch ein letzter Gruß vom Hockenheimring: **Alle Bilder des Tages sind jetzt online.** Über 360 Aufnahmen, sortiert von der Ankunft am Ring über die Runden auf der Strecke bis zur Versteigerung am Abend. Dazu gibt es einen kurzen Film, der den Tag in 43 Sekunden zusammenfasst." },
            { buttons: [{ label: "Alle Bilder und den Film ansehen", href: archiv, primary: true }] },
            { p: "Die Bilder darfst du gerne nutzen und teilen. Wir freuen uns, wenn du uns auf LinkedIn markierst." },
            { p: partner },
            { p: "Wenn in deinem Unternehmen ein Thema ansteht, bei dem einer unserer Partner helfen kann, denk gerne an sie. Wir stellen den Kontakt jederzeit persönlich her." },
            { partners: true },
            { p: "Wir wünschen dir und deiner Familie frohe Weihnachten, erholsame Feiertage und einen guten Start in ein erfolgreiches 2027. Wir freuen uns auf ein Wiedersehen!" },
          ]
        : [
            { p: "kurz vor den Feiertagen noch ein letzter Gruß vom Hockenheimring: **Alle Bilder des Tages sind jetzt online.** Über 360 Aufnahmen, sortiert von der Ankunft am Ring über die Runden auf der Strecke bis zur Versteigerung am Abend. Dazu gibt es einen kurzen Film, der den Tag in 43 Sekunden zusammenfasst." },
            { buttons: [{ label: "Alle Bilder und den Film ansehen", href: archiv, primary: true }] },
            { p: "Die Bilder dürfen Sie gerne nutzen und teilen. Wir freuen uns, wenn Sie uns auf LinkedIn markieren." },
            { p: partner },
            { p: "Wenn in Ihrem Unternehmen ein Thema ansteht, bei dem einer unserer Partner helfen kann, denken Sie gerne an sie. Wir stellen den Kontakt jederzeit persönlich her." },
            { partners: true },
            { p: "Wir wünschen Ihnen und Ihrer Familie frohe Weihnachten, erholsame Feiertage und einen guten Start in ein erfolgreiches 2027. Wir freuen uns auf ein Wiedersehen!" },
          ];
      gruss = "Herzliche Grüße\nMatthias Storch und Süleyman Acar";
      // Partner stehen als Logo-Leiste im Text – Fußzeile entfällt
      footer = "";
      break;
    }
    case "danke": {
      // Dank nach dem Event (15.12.) – Text abgestimmt mit Matthias im Chat
      subject = "Danke für einen grandiosen Tag am Hockenheimring";
      preheader = "Rund 19.000 Euro für den guten Zweck – und alle Bilder des Tages zum Teilen.";
      const sp = "Danke auch an Paul Muck und das Team der **School of Racing**, an unseren Hauptsponsor **KOS Klima** und an alle Partner, die diesen Tag möglich gemacht haben: **UNZER, billiger.de, ox8 Corporate Finance, COVADO, ROHDE BAIER, MotorWorld Inn, e4 Qualification, Hockenheimring** und **MARKTFORM**.";
      blocks = du
        ? [
            { p: "was für ein Tag! Danke, dass du bei der FOI Racing Weihnachtsfeier dabei warst. Driften, eigene Runden auf der Strecke, viele gute Gespräche beim Early Dinner: Uns hat es riesigen Spaß gemacht, und wir hoffen, dir auch." },
            { p: "Besonders gefreut hat uns die Charity-Auktion. Gemeinsam sind rund **19.000 Euro** zusammengekommen. Das Geld geht je zur Hälfte an die Freezone Straßenkids Mannheim und an den Förderverein der Marie-Marcks-Schule. Ein großes Dankeschön an **Maik Käbisch**, der die Auktion mit so viel Charme und Tempo geführt hat, und an alle, die mitgeboten haben!" },
            { p: "Alle Bilder des Tages findest du hier:" },
            { buttons: [{ label: "Zu den Bildern", href: `${ctx.siteUrl}/#bilder`, primary: true }] },
            { p: "Die Bilder darfst du gerne nutzen und auch auf LinkedIn teilen. Wir freuen uns, wenn du uns dabei markierst." },
            { p: "Frontline of Innovation lebt von den Menschen, die mitmachen. Wenn du jemanden kennst, der gut in unsere Runde passt, schreib uns einfach. Wir erweitern unser Netzwerk gerne um spannende Persönlichkeiten." },
            { p: sp },
            { p: "Wir wünschen dir schöne Feiertage und einen guten Start ins neue Jahr. Wir sehen uns 2027!" },
          ]
        : [
            { p: "was für ein Tag! Danke, dass Sie bei der FOI Racing Weihnachtsfeier dabei waren. Driften, eigene Runden auf der Strecke, viele gute Gespräche beim Early Dinner: Uns hat es riesigen Spaß gemacht, und wir hoffen, Ihnen auch." },
            { p: "Besonders gefreut hat uns die Charity-Auktion. Gemeinsam sind rund **19.000 Euro** zusammengekommen. Das Geld geht je zur Hälfte an die Freezone Straßenkids Mannheim und an den Förderverein der Marie-Marcks-Schule. Ein großes Dankeschön an **Maik Käbisch**, der die Auktion mit so viel Charme und Tempo geführt hat, und an alle, die mitgeboten haben!" },
            { p: "Alle Bilder des Tages finden Sie hier:" },
            { buttons: [{ label: "Zu den Bildern", href: `${ctx.siteUrl}/#bilder`, primary: true }] },
            { p: "Die Bilder dürfen Sie gerne nutzen und auch auf LinkedIn teilen. Wir freuen uns, wenn Sie uns dabei markieren." },
            { p: "Frontline of Innovation lebt von den Menschen, die mitmachen. Wenn Sie jemanden kennen, der gut in unsere Runde passt, schreiben Sie uns einfach. Wir erweitern unser Netzwerk gerne um spannende Persönlichkeiten." },
            { p: sp },
            { p: "Wir wünschen Ihnen schöne Feiertage und einen guten Start ins neue Jahr. Wir sehen uns 2027!" },
          ];
      gruss = "Herzliche Grüße\nMatthias Storch und Süleyman Acar";
      // Partner stehen schon im Text – Fußzeile entfällt (Wunsch Matthias)
      footer = "";
      break;
    }
  }

  const text = toText(anrede, blocks, gruss);
  // Sicherung: Mails mit offenen Platzhaltern wie „[Treffpunkt]“ werden nie verschickt
  const open = text.match(/\[[^\]\n]{2,}\]/g);
  if (open) throw new MailPlaceholderError(`Mail „${MAIL_LABEL[type]}“ enthält noch Platzhalter: ${[...new Set(open)].join(", ")}`);
  if (plain) {
    return { subject, html: toPlainHtml(anrede, blocks, preheader, gruss, unsubscribe), text: toPlainText(anrede, blocks, gruss, unsubscribe), from, unsubscribe };
  }
  return { subject, html: toHtml(anrede, blocks, assets, preheader, footer, type === "save_the_date", gruss), text: footer ? text.replace("—\nFrontline of Innovation · info@frontlineofinnovation.de", `—\n${footer} · info@frontlineofinnovation.de${type === "save_the_date" ? "" : " · https://frontlineofinnovation.de"}`) : text.replace("\n\n—\nFrontline of Innovation · info@frontlineofinnovation.de", "\nhttps://frontlineofinnovation.de"), from, unsubscribe };
}

export class MailPlaceholderError extends Error {}

/** Prüft, ob eine Mail versandbereit ist (für Admin-Hinweise). */
export function mailReady(type: MailType, ctx: MailContext): string | null {
  try {
    renderMail(type, ctx);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function toText(anrede: string, blocks: Block[], gruss = GRUSS): string {
  const hero = blocks.find((b) => "hero" in b) as { hero: { kicker: string; line1: string; line2: string } } | undefined;
  const parts = hero ? [`${hero.hero.kicker.toUpperCase()}\n${hero.hero.line1} ${hero.hero.line2}`, anrede] : [anrede];
  for (const b of blocks) {
    if ("p" in b) parts.push(b.p.replace(/\*\*/g, ""));
    if ("facts" in b) parts.push(b.facts.replace(/\*\*/g, ""));
    if ("h" in b) parts.push(b.h.toUpperCase());
    if ("partners" in b) parts.push("Möglich gemacht von unseren Partnern:\n" + PARTNERS.map((x) => `${x.name}: ${x.href}`).join("\n"));
    if ("code" in b) parts.push(`Ihr persönlicher Code: ${b.code}`);
    if ("buttons" in b) parts.push(b.buttons.map((x) => `${x.label}: ${x.href}`).join("\n"));
  }
  parts.push(gruss);
  for (const b of blocks) if ("ps" in b) parts.push(b.ps);
  parts.push("—\nFrontline of Innovation · info@frontlineofinnovation.de");
  return parts.join("\n\n");
}

/** Schlichte Text-Mail (Erinnerung): liest sich wie eine persönliche Nachricht */
function toPlainText(anrede: string, blocks: Block[], gruss: string, unsubscribe?: string): string {
  const parts = [anrede];
  for (const b of blocks) {
    if ("p" in b) parts.push(b.p.replace(/\*\*/g, ""));
    if ("buttons" in b) parts.push(b.buttons.map((x) => x.href).join("\n"));
  }
  parts.push(gruss);
  parts.push(
    `—\nFrontline of Innovation · info@frontlineofinnovation.de · https://frontlineofinnovation.de` +
      (unsubscribe ? `\nSie erhalten diese Mail, weil wir Sie persönlich eingeladen haben. Keine weiteren Mails zur Weihnachtsfeier: ${unsubscribe.replace("/api/abmelden?t=", "/abmelden/")}` : ""),
  );
  return parts.join("\n\n");
}

function toPlainHtml(anrede: string, blocks: Block[], preheader: string, gruss: string, unsubscribe?: string): string {
  const body = blocks
    .map((b) => {
      if ("p" in b) return `<p style="margin:0 0 16px">${esc(b.p).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>`;
      if ("buttons" in b)
        return `<p style="margin:4px 0 20px">${b.buttons
          .map((x) => `<a href="${esc(x.href)}" style="display:inline-block;padding:11px 20px;background:#E6941A;color:#000;font-weight:bold;text-decoration:none;border-radius:2px">${esc(x.label)}</a>`)
          .join(" ")}</p>`;
      return "";
    })
    .join("\n");
  const abmelden = unsubscribe ? unsubscribe.replace("/api/abmelden?t=", "/abmelden/") : "";
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#ffffff">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#ffffff">${esc(preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:24px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%"><tr><td style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1a1a1a">
<p style="margin:0 0 16px">${esc(anrede)}</p>
${body}
<p style="margin:24px 0 0">${linkNames(esc(gruss), false).replace(/\n/g, "<br>")}</p>
<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid #e5e5e5;font-size:12px;line-height:1.5;color:#888">Frontline of Innovation · info@frontlineofinnovation.de · <a href="https://frontlineofinnovation.de" style="color:#888">frontlineofinnovation.de</a>${abmelden ? `<br>Sie erhalten diese Mail, weil wir Sie persönlich eingeladen haben. <a href="${esc(abmelden)}" style="color:#888">Keine weiteren Mails zur Weihnachtsfeier</a>` : ""}</p>
</td></tr></table>
</td></tr></table></body></html>`;
}

/** LinkedIn-Profile der Gastgeber – Namen in der Grußzeile werden verlinkt */
const PROFILES: [string, string][] = [
  ["Matthias Storch", "https://www.linkedin.com/in/matthiasstorch/"],
  ["Süleyman Acar", "https://www.linkedin.com/in/sueleyman-acar/"],
  ["Paul Muck", "https://www.linkedin.com/in/paul-muck-46a189152/"],
];
function linkNames(html: string, neutral: boolean): string {
  if (neutral) return html;
  return PROFILES.reduce((h, [name, url]) => h.replace(name, `<a href="${url}" style="color:#E6941A;text-decoration:underline">${name}</a>`), html);
}

function toHtml(anrede: string, blocks: Block[], siteUrl: string, preheader = "", footer = "Frontline of Innovation · in Zusammenarbeit mit School of Racing", neutral = false, gruss = GRUSS): string {
  const heroBlock = blocks.find((b) => "hero" in b) as { hero: { kicker: string; line1: string; line2: string; image?: string; href?: string } } | undefined;
  const heroImg = heroBlock?.hero.image
    ? `<img src="${esc(heroBlock.hero.image)}" width="600" alt="Sportwagen auf dem Hockenheimring – jetzt antworten" style="display:block;width:100%;max-width:600px;height:auto;border:0">`
    : "";
  const hero = heroBlock
    ? `${heroBlock.hero.image ? `<tr><td style="background:#000;line-height:0">${heroBlock.hero.href ? `<a href="${esc(heroBlock.hero.href)}" style="display:block;line-height:0">${heroImg}</a>` : heroImg}</td></tr>` : ""}
<tr><td style="background:#000;padding:22px 28px 28px;font-family:Arial,Helvetica,sans-serif">
<p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#E6941A">${esc(heroBlock.hero.kicker)}</p>
<p style="margin:0;font-family:Impact,'Arial Narrow Bold','Arial Black',Arial,sans-serif;font-size:38px;line-height:1.05;text-transform:uppercase;color:#ffffff">${esc(heroBlock.hero.line1)}<br><span style="color:#E6941A">${esc(heroBlock.hero.line2)}</span></p>
</td></tr>`
    : "";
  const ps = blocks.filter((b): b is { ps: string } => "ps" in b).map((b) => `<p style="margin:20px 0 0;font-size:15px;color:#444">${esc(b.ps)}</p>`).join("");
  const body = blocks
    .filter((b) => !("hero" in b) && !("ps" in b))
    .map((b) => {
      if ("p" in b) return `<p style="margin:0 0 16px">${esc(b.p).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace("racing.frontlineofinnovation.de", '<a href="https://racing.frontlineofinnovation.de" style="color:#E6941A;text-decoration:underline">racing.frontlineofinnovation.de</a>')}</p>`;
      if ("h" in b) return `<p style="margin:28px 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:#E6941A">${esc(b.h)}</p>`;
      if ("facts" in b)
        return `<p style="margin:0 0 16px;padding:14px 16px;border-left:3px solid #E6941A;background:#f6f6f4;font-size:15px">${esc(b.facts).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>")}</p>`;
      if ("partners" in b) {
        const cellHtml = (x: (typeof PARTNERS)[number], pct: number, w: number) =>
          `<td width="${pct}%" align="center" valign="middle" style="padding:8px 3px"><a href="${esc(x.href)}" style="display:block;margin:0 auto;width:${Math.min(100, Math.round((w / 130) * 100))}%;max-width:${w}px;text-decoration:none;background:#ffffff;border-radius:3px"><img src="${esc(siteUrl)}/images/mail/${x.logo}" width="${w}" alt="${esc(x.name)}" style="display:block;border:0;border-radius:3px;width:100%;max-width:${w}px;height:auto"></a></td>`;
        const main = PARTNERS.find((x) => x.name === "KOS Klima");
        const rest = PARTNERS.filter((x) => x !== main);
        const rows = [rest.slice(0, 4), rest.slice(4, 7), rest.slice(7)].filter((r) => r.length);
        const mainHtml = main
          ? `<tr><td align="center" style="padding:4px 0 2px;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#999">Hauptsponsor</td></tr><tr><td align="center" style="padding:4px 0 10px"><a href="${esc(main.href)}" style="display:inline-block;text-decoration:none"><img src="${esc(siteUrl)}/images/mail/kos-klima.png" width="250" alt="${esc(main.name)}" style="display:block;border:0;width:250px;max-width:70%;height:auto;margin:6px auto 8px"></a></td></tr>`
          : "";
        return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;border-top:1px solid #e5e5e5;border-bottom:1px solid #e5e5e5"><tr><td style="padding:16px 0 10px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E6941A">Möglich gemacht von unseren Partnern</td></tr>${mainHtml}<tr><td style="padding:6px 0 14px">${rows
          .map(
            (row) =>
              `<table role="presentation" align="center" width="${row.length * 25}%" cellpadding="0" cellspacing="0" style="table-layout:fixed;margin:0 auto"><tr>${row
                .map((x) => cellHtml(x, Math.round(100 / row.length), x.w))
                .join("")}</tr></table>`,
          )
          .join("")}</td></tr></table>`;
      }
      if ("code" in b)
        return `<p style="margin:0 0 16px">Ihr persönlicher Code:<br><span style="display:inline-block;margin-top:6px;padding:8px 14px;background:#000;color:#fff;font-family:'Courier New',monospace;font-size:20px;letter-spacing:3px">${esc(b.code)}</span></p>`;
      if (!("buttons" in b)) return "";
      return `<p style="margin:8px 0 20px">${b.buttons
        .map((x) =>
          x.subtle
            ? `<br><a href="${esc(x.href)}" style="display:inline-block;margin:6px 0 0;font-size:13px;color:#888;text-decoration:underline">${esc(x.label)}</a>`
            : x.primary
            ? `<a href="${esc(x.href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 22px;background:#E6941A;color:#000;font-weight:bold;text-decoration:none;border-radius:2px">${esc(x.label)}</a>`
            : `<a href="${esc(x.href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;border:1px solid #999;color:#333;text-decoration:none;border-radius:2px">${esc(x.label)}</a>`,
        )
        .join("")}</p>`;
    })
    .join("\n");

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#efefed">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#efefed">${esc(preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efefed"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#000;padding:${neutral ? "22px 28px" : "16px 28px"}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td valign="middle"><img src="${siteUrl}/images/foi-logo.png" alt="Frontline of Innovation" height="36" style="display:block;height:36px"></td>${neutral ? "" : `<td valign="middle" align="right"><a href="https://www.school-of-racing.de" style="display:inline-block;text-decoration:none"><img src="${siteUrl}/images/mail/school-of-racing-header.png" alt="School of Racing" width="64" height="52" style="display:block;border:0;width:64px;height:52px"></a></td>`}</tr></table></td></tr>
${hero}
${neutral ? `<tr><td style="height:4px;background:#E6941A;line-height:4px;font-size:0">&nbsp;</td></tr>` : `<tr><td style="height:6px;background:repeating-linear-gradient(90deg,#000 0 6px,#fff 6px 12px)"></td></tr>`}
<tr><td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1a1a1a">
<p style="margin:0 0 16px">${esc(anrede)}</p>
${body}
<p style="margin:24px 0 0">${linkNames(esc(gruss), neutral).replace(/\n/g, "<br>")}</p>${neutral ? "" : `<p style="margin:14px 0 0;font-size:14px"><a href="https://frontlineofinnovation.de" style="color:#E6941A;text-decoration:underline">frontlineofinnovation.de</a></p>`}
${ps}
</td></tr>
${!footer ? "" : `<tr><td style="padding:8px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#888"><div style="border-top:1px solid #e5e5e5;padding-top:20px">${footer
    .split(" · ")
    .map((t, i) => (i === 0 ? `<strong style="color:#666">${esc(t)}</strong>` : esc(t.charAt(0).toUpperCase() + t.slice(1))))
    .join("<br>")}<br><span style="display:block;margin-top:10px"><a href="mailto:info@frontlineofinnovation.de" style="color:#888">info@frontlineofinnovation.de</a>${neutral ? "" : ` &nbsp;·&nbsp; <a href="https://frontlineofinnovation.de" style="color:#888">frontlineofinnovation.de</a>`}</span></div></td></tr>`}
</table></td></tr></table></body></html>`;
}
