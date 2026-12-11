import { useState } from "react";
import { Link } from "react-router-dom";
import { CUSTOMER_TERMS_VERSION, CUSTOMER_CONFIRMATION_TEXT } from '@/lib/customerConfirmation';
import { ZAHLUNGSHINWEIS_FORMULAR } from '@/lib/zahlungsbedingungen';
import { EVENT_TAETIGKEITEN } from '@/lib/eventTaetigkeiten';
import { scrollToBookingForm } from "@/lib/bookingNavigation";
import TarifCardText, { HaeufigGebuchtAufkleber, PreiskartenHinweis, PreiskartenRechtshinweis } from "@/components/TarifCardText";
import { TARIF_TEXTE, tarifKurz, tarifTitel, EVENT_PREISANZEIGE, PREISKARTEN_PUNKTE, PREISKARTE_EVENT_ZUSATZ, EVENT_KATEGORIE_HINWEIS } from "@/lib/tarifTexte";
import { Car, ShieldAlert, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PWAInstallButton } from "@/components/PWAInstallButton";
import { PWAInstallSuccessBox } from "@/components/PWAInstallSuccessBox";
import { analyzeWeekendHoliday, listSurchargeDays, BUNDESLAENDER } from "@/lib/germanHolidays";
import EinsatztageKalender from "@/components/EinsatztageKalender";
import {
  berechneKostenUebersicht,
  kalenderTage,
  standardEinsatztage,
  tarifOhneZuschlaege,
  FERNFAHRER_PREIS_HINWEIS,
  einsatztageHinweis,
  offenePositionen,
  formatEuro,
  UNTERKUNFT_OPTIONEN,
  VORKALKULATION_TITEL,
  VORKALKULATION_HINWEIS,
  OFFENE_KOSTEN_HINWEIS,
  type UnterkunftOption,
  parseUnterkunftObergrenze,
  UNTERKUNFT_GRUNDSATZ,
  OBERGRENZE_LABEL,
  OBERGRENZE_ERKLAERUNG,
  OBERGRENZE_FEHLER,
  ANFRAGE_FORMULAR_TEXT,
  ANFRAGE_EINGANG_TEXT,
  ANFRAGE_NAECHSTER_SCHRITT,
  zuschlagHinweis,
  gebuchteFeiertage,
} from "@/lib/kostenUebersicht";
import { OVERNIGHT_COSTS } from "@/lib/overnightCosts";
import {
  resolveTarif,
  UEBERFUEHRUNG_LABEL,
  UEBERFUEHRUNG_KOSTEN_HINWEIS,
  SPEZIALFAHRZEUG_BEISPIELE,
} from "@/lib/tarifZuordnung";

interface SimpleBookingFormProps {
  /** 'ueberfuehrung': feste Leistung LKW-Überführung, keine Standardtarife sichtbar */
  variant?: 'standard' | 'ueberfuehrung';
}

const SimpleBookingForm = ({ variant = 'standard' }: SimpleBookingFormProps = {}) => {
  const isUeberfuehrung = variant === 'ueberfuehrung';
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false); // prevents double-submit
  const [agreedToConditions, setAgreedToConditions] = useState(false);
  const [adrRequired, setAdrRequired] = useState(false);
  const [craneRequired, setCraneRequired] = useState(false);
  const [longDistance, setLongDistance] = useState(false);
  const [nightShift, setNightShift] = useState(false);
  // Haken „Wochenendarbeit“ nur noch bei Eventtarif und Überführung (dort ohne Tagesauswahl).
  const [weekendWorkHaken, setWeekendWorkHaken] = useState(false);
  // Im Kalender einzeln an- oder abgewählte Tage (ISO → gewählt); ohne Eintrag gilt die Vorauswahl Mo–Fr ohne Feiertag.
  const [tagAuswahl, setTagAuswahl] = useState<Record<string, boolean>>({});
  const [bundesland, setBundesland] = useState('');
  const [heavyLift, setHeavyLift] = useState(false);
  const [specialLicense, setSpecialLicense] = useState(false);
  const [constructionSite, setConstructionSite] = useState(false);
  const [temperatureControlled, setTemperatureControlled] = useState(false);
  const [oversizeLoad, setOversizeLoad] = useState(false);
  const [forklift, setForklift] = useState(false);
  const [tankSilo, setTankSilo] = useState(false);
  const [international, setInternational] = useState(false);
  const [languages, setLanguages] = useState(false);
  const [bf3Certified, setBf3Certified] = useState(false);
  const [escortExperience, setEscortExperience] = useState(false);
  const [requiresBf2, setRequiresBf2] = useState(false);
  const [requiresBf3, setRequiresBf3] = useState(false);
  const [fahrzeugtyp, setFahrzeugtyp] = useState(isUeberfuehrung ? UEBERFUEHRUNG_LABEL : '');
  const [bauTaetigkeit, setBauTaetigkeit] = useState(''); // Disposition-Detail bei Baumaschinen/Mischmeister
  const [beschreibung, setBeschreibung] = useState('');
  const [einsatzbeginn, setEinsatzbeginn] = useState('');
  const [einsatzende, setEinsatzende] = useState('');
  const [vorname, setVorname] = useState('');
  const [nachname, setNachname] = useState('');
  const [unternehmen, setUnternehmen] = useState('');
  const [unterkunftOption, setUnterkunftOption] = useState<UnterkunftOption | ''>('');
  const [unterkunftObergrenze, setUnterkunftObergrenze] = useState('');
  const { toast } = useToast();

  // Tarifzuordnung ausschließlich anhand der vom Besteller gewählten Tarifkarte
  const tarif = resolveTarif({
    kategorie: fahrzeugtyp,
    maschinenbedienung: '',
    longDistance: isUeberfuehrung ? false : longDistance,
    taetigkeit: bauTaetigkeit,
    beschreibung,
    leistung: isUeberfuehrung ? 'ueberfuehrung' : '',
  });

  // Unterkunftsauswahl nur bei Tarifen mit auswärtiger Übernachtungsfrage;
  // Fernfahrer: tariflich festgelegt (Führerhaus), Überführung: individuelles Angebot.
  const showUnterkunft =
    !isUeberfuehrung && ['lkw_ce', 'lkw_ce_woche'].includes(tarif.tarif);
  const showFernfahrerHinweis = !isUeberfuehrung && tarif.tarif === 'fernfahrer';
  // Event-Tourneepauschale: Hotel fest durch Auftraggeber, keine Wochenend-/Feiertagszuschläge.
  const isEventTarif = !isUeberfuehrung && tarif.tarif === 'event';
  // 489-€-Tarife (Baumaschine/Spezialfahrzeuge und Event): Hotel stellt und bezahlt immer der Auftraggeber.
  const hotelDurchAuftraggeber = !isUeberfuehrung && (tarif.tarif === 'event' || tarif.tarif === 'baumaschine');
  // Einzeltagesauswahl: vorausgewählt sind Mo–Fr ohne gesetzliche Feiertage am Einsatzort (Bundesland aus der Auswahl,
  // nie aus PLZ/Ort abgeleitet). Samstage, Sonntage und Feiertage zählen nur, wenn sie einzeln angeklickt sind.
  // Eventtarif (jeder Kalendertag) und Überführung bleiben ohne Tagesauswahl.
  const zeitraumTage = !isUeberfuehrung && !isEventTarif ? kalenderTage(einsatzbeginn, einsatzende) : [];
  const kalenderAktiv = zeitraumTage.length > 0;
  const standardTage = new Set(kalenderAktiv ? standardEinsatztage(einsatzbeginn, einsatzende, bundesland) : []);
  const gewaehlteTage = zeitraumTage.filter((d) => tagAuswahl[d] ?? standardTage.has(d));
  const gewaehlteFreieTage = kalenderAktiv
    ? listSurchargeDays(einsatzbeginn, einsatzende, bundesland).filter((d) => gewaehlteTage.includes(d.date))
    : [];
  const weekendWork = kalenderAktiv ? gewaehlteFreieTage.some((d) => d.kind !== 'feiertag') : weekendWorkHaken;
  const feiertagsarbeitAktiv = gewaehlteFreieTage.some((d) => d.kind === 'feiertag');
  const weekendHolidayKalender = analyzeWeekendHoliday(einsatzbeginn, einsatzende, bundesland);
  const weekendHolidayRaw = {
    affected: kalenderAktiv
      ? gewaehlteFreieTage.length > 0
      : weekendWorkHaken && (weekendHolidayKalender.hasSaturday || weekendHolidayKalender.hasSunday),
  };
  // Fernfahrer-Pauschale: ebenfalls keine Wochenend-/Feiertagszuschläge.
  const weekendHoliday = tarifOhneZuschlaege(isUeberfuehrung ? '' : tarif.tarif) ? { ...weekendHolidayRaw, affected: false } : weekendHolidayRaw;

  const obergrenzeParsed = parseUnterkunftObergrenze(unterkunftObergrenze);
  const obergrenzeValid = obergrenzeParsed !== null;
  const obergrenzeFehler = unterkunftObergrenze.trim() !== '' && !obergrenzeValid;

  // Unverbindliche Vorkalkulation aus Tarif und Einsatzzeitraum
  const zuschlagHinweisText = zuschlagHinweis(weekendWork, gebuchteFeiertage(einsatzbeginn, einsatzende, weekendWork, feiertagsarbeitAktiv, bundesland, kalenderAktiv ? gewaehlteTage : null));
  const kostenUebersicht = berechneKostenUebersicht(tarif.tarif, einsatzbeginn, einsatzende, { wochenendarbeit: weekendWork, feiertagsarbeit: feiertagsarbeitAktiv, bundesland, einsatztage: kalenderAktiv ? gewaehlteTage : null });

  // Hinweis, wenn Rechnungsempfänger identisch mit Ansprechpartner ist
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const ansprechpartnerName = norm(`${vorname} ${nachname}`);
  const recipientLooksLikePerson =
    unternehmen.trim().length > 0 &&
    ansprechpartnerName.length > 1 &&
    (norm(unternehmen) === ansprechpartnerName ||
      norm(unternehmen) === norm(`${nachname} ${vorname}`));

  // Frühester Einsatz: nächster Werktag
  const minEinsatzDatum = (() => {
    const today = new Date();
    const next = new Date(today);
    next.setDate(today.getDate() + 1);
    while (next.getDay() === 0 || next.getDay() === 6) {
      next.setDate(next.getDate() + 1);
    }
    return next.toISOString().split('T')[0];
  })();

  const formatDE = (iso: string) => {
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
  };

  const buildEinsatzdauer = (start: string, end: string, abrechenbar: number | null = null): string => {
    if (!start || !end) return '';
    if (start === end) return '1 Einsatztag';
    const sd = new Date(start);
    const ed = new Date(end);
    const days = Math.round((ed.getTime() - sd.getTime()) / 86400000) + 1;
    // Neue Kalenderbuchungen: Kalenderzeitraum und ausgewählte abrechenbare Tage getrennt benennen (Zahl aus der Kalkulationsbasis).
    if (abrechenbar !== null) return `vom ${formatDE(start)} bis ${formatDE(end)} (Kalenderzeitraum: ${days} Tage, davon ${abrechenbar} ${abrechenbar === 1 ? 'ausgewählter abrechenbarer Einsatztag' : 'ausgewählte abrechenbare Einsatztage'})`;
    return `vom ${formatDE(start)} bis ${formatDE(end)} (${days} Kalendertage)`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitted || loading) return; // block double-submit
    console.log('Form submission started');
    setLoading(true);
    setSubmitted(true);

    const formData = new FormData(e.currentTarget);

    // Validierung Einsatzzeitraum
    if (!einsatzbeginn || !einsatzende) {
      toast({ title: "Bitte Einsatzbeginn und Einsatzende angeben", variant: "destructive" });
      setLoading(false); setSubmitted(false);
      return;
    }

    if (einsatzende < einsatzbeginn) {
      toast({ title: "Einsatzende darf nicht vor Einsatzbeginn liegen", variant: "destructive" });
      setLoading(false); setSubmitted(false);
      return;
    }
    if (kalenderAktiv && gewaehlteTage.length === 0) {
      toast({ title: "Bitte mindestens einen Einsatztag im Kalender auswählen", variant: "destructive" });
      setLoading(false); setSubmitted(false);
      return;
    }
    const einsatzdauerString = buildEinsatzdauer(einsatzbeginn, einsatzende, kalenderAktiv && Array.isArray(kostenUebersicht.basis?.tage) ? kostenUebersicht.basis.einsatztage : null);

    // Unterkunftsauswahl: Pflicht bei relevanten Tarifen, Obergrenze Pflicht bei Fahrer-Organisation
    if (showUnterkunft && !unterkunftOption) {
      toast({ title: "Bitte Unterkunftsregelung auswählen", variant: "destructive" });
      setLoading(false); setSubmitted(false);
      return;
    }
    if (showUnterkunft && unterkunftOption === 'fahrer_organisiert' && !obergrenzeValid) {
      toast({
        title: "Bitte Kostenobergrenze angeben",
        description: OBERGRENZE_FEHLER,
        variant: "destructive",
      });
      setLoading(false); setSubmitted(false);
      return;
    }

    // Debug form data
    console.log('Form data entries:');
    for (const [key, value] of formData.entries()) {
      console.log(`${key}: ${value}`);
    }
    
    try {
      // Check form validity first
      const form = e.currentTarget;
      if (!form.checkValidity()) {
        console.log('Form is not valid');
        return;
      }

      const payload = {
        vorname: formData.get('vorname') as string,
        nachname: formData.get('nachname') as string,
        email: formData.get('email') as string,
        phone: formData.get('telefon') as string,
        company: formData.get('unternehmen') as string,
        customer_street: formData.get('strasse') as string,
        customer_house_number: formData.get('hausnummer') as string,
        customer_postal_code: formData.get('plz') as string,
        customer_city: formData.get('ort') as string,
        einsatz_bundesland: bundesland || undefined,
        einsatzbeginn: einsatzbeginn,
        einsatzende: einsatzende,
        einsatztage: kalenderAktiv ? gewaehlteTage : undefined,
        einsatzdauer: einsatzdauerString,
        leistung: isUeberfuehrung ? 'ueberfuehrung' : undefined,
        fahrzeugtyp: isUeberfuehrung ? UEBERFUEHRUNG_LABEL : fahrzeugtyp === 'Baumaschinenführer / Mischmeister' && bauTaetigkeit
          ? `Baumaschinenführer / Mischmeister – ${bauTaetigkeit}`
          : fahrzeugtyp === 'LKW CE Wochenpreis'
            ? 'LKW-Fahrer CE – Wochenpreis'
            : (fahrzeugtyp || 'lkw'),
        // Ausschließlich der vom Besteller eingegebene Text – keine automatischen Zusätze
        nachricht: ((formData.get('beschreibung') as string) || '').trim(),
        maschinenbedienung: tarif.tarif === 'baumaschine' ? 'ja' : 'nein',
        tarif_key: tarif.tarif,
        tarif_label: tarif.label,
        tarif_netto: tarif.netto,
        tarif_einheit: tarif.einheit,
        tarif_mehrstunde: tarif.mehrstunde,
        tarif_needs_review: tarif.needsReview,
        tarif_reason: tarif.reason,
        unterkunft_option: hotelDurchAuftraggeber ? 'gestellt' : showUnterkunft && unterkunftOption ? unterkunftOption : undefined,
        unterkunft_obergrenze:
          showUnterkunft && unterkunftOption === 'fahrer_organisiert' && obergrenzeValid
            ? obergrenzeParsed
            : undefined,
        bedingungen_akzeptiert: agreedToConditions,
        bedingungen_fassung: CUSTOMER_TERMS_VERSION,
        newsletter: false,
        billing_model: 'agency',
        weekend_holiday_affected: weekendHoliday.affected,
        weekend_holiday_acknowledged: weekendHoliday.affected ? agreedToConditions : false,
        anforderungen: [
          adrRequired && 'ADR-Schein',
          craneRequired && 'Ladekran-Erfahrung',
          !isUeberfuehrung && longDistance && 'Fernverkehr / Übernachtung im LKW',
          nightShift && 'Nachtschicht',
          weekendWork && 'Wochenendarbeit',
          feiertagsarbeitAktiv && 'Feiertagsarbeit',
          heavyLift && 'Schwerlast',
          specialLicense && 'Sonderführerschein',
          constructionSite && 'Baustelle',
          temperatureControlled && 'Kühltransport',
          oversizeLoad && 'Übermaß',
          forklift && 'Stapler',
          tankSilo && 'Tank/Silo',
          international && 'International',
          languages && 'Fremdsprachen',
          bf3Certified && 'BF3-zertifiziert',
          escortExperience && 'Begleitung',
          requiresBf2 && 'BF2 erforderlich',
          requiresBf3 && 'BF3 erforderlich',
          tarif.needsReview && 'Passenden Tarif manuell zuordnen',
          tarif.internalConflict && 'Interner Kontrollhinweis: Tarifauswahl prüfen'
        ].filter(Boolean)
      };

      console.log('Sending payload:', payload);
      console.log('Consent states - conditions:', agreedToConditions);

      // Track conversion with category
      const isBaumaschinen = fahrzeugtyp === 'Baumaschinenführer / Mischmeister';
      const isWoche = fahrzeugtyp === 'LKW CE Wochenpreis';
      if (typeof window !== 'undefined' && (window as any).gtag) {
        const eventName = isUeberfuehrung ? 'category_submit_ueberfuehrung' : isBaumaschinen
          ? 'category_submit_baumaschinen'
          : isWoche
            ? 'category_submit_lkw_woche'
            : 'category_submit_lkw';
        const value = isUeberfuehrung ? undefined : isBaumaschinen ? 489 : isWoche ? 1645 : (longDistance ? 450 : 349);
        (window as any).gtag('event', eventName, {
          event_category: 'Form Submission',
          event_label: fahrzeugtyp,
          value
        });
      }

      const { data, error } = await supabase.functions.invoke('submit-fahrer-anfrage', {
        body: payload
      });

      if (error) {
        console.error('Function error:', error);
        // @ts-ignore
        const responseText = await error.context?.response?.text?.();
        console.error('Function error body:', responseText || error.message);
        throw new Error(responseText || error.message);
      }

      // Check for duplicate response (409)
      if (data?.error?.includes('Duplikat') || data?.existing_job_id) {
        toast({
          title: "Ihre Fahreranfrage ist bereits eingegangen",
          description: ANFRAGE_EINGANG_TEXT,
        });
        setFormSubmitted(true);
        return;
      }

      toast({
        title: "Ihre Fahreranfrage ist eingegangen",
        description: `${ANFRAGE_EINGANG_TEXT} ${ANFRAGE_NAECHSTER_SCHRITT}`,
      });

      // Google Ads Conversion: Lead-Formular senden (nur nach erfolgreichem Submit, einmal pro Anfrage)
      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', 'conversion', {
          send_to: 'AW-1009180387/HIER_DAS_CONVERSION_LABEL_EINFÜGEN',
        });
      }

      // OpenAI Ads Conversion: lead_created (nur nach erfolgreichem Submit, einmal pro Anfrage)
      if (typeof window !== 'undefined' && typeof (window as any).oaiq === 'function') {
        (window as any).oaiq('measure', 'lead_created', { type: 'customer_action' });
      }

      // Zeige PWA-Installationshinweis nach Erfolg
      setFormSubmitted(true);

      // Reset form
      if (e.currentTarget) {
        e.currentTarget.reset();
      }
      setEinsatzbeginn('');
      setEinsatzende('');
      setAgreedToConditions(false);
      setBeschreibung('');
      setBauTaetigkeit('');
      setVorname('');
      setNachname('');
      setUnternehmen('');
      setAdrRequired(false);
      setCraneRequired(false);
      setLongDistance(false);
      setNightShift(false);
      setWeekendWorkHaken(false);
      setTagAuswahl({});
      setHeavyLift(false);
      setSpecialLicense(false);
      setConstructionSite(false);
      setTemperatureControlled(false);
      setOversizeLoad(false);
      setForklift(false);
      setTankSilo(false);
      setInternational(false);
      setLanguages(false);
      setBf3Certified(false);
      setEscortExperience(false);
      setRequiresBf2(false);
      setRequiresBf3(false);
      setFahrzeugtyp('');
      setUnterkunftOption('');
      setUnterkunftObergrenze('');

    } catch (error: any) {
      console.error('Error submitting form:', error);
      const isDuplicate = error?.message?.includes('Duplikat');
      toast({
        title: isDuplicate ? "Anfrage bereits gesendet" : "Fehler beim Senden",
        description: isDuplicate 
          ? "Ihre Anfrage wurde bereits erfolgreich übermittelt. Wir melden uns bei Ihnen."
          : "Bitte versuchen Sie es erneut oder rufen Sie uns an.",
        variant: isDuplicate ? "default" : "destructive",
      });
      if (!isDuplicate) {
        setSubmitted(false); // allow retry on real errors
      }
    } finally {
      setLoading(false);
    }
  };

  const scrollToForm = () => {
    scrollToBookingForm();
  };

  return (
    <section className="py-16 bg-background" id="fahreranfrage">
      {/* Anker für /fahrer-buchen#buchungsformular (fester Header berücksichtigt) */}
      <div id="buchungsformular" className="scroll-mt-24" aria-hidden="true" />
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
                <CardTitle className="text-2xl">
                   Fahreranfrage
                </CardTitle>
                <PWAInstallButton />
              </div>
              <p className="text-center sm:text-left text-muted-foreground mb-4">
                Beschreiben Sie Ihren Fahrbedarf. {ANFRAGE_FORMULAR_TEXT}
              </p>
              <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4 text-sm space-y-2">
                <p className="font-medium">Nach dem Absenden gibt es genau zwei Kundenstatus:</p>
                <p><strong>1. Ihre Fahreranfrage ist eingegangen</strong> – unverbindlich, noch kein bestätigter Einsatz und keine Kosten.</p>
                <p><strong>2. Einsatzbestätigung durch Fahrerexpress</strong> – Fahrer verbindlich zugewiesen; vereinbarte Konditionen und Fahrerdaten werden bestätigt.</p>
              </div>
              
              {/* Quick Benefits */}
              <div className="bg-muted/50 rounded-lg p-4 border border-border">
                <div className="grid sm:grid-cols-3 gap-3 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">✓</span>
                    <span><strong>Unverbindlich</strong> – keine Kosten vor der Einsatzbestätigung</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">✓</span>
                    <span><strong>Eindeutig</strong> – zwei klare Kundenstatus</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">✓</span>
                    <span><strong>Transparent</strong> – {isUeberfuehrung ? 'individuelles Angebot' : 'faire Festpreise'}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Billing Model Info */}
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
                <h3 className="font-semibold mb-2">Abrechnungsmodell: Agenturabrechnung – Vertragspartner ist Fahrerexpress</h3>
                <p className="text-sm text-muted-foreground">
                  Die Fahrerdienstleistung wird durch einen selbstständigen Unternehmer erbracht. Die Abrechnung gegenüber dem Auftraggeber erfolgt über Fahrerexpress gemäß Auftragsbestätigung. Dienst-/Werkleistung – keine Arbeitnehmerüberlassung.
                </p>
              </div>

              {isUeberfuehrung ? (
                <div className="mb-6 rounded-lg border border-border bg-muted/40 p-4 text-center">
                  <h3 className="text-lg font-semibold mb-1">{UEBERFUEHRUNG_LABEL}</h3>
                  <p className="text-sm text-muted-foreground">{UEBERFUEHRUNG_KOSTEN_HINWEIS}</p>
                </div>
              ) : (<>
              {/* Pricing Info - Header */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-center mb-2">
                  Ihre Fahrerpreise
                </h3>
                <PreiskartenHinweis />
              </div>

              {/* Pricing Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3 items-stretch">
                <Card className="bg-card border border-border border-t-4 border-t-red-600 flex flex-col h-full">
                  <CardHeader className="pb-2 px-3 pt-3 min-h-[52px]">
                    <CardTitle className="text-sm lg:text-base font-semibold leading-tight break-words hyphens-auto">LKW-Fahrer CE</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 px-3 pb-3 text-center flex-1">
                    <TarifCardText
                      tarif={TARIF_TEXTE.lkw_ce}
                      points={PREISKARTEN_PUNKTE.lkw_ce}
                      amountClassName="text-2xl font-bold text-foreground"
                      unitClassName="text-xs font-medium text-foreground"
                      detailClassName="text-xs text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <Card className="relative bg-card border border-border border-t-4 border-t-red-600 ring-1 ring-red-200 flex flex-col h-full">
                  <span className="absolute -top-2 right-2 z-10 bg-red-700 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap">
                    Planbar buchen
                  </span>
                  <CardHeader className="pb-2 px-3 pt-3 min-h-[52px]">
                    <CardTitle className="text-sm lg:text-base font-semibold leading-tight break-words hyphens-auto">LKW-Fahrer CE – Wochenpreis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 px-3 pb-3 text-center flex-1">
                    <TarifCardText
                      tarif={TARIF_TEXTE.lkw_ce_woche}
                      points={PREISKARTEN_PUNKTE.lkw_ce_woche}
                      amountClassName="text-2xl font-bold text-foreground"
                      unitClassName="text-xs font-medium text-foreground"
                      detailClassName="text-xs text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <Card className="relative bg-card border border-border border-t-4 border-t-green-600 flex flex-col h-full">
                  <HaeufigGebuchtAufkleber className="-top-2 right-2" />
                  <CardHeader className="pb-2 px-3 pt-3 min-h-[52px]">
                    <CardTitle className="text-sm lg:text-base font-semibold leading-tight break-words hyphens-auto">Fernfahrer-Pauschale</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 px-3 pb-3 text-center flex-1">
                    <TarifCardText
                      tarif={TARIF_TEXTE.fernfahrer}
                      points={PREISKARTEN_PUNKTE.fernfahrer}
                      amountClassName="text-2xl font-bold text-foreground"
                      unitClassName="text-xs font-medium text-foreground"
                      detailClassName="text-xs text-muted-foreground"
                    />
                  </CardContent>
                </Card>

                <Card className="bg-card border border-border border-t-4 border-t-orange-500 flex flex-col h-full">
                  <CardHeader className="pb-2 px-3 pt-3 min-h-[52px]">
                    <CardTitle className="text-xs lg:text-sm font-semibold leading-tight break-words hyphens-none">{tarifTitel(TARIF_TEXTE.baumaschine.name)}</CardTitle>
                    <p className="text-xs font-medium text-orange-800">{PREISKARTE_EVENT_ZUSATZ}</p>
                  </CardHeader>
                  <CardContent className="space-y-1 px-3 pb-3 text-center flex-1">
                    <TarifCardText
                      tarif={TARIF_TEXTE.baumaschine}
                      points={PREISKARTEN_PUNKTE.baumaschine}
                      amountClassName="text-2xl font-bold text-foreground"
                      unitClassName="text-xs font-medium text-foreground"
                      detailClassName="text-xs text-muted-foreground"
                    />
                  </CardContent>
                </Card>
              </div>

              <PreiskartenRechtshinweis className="mb-3" />

              {/* Details Link */}
              <div className="text-center mb-6">
                <Link 
                  to="/preise-und-ablauf" 
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary underline decoration-primary/50 hover:decoration-primary"
                >
                  Details: Preise & Konditionen →
                </Link>
              </div>
              </>)}

              <form onSubmit={handleSubmit} className="space-y-6" aria-label="Fahrer-Bestellformular">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Ihre Anfrage</h3>
                  <p id="form-description" className="text-sm text-muted-foreground mb-4">
                    Bitte geben Sie Ihre Kontaktdaten und Details zu Ihrem Fahrbedarf an
                  </p>
                </div>

                {/* Rechnungsanschrift */}
                <div id="booking-form" className="scroll-mt-20 border border-border rounded-lg p-4 bg-muted/30 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">Rechnungsanschrift</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Bitte geben Sie hier die vollständigen Rechnungsdaten ein. Diese Angaben werden für die Rechnungsstellung verwendet.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="unternehmen">Firma / Rechnungsempfänger *</Label>
                    <Input
                      id="unternehmen"
                      name="unternehmen"
                      required
                      value={unternehmen}
                      onChange={(e) => setUnternehmen(e.target.value)}
                      placeholder="Vollständiger Firmenname inkl. Rechtsform"
                    />
                    {recipientLooksLikePerson && (
                      <p className="mt-2 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-md p-2" role="alert">
                        Bitte prüfen Sie den Rechnungsempfänger. Wenn die Rechnung an eine Firma gehen soll, tragen Sie bitte den vollständigen Firmennamen ein.
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-medium">Ansprechpartner / Besteller *</p>
                    <div className="grid md:grid-cols-2 gap-4 mt-1">
                      <div>
                        <Label htmlFor="vorname">Vorname *</Label>
                        <Input id="vorname" name="vorname" required value={vorname} onChange={(e) => setVorname(e.target.value)} />
                      </div>
                      <div>
                        <Label htmlFor="nachname">Nachname *</Label>
                        <Input id="nachname" name="nachname" required value={nachname} onChange={(e) => setNachname(e.target.value)} />
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">E-Mail für Rechnung *</Label>
                      <Input id="email" name="email" type="email" required />
                    </div>
                    <div>
                      <Label htmlFor="telefon">Telefon *</Label>
                      <Input id="telefon" name="telefon" type="tel" required />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="strasse">Straße *</Label>
                    <Input id="strasse" name="strasse" placeholder="Musterstraße" required />
                  </div>
                  <div>
                    <Label htmlFor="hausnummer">Hausnummer *</Label>
                    <Input id="hausnummer" name="hausnummer" placeholder="123" required />
                  </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="plz">Postleitzahl *</Label>
                    <Input id="plz" name="plz" placeholder="12345" pattern="[0-9]{5}" required />
                  </div>
                  <div>
                    <Label htmlFor="ort">Ort *</Label>
                    <Input id="ort" name="ort" placeholder="Musterstadt" required />
                  </div>
                  </div>
                  <div>
                    <Label htmlFor="einsatz-bundesland">Bundesland des Einsatzortes</Label>
                    <select
                      id="einsatz-bundesland"
                      value={bundesland}
                      onChange={(e) => { setBundesland(e.target.value); setTagAuswahl({}); }}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Bitte wählen (für regionale Feiertage)</option>
                      {Object.entries(BUNDESLAENDER).map(([k, name]) => (
                        <option key={k} value={k}>{name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Job Details */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="einsatzbeginn">Gewünschter Einsatzbeginn *</Label>
                    <Input 
                      id="einsatzbeginn" 
                      name="einsatzbeginn" 
                      type="date" 
                      required
                      min={minEinsatzDatum}
                      value={einsatzbeginn}
                      onChange={(e) => {
                        setEinsatzbeginn(e.target.value);
                        if (einsatzende && einsatzende < e.target.value) setEinsatzende(e.target.value);
                      }}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Frühester Einsatz: nächster Werktag; Einsätze ab etwa 24 Stunden Vorlauf je nach Fahrerverfügbarkeit möglich
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="einsatzende">Einsatzende *</Label>
                    <Input
                      id="einsatzende"
                      name="einsatzende"
                      type="date"
                      required
                      min={einsatzbeginn || minEinsatzDatum}
                      value={einsatzende}
                      onChange={(e) => setEinsatzende(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {einsatzbeginn && einsatzende
                        ? (kalenderAktiv ? `Zeitraum vom ${formatDE(einsatzbeginn)} bis ${formatDE(einsatzende)}` : buildEinsatzdauer(einsatzbeginn, einsatzende))
                        : 'Bei eintägigem Einsatz: gleiches Datum wählen'}
                    </p>
                  </div>
                </div>

                {kalenderAktiv && (
                  <div className="rounded-lg border border-border p-3 sm:p-4 min-w-0" data-testid="einsatztage-kalender">
                    <p className="text-base font-semibold" aria-live="polite" data-testid="einsatztage-anzahl">
                      {gewaehlteTage.length} {gewaehlteTage.length === 1 ? 'ausgewählter abrechenbarer Einsatztag' : 'ausgewählte abrechenbare Einsatztage'}
                    </p>
                    <p className="text-xs text-muted-foreground mb-3">
                      Kalenderzeitraum {formatDE(einsatzbeginn)} bis {formatDE(einsatzende)}. Jeden Tag können Sie einzeln an- oder abwählen. Vorausgewählt sind Montag–Freitag ohne gesetzliche Feiertage; Samstage, Sonntage und Feiertage werden nur berechnet, wenn Sie sie anklicken.
                      {bundesland ? '' : ' Ohne Bundesland sind nur bundesweite Feiertage markiert.'}
                    </p>
                    <EinsatztageKalender
                      start={einsatzbeginn}
                      end={einsatzende}
                      bundesland={bundesland}
                      selected={gewaehlteTage}
                      onToggle={(iso) => setTagAuswahl((p) => ({ ...p, [iso]: !(p[iso] ?? standardTage.has(iso)) }))}
                    />
                  </div>
                )}

                <fieldset className="min-w-0">
                  <legend className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Benötigter Fahrertyp / Qualifikation *</legend>
                  {isUeberfuehrung ? (
                    <div className="rounded-lg border bg-card p-4" aria-live="polite">
                      <div className="font-semibold text-foreground">{UEBERFUEHRUNG_LABEL}</div>
                      <div className="text-xs text-muted-foreground mt-1">{UEBERFUEHRUNG_KOSTEN_HINWEIS}</div>
                    </div>
                  ) : (<>
                  <p id="fahrertyp-hint" className="text-sm opacity-80 mb-3" aria-live="polite">
                    Bitte wählen Sie genau eine der vier Hauptkategorien. BF3-Begleitung kann unten als Spezialanforderung gewählt werden.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-describedby="fahrertyp-hint" aria-required="true">
                    {/* LKW-Fahrer CE */}
                    <label
                      className={`flex flex-col gap-1 p-4 rounded-lg border bg-card border-t-4 border-t-red-600 cursor-pointer transition-all ${
                        fahrzeugtyp === 'LKW CE' && !longDistance
                          ? 'ring-2 ring-red-500 shadow-sm'
                          : 'hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="fahrzeugtyp"
                          value="LKW CE"
                          checked={fahrzeugtyp === 'LKW CE' && !longDistance}
                          onChange={() => { setFahrzeugtyp('LKW CE'); setLongDistance(false); }}
                          className="w-5 h-5 accent-red-700"
                          required
                        />
                        <span className="font-semibold text-foreground">LKW-Fahrer CE</span>
                      </div>
                      <div className="text-xs text-muted-foreground pl-8">{tarifKurz('lkw_ce')}</div>
                    </label>

                    {/* LKW-Fahrer CE – Wochenpreis */}
                    <label
                      className={`relative flex flex-col gap-1 p-4 rounded-lg border bg-card border-t-4 border-t-red-600 ring-1 ring-red-200 cursor-pointer transition-all ${
                        fahrzeugtyp === 'LKW CE Wochenpreis'
                          ? 'ring-2 ring-red-500 shadow-sm'
                          : 'hover:shadow-sm'
                      }`}
                    >
                      <span className="absolute -top-2.5 right-3 z-10 bg-red-700 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap">
                        Planbar buchen
                      </span>
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="fahrzeugtyp"
                          value="LKW CE Wochenpreis"
                          checked={fahrzeugtyp === 'LKW CE Wochenpreis'}
                          onChange={() => { setFahrzeugtyp('LKW CE Wochenpreis'); setLongDistance(false); }}
                          className="w-5 h-5 accent-red-700"
                        />
                        <span className="font-semibold text-foreground">LKW-Fahrer CE – Wochenpreis</span>
                      </div>
                      <div className="text-xs text-muted-foreground pl-8">{tarifKurz('lkw_ce_woche')}</div>
                    </label>

                    {/* Fernfahrer-Pauschale */}
                    <label
                      className={`flex flex-col gap-1 p-4 rounded-lg border bg-card border-t-4 border-t-green-600 cursor-pointer transition-all ${
                        fahrzeugtyp === 'LKW CE' && longDistance
                          ? 'ring-2 ring-green-500 shadow-sm'
                          : 'hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="fahrzeugtyp"
                          value="Fernfahrer"
                          checked={fahrzeugtyp === 'LKW CE' && longDistance}
                          onChange={() => { setFahrzeugtyp('LKW CE'); setLongDistance(true); }}
                          className="w-5 h-5 accent-green-700"
                        />
                        <span className="font-semibold text-foreground">Fernfahrer-Pauschale</span>
                      </div>
                      <div className="text-xs text-muted-foreground pl-8">{tarifKurz('fernfahrer')}</div>
                    </label>

                    {/* Baumaschinenführer / Mischmeister */}
                    <label
                      className={`flex flex-col gap-1 p-4 rounded-lg border bg-card border-t-4 border-t-orange-500 cursor-pointer transition-all ${
                        fahrzeugtyp === 'Baumaschinenführer / Mischmeister'
                          ? 'ring-2 ring-orange-500 shadow-sm'
                          : 'hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="fahrzeugtyp"
                          value="Baumaschinenführer / Mischmeister"
                          checked={fahrzeugtyp === 'Baumaschinenführer / Mischmeister'}
                          onChange={(e) => { setFahrzeugtyp(e.target.value); setLongDistance(false); }}
                          className="w-5 h-5 accent-orange-600"
                        />
                        <span className="font-semibold text-foreground break-words">Baumaschinenführer / Mischmeister / Spezialfahrzeuge (Maschinenbedienung)</span>
                      </div>
                      <div className="text-xs text-muted-foreground pl-8">{isEventTarif ? EVENT_PREISANZEIGE : tarifKurz('baumaschine')}</div>
                      <div className="text-xs text-muted-foreground pl-8">
                        z. B. {SPEZIALFAHRZEUG_BEISPIELE.join(' · ')}
                      </div>
                      <div className="text-xs font-medium text-orange-900 pl-8">{EVENT_KATEGORIE_HINWEIS}</div>
                    </label>
                  </div>
                  </>)}

                  {/* Pflichtabfrage: Maschinen-/Anlagenbedienung (entscheidet die Tarifzuordnung) */}
                  {/* Kompakte Tarifvorschau zur gewählten Tarifkarte */}
                  {!isUeberfuehrung && fahrzeugtyp && !tarif.needsReview && (
                    <div
                      className="mt-4 rounded-lg border border-orange-200 bg-orange-50/60 p-3 text-sm text-orange-900 break-words"
                      aria-live="polite"
                    >
                      {isEventTarif ? (
                        <div className="font-semibold">{EVENT_PREISANZEIGE}</div>
                      ) : (
                        <div className="font-semibold">Es gilt: {tarif.label}</div>
                      )}
                      {tarif.netto && !isEventTarif && (
                        <div>
                          {tarif.netto.toLocaleString('de-DE')} € netto {tarif.einheit}
                          {tarif.mehrstunde ? ` · ${tarif.mehrstunde} € netto je angefangene Mehrstunde` : ''}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Optionales Tätigkeits-Dropdown bei Baumaschinen/Mischmeister */}
                  {fahrzeugtyp === 'Baumaschinenführer / Mischmeister' && (
                    <div className="mt-4 p-4 rounded-lg border border-orange-200 bg-orange-50/50">
                      <Label htmlFor="bauTaetigkeit" className="text-sm font-medium">
                        Welches Spezialfahrzeug bzw. welche Tätigkeit wird benötigt? <span className="text-muted-foreground font-normal">(optional)</span>
                      </Label>
                      <select
                        id="bauTaetigkeit"
                        value={bauTaetigkeit}
                        onChange={(e) => setBauTaetigkeit(e.target.value)}
                        className="mt-2 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">Bitte auswählen …</option>
                        <option value="Baumaschinenführer">Baumaschinenführer</option>
                        <option value="Mischmeister / Anlagenbediener">Mischmeister / Anlagenbediener</option>
                        <option value="Saugwagen / Saugbagger">Saugwagen / Saugbagger</option>
                        <option value="Pumptruck / Estrich-Pumptruck">Pumptruck / Estrich-Pumptruck</option>
                        <option value="Betonpumpe">Betonpumpe</option>
                        <option value="Mischfahrzeug">Mischfahrzeug</option>
                        <option value="Spül- / Reinigungsfahrzeug">Spül- / Reinigungsfahrzeug</option>
                        <option value="Kanal- / Entsorgungsfahrzeug">Kanal- / Entsorgungsfahrzeug</option>
                        <option value="Arbeitsmaschine / Spezialfahrzeug">Arbeitsmaschine / Spezialfahrzeug</option>
                        <option value="Flüssigboden">Flüssigboden</option>
                        <option value="Sonstiges">Sonstiges</option>
                        <optgroup label="Event / Tournee – eigener Tarif ohne Wochenend- und Feiertagszuschläge">
                          {EVENT_TAETIGKEITEN.map((taetigkeit) => (
                            <option key={taetigkeit} value={taetigkeit}>{taetigkeit}</option>
                          ))}
                        </optgroup>
                      </select>
                      <p className="mt-2 text-xs text-orange-900">
                        Showtruck-, Promotion-, Tournee- und Veranstaltungseinsätze: Bitte wählen Sie hier eine der vier Eventtätigkeiten. Nur mit dieser Auswahl gilt der Event-Tourneetarif ohne Wochenend- und Feiertagszuschläge; ohne sie gilt der Tarif für Baumaschinenführer / Mischmeister / Spezialfahrzeuge.
                      </p>
                      <div className="mt-3 text-xs text-orange-900">
                        <div className="font-semibold">{isEventTarif ? EVENT_PREISANZEIGE : TARIF_TEXTE.baumaschine.priceLine}</div>
                        {(isEventTarif ? TARIF_TEXTE.event.details : TARIF_TEXTE.baumaschine.details).map((d) => (
                          <div key={d}>{d}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </fieldset>

                {/* Special Requirements */}
                <fieldset>
                  <legend className="text-base font-medium">Spezialanforderungen</legend>
                  <div className="grid md:grid-cols-2 gap-x-8 gap-y-2 mt-2" role="group" aria-label="Spezialanforderungen auswählen">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="adr" 
                        checked={adrRequired}
                        onCheckedChange={(checked) => setAdrRequired(checked as boolean)}
                      />
                      <Label htmlFor="adr">ADR-Schein erforderlich</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="kran" 
                        checked={craneRequired}
                        onCheckedChange={(checked) => setCraneRequired(checked as boolean)}
                      />
                      <Label htmlFor="kran">Ladekran-Erfahrung erforderlich</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="langstrecke" 
                        checked={longDistance}
                        onCheckedChange={(checked) => {
                          setLongDistance(checked as boolean);
                          // Fernverkehr hat Vorrang vor dem CE-Wochenpreis: Auswahl auf Fernfahrer-Pauschale umstellen.
                          if (checked && fahrzeugtyp === 'LKW CE Wochenpreis') setFahrzeugtyp('LKW CE');
                        }}
                      />
                      <Label htmlFor="langstrecke">Langstreckenfahrten</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="nacht" 
                        checked={nightShift}
                        onCheckedChange={(checked) => setNightShift(checked as boolean)}
                      />
                      <Label htmlFor="nacht">Nachtschicht möglich</Label>
                    </div>
                    {(isUeberfuehrung || isEventTarif) && (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="weekend"
                          checked={weekendWorkHaken}
                          onCheckedChange={(checked) => setWeekendWorkHaken(checked as boolean)}
                        />
                        <Label htmlFor="weekend">Wochenendarbeit erforderlich</Label>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="heavylift" 
                        checked={heavyLift}
                        onCheckedChange={(checked) => setHeavyLift(checked as boolean)}
                      />
                      <Label htmlFor="heavylift">Schwerlasttransporte</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="speciallicense" 
                        checked={specialLicense}
                        onCheckedChange={(checked) => setSpecialLicense(checked as boolean)}
                      />
                      <Label htmlFor="speciallicense">Sonderführerschein erforderlich</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="construction" 
                        checked={constructionSite}
                        onCheckedChange={(checked) => setConstructionSite(checked as boolean)}
                      />
                      <Label htmlFor="construction">Baustellen-Erfahrung</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="temperature" 
                        checked={temperatureControlled}
                        onCheckedChange={(checked) => setTemperatureControlled(checked as boolean)}
                      />
                      <Label htmlFor="temperature">Kühltransporte</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="oversize" 
                        checked={oversizeLoad}
                        onCheckedChange={(checked) => setOversizeLoad(checked as boolean)}
                      />
                      <Label htmlFor="oversize">Überbreite/Überlänge</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="forklift" 
                        checked={forklift}
                        onCheckedChange={(checked) => setForklift(checked as boolean)}
                      />
                      <Label htmlFor="forklift">Mitnahmestapler / Gabelstapler</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="tanksilo" 
                        checked={tankSilo}
                        onCheckedChange={(checked) => setTankSilo(checked as boolean)}
                      />
                      <Label htmlFor="tanksilo">Tank- oder Silotransporte</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="international" 
                        checked={international}
                        onCheckedChange={(checked) => setInternational(checked as boolean)}
                      />
                      <Label htmlFor="international">Auslandseinsätze möglich</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="languages" 
                        checked={languages}
                        onCheckedChange={(checked) => setLanguages(checked as boolean)}
                      />
                      <Label htmlFor="languages">Sprachkenntnisse (Deutsch, Englisch)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="bf3certified" 
                        checked={bf3Certified}
                        onCheckedChange={(checked) => setBf3Certified(checked as boolean)}
                      />
                      <Label htmlFor="bf3certified">BF2/BF3-Berechtigung vorhanden</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="escortexperience" 
                        checked={escortExperience}
                        onCheckedChange={(checked) => setEscortExperience(checked as boolean)}
                      />
                      <Label htmlFor="escortexperience">Erfahrung im Schwertransport-Begleitwesen</Label>
                    </div>
                  </div>
                </fieldset>

                {/* Fernfahrer-Tarif – nur für LKW CE sichtbar */}
                {!isUeberfuehrung && fahrzeugtyp === 'LKW CE' && (
                  <fieldset>
                    <div className={`border-2 rounded-lg p-4 ${longDistance ? 'bg-green-50 border-green-400' : 'bg-green-50/50 border-green-200'}`}>
                      <div className="flex items-start space-x-2">
                        <Checkbox 
                          id="fernverkehr" 
                          checked={longDistance}
                          onCheckedChange={(checked) => setLongDistance(checked as boolean)}
                          className="mt-0.5"
                        />
                        <div>
                          <Label htmlFor="fernverkehr" className="font-semibold text-green-900">
                            Fernfahrer-Pauschale (Fernverkehr / Übernachtung im LKW)
                          </Label>
                          <p className="text-xs text-green-800 mt-1">
                            {TARIF_TEXTE.fernfahrer.priceLine} – {TARIF_TEXTE.fernfahrer.details.join(' · ')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </fieldset>
                )}

                {/* Unterkunft / Übernachtung – nur bei relevanten Tarifen */}
                {showUnterkunft && (
                  <fieldset>
                    <legend className="text-base font-medium">Übernachtung / Unterkunft *</legend>
                    <p className="text-sm text-muted-foreground mt-1 mb-2">
                      {OVERNIGHT_COSTS.standard[0]}
                    </p>
                    <p className="text-sm text-foreground mb-3">{UNTERKUNFT_GRUNDSATZ}</p>
                    <div className="space-y-2" role="radiogroup" aria-label="Unterkunftsregelung" aria-required="true">
                      {(Object.keys(UNTERKUNFT_OPTIONEN) as UnterkunftOption[]).map((option) => (
                        <label
                          key={option}
                          className={`flex items-start gap-3 p-3 rounded-lg border bg-card cursor-pointer transition-all ${
                            unterkunftOption === option ? 'ring-2 ring-primary shadow-sm' : 'hover:shadow-sm'
                          }`}
                        >
                          <input
                            type="radio"
                            name="unterkunft_option"
                            value={option}
                            checked={unterkunftOption === option}
                            onChange={() => setUnterkunftOption(option)}
                            className="w-5 h-5 mt-0.5 accent-primary"
                          />
                          <span className="text-sm text-foreground">{UNTERKUNFT_OPTIONEN[option]}</span>
                        </label>
                      ))}
                    </div>
                    {unterkunftOption === 'fahrer_organisiert' && (
                      <div className="mt-3 max-w-md">
                        <Label htmlFor="unterkunft_obergrenze">{OBERGRENZE_LABEL} *</Label>
                        <Input
                          id="unterkunft_obergrenze"
                          name="unterkunft_obergrenze"
                          type="text"
                          inputMode="decimal"
                          required
                          value={unterkunftObergrenze}
                          onChange={(e) => setUnterkunftObergrenze(e.target.value)}
                          placeholder="z. B. 0 oder 60"
                          aria-invalid={obergrenzeFehler}
                          aria-describedby="unterkunft_obergrenze_hinweis"
                        />
                        {obergrenzeFehler && (
                          <p className="text-sm text-destructive mt-1" role="alert">{OBERGRENZE_FEHLER}</p>
                        )}
                        <p id="unterkunft_obergrenze_hinweis" className="text-xs text-muted-foreground mt-1">
                          {OBERGRENZE_ERKLAERUNG}
                        </p>
                      </div>
                    )}
                  </fieldset>
                )}

                {/* 489-€-Tarife: Hotel fest durch den Auftraggeber */}
                {hotelDurchAuftraggeber && (
                  <fieldset>
                    <legend className="text-base font-medium">Übernachtung / Unterkunft</legend>
                    <p className="text-sm text-foreground mt-1">{OVERNIGHT_COSTS.hotelAuftraggeber[0]}</p>
                  </fieldset>
                )}

                {/* Fernfahrer: Übernachtung tariflich im Führerhaus festgelegt */}
                {showFernfahrerHinweis && (
                  <div className="rounded-lg border border-green-200 bg-green-50/50 p-4 text-sm text-green-900">
                    <div className="font-semibold mb-1">{OVERNIGHT_COSTS.fernfahrerTitle}</div>
                    <p>{OVERNIGHT_COSTS.fernfahrer[0]}</p>
                    <p className="mt-1">{OVERNIGHT_COSTS.fernfahrer[1]}</p>
                  </div>
                )}

                {/* Begleitfahrzeuge Requirements */}
                <fieldset>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <Car className="w-4 h-4 text-warning" />
                      <ShieldAlert className="w-4 h-4 text-warning" />
                    </div>
                    <legend className="text-base font-medium">Benötigen Sie Fahrer für Begleitfahrzeuge?</legend>
                  </div>
                  <p id="bf-hint" className="text-sm text-muted-foreground mb-3">
                    Unsere Fahrer unterstützen Sie bei der Begleitung von Großraum- und Schwertransporten. 
                    Ob BF2 mit Rundumkennleuchte oder BF3/BF4 mit Wechselverkehrszeichenanlage.
                  </p>
                  <div className="space-y-2" role="group" aria-describedby="bf-hint">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="requiresbf2" 
                        checked={requiresBf2}
                        onCheckedChange={(checked) => setRequiresBf2(checked as boolean)}
                      />
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4 text-orange-500" />
                        <Label htmlFor="requiresbf2">Ja, BF2 (Rundumkennleuchte)</Label>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="requiresbf3" 
                        checked={requiresBf3}
                        onCheckedChange={(checked) => setRequiresBf3(checked as boolean)}
                      />
                      <div className="flex items-center gap-2">
                        <Construction className="w-4 h-4 text-orange-600" />
                        <Label htmlFor="requiresbf3">Ja, BF3/BF4 (Wechselverkehrszeichenanlage)</Label>
                      </div>
                    </div>
                  </div>
                </fieldset>

                <div>
                  <Label htmlFor="beschreibung">
                    Beschreiben Sie den Fahrbedarf und die konkreten Einsatztätigkeiten des Fahrers *
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    Bitte beschreiben Sie möglichst genau, welche Tätigkeiten der Fahrer im Einsatz erledigen soll.
                    Diese Angaben sind Grundlage der Einsatzabstimmung. Nach verbindlicher Zuweisung erhalten Sie
                    die Einsatzbestätigung durch Fahrerexpress mit den vereinbarten Konditionen und Fahrerdaten.
                  </p>
                  <Textarea
                    id="beschreibung"
                    name="beschreibung"
                    value={beschreibung}
                    onChange={(e) => setBeschreibung(e.target.value)}
                    placeholder="z. B. Fahrzeugart, Tourenart, mit oder ohne Beifahrer, Beladen/Entladen, Sackkarre, E-Ameise, Leergut, Ladungssicherung, Lieferscheine, Kundenkontakt, Gefahrgut, Wechselbrücke, feste Tour, Nahverkehr/Fernverkehr, besondere Anforderungen ..."
                    className="min-h-[140px]"
                    required
                  />
                  <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-900">
                    <div className="font-semibold mb-1">Beispiele für wichtige Angaben:</div>
                    <ul className="space-y-0.5">
                      <li>• Fahrzeugart und Fahrzeuggröße</li>
                      <li>• Einsatzort, Startzeit und voraussichtliche Einsatzdauer</li>
                      <li>• Nahverkehr, Fernverkehr, Verteilerverkehr oder feste Tour</li>
                      <li>• Einsatz mit oder ohne Beifahrer</li>
                      <li>• Beladen / Entladen erforderlich: ja/nein</li>
                      <li>• Hilfsmittel: Sackkarre, Hubwagen, E-Ameise, Ladebordwand</li>
                      <li>• Leergut, Sortierarbeiten oder Rücknahme erforderlich: ja/nein</li>
                      <li>• Ladungssicherung erforderlich</li>
                      <li>• Lieferscheine, Scannung, Dokumentation oder Kundenkontakt</li>
                      <li>• Gefahrgut / ADR, falls erforderlich</li>
                      <li>• Wechselbrücke, Anhänger, Sattelzug, Hängerzug oder besondere Fahrzeugtechnik</li>
                      <li>• besondere körperliche Anforderungen oder sonstige Zusatzleistungen</li>
                    </ul>
                  </div>
                </div>

                {/* Unverbindliche Vorkalkulation vor dem Absenden */}
                {!isUeberfuehrung && kostenUebersicht && (
                  <div className="rounded-lg border border-border bg-muted/30 p-4" aria-live="polite">
                    <h4 className="font-semibold mb-1">{VORKALKULATION_TITEL}</h4>
                    <p className="text-xs text-muted-foreground mb-3">{VORKALKULATION_HINWEIS}</p>
                    {showFernfahrerHinweis && (
                      <div className="mb-3 space-y-1" data-testid="fernfahrer-preis-hinweis">
                        <p className="text-sm font-medium">{FERNFAHRER_PREIS_HINWEIS}</p>
                      </div>
                    )}
                    {kostenUebersicht.basis && (
                      <p className="text-sm mb-3 [overflow-wrap:anywhere]" data-testid="einsatztage-hinweis">{einsatztageHinweis(kostenUebersicht.basis)}</p>
                    )}
                    {(
                    <table className="w-full text-sm">
                      <tbody>
                        {kostenUebersicht.positionen.map((p) => (
                          <tr key={p.label}>
                            <td className="py-1 pr-2 align-top">{p.label}</td>
                            <td className="py-1 text-right whitespace-nowrap align-top">{formatEuro(p.betrag)}</td>
                          </tr>
                        ))}
                        <tr className="border-t border-border">
                          <td className="py-1 pr-2 font-medium">Zwischensumme netto</td>
                          <td className="py-1 text-right font-medium whitespace-nowrap">{formatEuro(kostenUebersicht.netto)}</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2">zzgl. 19 % Umsatzsteuer</td>
                          <td className="py-1 text-right whitespace-nowrap">{formatEuro(kostenUebersicht.ust)}</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-2 font-semibold">Bruttosumme</td>
                          <td className="py-1 text-right font-semibold whitespace-nowrap">{formatEuro(kostenUebersicht.brutto)}</td>
                        </tr>
                      </tbody>
                    </table>
                    )}
                    <div className="mt-3 border-t border-border pt-3">
                      <p className="text-sm font-medium mb-1">Noch offene Zusatzkosten (nicht in der Vorkalkulation enthalten):</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {offenePositionen(
                          showUnterkunft ? unterkunftOption : '',
                          showUnterkunft && unterkunftOption === 'fahrer_organisiert' && obergrenzeValid ? obergrenzeParsed : null,
                        ).map((o) => (
                          <li key={o}>• {o}</li>
                        ))}
                      </ul>
                      <p className="text-sm mt-2">{OFFENE_KOSTEN_HINWEIS}</p>
                    </div>
                  </div>
                )}

                {/* Stornierungsregelung (statischer Hinweis) */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="font-semibold text-amber-800 mb-2">Stornierungsregelung</h4>
                  <ul className="text-sm text-amber-900 space-y-1">
                    <li>• Die Stornoregelung gilt nach der Einsatzbestätigung durch Fahrerexpress.</li>
                    <li>• Storno bis 24 Std. vorher → kostenlos</li>
                    <li>• Storno unter 24 Std. → 80 % des Tagessatzes, sofern kein geringerer Schaden nachgewiesen wird.</li>
                    <li>• Kurzfristiger Fahrerbedarf? Einsätze ab etwa 24 Stunden Vorlauf können je nach Fahrerverfügbarkeit möglich sein. Fragen Sie einfach an.</li>
                  </ul>
                </div>

                {/* Consents */}
                <div className="space-y-3">
                  {weekendHoliday.affected && zuschlagHinweisText && (
                    <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-4" role="alert">
                      <h4 className="font-semibold text-amber-900 mb-2">Hinweis zu Wochenend- und Feiertagszuschlägen:</h4>
                      <p className="text-sm text-amber-900">{zuschlagHinweisText}</p>
                    </div>
                  )}
                  
                  <div className="bg-muted border border-border rounded-lg p-3" data-testid="zahlungshinweis">
                    <h4 className="font-semibold text-foreground mb-1">Rechnung und Zahlung</h4>
                    <p className="text-sm text-foreground [overflow-wrap:anywhere]">{ZAHLUNGSHINWEIS_FORMULAR}</p>
                  </div>

                  <div className="flex items-start space-x-2 bg-red-50 border border-red-200 rounded-lg p-3">
                    <Checkbox
                      id="conditions"
                      checked={agreedToConditions}
                      onCheckedChange={(checked) => setAgreedToConditions(checked as boolean)}
                      required
                      className="mt-0.5"
                    />
                    <Label htmlFor="conditions" className="text-sm leading-snug">
                      {CUSTOMER_CONFIRMATION_TEXT.split('Vermittlungsbedingungen')[0]}
                      <Link to="/vermittlungsbedingungen" className="text-primary hover:underline font-semibold">
                        Vermittlungsbedingungen
                      </Link>{CUSTOMER_CONFIRMATION_TEXT.split('Vermittlungsbedingungen')[1]} *
                    </Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Informationen zur Verarbeitung Ihrer personenbezogenen Daten finden Sie in unserer{' '}
                    <Link to="/datenschutz" className="text-primary hover:underline">
                      Datenschutzerklärung
                    </Link>.
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className={`w-full bg-green-600 hover:bg-green-700 text-lg py-6 max-sm:h-auto max-sm:whitespace-normal${isUeberfuehrung ? ' h-auto min-h-16 whitespace-normal' : ''}`}
                  disabled={loading || submitted || !agreedToConditions || !fahrzeugtyp}
                  aria-describedby="form-description"
                >
                   {loading ? "Wird gesendet..." : (
                    <div className="text-center min-w-0 [overflow-wrap:anywhere]">
                      <div>Fahreranfrage senden</div>
                      <div className="text-sm opacity-90">{
                        isUeberfuehrung
                          ? UEBERFUEHRUNG_KOSTEN_HINWEIS
                          : !fahrzeugtyp
                          ? 'Preis gemäß Auswahl'
                          : tarif.needsReview
                            ? 'Passender veröffentlichter Tarif wird zugeordnet'
                            : `${tarif.label}: ${tarif.netto?.toLocaleString('de-DE')} € netto ${tarif.einheit}`
                      }</div>
                    </div>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-3">
                  Hinweis: {ANFRAGE_FORMULAR_TEXT} Bei sachlichen Fehlern in der Einsatzbestätigung kontaktieren Sie Fahrerexpress bitte unverzüglich.
                </p>
              </form>

              {/* PWA Install-Hinweis nach erfolgreicher Absendung */}
              {formSubmitted && <PWAInstallSuccessBox />}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default SimpleBookingForm;