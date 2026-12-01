import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  MANUAL_DRIVER_DEFAULT_LAND, MANUAL_DRIVER_LICENSE_CLASSES, MANUAL_DRIVER_REQUIRED,
  validateManualDriver, type ManualDriverErrors, type ManualDriverField,
} from "@/lib/manualDriver";

const LEER = {
  vorname: "", nachname: "", email: "", telefon: "",
  strasse: "", hausnummer: "", plz: "", ort: "", land: MANUAL_DRIVER_DEFAULT_LAND,
  fuehrerscheinklassen: [] as string[],
};

type TextFeld = Exclude<ManualDriverField, "fuehrerscheinklassen">;

/**
 * Admin-Dialog: Fahrer manuell anlegen (Status „Wartend“).
 * Speichert ausschließlich über die Serverfunktion `admin-create-driver`,
 * die Adminberechtigung, Eingaben und doppelte E-Mail prüft. Es wird keine
 * E-Mail versendet und keine Zustimmung des Fahrers erfasst.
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

  useEffect(() => {
    if (open) { setForm(LEER); setErrors({}); setMeldung(null); setSaving(false); }
  }, [open]);

  const pflicht = (f: ManualDriverField) => MANUAL_DRIVER_REQUIRED.includes(f);
  const setFeld = (f: TextFeld, v: string) => {
    setForm((p) => ({ ...p, [f]: v }));
    setErrors((p) => ({ ...p, [f]: undefined }));
  };
  const toggleKlasse = (k: string, an: boolean) => {
    setForm((p) => ({
      ...p,
      fuehrerscheinklassen: an ? [...p.fuehrerscheinklassen, k] : p.fuehrerscheinklassen.filter((x) => x !== k),
    }));
    setErrors((p) => ({ ...p, fuehrerscheinklassen: undefined }));
  };

  const speichern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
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
      let antwort = data as { success?: boolean; error?: string; fieldErrors?: ManualDriverErrors } | null;
      if (error) {
        // Fehlerantwort der Funktion (400/401/403/409) lesbar machen
        const res = (error as { context?: Response }).context;
        antwort = res && typeof res.json === "function" ? await res.json().catch(() => null) : null;
        if (!antwort) antwort = { success: false, error: "Der Fahrer konnte nicht angelegt werden. Bitte später erneut versuchen." };
      }
      if (!antwort?.success) {
        setErrors(antwort?.fieldErrors ?? {});
        setMeldung(antwort?.error ?? "Der Fahrer konnte nicht angelegt werden.");
        return;
      }
      const name = `${form.vorname.trim()} ${form.nachname.trim()}`;
      onClose();
      // Erst die Liste neu laden, dann bestätigen – sonst überdeckt die Lade-Meldung die Bestätigung.
      try { await onCreated(); } catch { /* Liste lässt sich über „Aktualisieren“ neu laden */ }
      toast({
        title: "Fahrer angelegt",
        description: `${name} wurde mit Status „Wartend“ angelegt. Es wurde keine E-Mail versendet.`,
      });
    } catch {
      setMeldung("Der Fahrer konnte nicht angelegt werden. Bitte später erneut versuchen.");
    } finally {
      setSaving(false);
    }
  };

  const feld = (f: TextFeld, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`neu-${f}`}>
        {label}{pflicht(f) && <span className="text-destructive" aria-hidden="true"> *</span>}
      </Label>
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
      {errors[f] && <p id={`neu-${f}-fehler`} role="alert" className="text-sm text-destructive">{errors[f]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !saving) onClose(); }}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Neuen Fahrer hinzufügen</DialogTitle>
          <DialogDescription>
            Der Fahrer wird mit Status „Wartend“ angelegt. Es wird keine E-Mail versendet und keine
            Zustimmung zu AGB, Datenschutz oder Vertrag erfasst. Felder mit * sind Pflichtfelder.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={speichern} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {feld("vorname", "Vorname", { autoComplete: "off", maxLength: 100 })}
            {feld("nachname", "Nachname", { autoComplete: "off", maxLength: 100 })}
            {feld("email", "E-Mail", { type: "email", inputMode: "email", autoComplete: "off", maxLength: 255 })}
            {feld("telefon", "Telefon", { type: "tel", inputMode: "tel", autoComplete: "off", maxLength: 30 })}
          </div>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold">Anschrift</legend>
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

          <fieldset
            aria-describedby={errors.fuehrerscheinklassen ? "neu-klassen-fehler" : undefined}
            className="space-y-2"
          >
            <legend className="text-sm font-semibold">
              Führerscheinklassen<span className="text-destructive" aria-hidden="true"> *</span>
            </legend>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
              {MANUAL_DRIVER_LICENSE_CLASSES.map((k) => (
                <div key={k} className="flex items-center gap-2">
                  <Checkbox
                    id={`neu-klasse-${k}`}
                    checked={form.fuehrerscheinklassen.includes(k)}
                    onCheckedChange={(c) => toggleKlasse(k, c === true)}
                    disabled={saving}
                  />
                  <Label htmlFor={`neu-klasse-${k}`} className="font-normal">{k}</Label>
                </div>
              ))}
            </div>
            {errors.fuehrerscheinklassen && (
              <p id="neu-klassen-fehler" role="alert" className="text-sm text-destructive">{errors.fuehrerscheinklassen}</p>
            )}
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
      </DialogContent>
    </Dialog>
  );
}
