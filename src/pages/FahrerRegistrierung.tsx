import { REGISTRATION_CONTRACT_NOTICE } from "@/lib/driverMediationContract";
import { AVAILABILITY_OPTIONS, availabilityError, registrationToday, serializeAvailability, registrationDeclarationErrors } from '@/lib/driverRegistration';
import { useState, useEffect } from "react";
import { sanitizeEmail, isValidEmail } from "@/lib/emailSanitize";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";
import Navigation from "@/components/Navigation";
import { ArrowLeft, Upload, FileText, X, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import {
  validateFiles,
  prepareUploadFiles,
  formatFileSize,
  DRIVER_UPLOAD_ACCEPT,
  FALLBACK_EMAIL,
  type PreparedUploadItem,
  type RejectedUploadItem,
} from "@/utils/fileValidation";
import { TERMS_VERSION_DRIVER } from "@/config/termsVersion";
import beispielFuehrerschein from "@/assets/beispiel-fuehrerschein.png";
import beispielFahrerkarte from "@/assets/beispiel-fahrerkarte.png";

const FahrerRegistrierung = () => {
  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useSEO({
    title: "Selbstständige LKW-Fahrer mit CE-Führerschein gesucht | Fahrerexpress",
    description: "Fahrervermittlung für selbstständige LKW-Fahrer & Berufskraftfahrer mit CE, C1, C, D1, D oder DE. Jetzt für Aufträge in Deutschland und europaweit registrieren.",
    keywords: "selbstständiger LKW-Fahrer, selbstständige LKW-Fahrer, LKW-Fahrer CE, Berufskraftfahrer, CE-Führerschein, Fahrerkarte, Fahrer gesucht, selbstständiger Kraftfahrer, Kraftfahrer CE, Unternehmer im Güterverkehr, Fahrervermittlung, LKW-Fahrer Aufträge, LKW-Fahrer Deutschland, europaweite Einsätze",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Service",
      "serviceType": "Fahrervermittlung für selbstständige LKW-Fahrer",
      "name": "Fahrervermittlung für selbstständige LKW-Fahrer mit CE-Führerschein",
      "description": "Fahrerexpress vermittelt selbstständige LKW-Berufskraftfahrer mit den Führerscheinklassen C1, C, CE, D1, D oder DE für Aufträge in Deutschland und europaweit.",
      "provider": {
        "@type": "Organization",
        "name": "Fahrerexpress-Agentur - Günter Killer",
        "url": "https://www.kraftfahrer-mieten.com"
      },
      "areaServed": {
        "@type": "Country",
        "name": "Deutschland"
      },
      "offers": {
        "@type": "Offer",
        "description": "Flexible Auftragsannahme für selbstständige Kraftfahrer. Faire Konditionen und bundesweite Einsatzmöglichkeiten.",
        "priceCurrency": "EUR"
      }
    }
  });
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [formData, setFormData] = useState({
    vorname: "",
    nachname: "",
    email: "",
    telefon: "",
    strasse: "",
    hausnummer: "",
    plz: "",
    ort: "",
    land: "Deutschland",
    fuehrerscheinklassen: [] as string[],
    erfahrung_jahre: "",
    spezialisierungen: [] as string[],
    verfuegbare_regionen: [] as string[],
    stundensatz: "",
    verfuegbarkeit: "",
    verfuegbarkeit_datum: "",
    beschreibung: "",
    datenschutz: false,
    gewerbenachweis_bestaetigt: false,
    // Neue BF2/BF3 Erlaubnisse
    bf2_erlaubnis: false,
    bf3_erlaubnis: false,
    // Spezialanforderungen
    spezialanforderungen: [] as string[],
    // EU/EWR Firmensitz
    firmensitz_land: "",
  });

  type DocumentField = 'fuehrerschein' | 'fahrerkarte' | 'gewerbeanmeldung' | 'zertifikate';

  // File upload states (processed File[] survives input reset and supports mobile conversion)
  const [selectedFiles, setSelectedFiles] = useState<Record<DocumentField, PreparedUploadItem[]>>({
    fuehrerschein: [],
    fahrerkarte: [],
    gewerbeanmeldung: [],
    zertifikate: []
  });

  // Per-field permanent inline upload errors & processing indicator
  const [fieldFileErrors, setFieldFileErrors] = useState<Record<DocumentField, RejectedUploadItem[]>>({
    fuehrerschein: [],
    fahrerkarte: [],
    gewerbeanmeldung: [],
    zertifikate: []
  });
  const [processingFields, setProcessingFields] = useState<Record<DocumentField, boolean>>({
    fuehrerschein: false,
    fahrerkarte: false,
    gewerbeanmeldung: false,
    zertifikate: false
  });
  const [generalFileErrors, setGeneralFileErrors] = useState<string[]>([]);
  const isProcessingFiles = Object.values(processingFields).some(Boolean);

  const fuehrerscheinklassen = ["B", "C1", "C", "CE", "D1", "D", "DE"];
  const spezialisierungen = [
    // Baumaschinenführer
    "Bagger",
    "Radlader",
    "Fahrmischer", 
    "Flüssigboden/Mischanlagen",
    "Baustellenlogistik & Materialfluss",
    "Kleinere Reparaturen & Technik",
    
    // LKW CE Fahrer
    "Wechselbrücke",
    "Hängerzug",
    "Fernverkehr",
    "Nahverkehr",
    "Baustellenverkehr",
    "Mitnahmestapler",
    "ADR (Gefahrgut)",
    "Baustofflogistik",
    "Entsorgung",
    "Containertransporte",
    "Kurier- und Expresslogistik",
    "Eventlogistik",
    "Sonstige"
  ];
  
  // Spezialanforderungen - was der Fahrer hat/kann/bereit ist zu machen
  const spezialanforderungen = [
    "ADR-Schein im Besitz",
    "Langstreckenfahrten möglich",
    "Wochenendfahrten möglich", 
    "Sonderführerschein vorhanden",
    "Mitnahmestapler / Gabelstapler möglich",
    "Auslandseinsätze möglich",
    "BF2/BF3-Berechtigung vorhanden",
    "Ladekran-Erfahrung vorhanden",
    "Nachtschicht möglich",
    "Baustellen-Erfahrung vorhanden",
    "Überbreite/Überlänge möglich",
    "Sprachkenntnisse vorhanden (Deutsch, Englisch)",
    "Erfahrung im Schwertransport-Begleitwesen vorhanden"
  ];
  const bundeslaender = [
    "deutschlandweit",
    "europaweit",
    "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen",
    "Hamburg", "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen",
    "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland", "Sachsen",
    "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen"
  ];

  const euLaender = [
    "Deutschland", "Österreich", "Schweiz", "Belgien", "Niederlande", 
    "Frankreich", "Italien", "Spanien", "Portugal", "Polen", "Tschechien", 
    "Slowakei", "Ungarn", "Slowenien", "Kroatien", "Dänemark", "Schweden", 
    "Finnland", "Norwegen", "Island", "Luxemburg", "Irland", "Griechenland", 
    "Bulgarien", "Rumänien", "Estland", "Lettland", "Litauen", "Malta", "Zypern"
  ];

  const handleCheckboxChange = (field: string, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...prev[field as keyof typeof prev] as string[], value]
        : (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
    }));
    // Clear validation error when user interacts with field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const validateField = (field: string, value: any) => {
    const errors: {[key: string]: string} = {};
    
    switch (field) {
      case 'vorname':
        if (!value || value.trim() === '') {
          errors.vorname = 'Bitte geben Sie Ihren Vornamen ein';
        }
        break;
      case 'nachname':
        if (!value || value.trim() === '') {
          errors.nachname = 'Bitte geben Sie Ihren Nachnamen ein';
        }
        break;
      case 'email':
        if (!value || value.trim() === '') {
          errors.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein';
        } else if (!isValidEmail(sanitizeEmail(value))) {
          errors.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein';
        }
        break;
      case 'telefon':
        if (!value || value.trim() === '') {
          errors.telefon = 'Bitte geben Sie Ihre Telefonnummer ein';
        }
        break;
      case 'strasse':
        if (!value || value.trim() === '') {
          errors.strasse = 'Bitte geben Sie Ihre Straße ein';
        }
        break;
      case 'hausnummer':
        if (!value || value.trim() === '') {
          errors.hausnummer = 'Bitte geben Sie Ihre Hausnummer ein';
        }
        break;
      case 'plz':
        if (!value || value.trim() === '') {
          errors.plz = 'Bitte geben Sie Ihre Postleitzahl ein';
        }
        break;
      case 'ort':
        if (!value || value.trim() === '') {
          errors.ort = 'Bitte geben Sie Ihren Ort ein';
        }
        break;
      case 'land':
        if (!value || value.trim() === '') {
          errors.land = 'Bitte geben Sie Ihr Land ein';
        }
        break;
      case 'stundensatz':
        // Optionales Feld – nur Zahlenformat prüfen, falls etwas eingegeben wurde
        if (value && value.trim() !== '' && (isNaN(Number(value)) || Number(value) <= 0)) {
          errors.stundensatz = 'Bitte als gültige Zahl angeben (z. B. 35) oder Feld leer lassen';
        }
        break;
      case 'fuehrerscheinklassen':
        if (!value || value.length === 0) {
          errors.fuehrerscheinklassen = 'Bitte wählen Sie mindestens eine Führerscheinklasse aus';
        } else {
          const QUALIFYING = ['C1', 'C', 'CE', 'D1', 'D', 'DE'];
          const hasQualifying = (value as string[]).some((k) => QUALIFYING.includes(k));
          if (!hasQualifying) {
            errors.fuehrerscheinklassen =
              'Für eine Registrierung bei Fahrerexpress ist mindestens eine Fahrerlaubnis der Klassen C1, C, CE, D1, D oder DE erforderlich.';
          }
        }
        break;
      case 'erfahrung_jahre':
        if (!value || value.trim() === '') {
          errors.erfahrung_jahre = 'Bitte wählen Sie Ihre Berufserfahrung aus.';
        }
        break;
    }
    
    return errors;
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const handleFileChange = async (
    field: DocumentField,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const pickedFiles = e.target.files ? Array.from(e.target.files) : [];
    // Reset input value so selecting the same photo/filename again always fires onChange
    e.target.value = '';
    if (pickedFiles.length === 0) return;

    setProcessingFields(prev => ({ ...prev, [field]: true }));
    setGeneralFileErrors([]);
    try {
      const { accepted, rejected } = await prepareUploadFiles(pickedFiles);

      if (accepted.length > 0) {
        setSelectedFiles(prev => {
          const existing = prev[field];
          const merged = [...existing];
          for (const item of accepted) {
            const isDuplicate = merged.some(
              m =>
                m.file.name === item.file.name &&
                m.file.size === item.file.size &&
                m.file.lastModified === item.file.lastModified
            );
            if (!isDuplicate) merged.push(item);
          }
          return { ...prev, [field]: merged };
        });
      }

      setFieldFileErrors(prev => ({
        ...prev,
        [field]: rejected,
      }));
    } finally {
      setProcessingFields(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleRemoveFile = (field: DocumentField, index: number) => {
    setSelectedFiles(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };


  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    // Validate all required fields
    const vornameErrors = validateField('vorname', formData.vorname);
    const nachnameErrors = validateField('nachname', formData.nachname);
    const emailErrors = validateField('email', formData.email);
    const telefonErrors = validateField('telefon', formData.telefon);
    const stundensatzErrors = validateField('stundensatz', formData.stundensatz);
    const fuehrerscheinklassenErrors = validateField('fuehrerscheinklassen', formData.fuehrerscheinklassen);
    const erfahrungErrors = validateField('erfahrung_jahre', formData.erfahrung_jahre);
    const declarationErrors = registrationDeclarationErrors(formData.datenschutz, formData.gewerbenachweis_bestaetigt);
    const availabilityValidation = availabilityError(formData.verfuegbarkeit, formData.verfuegbarkeit_datum);
    if (availabilityValidation) errors.verfuegbarkeit = availabilityValidation;
    // Standort Fahrer (An-/Abfahrt) – Pflichtfelder
    const strasseErrors = validateField('strasse', formData.strasse);
    const hausnummerErrors = validateField('hausnummer', formData.hausnummer);
    const plzErrors = validateField('plz', formData.plz);
    const ortErrors = validateField('ort', formData.ort);
    const landErrors = validateField('land', formData.land);

    Object.assign(errors, vornameErrors, nachnameErrors, emailErrors, telefonErrors, stundensatzErrors, fuehrerscheinklassenErrors, erfahrungErrors, declarationErrors, strasseErrors, hausnummerErrors, plzErrors, ortErrors, landErrors);
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation before submit
    if (isProcessingFiles) {
      toast({
        title: "Dateien werden noch geprüft",
        description: "Bitte warten Sie einen kurzen Moment, bis die Dateiprüfung abgeschlossen ist.",
      });
      return;
    }

    if (!validateForm()) {
      toast({
        title: "Eingabefehler",
        description: "Bitte korrigieren Sie die markierten Felder.",
        variant: "destructive",
      });
      return;
    }

    // Validate all selected files before proceeding
    const docFields: DocumentField[] = ['fuehrerschein', 'fahrerkarte', 'gewerbeanmeldung', 'zertifikate'];
    const submitFieldErrors: Record<DocumentField, RejectedUploadItem[]> = {
      fuehrerschein: [],
      fahrerkarte: [],
      gewerbeanmeldung: [],
      zertifikate: [],
    };
    let hasInvalidSelectedFile = false;
    for (const field of docFields) {
      const filesForField = selectedFiles[field].map(item => item.file);
      const errors = validateFiles(filesForField);
      if (errors.length > 0) {
        hasInvalidSelectedFile = true;
        submitFieldErrors[field] = errors.map(reason => ({
          filename: '',
          reason,
          hint: `Erlaubt sind JPG/JPEG, PNG und PDF bis maximal 5 MB. Alternativ können Sie das Dokument per E-Mail an ${FALLBACK_EMAIL} nachreichen.`,
        }));
      }
    }
    if (hasInvalidSelectedFile) {
      setFieldFileErrors(prev => ({
        fuehrerschein: submitFieldErrors.fuehrerschein.length > 0 ? submitFieldErrors.fuehrerschein : prev.fuehrerschein,
        fahrerkarte: submitFieldErrors.fahrerkarte.length > 0 ? submitFieldErrors.fahrerkarte : prev.fahrerkarte,
        gewerbeanmeldung: submitFieldErrors.gewerbeanmeldung.length > 0 ? submitFieldErrors.gewerbeanmeldung : prev.gewerbeanmeldung,
        zertifikate: submitFieldErrors.zertifikate.length > 0 ? submitFieldErrors.zertifikate : prev.zertifikate,
      }));
      return;
    }

    setIsLoading(true);

    try {
      console.log("Sende Fahrer-Registrierung über fahrerwerden Function...");

      // Prepare FormData for the fahrerwerden function which includes email sending
      const formDataToSend = new FormData();
      
      // Basic data
      formDataToSend.append("name", `${formData.vorname} ${formData.nachname}`);
      formDataToSend.append("email", sanitizeEmail(formData.email));
      formDataToSend.append("phone", formData.telefon);
      formDataToSend.append("company", "");
      formDataToSend.append("message", "");
      formDataToSend.append("description", formData.beschreibung || "");
      formDataToSend.append("license_classes", JSON.stringify(formData.fuehrerscheinklassen));
      formDataToSend.append("experience", formData.erfahrung_jahre || "");
      formDataToSend.append("specializations", JSON.stringify(formData.spezialisierungen));
      formDataToSend.append("regions", JSON.stringify(formData.verfuegbare_regionen));
      formDataToSend.append("hourly_rate", formData.stundensatz || "");
      formDataToSend.append("availability", serializeAvailability(formData.verfuegbarkeit, formData.verfuegbarkeit_datum) || "");
      // Neue Felder für BF2/BF3 und Spezialanforderungen
      formDataToSend.append("bf2_erlaubnis", formData.bf2_erlaubnis.toString());
      formDataToSend.append("bf3_erlaubnis", formData.bf3_erlaubnis.toString());
      formDataToSend.append("spezialanforderungen", JSON.stringify(formData.spezialanforderungen));
      formDataToSend.append("firmensitz_land", formData.firmensitz_land || "");
      // Standort Fahrer (An-/Abfahrt)
      formDataToSend.append("strasse", formData.strasse.trim());
      formDataToSend.append("hausnummer", formData.hausnummer.trim());
      formDataToSend.append("plz", formData.plz.trim());
      formDataToSend.append("ort", formData.ort.trim());
      formDataToSend.append("land", formData.land.trim());
      formDataToSend.append("terms_version", TERMS_VERSION_DRIVER);

      // Add file uploads
      for (const field of docFields) {
        selectedFiles[field].forEach(({ file }) => {
          formDataToSend.append(field, file, file.name);
        });
      }

      // Send to fahrerwerden function which includes email functionality
      const response = await fetch('https://hxnabnsoffzevqhruvar.supabase.co/functions/v1/fahrerwerden', {
        method: 'POST',
        body: formDataToSend,
      });

      const result = await response.json();
      
      if (response.status === 409) {
        toast({
          title: "E-Mail bereits registriert",
          description: "Ein Fahrer mit dieser E-Mail-Adresse ist bereits registriert. Bitte verwenden Sie eine andere E-Mail-Adresse oder kontaktieren Sie uns unter info@kraftfahrer-mieten.com",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      
      if (!response.ok || !result?.success) {
        console.error('Fahrerwerden error:', result);
        throw new Error(result?.error || 'Fehler bei der Registrierung');
      }

      console.log("Registration completed successfully with emails sent");

      const rejected: { field?: string; filename?: string; reason?: string }[] = Array.isArray(result?.rejectedFiles)
        ? result.rejectedFiles
        : [];

      if (rejected.length > 0) {
        const details = rejected
          .map(r => `„${r.filename ?? 'Datei'}": ${r.reason ?? 'Die Datei konnte nicht hochgeladen werden.'}`)
          .join(' ');
        const serverFieldErrors: Record<DocumentField, RejectedUploadItem[]> = {
          fuehrerschein: [],
          fahrerkarte: [],
          gewerbeanmeldung: [],
          zertifikate: [],
        };
        const unmappedErrors: string[] = [];
        for (const r of rejected) {
          const item: RejectedUploadItem = {
            filename: r.filename ?? 'Datei',
            reason: `„${r.filename ?? 'Datei'}“: ${r.reason ?? 'Die Datei konnte nicht hochgeladen werden.'}`,
            hint: `Bitte senden Sie das Dokument per E-Mail an ${FALLBACK_EMAIL} nach.`,
          };
          if (r.field && (docFields as string[]).includes(r.field)) {
            serverFieldErrors[r.field as DocumentField].push(item);
          } else {
            unmappedErrors.push(`${item.reason} ${item.hint}`);
          }
        }
        setFieldFileErrors(serverFieldErrors);
        setGeneralFileErrors(unmappedErrors);
        toast({
          title: "Registrierung erfolgreich – Dokument nicht hochgeladen",
          description: `${details} Bitte senden Sie das Dokument per E-Mail an ${FALLBACK_EMAIL} nach.`,
          variant: "destructive",
        });
      } else {
        setFieldFileErrors({ fuehrerschein: [], fahrerkarte: [], gewerbeanmeldung: [], zertifikate: [] });
        setGeneralFileErrors([]);
        toast({
          title: "Registrierung erfolgreich!",
          description: "Vielen Dank für Ihre Registrierung! Wir werden Ihre Daten prüfen und uns bei Ihnen melden.",
        });
      }

      // Nach erfolgreichem Submit zur Startseite weiterleiten
      setTimeout(() => {
        window.location.href = '/';
      }, rejected.length > 0 ? 8000 : 2000);

      // Form NUR nach erfolgreichem Submit zurücksetzen
      setFormData({
        vorname: "",
        nachname: "",
        email: "",
        telefon: "",
        strasse: "",
        hausnummer: "",
        plz: "",
        ort: "",
        land: "Deutschland",
        fuehrerscheinklassen: [],
        erfahrung_jahre: "",
        spezialisierungen: [],
        verfuegbare_regionen: [],
        stundensatz: "",
        verfuegbarkeit: "",
        verfuegbarkeit_datum: "",
        beschreibung: "",
        datenschutz: false,
        gewerbenachweis_bestaetigt: false,
        bf2_erlaubnis: false,
        bf3_erlaubnis: false,
        spezialanforderungen: [],
        firmensitz_land: "",
      });
      setSelectedFiles({
        fuehrerschein: [],
        fahrerkarte: [],
        gewerbeanmeldung: [],
        zertifikate: []
      });
      setValidationErrors({});

    } catch (error: unknown) {
      const message = typeof error === 'string'
        ? error
        : (error && typeof error === 'object' && 'message' in error
          ? String((error as any).message)
          : JSON.stringify(error));
      console.error("Fehler beim Senden:", error);
      toast({
        title: "Fehler bei der Registrierung",
        description: message || "Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.",
        variant: "destructive",
      });
      // WICHTIG: Form-Daten bleiben erhalten bei Fehlern!
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Navigation />
      <div className="min-h-screen bg-muted pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            
            {/* Zurück Button */}
            <div className="mb-6">
              <Button variant="ghost" asChild className="mb-4">
                <Link to="/" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Zurück zur Startseite
                </Link>
              </Button>
            </div>


            {/* Werbetext für selbstständige Fahrer */}
            <Card className="mb-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-8">
                  <div className="space-y-6">
                  <div className="text-center">
                    <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2 flex items-center justify-center gap-2">
                      🚛 Selbstständige LKW-Fahrer mit CE-Führerschein gesucht
                    </h1>
                    <p className="text-lg text-muted-foreground mb-3">
                      Bei Fahrerexpress finden selbstständige Unternehmer passende Auftragsangebote von Auftraggebern in Deutschland und Europa. Die Plattform stellt transparente Auftragsinformationen sowie eine vereinfachte Vermittlungs- und Abwicklungsstruktur zur Verfügung.
                    </p>
                    <p className="text-lg text-muted-foreground mb-3">
                      Bei Fahrerexpress sind keine Fahrer beschäftigt. Fahrerexpress ist eine Vermittlungsplattform und bringt Auftraggeber mit selbstständigen LKW-Fahrern und anderen selbstständigen Auftragnehmern zusammen.
                    </p>
                    <p className="text-lg text-muted-foreground mb-3">
                      Fahrerexpress vermittelt selbstständige Unternehmer und wird nicht Arbeitgeber der registrierten Unternehmer.
                    </p>
                    <p className="text-lg text-muted-foreground mb-3">
                      Als selbstständiger Unternehmer mit eigener Gewerbeanmeldung finden Sie über Fahrerexpress passende Auftragsangebote von Auftraggebern. Sie entscheiden bei jedem einzelnen Auftragsangebot eigenverantwortlich, ob Sie dieses annehmen oder ablehnen. Es besteht weder eine Verpflichtung zur Annahme von Aufträgen noch ein Anspruch auf die Vermittlung oder Zuteilung eines bestimmten Auftrags.
                    </p>
                    <p className="text-lg text-muted-foreground mb-3">
                      Die Planung, Organisation und Durchführung eines angenommenen Auftrags erfolgt eigenverantwortlich durch den selbstständigen Auftragnehmer. Fahrerexpress übernimmt keine persönliche Betreuung, keine Einsatzleitung und keine laufende Weisung während der Auftragsausführung.
                    </p>
                    <p className="text-lg text-muted-foreground">
                      Zur Vereinfachung der Abwicklung übernimmt Fahrerexpress die Rechnungsstellung gegenüber dem Auftraggeber. Dadurch kann sich der selbstständige Auftragnehmer auf die ordnungsgemäße Ausführung seiner angenommenen Aufträge konzentrieren.
                    </p>
                    <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <p className="text-sm font-medium text-primary">
                        🇪🇺 Selbstständige Berufskraftfahrer aus Deutschland sowie aus allen EU-/EWR-Staaten können sich für europaweite Einsätze registrieren – Voraussetzung sind eine anerkannte Fahrerlaubnis (CE-Führerschein bzw. C1, C, D1, D oder DE), eine gültige Fahrerkarte, die Berufskraftfahrerqualifikation sowie alle rechtlichen Voraussetzungen für einen Einsatz in Deutschland.
                      </p>
                    </div>
                  </div>

                  <div className="bg-card/50 rounded-lg p-6 border border-primary/10">
                    <p className="text-lg mb-4">
                      Fahrerexpress ist eine digitale Vermittlungsplattform für selbstständige Auftragnehmer im Güterverkehr –
                      mit transparenten Auftragsangeboten, klarer Vergütung und vereinfachter Rechnungsabwicklung.
                    </p>

                    <div className="grid md:grid-cols-3 gap-4 my-6">
                      <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg">
                        <span className="text-2xl">🚛</span>
                        <span className="text-sm">Sie möchten als selbstständiger Unternehmer eigenverantwortlich Aufträge ausführen?</span>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg">
                        <span className="text-2xl">🧭</span>
                        <span className="text-sm">Sie möchten selbst entscheiden, welche Auftragsangebote zu Ihnen passen?</span>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg">
                        <span className="text-2xl">💼</span>
                        <span className="text-sm">Sie prüfen jedes Auftragsangebot mit Einsatzort, Zeitraum, Fahrzeugart und Konditionen vorab.</span>
                      </div>
                    </div>

                    <div className="text-center bg-primary/10 rounded-lg p-4 mb-6">
                      <p className="text-lg font-semibold text-primary">
                        👉 Dann ist jetzt der richtige Moment, sich bei uns zu registrieren.
                      </p>
                    </div>
                  </div>

                  <div className="bg-card/50 rounded-lg p-6 border border-green-500/20">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                      ✅ Was Sie erwartet:
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                          <span>Digitale Vermittlungsplattform – passende Auftragsangebote an einem Ort</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                          <span>Freie Entscheidung über jedes einzelne Auftragsangebot</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                          <span>Transparente Konditionen vor jeder Auftragsannahme</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                          <span>Vereinfachte Abwicklung durch zentrale Rechnungsstellung über Fahrerexpress</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                      Hinweis: Es handelt sich nicht um Zeitarbeit und nicht um eine Festanstellung.
                    </p>
                  </div>

                  {/* Wichtige Hinweise: Auftragsangebot, Vergabe, Vergütung */}
                  <div className="bg-card/50 rounded-lg p-6 border border-primary/20 space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      ℹ️ Wichtige Hinweise vor der Registrierung
                    </h3>
                    <div>
                      <h4 className="font-semibold mb-1">Auftragsangebot</h4>
                      <p className="text-sm text-muted-foreground">
                        Jedes Auftragsangebot ist lediglich ein Vermittlungsangebot. Ihre Rückmeldung „Ich kann übernehmen" gilt ausschließlich als Interessens- und Verfügbarkeitsmeldung. Ein Anspruch auf Erteilung oder Durchführung des Einsatzes entsteht dadurch nicht. Nach Eingang der Interessenbekundungen erfolgt die weitere Vermittlung anhand der objektiven Anforderungen des jeweiligen Auftrags sowie der tatsächlichen Verfügbarkeit geeigneter selbstständiger Unternehmer. Ein Anspruch auf Vermittlung oder Durchführung eines bestimmten Auftrags besteht nicht. Die Rückmeldung „Ich kann übernehmen" stellt weder eine Vertragsannahme noch eine Zusage für einen Einsatz dar. Erst nach erfolgreicher Vermittlung und ausdrücklicher Bestätigung durch Fahrerexpress kommt ein konkreter Einsatz zustande.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Vergabe der Einsätze</h4>
                      <p className="text-sm text-muted-foreground">
                        Fahrerexpress prüft für jeden Auftrag, welche selbstständigen Unternehmer die objektiven Anforderungen erfüllen (z. B. erforderliche Führerscheinklasse, gesetzliche Qualifikationen und regionaler Einsatzbereich). Die weitere Vermittlung erfolgt anhand dieser objektiven Kriterien sowie der tatsächlichen Verfügbarkeit der interessierten Unternehmer. Weder der Auftraggeber noch ein einzelner Unternehmer entscheidet automatisch über die Vergabe. Ein Anspruch auf Zuteilung eines bestimmten Auftrags besteht nicht.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Vermittlungsanteil / Vergütung</h4>
                      <p className="text-sm text-muted-foreground">
                        Maßgeblich für jedes Auftragsangebot sind ausschließlich die im jeweiligen Auftragsangebot ausgewiesene Netto-Vergütung sowie der dort ausgewiesene Vermittlungsanteil. Erst mit der Annahme eines konkreten Auftragsangebots gelten diese Konditionen für den jeweiligen Einsatz.
                      </p>
                    </div>
                  </div>

                  <div className="bg-primary/10 rounded-lg p-6 text-center">
                    <div className="space-y-4">
                      <p className="text-lg flex items-center justify-center gap-2">
                        <span className="text-2xl">🔧</span>
                        Sie bringen Berufserfahrung als Kraftfahrer, einen gültigen CE-Führerschein (oder C1, C, D1, D bzw. DE) und unternehmerische Motivation mit – wir vermitteln Ihnen passende LKW-Fahrer-Aufträge in Deutschland und Europa.
                      </p>
                      <div className="border-t border-primary/20 pt-4">
                        <p className="text-xl font-bold text-primary mb-2">
                          📝 Jetzt als selbstständiger LKW-Fahrer registrieren und Unterlagen (Führerschein, Fahrerkarte, Gewerbeanmeldung) zur Prüfung einreichen.
                        </p>
                        <p className="text-lg text-muted-foreground">
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Voraussetzungen Section */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-xl">
                  Voraussetzungen für selbstständige LKW-Fahrer und Berufskraftfahrer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <span>Das Portal richtet sich ausschließlich an selbstständige Berufskraftfahrer mit Führerscheinklasse C1, C, CE, D1, D oder DE. Klasse B allein ist nicht ausreichend.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <span>Fahrerkarte für den digitalen Tachographen</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <span>Berufserfahrung als Kraftfahrer, idealerweise mindestens 2 Jahre</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <span className="font-semibold">Gewerbeanmeldung ist erforderlich. Falls der Nachweis bei der Registrierung nicht zur Hand ist, muss er vor der Freischaltung an Fahrerexpress nachgereicht und geprüft werden.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                    <span>Eigene steuerliche und sozialversicherungsrechtliche Verantwortung als selbstständiger Unternehmer</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <span className="font-medium">🇪🇺 Bei EU/EWR-Fahrern: anerkennungsfähige Fahrerlaubnis und erforderliche Berufskraftfahrerqualifikation</span>
                  </div>
                </div>

                <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/30">
                  <p className="text-sm font-semibold mb-1">Voraussetzungen für die Vermittlung über Fahrerexpress</p>
                  <p className="text-sm">
                    Für die Vermittlung selbstständiger Auftragnehmer benötigen wir eine gültige Gewerbeanmeldung,
                    einen gültigen Führerschein, eine Fahrerkarte und vollständige Kontaktdaten.
                  </p>
                  <p className="text-sm mt-2">
                    Die Registrierung setzt eine bereits bestehende selbstständige Tätigkeit mit eigener Gewerbeanmeldung voraus.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Hinweis: Selbstständige Auftragnehmer, die dauerhaft nicht reagieren oder keine Auftragsangebote annehmen, können aus dem aktiven Verteiler entfernt werden.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-2xl text-center">
                  Fahrer-Registrierung: Selbstständige LKW-Fahrer & Berufskraftfahrer
                </CardTitle>
                <p className="text-center text-muted-foreground mb-4">
                  Registrieren Sie sich als selbstständiger Kraftfahrer mit CE-Führerschein für die Vermittlung von Aufträgen deutschlandweit und europaweit.
                </p>
                
                {/* EU-Willkommens-Banner */}
                <div className="bg-primary/5 border-2 border-primary/20 rounded-lg p-6 mt-4">
                  <h3 className="text-lg font-semibold text-center mb-3 flex items-center justify-center gap-2">
                    <span>🇪🇺</span>
                    <span>EU/EWR-Fahrer willkommen!</span>
                    <span>🇪🇺</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="bg-card p-3 rounded">
                      <p className="font-medium mb-1">🇩🇪 Deutsch</p>
                      <p className="text-muted-foreground text-xs">Wir vermitteln selbstständige Unternehmer aus allen EU/EWR-Ländern – die Einsatzmöglichkeit wird individuell anhand Qualifikation und rechtlicher Voraussetzungen geprüft.</p>
                    </div>
                    <div className="bg-card p-3 rounded">
                      <p className="font-medium mb-1">🇬🇧 English</p>
                      <p className="text-muted-foreground text-xs">We support legally compliant cooperation with self-employed drivers from EU/EEA countries – eligibility is reviewed individually.</p>
                    </div>
                    <div className="bg-card p-3 rounded">
                      <p className="font-medium mb-1">🇵🇱 Polski</p>
                      <p className="text-muted-foreground text-xs">Pośredniczymy we współpracy z samodzielnymi kierowcami z krajów UE/EOG – możliwość współpracy jest oceniana indywidualnie.</p>
                    </div>
                    <div className="bg-card p-3 rounded">
                      <p className="font-medium mb-1">🇷🇴 Română</p>
                      <p className="text-muted-foreground text-xs">Intermediem colaborarea cu șoferi independenți din țările UE/SEE – eligibilitatea este verificată individual.</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-primary/20">
                    <p className="text-center text-sm font-medium">
                      ✅ Transparente Vergütung • Transparent payment • Uczciwe wynagrodzenie • Plată corectă
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6" aria-label="Fahrer-Registrierungsformular">
                  {/* Persönliche Daten */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="vorname">Vorname *</Label>
                      <Input
                        id="vorname"
                        value={formData.vorname}
                        onChange={(e) => handleInputChange('vorname', e.target.value)}
                        className={validationErrors.vorname ? "border-destructive" : ""}
                        required
                      />
                      {validationErrors.vorname && (
                        <p id="vorname-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.vorname}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="nachname">Nachname *</Label>
                      <Input
                        id="nachname"
                        value={formData.nachname}
                        onChange={(e) => handleInputChange('nachname', e.target.value)}
                        className={validationErrors.nachname ? "border-destructive" : ""}
                        required
                      />
                      {validationErrors.nachname && (
                        <p id="nachname-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.nachname}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">E-Mail *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={validationErrors.email ? "border-destructive" : ""}
                        required
                      />
                      {validationErrors.email && (
                        <p id="email-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="telefon">Telefon *</Label>
                      <Input
                        id="telefon"
                        value={formData.telefon}
                        onChange={(e) => handleInputChange('telefon', e.target.value)}
                        className={validationErrors.telefon ? "border-destructive" : ""}
                        required
                      />
                      {validationErrors.telefon && (
                        <p id="telefon-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.telefon}</p>
                      )}
                    </div>
                  </div>

                  {/* EU/EWR Firmensitz */}
                  <div>
                    <Label htmlFor="firmensitz_land">Firmensitz (Land) – optional</Label>
                    <Select onValueChange={(value) => handleInputChange('firmensitz_land', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Land auswählen (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {euLaender.map((land) => (
                          <SelectItem key={land} value={land}>
                            {land}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Standort Fahrer (An-/Abfahrt) */}
                  <fieldset className="space-y-4">
                    <legend className="text-sm font-medium">Standort für An-/Abfahrt *</legend>
                    <p className="text-xs text-muted-foreground">
                      Diese Angaben werden für die Berechnung der An- und Abfahrt zu Einsatzorten benötigt.
                    </p>

                    <div className="grid md:grid-cols-[3fr_1fr] gap-4">
                      <div>
                        <Label htmlFor="strasse">Straße *</Label>
                        <Input
                          id="strasse"
                          value={formData.strasse}
                          onChange={(e) => handleInputChange('strasse', e.target.value)}
                          className={validationErrors.strasse ? "border-destructive" : ""}
                          required
                        />
                        {validationErrors.strasse && (
                          <p className="text-sm text-destructive mt-1" role="alert">{validationErrors.strasse}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="hausnummer">Hausnummer *</Label>
                        <Input
                          id="hausnummer"
                          value={formData.hausnummer}
                          onChange={(e) => handleInputChange('hausnummer', e.target.value)}
                          className={validationErrors.hausnummer ? "border-destructive" : ""}
                          required
                        />
                        {validationErrors.hausnummer && (
                          <p className="text-sm text-destructive mt-1" role="alert">{validationErrors.hausnummer}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="plz">PLZ *</Label>
                        <Input
                          id="plz"
                          value={formData.plz}
                          onChange={(e) => handleInputChange('plz', e.target.value)}
                          className={validationErrors.plz ? "border-destructive" : ""}
                          required
                        />
                        {validationErrors.plz && (
                          <p className="text-sm text-destructive mt-1" role="alert">{validationErrors.plz}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="ort">Ort *</Label>
                        <Input
                          id="ort"
                          value={formData.ort}
                          onChange={(e) => handleInputChange('ort', e.target.value)}
                          className={validationErrors.ort ? "border-destructive" : ""}
                          required
                        />
                        {validationErrors.ort && (
                          <p className="text-sm text-destructive mt-1" role="alert">{validationErrors.ort}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="land">Land *</Label>
                        <Input
                          id="land"
                          value={formData.land}
                          onChange={(e) => handleInputChange('land', e.target.value)}
                          className={validationErrors.land ? "border-destructive" : ""}
                          required
                        />
                        {validationErrors.land && (
                          <p className="text-sm text-destructive mt-1" role="alert">{validationErrors.land}</p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  {/* Qualifikationen */}
                  <fieldset>
                    <legend className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Führerscheinklassen *</legend>
                    <div className="grid grid-cols-3 md:grid-cols-7 gap-2 mt-2" role="group" aria-label="Führerscheinklassen auswählen">
                      {fuehrerscheinklassen.map((klasse) => (
                        <div key={klasse} className="flex items-center space-x-2">
                          <Checkbox
                            id={klasse}
                            checked={formData.fuehrerscheinklassen.includes(klasse)}
                            onCheckedChange={(checked) => 
                              handleCheckboxChange('fuehrerscheinklassen', klasse, checked as boolean)
                            }
                          />
                          <Label htmlFor={klasse} className="text-sm">{klasse}</Label>
                        </div>
                      ))}
                    </div>
                    {validationErrors.fuehrerscheinklassen && (
                      <p id="fuehrerschein-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.fuehrerscheinklassen}</p>
                    )}
                  </fieldset>

                  <div>
                    <Label htmlFor="erfahrung">Berufserfahrung (Jahre) *</Label>
                    <Select 
                      value={formData.erfahrung_jahre} 
                      onValueChange={(value) => handleInputChange('erfahrung_jahre', value)}
                    >
                      <SelectTrigger className={validationErrors.erfahrung_jahre ? "border-destructive" : "bg-yellow-50 border-yellow-400/70 dark:bg-yellow-950/30 dark:border-yellow-600/60"}>
                        <SelectValue placeholder="Wählen Sie Ihre Erfahrung" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Jahr</SelectItem>
                        <SelectItem value="2">2-3 Jahre</SelectItem>
                        <SelectItem value="5">5-10 Jahre</SelectItem>
                        <SelectItem value="10">10-20 Jahre</SelectItem>
                        <SelectItem value="20">Über 20 Jahre</SelectItem>
                      </SelectContent>
                    </Select>
                    {validationErrors.erfahrung_jahre && (
                      <p id="erfahrung-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.erfahrung_jahre}</p>
                    )}
                  </div>

                  {/* Spezialisierungen */}
                  <fieldset>
                    <legend className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Weitere Qualifikationen / zusätzliche Spezialisierungen
                    </legend>
                    <p className="text-xs text-muted-foreground mt-1">
                      Unser Fokus liegt auf selbstständigen LKW-Fahrern und Berufskraftfahrern. Zusätzliche Qualifikationen (z.&nbsp;B. Baumaschinen) können hier optional angegeben werden.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2" role="group" aria-label="Spezialisierungen auswählen">
                      {spezialisierungen.map((spez) => (
                        <div key={spez} className="flex items-center space-x-2">
                          <Checkbox
                            id={spez}
                            checked={formData.spezialisierungen.includes(spez)}
                            onCheckedChange={(checked) => 
                              handleCheckboxChange('spezialisierungen', spez, checked as boolean)
                            }
                          />
                          <Label htmlFor={spez} className="text-sm">{spez}</Label>
                        </div>
                      ))}
                    </div>
                  </fieldset>

                  {/* Spezialanforderungen */}
                  <fieldset>
                    <legend className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Spezialanforderungen</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2" role="group" aria-label="Spezialanforderungen auswählen">
                      {spezialanforderungen.map((anforderung) => (
                        <div key={anforderung} className="flex items-center space-x-2">
                          <Checkbox
                            id={anforderung}
                            checked={formData.spezialanforderungen.includes(anforderung)}
                            onCheckedChange={(checked) => 
                              handleCheckboxChange('spezialanforderungen', anforderung, checked as boolean)
                            }
                          />
                          <Label htmlFor={anforderung} className="text-sm">{anforderung}</Label>
                        </div>
                      ))}
                    </div>
                  </fieldset>

                  {/* BF2/BF3 Erlaubnisse */}
                  <fieldset className="bg-muted/30 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg" aria-hidden="true">🚛</span>
                      <legend className="text-base font-semibold">Haben Sie BF2/BF3-Berechtigung?</legend>
                    </div>
                    <p id="bf-berechtigung-hint" className="text-sm text-muted-foreground mb-4">
                      Falls Sie als Fahrer für Großraum- und Schwertransport-Begleitung qualifiziert sind (BF2 mit Rundumkennleuchte oder BF3/BF4 mit Wechselverkehrszeichenanlage), geben Sie dies bitte an.
                    </p>
                    <div className="space-y-3" role="group" aria-describedby="bf-berechtigung-hint">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="bf2_erlaubnis"
                          checked={formData.bf2_erlaubnis}
                          onCheckedChange={(checked) => 
                            handleInputChange('bf2_erlaubnis', checked as boolean)
                          }
                        />
                        <Label htmlFor="bf2_erlaubnis" className="text-sm flex items-center gap-2">
                          <span className="text-orange-500">🔶</span>
                          Ja, BF2 (Rundumkennleuchte)
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="bf3_erlaubnis"
                          checked={formData.bf3_erlaubnis}
                          onCheckedChange={(checked) => 
                            handleInputChange('bf3_erlaubnis', checked as boolean)
                          }
                        />
                        <Label htmlFor="bf3_erlaubnis" className="text-sm flex items-center gap-2">
                          <span className="text-red-500">🔶</span>
                          Ja, BF3/BF4 (Wechselverkehrszeichenanlage)
                        </Label>
                      </div>
                    </div>
                  </fieldset>

                  {/* Verfügbare Regionen */}
                  <fieldset>
                    <legend className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Verfügbare Bundesländer</legend>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2 max-h-40 overflow-y-auto" role="group" aria-label="Bundesländer für Einsätze auswählen">
                      {bundeslaender.map((land) => (
                        <div key={land} className="flex items-center space-x-2">
                          <Checkbox
                            id={land}
                            checked={formData.verfuegbare_regionen.includes(land)}
                            onCheckedChange={(checked) => 
                              handleCheckboxChange('verfuegbare_regionen', land, checked as boolean)
                            }
                          />
                          <Label htmlFor={land} className="text-sm">{land}</Label>
                        </div>
                      ))}
                    </div>
                  </fieldset>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="verfuegbarkeit">Grundsätzliche Verfügbarkeit (optional)</Label>
                      <Select
                        value={formData.verfuegbarkeit}
                        onValueChange={(value) => {
                          setFormData(prev => ({ ...prev, verfuegbarkeit: value, verfuegbarkeit_datum: '' }));
                          setValidationErrors(prev => ({ ...prev, verfuegbarkeit: '' }));
                        }}
                      >
                        <SelectTrigger id="verfuegbarkeit">
                          <SelectValue placeholder="Bitte auswählen" />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABILITY_OPTIONS.map(option => (
                            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {validationErrors.verfuegbarkeit && (
                        <p id="verfuegbarkeit-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.verfuegbarkeit}</p>
                      )}
                    </div>
                    {formData.verfuegbarkeit === 'ab_datum' && (
                      <div>
                        <Label htmlFor="verfuegbarkeit_datum">Verfügbar ab *</Label>
                        <Input id="verfuegbarkeit_datum" type="date" required min={registrationToday()}
                          value={formData.verfuegbarkeit_datum}
                          aria-invalid={Boolean(validationErrors.verfuegbarkeit)}
                          aria-describedby={validationErrors.verfuegbarkeit ? 'verfuegbarkeit-error' : undefined}
                          onChange={e => {
                            handleInputChange('verfuegbarkeit_datum', e.target.value);
                            setValidationErrors(prev => ({ ...prev, verfuegbarkeit: '' }));
                          }} />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground -mt-2">
                    Die konkrete Vergütung und der Einsatzzeitraum werden Ihnen jeweils im einzelnen Auftragsangebot mitgeteilt. Sie entscheiden frei, ob Sie ein Angebot annehmen oder ablehnen.
                  </p>

                    {/* Dokument-Uploads */}
                   <div className="space-y-4">
                     {(() => {
                       const renderUploadControls = (
                         field: DocumentField,
                         buttonLabel: string,
                         ariaLabel: string
                       ) => {
                         const items = selectedFiles[field];
                         const errors = fieldFileErrors[field];
                         const isBusy = processingFields[field];
                         return (
                           <div className="w-full space-y-3">
                             <input
                               type="file"
                               accept={DRIVER_UPLOAD_ACCEPT}
                               multiple
                               className="sr-only"
                               id={field}
                               aria-label={ariaLabel}
                               disabled={isBusy || isLoading}
                               onChange={(e) => void handleFileChange(field, e)}
                             />
                             <label
                               htmlFor={field}
                               className={buttonVariants({
                                 variant: "outline",
                                 size: "sm",
                                 className: isBusy || isLoading
                                   ? "pointer-events-none opacity-60"
                                   : "cursor-pointer",
                               })}
                             >
                               {isBusy ? (
                                 <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                               ) : (
                                 <Upload className="h-4 w-4" aria-hidden="true" />
                               )}
                               <span>{isBusy ? "Wird geprüft..." : items.length > 0 ? "Weitere Datei wählen" : buttonLabel}</span>
                             </label>

                             {items.length > 0 && (
                               <ul
                                 className="text-left space-y-1.5 rounded-md border border-primary/25 bg-background/80 p-2.5"
                                 aria-label={`Ausgewählte Dateien für ${ariaLabel}`}
                               >
                                 {items.map((item, idx) => (
                                   <li
                                     key={`${item.file.name}-${item.file.size}-${item.file.lastModified}-${idx}`}
                                     className="flex items-start justify-between gap-2 text-xs"
                                   >
                                     <div className="flex items-start gap-1.5 min-w-0">
                                       <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                                       <div className="min-w-0">
                                         <p className="font-medium text-foreground break-all">
                                           {item.file.name}
                                         </p>
                                         <p className="text-muted-foreground">
                                           {formatFileSize(item.file.size)}
                                           {item.note ? ` · ${item.note}` : " · Bereit zum Hochladen"}
                                         </p>
                                       </div>
                                     </div>
                                     <Button
                                       type="button"
                                       variant="ghost"
                                       size="sm"
                                       className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive shrink-0"
                                       onClick={() => handleRemoveFile(field, idx)}
                                       aria-label={`${item.file.name} entfernen`}
                                     >
                                       <X className="h-3.5 w-3.5" aria-hidden="true" />
                                       <span className="sr-only">Entfernen</span>
                                     </Button>
                                   </li>
                                 ))}
                               </ul>
                             )}

                             {errors.length > 0 && (
                               <div
                                 id={`${field}-upload-error`}
                                 role="alert"
                                 className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-left text-xs sm:text-sm space-y-2 break-words"
                               >
                                 <div className="flex items-start gap-2 font-semibold text-destructive">
                                   <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                                   <span>Datei konnte nicht übernommen werden</span>
                                 </div>
                                 <div className="space-y-2">
                                   {errors.map((err, idx) => (
                                     <div key={`${err.filename}-${idx}`} className="space-y-1">
                                       <p className="text-destructive font-medium">{err.reason}</p>
                                       {err.hint && (
                                         <p className="text-foreground/90 text-xs leading-relaxed">{err.hint}</p>
                                       )}
                                     </div>
                                   ))}
                                 </div>
                               </div>
                             )}
                           </div>
                         );
                       };

                       return (
                         <>
                     <Label className="text-base font-semibold">
                       Dokumente hochladen – erforderlich für die Prüfung
                     </Label>
                      <p className="text-sm text-muted-foreground -mt-2">
                        Bitte laden Sie Führerschein, Fahrerkarte und Gewerbeanmeldung hoch, sofern sie Ihnen bereits vorliegt. Fehlende erforderliche Unterlagen müssen vor der Freischaltung eingereicht und von Fahrerexpress geprüft werden. Registrierung und Vertragsannahme bedeuten keine Freischaltung.
                      </p>
                     
                     <div className="grid md:grid-cols-2 gap-4">
                       <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                         <div className="flex flex-col items-center space-y-2">
                           <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
                            <h4 className="font-medium">Führerschein</h4>
                              <figure className="mt-1 mb-1">
                                <img
                                  src={beispielFuehrerschein}
                                  alt="Beispielabbildung eines europäischen Führerscheins (Muster, keine echten Daten)"
                                  loading="lazy"
                                  width={160}
                                  height={100}
                                  className="w-40 h-24 object-contain rounded border border-muted-foreground/20 mx-auto bg-white"
                                />
                                <figcaption className="text-[11px] text-muted-foreground mt-1">Beispiel Führerschein</figcaption>
                              </figure>
                             <p className="text-sm text-muted-foreground mb-2">
                               Laden Sie eine Kopie Ihres Führerscheins hoch (mehrere Dateien möglich)
                             </p>
                             <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded mb-3 space-y-1">
                               <p className="font-medium">📋 Erlaubte Formate: JPG/JPEG, PNG, PDF · Max. 5 MB pro Datei</p>
                               <p>📱 iPhone-Fotos (HEIC/HEIF) und große Fotos werden nach Möglichkeit automatisch als JPG aufbereitet</p>
                               <p>📷 Fotos bitte gut lesbar, gerade, ohne Spiegelungen</p>
                               <p>✉️ Falls der Upload am Handy nicht klappt: Nachreichung per E-Mail an {FALLBACK_EMAIL} möglich</p>
                               <p>🔒 Sicherheit: Dateien werden nicht öffentlich gespeichert; Zugriff nur über kurzlebige, signierte Links</p>
                             </div>
                             {renderUploadControls('fuehrerschein', 'Datei wählen', 'Führerschein hochladen')}
                         </div>
                       </div>

                       <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                         <div className="flex flex-col items-center space-y-2">
                           <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
                            <h4 className="font-medium">Fahrerkarte</h4>
                              <figure className="mt-1 mb-1">
                                <img
                                  src={beispielFahrerkarte}
                                  alt="Beispielabbildung einer Fahrerkarte für den digitalen Tachographen (Muster, keine echten Daten)"
                                  loading="lazy"
                                  width={160}
                                  height={100}
                                  className="w-40 h-24 object-contain rounded border border-muted-foreground/20 mx-auto bg-white"
                                />
                                <figcaption className="text-[11px] text-muted-foreground mt-1">Beispiel Fahrerkarte / Qualifizierungsnachweis</figcaption>
                              </figure>
                             <p className="text-sm text-muted-foreground mb-2">
                               Laden Sie eine Kopie Ihrer Fahrerkarte hoch (mehrere Dateien möglich)
                             </p>
                             <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded mb-3 space-y-1">
                               <p className="font-medium">📋 Erlaubte Formate: JPG/JPEG, PNG, PDF · Max. 5 MB pro Datei</p>
                               <p>📱 iPhone-Fotos (HEIC/HEIF) und große Fotos werden nach Möglichkeit automatisch als JPG aufbereitet</p>
                               <p>📷 Fotos bitte gut lesbar, gerade, ohne Spiegelungen</p>
                               <p>✉️ Falls der Upload am Handy nicht klappt: Nachreichung per E-Mail an {FALLBACK_EMAIL} möglich</p>
                               <p>🔒 Sicherheit: Dateien werden nicht öffentlich gespeichert; Zugriff nur über kurzlebige, signierte Links</p>
                             </div>
                             {renderUploadControls('fahrerkarte', 'Datei wählen', 'Fahrerkarte hochladen')}
                         </div>
                       </div>
                     </div>

                     <div className="border-2 border-dashed border-primary/40 rounded-lg p-6 text-center bg-primary/5">
                       <div className="flex flex-col items-center space-y-2">
                         <FileText className="h-8 w-8 text-primary" aria-hidden="true" />
                          <h4 className="font-medium">Gewerbeanmeldung</h4>
                          <p className="text-sm text-muted-foreground mb-2">
                            Bitte laden Sie Ihre Gewerbeanmeldung hoch, sofern sie Ihnen bereits vorliegt. Falls der Nachweis aktuell nicht zur Hand ist, muss er vor der Freischaltung eingereicht und von Fahrerexpress geprüft werden.
                          </p>
                          <p className="text-xs text-destructive font-medium mb-2">
                            Ohne nachgereichten Gewerbenachweis kann keine weitere Zusammenarbeit bzw. Auszahlung erfolgen.
                          </p>
                         <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded mb-3 space-y-1">
                           <p className="font-medium">📋 Erlaubte Formate: JPG/JPEG, PNG, PDF · Max. 5 MB pro Datei</p>
                           <p>📱 iPhone-Fotos (HEIC/HEIF) und große Fotos werden nach Möglichkeit automatisch als JPG aufbereitet</p>
                           <p>📷 Bitte gut lesbar, gerade, ohne Spiegelungen</p>
                           <p>✉️ Falls der Upload am Handy nicht klappt: Registrierung ohne Upload absenden und Dokument per E-Mail an {FALLBACK_EMAIL} nachreichen</p>
                           <p>🔒 Sicherheit: Dateien werden nicht öffentlich gespeichert; Zugriff nur über kurzlebige, signierte Links</p>
                         </div>
                         {renderUploadControls('gewerbeanmeldung', 'Datei wählen', 'Gewerbeanmeldung hochladen')}
                       </div>
                     </div>

                     <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                       <div className="flex flex-col items-center space-y-2">
                         <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
                          <h4 className="font-medium">Weitere Zertifikate</h4>
                           <p className="text-sm text-muted-foreground mb-2">
                             ADR-Schein, Fahrmischer-Qualifikation, etc. (Mehrere Dateien möglich)
                           </p>
                          <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded mb-3 space-y-1">
                            <p className="font-medium">📋 Erlaubte Formate: JPG/JPEG, PNG, PDF · Max. 5 MB pro Datei</p>
                            <p>📱 iPhone-Fotos (HEIC/HEIF) und große Fotos werden nach Möglichkeit automatisch als JPG aufbereitet</p>
                            <p>📷 Fotos bitte gut lesbar, gerade, ohne Spiegelungen</p>
                            <p>✉️ Falls der Upload am Handy nicht klappt: Nachreichung per E-Mail an {FALLBACK_EMAIL} möglich</p>
                            <p>🔒 Sicherheit: Dateien werden nicht öffentlich gespeichert; Zugriff nur über kurzlebige, signierte Links</p>
                          </div>
                          {renderUploadControls('zertifikate', 'Dateien wählen', 'Zertifikate hochladen')}
                       </div>
                     </div>

                     {/* File Validation Results */}
                     {generalFileErrors.length > 0 && (
                       <div role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm space-y-1">
                         <h5 className="font-semibold text-destructive mb-1">Hinweis zu hochgeladenen Dateien:</h5>
                         {generalFileErrors.map((error, index) => (
                           <p key={index} className="text-destructive">
                             {error}
                           </p>
                         ))}
                       </div>
                     )}
                         </>
                       );
                     })()}
                   </div>

                    <div>
                      <Label htmlFor="beschreibung">Beschreibung / Zusätzliche Informationen</Label>
                      <Textarea
                        id="beschreibung"
                        value={formData.beschreibung}
                        onChange={(e) => handleInputChange('beschreibung', e.target.value)}
                        rows={4}
                        placeholder="Beschreiben Sie Ihre Erfahrungen, besonderen Qualifikationen oder Präferenzen..."
                      />
                    </div>

                   {/* Einverständniserklärungen */}
                   <div className="space-y-3 border-t pt-6">
                     <div className="flex items-start space-x-2">
                       <Checkbox id="datenschutz" required checked={formData.datenschutz}
                         onCheckedChange={checked => handleInputChange('datenschutz', checked === true)} />
                        <Label htmlFor="datenschutz" className="text-sm leading-relaxed">
                          Ich habe die{" "}
                          <Link to="/datenschutz" className="text-primary underline decoration-primary/50 hover:decoration-primary">
                            Datenschutzerklärung
                          </Link>{" "}
                          zur Kenntnis genommen. *
                        </Label>
                     </div>
                     {validationErrors.datenschutz && (
                       <p className="text-sm text-destructive" role="alert">{validationErrors.datenschutz}</p>
                     )}

                       <div className="flex items-start space-x-2">
                         <Checkbox
                           id="gewerbenachweis_bestaetigt"
                           checked={formData.gewerbenachweis_bestaetigt}
                           onCheckedChange={(checked) => handleInputChange('gewerbenachweis_bestaetigt', checked === true)}
                           required
                         />
                          <Label htmlFor="gewerbenachweis_bestaetigt" className="text-sm leading-relaxed">
                            Ich bin selbstständiger Unternehmer mit Gewerbeanmeldung und reiche den Gewerbenachweis vor der Freischaltung ein. Die Freischaltung erfolgt ausschließlich manuell durch den Administrator nach Prüfung der Gewerbeanmeldung und der erforderlichen Fahrerunterlagen. Ohne Gewerbenachweis sind keine Auszahlung und keine weitere Zusammenarbeit möglich. *
                          </Label>
                        </div>
                        {validationErrors.gewerbenachweis_bestaetigt && (
                          <p id="gewerbenachweis-error" className="text-sm text-destructive mt-1" role="alert">{validationErrors.gewerbenachweis_bestaetigt}</p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {REGISTRATION_CONTRACT_NOTICE} Die Registrierung und die beiden Bestätigungen sind keine Annahme des Vermittlungsvertrags und keine Freischaltung.
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Die Anmeldung dient Ihrem Interesse an zukünftigen unverbindlichen Auftragsangeboten. Sie prüfen jedes Angebot eigenverantwortlich und entscheiden frei über Annahme oder Ablehnung.
                        </p>
                    </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={isLoading || isProcessingFiles}
                    aria-label="Registrierung abschließen"
                  >
                    {isLoading ? "Registrierung läuft..." : isProcessingFiles ? "Dateien werden geprüft..." : "Jetzt registrieren"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Leistungsbericht zum Herunterladen */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="text-xl">Leistungsbericht zum Herunterladen</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Formular für Fahrer, die von uns einen Auftrag erhalten haben (PDF, digital ausfüllbar).
                </p>
                <a
                  href="/downloads/Fahrerexpress-Leistungsbericht.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="Fahrerexpress-Leistungsbericht.pdf"
                  className={buttonVariants({ variant: "default" }) + " w-full sm:w-auto"}
                >
                  <FileText className="h-4 w-4 mr-2" aria-hidden="true" />
                  Leistungsbericht herunterladen (PDF)
                </a>
              </CardContent>
            </Card>

            {/* FAQ Section */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="text-xl">
                  Häufig gestellte Fragen zur Fahrer-Registrierung
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-b pb-4">
                    <h4 className="font-semibold mb-2">Wie werden Aufträge vermittelt?</h4>
                    <p className="text-sm text-muted-foreground">
                      Fahrerexpress vermittelt Aufträge ausschließlich an registrierte selbstständige Unternehmer. Zunächst wird geprüft, welche Unternehmer die objektiven Anforderungen des jeweiligen Auftrags erfüllen (z. B. erforderliche Führerscheinklasse, gesetzliche Qualifikationen und regionaler Einsatzbereich).
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Geeignete registrierte Unternehmer können entsprechend den objektiven Anforderungen des jeweiligen Auftrags ein Auftragsangebot erhalten.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Auch wenn ein Unternehmer Interesse an einem Auftragsangebot bekundet, besteht kein Anspruch auf die Vermittlung oder Erteilung des Auftrags. Je nach Auftrag können sich mehrere geeignete Unternehmer melden oder auch kein Unternehmer. Die weitere Vermittlung erfolgt anhand der objektiven Anforderungen des jeweiligen Auftrags sowie der tatsächlichen Verfügbarkeit der interessierten Unternehmer.
                    </p>
                  </div>
                  <div className="border-b pb-4">
                    <h4 className="font-semibold mb-2">Können sich Fahrer aus EU-Ländern registrieren?</h4>
                    <p className="text-sm text-muted-foreground">
                      Ja, Fahrer aus allen EU-Staaten und dem Europäischen Wirtschaftsraum (EWR) können sich bei uns registrieren. 
                      Die Fahrerlaubnis muss in Deutschland anerkannt sein oder entsprechend umgeschrieben werden.
                    </p>
                  </div>
                  <div className="border-b pb-4">
                    <h4 className="font-semibold mb-2">Wie schnell kann ich nach der Registrierung Aufträge erhalten?</h4>
                    <p className="text-sm text-muted-foreground">
                      Nach erfolgreicher Prüfung Ihrer Unterlagen können Sie für passende Auftragsangebote berücksichtigt werden.
                      Eine bestimmte Bearbeitungs- oder Einsatzzeit wird nicht zugesagt.
                    </p>
                  </div>
                  <div className="border-b pb-4">
                    <h4 className="font-semibold mb-2">Kann ich Auftragsangebote ablehnen?</h4>
                    <p className="text-sm text-muted-foreground">
                      Ja. Sie entscheiden bei jedem einzelnen Auftragsangebot selbst, ob Sie dieses annehmen oder ablehnen möchten. Die Registrierung verpflichtet Sie nicht zur Annahme zukünftiger Aufträge.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Muss ich ein Gewerbe anmelden?</h4>
                    <p className="text-sm text-muted-foreground">
                      Ja, für die selbstständige Tätigkeit als Kraftfahrer ist eine Gewerbeanmeldung erforderlich. 
                      Für steuerliche Fragen wenden Sie sich bitte an einen Steuerberater. Allgemeine organisatorische Hinweise zur Registrierung können wir geben.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
};

export default FahrerRegistrierung;