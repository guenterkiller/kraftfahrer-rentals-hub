// Verbindliche Fahrerannahme (purpose = 'binding') – getrennt vom Interessens-Ablauf.
import { leistungsberichtAttachment } from "../_shared/leistungsbericht.ts";
import { EVENT_ZUSCHLAG_TEXT } from "../_shared/driver-offer-remuneration.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";
import {
  BINDING_CONSENT_TEXT,
  DRIVER_CONTRACT_VERSION,
  buildDriverContractSections,
  buildDriverContractText,
  normalizeCommissionPct,
} from "../_shared/driver-contract-terms.ts";
import {
  checkBindingInvite,
  formatEur,
  rateUnitLabel,
  sha256Hex,
  stableStringify,
} from "../_shared/binding-acceptance.ts";
import { buildBindingAcceptancePdf } from "../_shared/binding-acceptance-pdf.ts";

import { AGENCY, notifyAgency } from "../_shared/binding-acceptance-mail.ts";
export { notifyAgency };
import { formatAssignmentPeriod } from "../_shared/berlin-time.ts";
import { shortOfferLines, renderShortOffer, renderDriverCompensationBox } from "../_shared/short-offer.ts";
import { wrapDriverEmailHtml } from "../_shared/email-templates/driver-html-shell.ts";
import { getDriverCompensation } from "../_shared/driver-compensation.ts";
import { type OfferSnapshot, bindingAcceptanceAllowed } from '../_shared/binding-offer.ts';

const esc = (s: unknown) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildJobLines(job: any, assignment: any): [string, string][] {
  const address = [job?.customer_street, job?.customer_house_number].filter(Boolean).join(" ");
  const city = [job?.customer_postal_code, job?.customer_city].filter(Boolean).join(" ");
  const besteller = [job?.company || job?.customer_name, [address, city].filter(Boolean).join(", ")].filter(Boolean).join(" – ");
  // Identische Darstellung wie in der Zuteilungs-E-Mail (gemeinsames Modul, deutsche Ortszeit)
  const zeitraum = formatAssignmentPeriod(assignment?.start_date, assignment?.end_date, assignment?.times_entered) || job?.zeitraum || "nach Absprache";
  const rate = assignment?.rate_value != null && Number(assignment.rate_value) > 0
    ? `${formatEur(Number(assignment.rate_value))} netto je ${rateUnitLabel(assignment.rate_type)} zzgl. gesetzlicher USt`
    : "nach Vereinbarung";
  return [
    ["Besteller", besteller || "–"],
    ["Einsatzort", job?.einsatzort || "–"],
    ["Tätigkeit / Fahrzeug", job?.fahrzeugtyp || "–"],
    ["Einsatztätigkeiten und Anforderungen", job?.nachricht || "–"],
    ["Einsatzbeginn und -dauer", zeitraum],
    ["Vereinbarte Vergütung", rate],
    ["Zuschläge", job?.tarif_type === "event" ? EVENT_ZUSCHLAG_TEXT : "Samstag 25 %, Sonn- und Feiertag 50 %"],
  ];
}

type Ctx = {
  supabase: any;
  invite: any;
  intent: string | null;
  action: string | null;
  consentConfirmed: boolean;
  checkboxText: string | null;
  ip: string;
  userAgent: string;
  json: (payload: unknown, status?: number) => Response;
};

export async function handleBinding(ctx: Ctx): Promise<Response> {
  const { supabase, invite, json } = ctx;
  const { data: assignment } = await supabase
    .from("job_assignments")
    .select("id, job_id, driver_id, status, rate_type, rate_value, start_date, end_date, commission_pct, times_entered, updated_at")
    .eq("id", invite.assignment_id)
    .maybeSingle();

  const now = new Date();
  let check = checkBindingInvite(invite, assignment, now);
  // Konditionen nach Linkversand geändert → Link ungültig
  if (check === "ok" && assignment && new Date(assignment.updated_at).getTime() > new Date(invite.created_at).getTime() + 2000) {
    check = "invalid";
  }
  if (check !== "ok") return json({ status: check === "cancelled" ? "invalid" : check, mode: "binding" });

  const frozen = invite.offer_snapshot as OfferSnapshot | null;
  const job = frozen?.job ?? invite.job;
  const driver = invite.driver;
  const offerAssignment = frozen?.assignment ?? assignment;
  const isV3 = frozen?.version === 3;
  // v3: Provision nach Tarifart aus der unveränderlichen Angebotskopie; v1/v2 unverändert.
  const commission = isV3 && (frozen.commission_pct === 20 || frozen.commission_pct === 25)
    ? frozen.commission_pct : normalizeCommissionPct(offerAssignment.commission_pct);
  // Version 1 keeps exactly the legacy fields; v2 serves the stored lines, never recalculates.
  const jobLines = (frozen?.version === 2 || isV3) && frozen.job_lines ? frozen.job_lines : buildJobLines(job, offerAssignment);

  // Eventaufträge: ohne vollständig ausgewiesene Vergütung (Auftragswert, 25 % Provision, Netto) keine Annahme.
  // v3: nur vollständig bestimmte Konditionen erlauben eine verbindliche Annahme (sonst Interessenbekundung).
  const allowed = isV3 ? frozen.binding_allowed === true : bindingAcceptanceAllowed(job, offerAssignment);
  const compensation = getDriverCompensation(jobLines, allowed);
  if ((!allowed || !compensation) && (ctx.intent === "load" || ctx.action === "accept")) {
    return json({ status: "remuneration_incomplete", mode: "binding", job_lines: jobLines }, ctx.intent === "load" ? 200 : 409);
  }

  if (ctx.intent === "load") {
    return json({
      status: "ready",
      mode: "binding",
      contract_version: DRIVER_CONTRACT_VERSION,
      commission_pct: commission,
      contract_sections: buildDriverContractSections(commission),
      consent_text: BINDING_CONSENT_TEXT,
      job_lines: jobLines,
      expires_at: invite.token_expires_at,
      driver: driver ? { vorname: driver.vorname, nachname: driver.nachname } : null,
    });
  }

  if (ctx.action !== "accept" && ctx.action !== "decline") return json({ status: "invalid", mode: "binding" });

  if (ctx.action === "accept" && (!ctx.consentConfirmed || ctx.checkboxText !== BINDING_CONSENT_TEXT)) {
    return json({ status: "consent_required", mode: "binding" }, 400);
  }

  // Atomarer Claim: nur ein Aufruf kann den Link von pending wechseln
  const newStatus = ctx.action === "accept" ? "accepted" : "declined";
  const respondedAt = now.toISOString();
  const { data: claimed } = await supabase
    .from("assignment_invites")
    .update({ status: newStatus, responded_at: respondedAt, ip: ctx.ip || null, user_agent: ctx.userAgent || null })
    .eq("id", invite.id)
    .eq("status", "pending")
    .select("id");
  if (!claimed || claimed.length === 0) return json({ status: "already_answered", mode: "binding" });

  const driverName = `${driver?.vorname ?? ""} ${driver?.nachname ?? ""}`.trim();
  const acceptedAtLocal = now.toLocaleString("de-DE", { timeZone: "Europe/Berlin" });

  if (newStatus === "declined") {
    await notifyAgency(supabase, {
      subject: `Fahrer lehnt verbindliche Annahme ab – ${job?.einsatzort ?? ""}`,
      html: `<p><strong>${esc(driverName)}</strong> hat die verbindliche Annahme der Zuteilung abgelehnt (${esc(acceptedAtLocal)}).</p>
             <p>Auftrag: ${esc(job?.einsatzort)} · ${esc(job?.zeitraum)}<br/>Zuteilung: ${esc(assignment.id)}</p>
             <p>Keine automatische Neuzuteilung – bitte im Admin-Bereich entscheiden.</p>`,
      jobId: assignment.job_id, assignmentId: assignment.id, template: "admin_binding_declined",
    });
    return json({ status: "declined", mode: "binding" });
  }

  const contractText = buildDriverContractText(commission);
  const snapshot = {
    captured_at: respondedAt,
    flow: "binding",
    invite_id: invite.id,
    assignment: {
      id: assignment.id, rate_type: offerAssignment.rate_type, rate_value: offerAssignment.rate_value,
      start_date: offerAssignment.start_date, end_date: offerAssignment.end_date, times_entered: offerAssignment.times_entered ?? null, commission_pct: commission,
    },
    job: {
      id: job?.id, customer_name: job?.customer_name, company: job?.company,
      customer_street: job?.customer_street, customer_house_number: job?.customer_house_number,
      customer_postal_code: job?.customer_postal_code, customer_city: job?.customer_city,
      einsatzort: job?.einsatzort, zeitraum: job?.zeitraum, fahrzeugtyp: job?.fahrzeugtyp,
      nachricht: job?.nachricht, besonderheiten: job?.besonderheiten,
    },
    job_lines: jobLines,
    ...(frozen?.version === 2 || isV3 ? { offer_snapshot: frozen } : {}),
  };
  const contentHash = await sha256Hex(stableStringify({
    driver_id: invite.driver_id, job_id: assignment.job_id, assignment_id: assignment.id,
    accepted_at: respondedAt, contract_version: DRIVER_CONTRACT_VERSION, commission_pct: commission,
    contract_text: contractText, consent_text: BINDING_CONSENT_TEXT, snapshot,
  }));

  const { data: acc, error: accErr } = await supabase
    .from("job_driver_acceptances")
    .insert({
      job_id: assignment.job_id, driver_id: invite.driver_id, invite_id: invite.id, assignment_id: assignment.id,
      billing_model: "agency", accepted_at: respondedAt, ip: ctx.ip || null, user_agent: ctx.userAgent || null,
      terms_version: DRIVER_CONTRACT_VERSION, contract_version: DRIVER_CONTRACT_VERSION, contract_text: contractText,
      commission_pct: commission, checkbox_text: BINDING_CONSENT_TEXT, consent_confirmed: true,
      job_snapshot: snapshot, content_hash: contentHash, flow: "binding",
    })
    .select("id")
    .single();

  if (accErr || !acc) {
    console.error("binding acceptance insert failed:", accErr);
    // Claim zurücknehmen, damit der Fahrer es erneut versuchen kann
    await supabase.from("assignment_invites").update({ status: "pending", responded_at: null }).eq("id", invite.id);
    return json({ status: "error", mode: "binding" }, 500);
  }

  // PDF erzeugen, ablegen, versenden (Fehler hier machen die Annahme nicht ungültig)
  try {
    const pdf = await buildBindingAcceptancePdf({
      acceptedAtLocal, driverName, driverId: invite.driver_id, jobId: assignment.job_id, assignmentId: assignment.id,
      contractVersion: DRIVER_CONTRACT_VERSION, commissionPct: commission, jobLines, contractText,
      consentText: BINDING_CONSENT_TEXT, contentHash,
    });
    const path = `binding/${assignment.id}/${acc.id}.pdf`;
    const { error: upErr } = await supabase.storage.from("confirmations").upload(path, pdf, { contentType: "application/pdf", upsert: false });
    if (!upErr) await supabase.from("job_driver_acceptances").update({ pdf_path: path }).eq("id", acc.id);
    else console.error("PDF upload failed:", upErr);

    const b64 = btoa(Array.from(pdf, (b) => String.fromCharCode(b)).join(""));
    const period = formatAssignmentPeriod(offerAssignment.start_date, offerAssignment.end_date, offerAssignment.times_entered) || "";
    const html = confirmationHtml(driverName, acceptedAtLocal, shortOfferLines(jobLines, false, period), contentHash, jobLines);
    const subject = `Annahmebestätigung – verbindliche Auftragsannahme – ${job?.einsatzort ?? "Auftrag"}`;
    const key = Deno.env.get("RESEND_API_KEY");
    if (key && driver?.email) {
      const resend = new Resend(key);
      const { data: m, error: mErr } = await resend.emails.send({
        from: "Fahrerexpress-Agentur <info@kraftfahrer-mieten.com>",
        to: [driver.email], bcc: [AGENCY], subject, html,
        attachments: [{ filename: `Annahmebestaetigung-${assignment.id.slice(0, 8)}.pdf`, content: b64 }, leistungsberichtAttachment()],
      });
      await supabase.from("email_log").insert({
        job_id: assignment.job_id, assignment_id: assignment.id, recipient: driver.email, subject,
        template: "driver_binding_acceptance", status: mErr ? "error" : "sent",
        error_message: mErr ? JSON.stringify(mErr) : null, message_id: (m as any)?.id ?? null,
        sent_at: mErr ? null : new Date().toISOString(), delivery_mode: "both", pdf_path: upErr ? null : path,
      });
    }
  } catch (e) {
    console.error("binding confirmation mail/pdf error:", e);
  }

  return json({ status: "accepted", mode: "binding", accepted_at: respondedAt, content_hash: contentHash });
}

/** Kurze Annahmebestätigung: nur Einsatzdaten und Nettovergütung; vollständige Bedingungen im beigefügten PDF. */
export function confirmationHtml(name: string, at: string, lines: [string, string][], hash: string, jobLines: [string, string][]) {
  // Mit Vergütungsbox stehen Zeitraum, Fahrzeugart, Tätigkeit und Einsatzort bereits dort – darunter nur noch die Kontaktdaten (keine Doppelung).
  const CONTACT_LABELS = ['Auftraggeber / Firma', 'Ansprechpartner', 'Telefon'];
  const box = renderDriverCompensationBox(jobLines, true, true);
  const inner = `<h2 class="body-text" style="color:#0d2340;margin:0 0 8px;">Annahmebestätigung</h2>
    <p>Hallo ${esc(name)},</p>
    <p>Sie haben diesen Auftrag am <strong>${esc(at)}</strong> verbindlich angenommen.</p>
    ${box}
    ${renderShortOffer(box ? lines.filter(([label]) => CONTACT_LABELS.includes(label)) : lines)}
    <p style="font-size:14px;">Die vollständigen Vertragsbedingungen und Ihre Zustimmung finden Sie im beigefügten PDF.</p>
    <p style="font-size:12px;color:#6b7280;">Digitaler Fingerabdruck: ${esc(hash)}</p>
    <p style="font-size:14px;">Viele Grüße<br/>Fahrerexpress | kraftfahrer-mieten.com</p>`;
  return wrapDriverEmailHtml(inner, { subject: "Annahmebestätigung", previewText: "Ihre verbindliche Auftragsannahme", showUnsubscribe: false });
}
