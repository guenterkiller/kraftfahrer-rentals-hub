import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, FileArchive, Loader2, Upload, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  MANUAL_DRIVER_AVAILABILITY_OPTIONS, MANUAL_DRIVER_DEFAULT_LAND, MANUAL_DRIVER_EXPERIENCE_OPTIONS,
  MANUAL_DRIVER_LICENSE_CLASSES, MANUAL_DRIVER_REGIONS, MANUAL_DRIVER_REQUIRED,
  MANUAL_DRIVER_SPECIAL_REQUIREMENTS, MANUAL_DRIVER_SPECIALIZATIONS,
  manualDriverToday, validateManualDriver, type ManualDriverErrors, type ManualDriverField,
} from "@/lib/manualDriver";
import {
  DRIVER_IMPORT_MAX_ARCHIVE_BYTES, DriverImportError, readDriverImportPackage,
} from "@/lib/driverImportZip";
import {
  DRIVER_UPLOAD_ACCEPT, formatFileSize, prepareUploadFiles,
  type PreparedUploadItem, type RejectedUploadItem,
} from "@/utils/fileValidation";

const LEER = {
  vorname: "", nachname: "", email: "", telefon: "",
  strasse: "", hausnummer: "", plz: "", ort: "", land: MANUAL_DRIVER_DEFAULT_LAND,
  fuehrerscheinklassen: [] as string[],
  erfahrung_jahre: "",
  spezialisierungen: [] as string[],
  spezialanforderungen: [] as string[],
  bf2_erlaubnis: false,
  bf3_erlaubnis: false,
  verfuegbare_regionen: [] as string[],
  verfuegbarkeit: "",
  verfuegbarkeit_datum: "",
  beschreibung: "",
};

type TextFeld = "vorname" | "nachname" | "email" | "telefon" | "strasse" | "hausnummer" | "plz" | "ort" | "land";
type ListenFeld = "fuehrerscheinklassen" | "spezialisierungen" | "spezialanforderungen" | "verfuegbare_regionen";

const DOKUMENT_FELDER = [
  { feld: "fuehrerschein", label: "Führerschein" },
  { feld: "fahrerkarte", label: "Fahrerkarte" },
  { feld: "gewerbeanmeldung", label: "Gewerbenachweis" },
  { feld: "zertifikate", label: "Zertifikate / Sonstiges" },
] as const;
type DokumentFeld = (typeof DOKUMENT_FELDER)[number]["feld"];
const dokumentLabel = (feld: DokumentFeld) => DOKUMENT_FELDER.find((d) => d.feld === feld)?.label ?? feld;

const KEINE_DATEIEN: Record<DokumentFeld, PreparedUploadItem[]> = { fuehrerschein: [], fahrerkarte: [], gewerbeanmeldung: [], zertifikate: [] };
const KEINE_DATEIFEHLER: Record<DokumentFeld, RejectedUploadItem[]> = { fuehrerschein: [], fahrerkarte: [], gewerbeanmeldung: [], zertifikate: [] };

interface UploadEintrag {
  key: string;
  feld: DokumentFeld;
  file: File;
  status: "wartet" | "laeuft" | "ok" | "fehler";
  fehler?: string;
}
interface Ergebnis { driverId: string; name: string; uploads: UploadEintrag[] }
interface ImportStand { dateiname: string; hinweise: string[]; bemerkung: string; vorschlaege: string[] }

const SELECT_KLASSE =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

/** Liest die Fehlerantwort einer Serverfunktion (400/401/403/404/409/500) lesbar aus. */
async function fehlerAntwort<T>(error: unknown): Promise<T | null> {
  const res = (error as { context?: Response }).context;
  return res && typeof res.json === "function" ? await res.json().catch(() => null) : null;
}

/**
 * Admin-Dialog: Fahrer manuell anlegen (Status „Wartend“).
 * Speichert die Stammdaten ausschließlich über `admin-create-driver` und
 * Unterlagen über `admin-upload-driver-document`; beide prüfen serverseitig die
 * Adminberechtigung. Es wird keine E-Mail versendet und keine Zustimmung des
 * Fahrers erfasst.
 */
export function AddDriverDialog({ open, onClose, onCreated }: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState(LEER);
  const [errors, setErrors] = useState<ManualDriverErrors>({});
  const [meldung, setMeldung] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dateien, setDateien] = useState(KEINE_DATEIEN);
  const [dateiFehler, setDateiFehler] = useState(KEINE_DATEIFEHLER);
  const [pruefend, setPruefend] = useState<DokumentFeld | null>(null);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [importStand, setImportStand] = useState<ImportStand | null>(null);
  const [importFehler, setImportFehler] = useState<string[]>([]);
  const [importLaeuft, setImportLaeuft] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(LEER); setErrors({}); setMeldung(null); setSaving(false);
      setDateien(KEINE_DATEIEN); setDateiFehler(KEINE_DATEIFEHLER); setPruefend(null); setErgebnis(null);
      setImportStand(null); setImportFehler([]); setImportLaeuft(false);
    }
  }, [open]);

  const pflicht = (f: ManualDriverField) => MANUAL_DRIVER_REQUIRED.includes(f);
  const stern = (f: ManualDriverField) => pflicht(f) && <span className="text-destructive" aria-hidden="true"> *</span>;
  const setFeld = (f: keyof typeof LEER, v: string | boolean, fehlerFeld: ManualDriverField = f as ManualDriverField) => {
    setForm((p) => ({ ...p, [f]: v }));
    setErrors((p) => ({ ...p, [fehlerFeld]: undefined }));
  };
  const toggleListe = (f: ListenFeld, wert: string, an: boolean) => {
    setForm((p) => ({ ...p, [f]: an ? [...p[f], wert] : p[f].filter((x) => x !== wert) }));
    setErrors((p) => ({ ...p, [f]: undefined }));
  };

  const dateienGewaehlt = async (feld: DokumentFeld, e: React.ChangeEvent<HTMLInputElement>) => {
    const gewaehlt = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (gewaehlt.length === 0) return;
    setPruefend(feld);
    try {
      const { accepted, rejected } = await prepareUploadFiles(gewaehlt);
      setDateien((p) => {
        const liste = [...p[feld]];
        for (const item of accepted) {
          const doppelt = liste.some((m) => m.file.name === item.file.name && m.file.size === item.file.size && m.file.lastModified === item.file.lastModified);
          if (!doppelt) liste.push(item);
        }
        return { ...p, [feld]: liste };
      });
      setDateiFehler((p) => ({ ...p, [feld]: rejected }));
    } finally {
      setPruefend(null);
    }
  };

  /**
   * Importpaket (ZIP mit fahrerdaten.json und vier PDFs): wird nur im Browser gelesen und füllt
   * Formular und Unterlagen vor. Gespeichert wird erst mit „Fahrer anlegen“. Bei einem Fehler
   * bleibt das Formular unverändert.
   */
  const zipGewaehlt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const zip = e.target.files?.[0];
    e.target.value = "";
    if (!zip || saving || importLaeuft) return;
    setImportLaeuft(true); setImportFehler([]);
    try {
      if (zip.size > DRIVER_IMPORT_MAX_ARCHIVE_BYTES) {
        throw new DriverImportError("Das ZIP ist zu groß. Erlaubt sind vier PDF-Dateien bis je 5 MB und die Datei fahrerdaten.json.");
      }
      const paket = await readDriverImportPackage(new Uint8Array(await zip.arrayBuffer()));
      const neu: Record<DokumentFeld, PreparedUploadItem[]> = { fuehrerschein: [], fahrerkarte: [], gewerbeanmeldung: [], zertifikate: [] };
      for (const d of paket.dateien) {
        const datei = new File([d.bytes as unknown as BlobPart], d.name, { type: "application/pdf" });
        // Gleiche Prüfung wie bei einzeln ausgewählten Dateien; PDFs bleiben dabei unverändert.
        const { accepted, rejected } = await prepareUploadFiles([datei]);
        if (rejected.length > 0 || accepted.length !== 1) {
          throw new DriverImportError(rejected[0]?.reason ?? `„${d.name}“ konnte nicht übernommen werden.`);
        }
        neu[d.feld].push(accepted[0]);
      }
      setForm({ ...LEER, ...paket.form });
      setDateien(neu); setDateiFehler(KEINE_DATEIFEHLER); setMeldung(null);
      const pruefung = validateManualDriver(paket.form);
      setErrors(pruefung.ok === false ? pruefung.errors : {});
      setImportStand({ dateiname: zip.name, hinweise: paket.hinweise, bemerkung: paket.bemerkung, vorschlaege: paket.vorschlaege });
    } catch (err) {
      setImportFehler(err instanceof DriverImportError ? err.messages : ["Das ZIP konnte nicht gelesen werden."]);
    } finally {
      setImportLaeuft(false);
    }
  };

  /** Lädt alle noch nicht gespeicherten Unterlagen nacheinander hoch und liefert den neuen Stand. */
  const ladeHoch = async (driverId: string, uploads: UploadEintrag[]): Promise<UploadEintrag[]> => {
    const stand = uploads.map((u) => ({ ...u }));
    for (const eintrag of stand) {
      if (eintrag.status === "ok") continue;
      eintrag.status = "laeuft"; eintrag.fehler = undefined;
      setErgebnis((p) => (p ? { ...p, uploads: stand.map((u) => ({ ...u })) } : p));
      try {
        const fd = new FormData();
        fd.append("fahrer_id", driverId);
        fd.append("dokument_typ", eintrag.feld);
        fd.append("file", eintrag.file, eintrag.file.name);
        const { data, error } = await supabase.functions.invoke("admin-upload-driver-document", { body: fd });
        let antwort = data as { success?: boolean; error?: string } | null;
        if (error) antwort = await fehlerAntwort<{ success?: boolean; error?: string }>(error);
        if (antwort?.success) eintrag.status = "ok";
        else { eintrag.status = "fehler"; eintrag.fehler = antwort?.error ?? "Das Dokument konnte nicht gespeichert werden."; }
      } catch {
        eintrag.status = "fehler"; eintrag.fehler = "Das Dokument konnte nicht gespeichert werden. Bitte Verbindung prüfen.";
      }
      setErgebnis((p) => (p ? { ...p, uploads: stand.map((u) => ({ ...u })) } : p));
    }
    return stand;
  };

  /** Schließt den Dialog und lädt die Fahrerliste neu. */
  const beenden = async () => {
    onClose();
    try { await onCreated(); } catch { /* Liste lässt sich über „Aktualisieren“ neu laden */ }
  };

  const abschliessen = async (name: string, anzahlDokumente: number) => {
    await beenden();
    toast({
      title: "Fahrer angelegt",
      description: `${name} wurde mit Status „Wartend“ angelegt${anzahlDokumente > 0 ? ` und ${anzahlDokumente} ${anzahlDokumente === 1 ? "Dokument" : "Dokumente"} gespeichert` : ""}. Es wurde keine E-Mail versendet.`,
    });
  };

  const speichern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || ergebnis) return;
    if (pruefend || importLaeuft) { setMeldung("Die ausgewählten Dateien werden noch geprüft. Bitte einen Moment warten."); return; }
    setMeldung(null);
    const pruefung = validateManualDriver(form);
    if (pruefung.ok === false) {
      setErrors(pruefung.errors);
      setMeldung("Bitte die markierten Felder prüfen.");
      return;
    }
    setSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-create-driver", { body: form });
      let antwort = data as { success?: boolean; driverId?: string; error?: string; fieldErrors?: ManualDriverErrors } | null;
      if (error) {
        antwort = await fehlerAntwort(error);
        if (!antwort) antwort = { success: false, error: "Der Fahrer konnte nicht angelegt werden. Bitte später erneut versuchen." };
      }
      if (!antwort?.success || !antwort.driverId) {
        setErrors(antwort?.fieldErrors ?? {});
        setMeldung(antwort?.error ?? "Der Fahrer konnte nicht angelegt werden.");
        return;
      }
      const name = `${form.vorname.trim()} ${form.nachname.trim()}`;
      const uploads: UploadEintrag[] = DOKUMENT_FELDER.flatMap(({ feld }) =>
        dateien[feld].map((item, i) => ({ key: `${feld}-${i}-${item.file.name}`, feld, file: item.file, status: "wartet" as const })));
      if (uploads.length === 0) { await abschliessen(name, 0); return; }
      // Ab hier ist der Fahrer angelegt: Formular wird nicht erneut gesendet, nur noch Unterlagen.
      setErgebnis({ driverId: antwort.driverId, name, uploads });
      const stand = await ladeHoch(antwort.driverId, uploads);
      if (stand.every((u) => u.status === "ok")) await abschliessen(name, stand.length);
    } catch {
      setMeldung("Der Fahrer konnte nicht angelegt werden. Bitte später erneut versuchen.");
    } finally {
      setSaving(false);
    }
  };

  const erneutHochladen = async () => {
    if (!ergebnis || saving) return;
    setSaving(true);
    try {
      const stand = await ladeHoch(ergebnis.driverId, ergebnis.uploads);
      if (stand.every((u) => u.status === "ok")) await abschliessen(ergebnis.name, stand.length);
    } finally {
      setSaving(false);
    }
  };

  const fehlerText = (f: ManualDriverField, id: string) =>
    errors[f] && <p id={id} role="alert" className="text-sm text-destructive">{errors[f]}</p>;

  const feld = (f: TextFeld, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`neu-${f}`}>{label}{stern(f)}</Label>
      <Input
        id={`neu-${f}`}
        value={form[f]}
        onChange={(e) => setFeld(f, e.target.value)}
        required={pflicht(f)}
        aria-required={pflicht(f)}
        aria-invalid={!!errors[f]}
        aria-describedby={errors[f] ? `neu-${f}-fehler` : undefined}
        disabled={saving}
        {...props}
      />
      {fehlerText(f, `neu-${f}-fehler`)}
    </div>
  );

  const auswahlliste = (f: ListenFeld, titel: string, werte: string[], spalten: string) => (
    <fieldset aria-describedby={errors[f] ? `neu-${f}-fehler` : undefined} className="space-y-2">
      <legend className="text-sm font-semibold">{titel}{stern(f)}</legend>
      <div className={`grid gap-x-3 gap-y-2 ${spalten}`}>
        {werte.map((wert) => {
          const id = `neu-${f}-${wert.replace(/[^A-Za-z0-9]+/g, "-")}`;
          return (
            <div key={wert} className="flex items-start gap-2">
              <Checkbox
                id={id}
                className="mt-0.5"
                checked={form[f].includes(wert)}
                onCheckedChange={(c) => toggleListe(f, wert, c === true)}
                disabled={saving}
              />
              <Label htmlFor={id} className="font-normal leading-snug">{wert}</Label>
            </div>
          );
        })}
      </div>
      {fehlerText(f, `neu-${f}-fehler`)}
    </fieldset>
  );

  const dokumentFeld = (feldName: DokumentFeld, label: string) => {
    const liste = dateien[feldName];
    const fehler = dateiFehler[feldName];
    const beschaeftigt = pruefend === feldName;
    return (
      <div key={feldName} className="space-y-2 rounded-md border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium">{label}</span>
          <input
            type="file"
            id={`neu-datei-${feldName}`}
            accept={DRIVER_UPLOAD_ACCEPT}
            multiple
            className="sr-only"
            aria-label={`${label} auswählen`}
            disabled={saving || pruefend !== null}
            onChange={(e) => void dateienGewaehlt(feldName, e)}
          />
          <label
            htmlFor={`neu-datei-${feldName}`}
            className={buttonVariants({ variant: "outline", size: "sm", className: saving || pruefend !== null ? "pointer-events-none opacity-60" : "cursor-pointer" })}
          >
            {beschaeftigt ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            <span>{beschaeftigt ? "Wird geprüft …" : liste.length > 0 ? "Weitere Datei wählen" : "Datei wählen"}</span>
          </label>
        </div>
        {liste.length > 0 && (
          <ul className="space-y-1.5" aria-label={`Ausgewählte Dateien für ${label}`}>
            {liste.map((item, i) => (
              <li key={`${item.file.name}-${i}`} className="flex items-start justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="break-all font-medium">{item.file.name}</p>
                    <p className="text-muted-foreground">{formatFileSize(item.file.size)}{item.note ? ` · ${item.note}` : " · Bereit zum Hochladen"}</p>
                  </div>
                </div>
                <Button
                  type="button" variant="ghost" size="sm" className="h-7 shrink-0 px-2"
                  disabled={saving}
                  onClick={() => setDateien((p) => ({ ...p, [feldName]: p[feldName].filter((_, x) => x !== i) }))}
                  aria-label={`${item.file.name} entfernen`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {fehler.length > 0 && (
          <div role="alert" className="space-y-1 break-words rounded-md border border-destructive/50 bg-destructive/10 p-2 text-xs">
            <p className="flex items-start gap-1.5 font-semibold text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Datei konnte nicht übernommen werden
            </p>
            {fehler.map((r, i) => <p key={i}>{r.reason}</p>)}
            <p className="text-muted-foreground">Erlaubt sind JPG/JPEG, PNG und PDF bis maximal 5 MB.</p>
          </div>
        )}
      </div>
    );
  };

  const gewaehlteUnterlagen = DOKUMENT_FELDER.flatMap(({ feld: f, label }) => dateien[f].map((item) => ({ label, item })));
  const importGesperrt = saving || importLaeuft || pruefend !== null;
  const importBereich = (
    <section aria-label="Importpaket" className="space-y-3 rounded-md border border-dashed p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold">Importpaket (ZIP) übernehmen</p>
          <p className="text-xs text-muted-foreground">
            ZIP mit fahrerdaten.json und vier PDF-Dateien. Füllt nur das Formular vor – gespeichert wird erst mit „Fahrer anlegen“.
          </p>
        </div>
        <input
          type="file" id="neu-importpaket" accept=".zip,application/zip,application/x-zip-compressed" className="sr-only"
          aria-label="ZIP-Importpaket auswählen" disabled={importGesperrt} onChange={(e) => void zipGewaehlt(e)}
        />
        <label
          htmlFor="neu-importpaket"
          className={buttonVariants({ variant: "outline", size: "sm", className: importGesperrt ? "pointer-events-none opacity-60" : "cursor-pointer" })}
        >
          {importLaeuft ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileArchive className="h-4 w-4" aria-hidden="true" />}
          <span>{importLaeuft ? "Wird gelesen …" : importStand ? "Anderes ZIP wählen" : "ZIP-Importpaket wählen"}</span>
        </label>
      </div>
      {importFehler.length > 0 && (
        <div role="alert" className="space-y-1 break-words rounded-md border border-destructive/50 bg-destructive/10 p-2 text-sm">
          <p className="flex items-start gap-1.5 font-semibold text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Das Importpaket wurde nicht übernommen. Das Formular ist unverändert.
          </p>
          {importFehler.map((f, i) => <p key={i}>{f}</p>)}
        </div>
      )}
      {importStand && (
        <div className="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-2 text-sm">
          <p className="break-words">
            <strong className="break-all">{importStand.dateiname}</strong> wurde übernommen. Bitte alle Angaben und Unterlagen prüfen – es ist noch nichts gespeichert.
          </p>
          <ul className="space-y-1 text-xs" aria-label="Zugeordnete Unterlagen">
            {gewaehlteUnterlagen.map(({ label, item }, i) => (
              <li key={`${item.file.name}-${i}`} className="break-all">
                <span className="font-medium">{label}:</span> {item.file.name} ({formatFileSize(item.file.size)})
              </li>
            ))}
            {gewaehlteUnterlagen.length === 0 && <li>Keine Unterlagen ausgewählt.</li>}
          </ul>
          {importStand.bemerkung && (
            <p className="break-words text-xs"><span className="font-medium">Bemerkung aus der Importdatei (wird nicht gespeichert):</span> {importStand.bemerkung}</p>
          )}
          {importStand.vorschlaege.map((wert) => (
            <div key={wert} className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-background p-2 text-xs">
              <span>
                {form.spezialanforderungen.includes(wert)
                  ? `„${wert}“ ist unter Spezialanforderungen angekreuzt.`
                  : `„${wert}“ wurde nicht automatisch angekreuzt. Bitte anhand des Nachweises prüfen.`}
              </span>
              {!form.spezialanforderungen.includes(wert) && (
                <Button type="button" variant="outline" size="sm" disabled={saving} onClick={() => toggleListe("spezialanforderungen", wert, true)}>
                  Nach Prüfung ankreuzen
                </Button>
              )}
            </div>
          ))}
          {importStand.hinweise.map((h, i) => <p key={i} className="break-words text-xs text-muted-foreground">{h}</p>)}
        </div>
      )}
    </section>
  );

  const hochgeladen = ergebnis?.uploads.filter((u) => u.status === "ok").length ?? 0;
  const fehlgeschlagen = ergebnis?.uploads.filter((u) => u.status === "fehler").length ?? 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { if (!o && !saving) { if (ergebnis) void beenden(); else onClose(); } }}
    >
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Neuen Fahrer hinzufügen</DialogTitle>
          <DialogDescription>
            Der Fahrer wird mit Status „Wartend“ angelegt. Es wird keine E-Mail versendet und keine
            Zustimmung zu AGB, Datenschutz oder Vertrag erfasst – diese gibt der Fahrer später selbst ab.
            Felder mit * sind Pflichtfelder.
          </DialogDescription>
        </DialogHeader>

        {ergebnis ? (
          <div className="space-y-4">
            <p className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
              <strong>{ergebnis.name}</strong> wurde mit Status „Wartend“ angelegt.{" "}
              {saving
                ? "Die Unterlagen werden gespeichert …"
                : `${hochgeladen} von ${ergebnis.uploads.length} Dokumenten wurden gespeichert.`}
            </p>
            {!saving && fehlgeschlagen > 0 && (
              <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {fehlgeschlagen} {fehlgeschlagen === 1 ? "Dokument wurde" : "Dokumente wurden"} nicht gespeichert. Der Fahrer ist
                bereits angelegt und wird nicht erneut angelegt. Sie können den Upload hier wiederholen.
              </p>
            )}
            <ul className="space-y-2" aria-label="Stand der Unterlagen">
              {ergebnis.uploads.map((u) => (
                <li key={u.key} className="flex items-start gap-2 rounded-md border p-2 text-sm">
                  {u.status === "ok" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                  {u.status === "fehler" && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />}
                  {(u.status === "laeuft" || u.status === "wartet") && <Loader2 className={`mt-0.5 h-4 w-4 shrink-0 ${u.status === "laeuft" ? "animate-spin" : "opacity-40"}`} aria-hidden="true" />}
                  <div className="min-w-0">
                    <p className="break-all"><span className="font-medium">{dokumentLabel(u.feld)}:</span> {u.file.name}</p>
                    <p className={u.status === "fehler" ? "text-destructive" : "text-muted-foreground"}>
                      {u.status === "ok" ? "Gespeichert" : u.status === "fehler" ? `Nicht gespeichert – ${u.fehler}` : u.status === "laeuft" ? "Wird gespeichert …" : "Wartet"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => void beenden()} disabled={saving}>Schließen</Button>
              {fehlgeschlagen > 0 && (
                <Button type="button" onClick={() => void erneutHochladen()} disabled={saving}>
                  {saving ? "Wird gespeichert …" : "Fehlgeschlagene erneut hochladen"}
                </Button>
              )}
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={speichern} noValidate className="space-y-6">
            {importBereich}
            <div className="grid gap-4 sm:grid-cols-2">
              {feld("vorname", "Vorname", { autoComplete: "off", maxLength: 100 })}
              {feld("nachname", "Nachname", { autoComplete: "off", maxLength: 100 })}
              {feld("email", "E-Mail", { type: "email", inputMode: "email", autoComplete: "off", maxLength: 255 })}
              {feld("telefon", "Telefon", { type: "tel", inputMode: "tel", autoComplete: "off", maxLength: 30 })}
            </div>

            <fieldset className="space-y-4">
              <legend className="text-sm font-semibold">Standort für An-/Abfahrt<span className="text-destructive" aria-hidden="true"> *</span></legend>
              <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                {feld("strasse", "Straße", { autoComplete: "off", maxLength: 150 })}
                {feld("hausnummer", "Hausnummer", { autoComplete: "off", maxLength: 20 })}
              </div>
              <div className="grid gap-4 sm:grid-cols-[8rem_1fr_1fr]">
                {feld("plz", "PLZ", { autoComplete: "off", maxLength: 10 })}
                {feld("ort", "Ort", { autoComplete: "off", maxLength: 100 })}
                {feld("land", "Land", { autoComplete: "off", maxLength: 60 })}
              </div>
            </fieldset>

            <div className="space-y-1">
              {auswahlliste("fuehrerscheinklassen", "Führerscheinklassen", MANUAL_DRIVER_LICENSE_CLASSES, "grid-cols-4 sm:grid-cols-7")}
              <p className="text-xs text-muted-foreground">Mindestens eine der Klassen C1, C, CE, D1, D oder DE ist erforderlich.</p>
            </div>

            <div className="space-y-1.5 sm:max-w-xs">
              <Label htmlFor="neu-erfahrung_jahre">Berufserfahrung (Jahre){stern("erfahrung_jahre")}</Label>
              <select
                id="neu-erfahrung_jahre"
                className={SELECT_KLASSE}
                value={form.erfahrung_jahre}
                onChange={(e) => setFeld("erfahrung_jahre", e.target.value)}
                required
                aria-required
                aria-invalid={!!errors.erfahrung_jahre}
                aria-describedby={errors.erfahrung_jahre ? "neu-erfahrung_jahre-fehler" : undefined}
                disabled={saving}
              >
                <option value="">Bitte auswählen</option>
                {MANUAL_DRIVER_EXPERIENCE_OPTIONS.map((o) => <option key={o.value} value={String(o.value)}>{o.label}</option>)}
              </select>
              {fehlerText("erfahrung_jahre", "neu-erfahrung_jahre-fehler")}
            </div>

            {auswahlliste("spezialisierungen", "Spezialisierungen", MANUAL_DRIVER_SPECIALIZATIONS, "grid-cols-1 sm:grid-cols-2 md:grid-cols-3")}
            {auswahlliste("spezialanforderungen", "Spezialanforderungen", MANUAL_DRIVER_SPECIAL_REQUIREMENTS, "grid-cols-1 sm:grid-cols-2")}

            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Begleitfahrzeug-Erlaubnisse</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {(["bf2_erlaubnis", "bf3_erlaubnis"] as const).map((f) => (
                  <div key={f} className="flex items-center gap-2">
                    <Checkbox id={`neu-${f}`} checked={form[f]} onCheckedChange={(c) => setFeld(f, c === true)} disabled={saving} />
                    <Label htmlFor={`neu-${f}`} className="font-normal">{f === "bf2_erlaubnis" ? "BF2-Erlaubnis" : "BF3-Erlaubnis"}</Label>
                  </div>
                ))}
              </div>
            </fieldset>

            {auswahlliste("verfuegbare_regionen", "Einsatzregionen", MANUAL_DRIVER_REGIONS, "grid-cols-2 sm:grid-cols-3")}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="neu-verfuegbarkeit">Grundsätzliche Verfügbarkeit (optional)</Label>
                <select
                  id="neu-verfuegbarkeit"
                  className={SELECT_KLASSE}
                  value={form.verfuegbarkeit}
                  onChange={(e) => setFeld("verfuegbarkeit", e.target.value)}
                  aria-invalid={!!errors.verfuegbarkeit}
                  aria-describedby={errors.verfuegbarkeit ? "neu-verfuegbarkeit-fehler" : undefined}
                  disabled={saving}
                >
                  <option value="">Nicht angegeben</option>
                  {MANUAL_DRIVER_AVAILABILITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              {form.verfuegbarkeit === "ab_datum" && (
                <div className="space-y-1.5">
                  <Label htmlFor="neu-verfuegbarkeit_datum">Verfügbar ab<span className="text-destructive" aria-hidden="true"> *</span></Label>
                  <Input
                    id="neu-verfuegbarkeit_datum"
                    type="date"
                    min={manualDriverToday()}
                    value={form.verfuegbarkeit_datum}
                    onChange={(e) => setFeld("verfuegbarkeit_datum", e.target.value, "verfuegbarkeit")}
                    aria-invalid={!!errors.verfuegbarkeit}
                    disabled={saving}
                  />
                </div>
              )}
              <div className="sm:col-span-2">{fehlerText("verfuegbarkeit", "neu-verfuegbarkeit-fehler")}</div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="neu-beschreibung">Beschreibung / Zusätzliche Informationen</Label>
              <Textarea
                id="neu-beschreibung"
                rows={3}
                maxLength={2000}
                value={form.beschreibung}
                onChange={(e) => setFeld("beschreibung", e.target.value)}
                aria-invalid={!!errors.beschreibung}
                aria-describedby={errors.beschreibung ? "neu-beschreibung-fehler" : undefined}
                disabled={saving}
              />
              {fehlerText("beschreibung", "neu-beschreibung-fehler")}
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">Unterlagen (optional)</legend>
              <p className="text-xs text-muted-foreground">
                JPG/JPEG, PNG oder PDF bis maximal 5 MB je Datei. Die Unterlagen werden nach dem Anlegen des Fahrers gespeichert.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {DOKUMENT_FELDER.map(({ feld: f, label }) => dokumentFeld(f, label))}
              </div>
            </fieldset>

            {meldung && (
              <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {meldung}
              </p>
            )}

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Abbrechen</Button>
              <Button type="submit" disabled={saving}>{saving ? "Wird angelegt …" : "Fahrer anlegen"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
