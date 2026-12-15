import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Calculator, Plus, Trash2, X } from "lucide-react";
import {
  berechneNoShowSchaden, centsZuEuro, euroZuCents, noShowRechenzeilen,
  type NoShowEingabe, type NoShowGrundlage,
} from "@/lib/noShowSchadenspruefung";

interface NoShowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assignment: {
    id: string;
    job_requests?: { customer_name?: string; fahrzeugtyp?: string };
    fahrer_profile?: { vorname?: string; nachname?: string };
  };
  onSuccess: () => void;
}

type Vorschau = {
  grundlage: NoShowGrundlage;
  zuweisungStatus: string;
  fahrer: { id: string; name: string; no_show_count: number; is_inactive: boolean; is_blocked: boolean };
  annahmeAm: string | null;
  vertragsfassung: string | null;
  letztePruefung: { am: string; eingabe: NoShowEingabe } | null;
  weitereAktiveZuweisungen?: number;
};
type KostenZeile = { bezeichnung: string; betrag: string; belegt: boolean; belegQuelle: string };

/** Ruft eine Serverfunktion auf und liefert bei Fehlern den Status und den Klartext der Serverantwort statt einer Sammelmeldung. */
async function aufruf(name: string, body: unknown): Promise<{ data: any; status: number; fehler: string | null }> {
  const { data, error } = await supabase.functions.invoke(name, { body: body as any });
  if (!error) return { data, status: 200, fehler: null };
  const antwort = (error as any)?.context;
  let text: string | null = null;
  try { text = (await antwort?.json?.())?.error ?? null; } catch { /* keine lesbare Antwort */ }
  return { data: null, status: typeof antwort?.status === "number" ? antwort.status : 0, fehler: text || "Server nicht erreichbar" };
}
const NICHTS_GESPEICHERT = "Es wird kein Betrag angesetzt und nichts gespeichert.";

const euroFeld = (cents: number) => (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const wahl = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

/** No-Show-Schadensprüfung: Rechenhilfe und Aktenvermerk. Löst keine Zahlungsaufforderung, Sperre oder E-Mail von selbst aus. */
export const NoShowDialog: React.FC<NoShowDialogProps> = ({ open, onOpenChange, assignment, onSuccess }) => {
  const { toast } = useToast();
  const [vorschau, setVorschau] = useState<Vorschau | null>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  const laeuft = useRef(false); // sperrt den zweiten Klick sofort, noch bevor die Anzeige umschaltet
  const [verschulden, setVerschulden] = useState<NoShowEingabe["verschulden"]>("ungeklaert");
  const [ersatz, setErsatz] = useState<NoShowEingabe["ersatz"]>("keiner");
  const [gerettet, setGerettet] = useState("");
  const [kosten, setKosten] = useState<KostenZeile[]>([]);
  const [erspart, setErspart] = useState("");
  const [pauschale, setPauschale] = useState(false);
  const [forderung, setForderung] = useState("0,00");
  const [begruendung, setBegruendung] = useState("");
  const [stellungnahme, setStellungnahme] = useState("");
  const [gruende, setGruende] = useState("");
  const [pausieren, setPausieren] = useState(false);
  const [kundeInformieren, setKundeInformieren] = useState(false);
  const [bestaetigt, setBestaetigt] = useState(false);

  useEffect(() => {
    if (!open || !assignment?.id) return;
    let aktiv = true;
    setVorschau(null); setLadeFehler(null); setLaedt(true);
    setVerschulden("ungeklaert"); setErsatz("keiner"); setGerettet(""); setKosten([]); setErspart(""); setPauschale(false);
    setForderung("0,00"); setBegruendung(""); setStellungnahme(""); setGruende(""); setPausieren(false); setKundeInformieren(false); setBestaetigt(false);
    aufruf("admin-no-show", { assignment_id: assignment.id, mode: "vorschau" })
      .then(({ data, status, fehler }) => {
        if (!aktiv) return;
        if (fehler || !data?.grundlage) {
          const grund = status === 503 || status === 404 ? "Die Schadensprüfung ist auf dem Server noch nicht freigeschaltet."
            : status === 401 || status === 403 ? "Keine Administratorberechtigung oder Sitzung abgelaufen – bitte neu anmelden."
            : fehler || "Auftragsdaten nicht abrufbar.";
          setLadeFehler(`${grund} ${NICHTS_GESPEICHERT}`);
          return;
        }
        setVorschau(data as Vorschau);
        const alt = (data as Vorschau).letztePruefung?.eingabe;
        if (alt) {
          setVerschulden(alt.verschulden); setErsatz(alt.ersatz); setGerettet(euroFeld(alt.geretteterUmsatzCents));
          setKosten(alt.kosten.map((k) => ({ bezeichnung: k.bezeichnung, betrag: euroFeld(k.betragCents), belegt: k.belegt, belegQuelle: k.belegQuelle ?? "" })));
          setErspart(euroFeld(alt.ersparteAufwendungenCents)); setPauschale(alt.pauschaleVoraussetzungen);
          setForderung(euroFeld(alt.forderungCents)); setStellungnahme(alt.stellungnahmeFahrer); setGruende(alt.besondereGruende);
        }
      })
      .catch(() => { if (aktiv) setLadeFehler(`Server nicht erreichbar. ${NICHTS_GESPEICHERT}`); })
      .finally(() => { if (aktiv) setLaedt(false); });
    return () => { aktiv = false; };
  }, [open, assignment?.id]);

  const eingabe = useMemo<NoShowEingabe | null>(() => {
    const g = euroZuCents(gerettet), e = euroZuCents(erspart), f = euroZuCents(forderung);
    const k = kosten.map((z) => ({ bezeichnung: z.bezeichnung.trim(), betragCents: euroZuCents(z.betrag), belegt: z.belegt, belegQuelle: z.belegt ? z.belegQuelle.trim() : "" }));
    if (g === null || e === null || f === null || k.some((z) => z.betragCents === null)) return null;
    return {
      verschulden, ersatz, geretteterUmsatzCents: ersatz === "teilweise" ? g : 0,
      kosten: k as NoShowEingabe["kosten"], ersparteAufwendungenCents: e, pauschaleVoraussetzungen: pauschale,
      forderungCents: f, begruendung: begruendung.trim(), stellungnahmeFahrer: stellungnahme.trim(), besondereGruende: gruende.trim(),
    };
  }, [verschulden, ersatz, gerettet, kosten, erspart, pauschale, forderung, begruendung, stellungnahme, gruende]);

  const ergebnis = vorschau && eingabe ? berechneNoShowSchaden(vorschau.grundlage, eingabe) : null;
  const fehler = !eingabe ? ["Bitte Beträge im Format 1.234,56 eingeben."] : ergebnis?.fehler ?? [];
  const erstmalig = vorschau ? vorschau.zuweisungStatus !== "no_show" : true;
  const speicherbar = !!vorschau && !!eingabe && fehler.length === 0 && bestaetigt && !speichert;

  const speichern = async () => {
    if (!speicherbar || !eingabe || !vorschau || laeuft.current) return;
    laeuft.current = true;
    setSpeichert(true);
    try {
      const { data, fehler: speicherFehler } = await aufruf("admin-no-show", { assignment_id: assignment.id, mode: "speichern", eingabe });
      if (speicherFehler || data?.success !== true) {
        toast({ title: "Nicht gespeichert", description: speicherFehler || data?.error || "Der Server hat das Speichern nicht bestätigt. Es wurde nichts gespeichert.", variant: "destructive" });
        return;
      }
      const folgen: string[] = [];
      if (erstmalig && pausieren && !vorschau.fahrer.is_inactive) {
        const r = await aufruf("set-driver-inactive", {
          driverId: vorschau.fahrer.id, action: "deactivate", reasonCode: "other", reasonText: "No-Show-Schadensprüfung läuft – Vermittlung bis zum Abschluss der Prüfung pausiert", notify: false,
        });
        folgen.push(r.fehler || r.data?.success === false ? `Pausieren fehlgeschlagen (${r.fehler || "nicht bestätigt"}) – bitte in der Fahrerverwaltung nachholen.` : "Fahrer für neue Vermittlungen pausiert (ohne E-Mail).");
      }
      if (erstmalig && kundeInformieren) {
        const r = await aufruf("send-no-show-notice", { assignment_id: assignment.id });
        folgen.push(r.fehler || r.data?.success !== true ? `Mitteilung an den Auftraggeber NICHT versendet (${r.fehler || "nicht bestätigt"}).` : "Auftraggeber informiert.");
      }
      toast({ title: erstmalig ? "No-Show vermerkt" : "Schadensprüfung fortgeschrieben", description: ["Aktenvermerk gespeichert. Keine Zahlungsaufforderung versendet.", ...folgen].join(" ") });
      onSuccess();
      onOpenChange(false);
    } finally {
      laeuft.current = false;
      setSpeichert(false);
    }
  };

  const setzeKosten = (i: number, teil: Partial<KostenZeile>) => setKosten((alt) => alt.map((z, n) => (n === i ? { ...z, ...teil } : z)));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[92vh] overflow-y-auto p-4 sm:p-6" data-testid="no-show-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-left">
            <X className="h-5 w-5 shrink-0 text-red-600" />
            No-Show-Schadensprüfung
          </DialogTitle>
          <DialogDescription className="text-left">
            Rechenhilfe und Aktenvermerk. Es wird keine Zahlungsaufforderung, Sperre oder E-Mail von selbst ausgelöst; der Betrag ist keine rechtliche Bewertung.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-lg border bg-muted/40 p-3">
            <p className="font-medium break-words">{vorschau?.fahrer.name || `${assignment?.fahrer_profile?.vorname ?? ""} ${assignment?.fahrer_profile?.nachname ?? ""}`}</p>
            <p className="text-muted-foreground break-words">{assignment?.job_requests?.customer_name} – {assignment?.job_requests?.fahrzeugtyp}</p>
            {vorschau && (
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>Verbindliche Annahme des Fahrers: {vorschau.annahmeAm ? `gespeichert am ${new Date(vorschau.annahmeAm).toLocaleDateString("de-DE")}` : "nicht gespeichert"}</li>
                <li>Vermittlungsvertrag bestätigt: {vorschau.vertragsfassung ? `ja (Fassung ${vorschau.vertragsfassung})` : "keine Bestätigung gespeichert"}</li>
                <li>Bisher vermerkte schuldhafte No-Shows: {vorschau.fahrer.no_show_count}</li>
                {(vorschau.weitereAktiveZuweisungen ?? 0) > 0 && <li>Der Auftrag hat {vorschau.weitereAktiveZuweisungen} weitere aktive Zuweisung(en). Geprüft und vermerkt wird nur der Anteil dieser Zuweisung; die anderen und der Auftrag bleiben unverändert.</li>}
                {vorschau.letztePruefung && <li>Letzte Prüfung: {new Date(vorschau.letztePruefung.am).toLocaleString("de-DE")} – wird fortgeschrieben</li>}
              </ul>
            )}
          </div>

          {laedt && <p className="text-muted-foreground">Auftragsdaten werden geladen …</p>}
          {ladeFehler && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800" data-testid="no-show-nicht-berechenbar">Nicht berechenbar: {ladeFehler}</p>}

          {vorschau && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="ns-verschulden">Hat der Fahrer das Nichterscheinen zu vertreten?</Label>
                  <select id="ns-verschulden" className={wahl} value={verschulden} onChange={(e) => setVerschulden(e.target.value as NoShowEingabe["verschulden"])}>
                    <option value="ungeklaert">Noch ungeklärt</option>
                    <option value="ja">Ja, festgestellt</option>
                    <option value="nein">Nein (z. B. Krankheit, Unfall, Verschulden Dritter)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ns-ersatz">Ersatzfahrer / Fortführung des Auftrags</Label>
                  <select id="ns-ersatz" className={wahl} value={ersatz} onChange={(e) => setErsatz(e.target.value as NoShowEingabe["ersatz"])}>
                    <option value="keiner">Kein Ersatz – Auftrag entfallen</option>
                    <option value="teilweise">Teilweise gerettet</option>
                    <option value="vollstaendig">Vollständig durch Ersatz erfüllt</option>
                  </select>
                </div>
              </div>

              {ersatz === "teilweise" && (
                <div className="space-y-1">
                  <Label htmlFor="ns-gerettet">Weiter realisierter Netto-Umsatz der Fahrleistung (€)</Label>
                  <Input id="ns-gerettet" inputMode="decimal" value={gerettet} onChange={(e) => setGerettet(e.target.value)} placeholder="z. B. 2.250,00" />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">Zusätzliche Kosten (nur mit Beleg berücksichtigt)</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => setKosten((k) => [...k, { bezeichnung: "", betrag: "", belegt: false, belegQuelle: "" }])}>
                    <Plus className="h-4 w-4" /> Position
                  </Button>
                </div>
                {kosten.map((z, i) => (
                  <div key={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-md border p-2 sm:grid-cols-[1fr_7rem_auto_auto] sm:items-center">
                    <Input aria-label={`Kostenposition ${i + 1} Bezeichnung`} value={z.bezeichnung} onChange={(e) => setzeKosten(i, { bezeichnung: e.target.value })} placeholder="z. B. Mehrkosten Ersatzfahrer" />
                    <Button type="button" variant="ghost" size="icon" className="sm:order-last" aria-label={`Kostenposition ${i + 1} entfernen`} onClick={() => setKosten((k) => k.filter((_, n) => n !== i))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Input aria-label={`Kostenposition ${i + 1} Betrag in Euro`} inputMode="decimal" value={z.betrag} onChange={(e) => setzeKosten(i, { betrag: e.target.value })} placeholder="0,00" />
                    <label className="flex items-center gap-2 text-xs">
                      <Checkbox checked={z.belegt} onCheckedChange={(c) => setzeKosten(i, { belegt: c === true })} /> Beleg liegt vor
                    </label>
                    {z.belegt && (
                      <Input className="col-span-full" aria-label={`Kostenposition ${i + 1} Fundstelle des Belegs`} value={z.belegQuelle} maxLength={300}
                        onChange={(e) => setzeKosten(i, { belegQuelle: e.target.value })} placeholder="Fundstelle des Belegs: Rechnungsnr., Datum, Ablageort" />
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <Label htmlFor="ns-erspart">Ersparte Aufwendungen / anderweitiger Ausgleich (€)</Label>
                <Input id="ns-erspart" inputMode="decimal" value={erspart} onChange={(e) => setErspart(e.target.value)} placeholder="0,00" />
              </div>

              <label className="flex items-start gap-2">
                <Checkbox className="mt-0.5" checked={pauschale} onCheckedChange={(c) => setPauschale(c === true)} />
                <span>Voraussetzungen von § 7 Abs. 2 des bestätigten Vermittlungsvertrags geprüft: Nichterscheinen oder Absage weniger als 24 Stunden vor Einsatzbeginn, vom Fahrer zu vertreten.</span>
              </label>

              <div className="space-y-1">
                <Label htmlFor="ns-stellungnahme">Stellungnahme des Fahrers</Label>
                <Textarea id="ns-stellungnahme" rows={2} value={stellungnahme} onChange={(e) => setStellungnahme(e.target.value)} placeholder="Datum, Weg der Mitteilung, Inhalt – oder: noch nicht eingeholt" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ns-gruende">Besondere Gründe / Nachweis eines geringeren oder keines Schadens</Label>
                <Textarea id="ns-gruende" rows={2} value={gruende} onChange={(e) => setGruende(e.target.value)} />
              </div>

              {ergebnis && (
                <div className="rounded-lg border bg-muted/40 p-3" data-testid="no-show-rechnung">
                  <div className="mb-2 flex items-center gap-2 font-medium"><Calculator className="h-4 w-4" /> Rechenvorschau</div>
                  <dl className="space-y-1">
                    {noShowRechenzeilen(vorschau.grundlage, ergebnis).map(([label, wert]) => (
                      <div key={label} className="flex flex-wrap justify-between gap-x-3">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="font-medium tabular-nums">{wert}</dd>
                      </div>
                    ))}
                  </dl>
                  {ergebnis.hinweise.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                      {ergebnis.hinweise.map((h) => <li key={h}>{h}</li>)}
                    </ul>
                  )}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                <div className="space-y-1">
                  <Label htmlFor="ns-forderung">Forderungsbetrag (€)</Label>
                  <Input id="ns-forderung" inputMode="decimal" value={forderung} onChange={(e) => setForderung(e.target.value)} />
                  <p className="text-xs text-muted-foreground">0,00 ist zulässig.</p>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ns-begruendung">Begründung und Sachverhalt (Aktenvermerk)</Label>
                  <Textarea id="ns-begruendung" rows={3} value={begruendung} onChange={(e) => setBegruendung(e.target.value)} placeholder="Was ist wann passiert, welche Belege liegen vor, warum dieser Betrag?" />
                </div>
              </div>

              {erstmalig && (
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="font-medium">Folgen – nur auf ausdrückliche Auswahl</p>
                  {!vorschau.fahrer.is_inactive && (
                    <label className="flex items-start gap-2">
                      <Checkbox className="mt-0.5" checked={pausieren} onCheckedChange={(c) => setPausieren(c === true)} />
                      <span>Fahrer bis zum Abschluss der Prüfung für neue Vermittlungen pausieren (ohne E-Mail; Reaktivierung in der Fahrerverwaltung).</span>
                    </label>
                  )}
                  <label className="flex items-start gap-2">
                    <Checkbox className="mt-0.5" checked={kundeInformieren} onCheckedChange={(c) => setKundeInformieren(c === true)} />
                    <span>Auftraggeber per E-Mail über das Nichterscheinen informieren (ohne Beträge).</span>
                  </label>
                  <p className="text-xs text-muted-foreground">Sperrung oder Kündigung bleiben eine gesonderte Entscheidung in der Fahrerverwaltung.</p>
                </div>
              )}

              {fehler.length > 0 && (
                <ul role="alert" className="list-disc space-y-1 rounded-lg border border-red-200 bg-red-50 p-3 pl-7 text-red-800" data-testid="no-show-fehler">
                  {fehler.map((f) => <li key={f}>{f}</li>)}
                </ul>
              )}

              <label className="flex items-start gap-2 font-medium">
                <Checkbox className="mt-0.5" checked={bestaetigt} onCheckedChange={(c) => setBestaetigt(c === true)} />
                <span>Ich habe die Angaben geprüft und lege den Forderungsbetrag bewusst auf {eingabe ? centsZuEuro(eingabe.forderungCents) : "–"} fest.</span>
              </label>
            </>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Abbrechen</Button>
          <Button onClick={speichern} disabled={!speicherbar} className="bg-red-600 hover:bg-red-700 whitespace-normal h-auto min-h-10">
            {speichert ? "Speichere …" : erstmalig ? "No-Show vermerken und Prüfung speichern" : "Schadensprüfung fortschreiben"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
