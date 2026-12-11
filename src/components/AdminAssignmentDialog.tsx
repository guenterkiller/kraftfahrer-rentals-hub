import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { agreementNote, agreementErrors, resolvedPlace } from "@/lib/offerReadiness";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { loadAdminContact } from '@/lib/adminContact';
import { commissionPctForTarif, splitCommission } from '@/lib/driverOfferCommission';
import { buildDriverOfferView, fernfahrerBlockCents, fernfahrerRegularDays, gebuchteEinsatztage, fernfahrerStaffel, fernfahrerTarifError, FERNFAHRER_STAFFEL, gebuchteVerguetung, buchungTarifError, BUCHUNG_STAFFEL, BUCHUNG_TAGESSATZ } from '@/lib/driverOfferRemuneration';
import { sendAssignmentNotifications } from '@/lib/assignmentNotifications';
import { formatEuro } from '@/lib/kostenUebersicht';
import {
  automaticPaidUnits,
  calculateCeAssignmentRemuneration,
  parseAssignmentPeriod,
  manualUnitsRequired,
  fernfahrerAgreedDays,
  calendarDayCount,
} from '@/lib/adminAssignmentCalculation';

interface AdminAssignmentDialogProps {
  open: boolean;
  onClose: () => void;
  jobId: string;
  onAssignmentComplete: () => void;
}

export function AdminAssignmentDialog({ 
  open, 
  onClose, 
  jobId, 
  onAssignmentComplete 
}: AdminAssignmentDialogProps) {
  const [drivers, setDrivers] = useState<Array<{ id: string; vorname: string; nachname: string; email: string; status: string }>>([]);
  const [showOnlyApproved, setShowOnlyApproved] = useState(true);
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [rateType, setRateType] = useState<"hourly" | "daily" | "weekly">("hourly");
  const [rateValue, setRateValue] = useState("");
  const [billingPreset, setBillingPreset] = useState<string>("hourly_custom");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paidCount, setPaidCount] = useState("");
  const [deviatingDays, setDeviatingDays] = useState(false);
  const [note, setNote] = useState("");
  const [attachPdf, setAttachPdf] = useState(false);
  const [commissionPct, setCommissionPct] = useState<"20" | "25">("20");
  const [isAssigning, setIsAssigning] = useState(false);
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(false);
  
  // Customer contact data state
  const [jobData, setJobData] = useState<any>(null);
  const [cName, setCName] = useState("");
  const [contact, setContact] = useState("");
  const [street, setStreet] = useState("");
  const [house, setHouse] = useState("");
  const [postal, setPostal] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [einsatzort, setEinsatzort] = useState("");
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  
  const { toast } = useToast();

  // Load drivers and job data when dialog opens
  useEffect(() => {
    if (open) {
      setPaidCount("");
      setDeviatingDays(false);
      setStartDate("");
      setEndDate("");
      loadDrivers();
      loadJobData();
    }
  }, [open, jobId]);

  const loadJobData = async () => {
    try {
      // JWT sent automatically via Authorization header
      const { data, error } = await supabase.functions.invoke('admin-data-fetch', {
        body: { dataType: 'jobs' }
      });
      
      if (error) throw error;
      
      // Find the specific job from the response
      const job = data?.data?.find((j: any) => j.id === jobId);
      
      if (job) {
        console.log('🔍 Raw job data loaded:', {
          customer_name: job.customer_name,
          company: job.company,
          customer_email: job.customer_email,
          customer_phone: job.customer_phone
        });
        
        setJobData(job);
        // Provision automatisch nach Tarifart (serverseitig ebenso erzwungen).
        
        // Helper function to clean placeholder values
        const cleanValue = (value: string | null, fallback = "") => {
          if (!value || value === 'Bitte wählen' || value === 'Siehe Nachricht' || 
              value === 'nachzutragen' || value === 'Nachzutragen' ||
              value.trim() === '') {
            return fallback;
          }
          return value.trim();
        };
        
        const loadedContact = loadAdminContact(job);
        const cNameValue = cleanValue(loadedContact.company) || "";
        const contactValue = cleanValue(loadedContact.contact) || "";
        
        console.log('🔍 Processed values:', {
          cNameValue,
          contactValue,
          cleanedCustomerName: cleanValue(job.customer_name),
          cleanedCompany: cleanValue(job.company)
        });
        
        setCName(cNameValue);
        setContact(contactValue);
        setStreet(cleanValue(job.customer_street) || "");
        setHouse(cleanValue(job.customer_house_number) || "");
        setPostal(cleanValue(job.customer_postal_code) || "");
        setCity(cleanValue(job.customer_city) || "");
        setPhone(cleanValue(job.customer_phone) || "");
        setEmail(cleanValue(job.customer_email) || "");
        setEinsatzort(cleanValue(job.einsatzort) || "");

        const period = parseAssignmentPeriod(job.zeitraum);
        setStartDate(period.startDate);
        setEndDate(period.endDate);

        const presetByTarif: Record<string, { preset: string; type: "daily" | "weekly"; rate: string }> = {
          lkw_ce: { preset: "daily_349", type: "daily", rate: "349" },
          lkw_ce_woche: { preset: "weekly_1645", type: "weekly", rate: "1645" },
          fernfahrer: { preset: "daily_450", type: "daily", rate: "450" },
          baumaschine: { preset: "daily_489", type: "daily", rate: "489" },
          event: { preset: "daily_489", type: "daily", rate: "489" },
        };
        const preset = presetByTarif[String(job.tarif_type ?? "")];
        if (preset) {
          setBillingPreset(preset.preset);
          setRateType(preset.type);
          setRateValue(preset.rate);
        }
      }
    } catch (error) {
      console.error('Error loading job data:', error);
    }
  };

  const loadDrivers = async () => {
    setIsLoadingDrivers(true);
    try {
      // JWT sent automatically via Authorization header
      const { data, error } = await supabase.functions.invoke('admin-data-fetch', {
        body: { dataType: 'fahrer' }
      });
      
      if (error) {
        console.error("❌ Error loading drivers:", error);
        toast({
          title: "Fehler beim Laden der Fahrer",
          description: error.message,
          variant: "destructive"
        });
        return;
      }
      
      console.log("✅ Drivers loaded successfully:", data?.data?.length || 0);
      setDrivers((data?.data as any[]) || []);
      
    } catch (error) {
      console.error("❌ Unexpected error loading drivers:", error);
      toast({
        title: "Unerwarteter Fehler",
        description: "Fahrer konnten nicht geladen werden.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingDrivers(false);
    }
  };

  // Filter drivers based on toggle
  const filteredDrivers = showOnlyApproved 
    ? drivers.filter(d => d.status === 'active' || d.status === 'approved')
    : drivers;

  // Validation logic
  const postalOk = /^\d{5}$/.test(postal);
  const hasContactWay = (phone?.trim()?.length || 0) > 0 || (email?.trim()?.length || 0) > 0;
  const customerAddressComplete = street && house && postalOk && city;
  
  // Check if we have meaningful data (not placeholders)
  const hasValidCompanyName = cName && cName !== 'Bitte wählen' && cName.trim() !== '';
  const hasValidContact = contact && contact !== 'Bitte wählen' && contact.trim() !== '';
  
  console.log('🔍 Validation check:', {
    cName, 
    contact, 
    hasValidCompanyName, 
    hasValidContact, 
    customerAddressComplete, 
    hasContactWay
  });
  
  const allDataComplete = customerAddressComplete && hasValidCompanyName && hasValidContact && hasContactWay;

  const saveContactIfNeeded = async () => {
    console.log('🔍 saveContactIfNeeded called, allDataComplete:', allDataComplete);
    await saveContactData();
  };

  const saveContactData = async () => {
    try {
      console.log('🔍 Saving contact data via edge function:', {
        jobId,
        cName,
        contact,
        street,
        house,
        postal,
        city,
        phone,
        email,
      });
      
      // JWT sent automatically via Authorization header
      const { data, error } = await supabase.functions.invoke('admin-update-contact', {
        body: {
          jobId: jobId,
          cName: cName,
          contact: contact,
          street: street,
          house: house,
          postal: postal,
          city: city,
          phone: phone,
          contactEmail: email,
          einsatzort: einsatzort,
        }
      });

      if (error) throw error;
      if (!data?.success) throw new Error('Failed to update contact data');
      
      setLastSaved(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
      
    } catch (error: any) {
      console.error('Error saving contact data:', error);
      throw error;
    }
  };

  const isCeWeeklyTarif = jobData?.tarif_type === "lkw_ce_woche";
  // Neue Buchungen mit Tagesauswahl (CE-Tag, CE-Woche, Baumaschine): Kundentarif für genau die gebuchten Tage inkl. Zuschlägen; individueller Satz bleibt möglich.
  const buchungTagessatz = BUCHUNG_TAGESSATZ[String(jobData?.tarif_type ?? "")];
  const buchungKandidat = startDate && endDate
    ? gebuchteVerguetung(jobData, { start_date: `${startDate}T00:00:00.000Z`, end_date: `${endDate}T00:00:00.000Z` })
    : null;
  const buchung = buchungKandidat && (isCeWeeklyTarif || (rateType === "daily" && Number(rateValue) === buchungTagessatz)) ? buchungKandidat : null;
  const ceCalculation = isCeWeeklyTarif && !buchung ? calculateCeAssignmentRemuneration(startDate, endDate, jobData?.created_at) : null;
  const isFernfahrerTarif = jobData?.tarif_type === "fernfahrer";
  // Fernfahrerauftrag: allein der gebuchte Tarif (450 € je Einsatztag, Staffel je 5 Einsatztage); keine freie Einheit, kein freier Satz.
  const effectiveRateType = buchung ? "daily" : isCeWeeklyTarif ? (ceCalculation?.rateType ?? "weekly") : isFernfahrerTarif ? "daily" : rateType;
  const effectiveRateValue = buchung ? String(buchungTagessatz) : isCeWeeklyTarif ? (ceCalculation ? String(ceCalculation.rateValue) : "") : isFernfahrerTarif ? "450" : rateValue;
  // Neue Buchungen: die vom Kunden im Buchungskalender gewählten Tage sind maßgeblich (Bestandsaufträge: null).
  const bookedDays = startDate && endDate
    ? gebuchteEinsatztage(jobData, { start_date: `${startDate}T00:00:00.000Z`, end_date: `${endDate}T00:00:00.000Z` })?.length ?? null
    : null;
  const automaticUnits = automaticPaidUnits(jobData?.tarif_type, effectiveRateType, startDate, endDate, bookedDays);
  const unitsManual = manualUnitsRequired(jobData?.tarif_type, effectiveRateType);
  // Fernfahrer: Einsatztage automatisch aus dem gebuchten Zeitraum (Mo–Fr ohne gesetzliche Feiertage); abweichende Zahl nur mit ausdrücklicher Bestätigung.
  const fernfahrerDays = isFernfahrerTarif ? fernfahrerAgreedDays(startDate, endDate, { active: deviatingDays, value: paidCount }, bookedDays) : null;
  const effectivePaidUnits = buchung ? buchung.tage.length : fernfahrerDays ? fernfahrerDays.units : unitsManual ? (paidCount.trim() ? Number(paidCount) : Number.NaN) : (automaticUnits ?? Number.NaN);
  const periodCalendarDays = calendarDayCount(startDate, endDate);
  const fernfahrerRegular = isFernfahrerTarif && startDate && endDate
    ? fernfahrerRegularDays({ start_date: `${startDate}T00:00:00.000Z`, end_date: `${endDate}T00:00:00.000Z` }, jobData)
    : null;
  const rateCents = Number.isFinite(Number(effectiveRateValue)) && Number(effectiveRateValue) > 0
    ? Math.round(Number(effectiveRateValue) * 100)
    : null;
  const grossCents = rateCents !== null && Number.isFinite(effectivePaidUnits) && effectivePaidUnits > 0
    ? Math.round(rateCents * effectivePaidUnits)
    : null;
  // Satz automatisch je Tarifposition (ab 450,00 € netto je Einheit 25 %, darunter 20 %; Altaufträge unverändert); serverseitig ebenso erzwungen.
  const autoCommissionPct = buchung ? buchung.pct : commissionPctForTarif(jobData?.tarif_type, effectiveRateValue, jobData?.created_at);
  const selectedCommissionPct = autoCommissionPct ?? Number(commissionPct);
  const staffel = isFernfahrerTarif ? fernfahrerStaffel(effectivePaidUnits, selectedCommissionPct, fernfahrerBlockCents(jobData)) : null;
  const totalNetCents = buchung ? buchung.driverCents : staffel ? staffel.driverCents : grossCents !== null ? splitCommission(grossCents, selectedCommissionPct).driverCents : null;
  const unitNetCents = rateCents !== null ? splitCommission(rateCents, selectedCommissionPct).driverCents : null;

  const previewJob = {
    ...(jobData ?? {}), einsatzort, company: cName, customer_name: contact,
    customer_street: street, customer_house_number: house, customer_postal_code: postal, customer_city: city,
  };
  const assignmentPlace = resolvedPlace(previewJob, { admin_note: note });
  const previewAssignment = {
    rate_type: effectiveRateType,
    rate_value: Number(effectiveRateValue),
    start_date: startDate ? `${startDate}T00:00:00.000Z` : null,
    end_date: endDate ? `${endDate}T00:00:00.000Z` : null,
    admin_note: agreementNote(note, {
      rate: Number(effectiveRateValue),
      unit: effectiveRateType,
      units: effectivePaidUnits,
      place: assignmentPlace?.place ?? "",
      remunerationConfirmed: true,
      placeConfirmed: assignmentPlace !== null,
      ...(buchung ? { staffel: BUCHUNG_STAFFEL } : {}),
      ...(isFernfahrerTarif ? { staffel: FERNFAHRER_STAFFEL, ...(fernfahrerDays?.deviating ? { tageAbweichendBestaetigt: true } : {}) } : {}),
    }),
  };
  const offerView = buildDriverOfferView(previewJob, previewAssignment);
  const tarifError = fernfahrerTarifError(previewJob, previewAssignment) ?? buchungTarifError(previewJob, previewAssignment);
  const offerErrors = [...new Set([...(tarifError ? [tarifError] : []), ...agreementErrors(previewJob, previewAssignment), ...offerView.missing])];
  const visibleOfferErrors = ceCalculation
    ? offerErrors.filter((issue) => issue !== 'Vergütete Einheiten (Tage/Wochen/Stunden) nicht eindeutig bestimmbar')
    : offerErrors;
  const functionError = async (error: any, fallback: string) => {
    if (error instanceof FunctionsHttpError) {
      const details = await error.context.json().catch(() => null);
      return details?.error || details?.message || fallback;
    }
    return error?.message || fallback;
  };

  const handleAssignAndSend = async () => {
    if (offerErrors.length) {
      toast({ title: "Versand gesperrt", description: offerErrors.join(" "), variant: "destructive" });
      return;
    }
    if (!selectedDriverId || !effectiveRateValue) {
      toast({
        title: "Eingabefehler",
        description: "Bitte wählen Sie einen Fahrer und einen gültigen Einsatzzeitraum.",
        variant: "destructive"
      });
      return;
    }

    if (!allDataComplete) {
      toast({
        title: "Daten unvollständig",
        description: "Bitte Auftraggeber-Daten vollständig eintragen (Straße, Nr., PLZ (5-stellig), Ort sowie Ansprechpartner und mind. Telefon oder E-Mail).",
        variant: "destructive"
      });
      return;
    }

    // Einsatzzeitraum: nur Kalenderdatum, keine Uhrzeit (Abstimmung Besteller/Fahrer).
    // Gespeichert als UTC-Tagesbeginn, wie bisheriger Altbestand ohne Uhrzeit.
    const dateRe = /^\d{4}-\d{2}-\d{2}$/;
    const startIso = startDate && dateRe.test(startDate) ? `${startDate}T00:00:00.000Z` : null;
    const endIso = endDate && dateRe.test(endDate) ? `${endDate}T00:00:00.000Z` : null;
    if ((startDate && !startIso) || (endDate && !endIso)) {
      toast({ title: "Eingabefehler", description: "Bitte Einsatzbeginn und -ende jeweils als Datum angeben.", variant: "destructive" });
      return;
    }
    if (startIso && endIso && endIso < startIso) {
      toast({ title: "Eingabefehler", description: "Das Einsatzende darf nicht vor dem Einsatzbeginn liegen.", variant: "destructive" });
      return;
    }

    setIsAssigning(true);
    
    try {
      // JWT sent automatically via Authorization header - no need for localStorage email check

      // Always save contact data before assignment to ensure fresh data
      await saveContactData();
      toast({
        title: "Daten gespeichert",
        description: "Auftraggeber-Daten wurden erfolgreich aktualisiert.",
      });

      // 1) Zuweisen über Edge Function (JWT sent automatically)
      const { data: assignResult, error: assignError } = await supabase.functions.invoke('admin-assign-driver', {
        body: {
          jobId: jobId,
          driverId: selectedDriverId,
          rateType: effectiveRateType,
          rateValue: parseFloat(effectiveRateValue),
          commissionPct: selectedCommissionPct,
          startDate: startIso,
          endDate: endIso,
          timesEntered: false,
          note: previewAssignment.admin_note
        }
      });
      
      if (assignError || !assignResult?.success) {
        throw new Error(await functionError(assignError, assignResult?.error || 'Zuweisung fehlgeschlagen'));
      }

      const assignmentId = assignResult.assignmentId;
      console.log('✅ Assignment created with ID:', assignmentId);

      // admin-assign-driver löst die Kundenbestätigung bereits serverseitig aus.
      // Dieser Aufruf ist idempotent und dient als Wiederholung nach einem Versandfehler.
      // Kein Warten auf eine Fahrerannahme; Fahrerangebot und Kundenmail blockieren sich nicht.
      const notifications = await sendAssignmentNotifications({
        confirmAdminAssignment: async () => {
          const { error } = await supabase.rpc("admin_confirm_assignment", { _assignment_id: assignmentId });
          if (error) throw error;
        },
        sendCustomerConfirmation: async () => {
          const { data, error } = await supabase.functions.invoke('send-customer-assignment-notice', {
            body: { assignment_id: assignmentId }
          });
          if (error) throw new Error(await functionError(error, 'Kunden-Einsatzbestätigung nicht versendet'));
          if (data?.success !== true) throw new Error(data?.error || 'Kunden-Einsatzbestätigung nicht bestätigt');
        },
        sendDriverOffer: async () => {
          const { data, error } = await supabase.functions.invoke('send-driver-confirmation', {
            body: { assignment_id: assignmentId, mode: attachPdf ? 'both' : 'inline' }
          });
          if (error) throw new Error(await functionError(error, 'Fahrerangebot nicht versendet'));
          if (data?.ok !== true || data?.skipped) throw new Error(data?.message || 'Kein neuer Fahrer-Versand bestätigt');
        },
      });

      if (notifications.customerConfirmation === 'sent' && notifications.driverOffer === 'sent') {
        toast({
          title: "Fahrer verbindlich zugewiesen",
          description: "Einsatzbestätigung an den Kunden und Fahrerangebot versendet.",
        });
      } else {
        toast({
          title: "Zuweisung gespeichert – Versand prüfen",
          description: notifications.errors.join(' · '),
          variant: "destructive",
        });
      }

      // Reset form
      setSelectedDriverId("");
      setRateType("hourly");
      setRateValue("");
      setBillingPreset("hourly_custom");
      setStartDate("");
      setEndDate("");
      setNote("");
      setAttachPdf(false);
      
      onAssignmentComplete();
      onClose();
      
    } catch (error) {
      console.error('Assignment error:', error);
      
      // Handle unique constraint violation: same driver already on this job
      const msg = String(error?.message || '');
      if (
        (error.code === '23505' && msg.includes('job_assignments_job_id_driver_id_key')) ||
        msg.includes('driver already assigned to this job') ||
        msg.includes('Dieser Fahrer ist diesem Auftrag bereits zugewiesen')
      ) {
        toast({
          title: "Fahrer bereits zugewiesen",
          description: "Dieser Fahrer ist diesem Auftrag bereits zugewiesen. Bitte einen anderen Fahrer wählen.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Zuweisungsfehler",
          description: error.message || "Fehler bei der Zuweisung.",
          variant: "destructive"
        });
      }
    } finally {
      setIsAssigning(false);
    }
  };


  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Fahrer zuweisen</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Customer Data Section - Always show */}
          <div className="p-4 border border-gray-200 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium text-gray-800">Auftraggeber-Daten</h3>
              {lastSaved && (
                <span className="text-sm text-green-600">Gespeichert • zuletzt um {lastSaved}</span>
              )}
            </div>
              <p className="mb-3 text-sm">Auftraggeber: <strong>{cName || contact || "Noch nicht erfasst"}</strong></p>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label htmlFor="cname" className="text-sm">Firma/Name *</Label>
                  <Input
                    id="cname"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="Firma oder Vollname"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="contact" className="text-sm">Ansprechpartner *</Label>
                  <Input
                    id="contact"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Name der Kontaktperson"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label htmlFor="street" className="text-sm">Straße *</Label>
                  <Input
                    id="street"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Musterstraße"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="house" className="text-sm">Hausnummer *</Label>
                  <Input
                    id="house"
                    value={house}
                    onChange={(e) => setHouse(e.target.value)}
                    placeholder="123"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label htmlFor="postal" className="text-sm">PLZ *</Label>
                  <Input
                    id="postal"
                    value={postal}
                    onChange={(e) => setPostal(e.target.value)}
                    placeholder="12345"
                    pattern="[0-9]{5}"
                    maxLength={5}
                    className={`mt-1 ${!postalOk && postal ? 'border-red-300' : ''}`}
                  />
                  {postal && !postalOk && (
                    <p className="text-xs text-red-600 mt-1">PLZ muss 5-stellig sein</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="city" className="text-sm">Ort *</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Musterstadt"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="phone" className="text-sm">Telefon</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+49 123 456789"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-sm">E-Mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kontakt@firma.de"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="einsatzort" className="text-sm">Tatsächliche Einsatzanschrift / Treffpunkt</Label>
                <Input
                  id="einsatzort"
                  value={einsatzort}
                  onChange={(e) => setEinsatzort(e.target.value)}
                  placeholder="Arbeitsort oder Treffpunkt eingeben"
                  className="mt-1"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Einsatz-/Treffpunkt für die Zuweisung:{" "}
                  <strong data-testid="assignment-place">{assignmentPlace ? assignmentPlace.place : "nicht bestimmbar – vollständige Auftraggeberanschrift fehlt"}</strong>
                  {assignmentPlace?.source === "customer" && " (vollständige Auftraggeberanschrift)"}
                  {assignmentPlace?.source === "note" && " (abweichender Treffpunkt aus der Notiz)"}
                  . Abweichenden Treffpunkt bitte in der Notiz als eigene Zeile eintragen, beginnend mit „Treffpunkt:“ und mit Straße/Hausnummer oder Tor/Ladepunkt und Ort. Sonstige Notizen ändern den Ort nicht.
                </p>
              </div>
              
              {!hasContactWay && (
                <p className="text-sm text-red-600 mt-2">
                  Mindestens Telefon oder E-Mail muss angegeben werden.
                </p>
              )}
            </div>

          {/* Driver Filter Toggle */}
          <div className="flex items-center space-x-2 p-3 bg-muted rounded-lg">
            <Switch
              id="show-approved"
              checked={showOnlyApproved}
              onCheckedChange={setShowOnlyApproved}
            />
            <Label htmlFor="show-approved" className="text-sm">
              Nur freigeschaltete Fahrer anzeigen ({filteredDrivers.length} von {drivers.length})
            </Label>
          </div>

          <div>
            <Label>Fahrer auswählen</Label>
            {isLoadingDrivers ? (
              <div className="p-3 text-center text-muted-foreground">
                Lade Fahrer...
              </div>
            ) : filteredDrivers.length === 0 ? (
              <div className="space-y-3">
                <div className="p-3 text-center text-muted-foreground border rounded">
                  {drivers.length === 0 
                    ? "Keine Fahrer gefunden. Bitte zuerst Fahrer anlegen."
                    : "Keine freigeschalteten Fahrer. Filter ausschalten oder Fahrer genehmigen."
                  }
                </div>
                {drivers.length > 0 && showOnlyApproved && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowOnlyApproved(false)}
                    className="w-full"
                  >
                    Alle Fahrer anzeigen
                  </Button>
                )}
              </div>
            ) : (
              <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                <SelectTrigger>
                  <SelectValue placeholder="Fahrer wählen..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredDrivers.map(driver => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.vorname} {driver.nachname} ({driver.email}) - {driver.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {isCeWeeklyTarif ? (
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
              <p className="font-medium">CE-Vergütung automatisch aus Tarif und Einsatzdaten</p>
              <p className="mt-1 text-xs text-muted-foreground">Volle Mo–Fr-Wochen und reguläre Resttage werden ohne manuelle Wochenangabe berechnet. Der Fahrer-Nettobetrag erscheint unten.</p>
            </div>
          ) : isFernfahrerTarif ? (
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm" data-testid="fernfahrer-tarif">
              <p className="font-medium">Gebuchter Tarif des Kunden: Fernfahrer-Pauschale</p>
              <p className="mt-1">450,00 € netto je Einsatztag · {formatEuro(fernfahrerBlockCents(jobData) / 100)} netto je 5 abrechenbare Einsatztage</p>
              <p className="mt-1 text-xs text-muted-foreground">Der Tarif ist durch die Kundenanfrage festgelegt und hier nicht änderbar. Die abrechenbaren Einsatztage werden unten automatisch aus dem gebuchten Zeitraum berechnet (Montag–Freitag ohne gesetzliche Feiertage).</p>
            </div>
          ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Abrechnungseinheit (pro Stunde / Tag / Woche)</Label>
              <Select
                value={billingPreset}
                onValueChange={(value) => {
                  setBillingPreset(value);
                  setPaidCount("");
                  switch (value) {
                    case "hourly_custom":
                      setRateType("hourly");
                      setRateValue("");
                      break;
                    case "daily_349":
                      setRateType("daily");
                      setRateValue("349");
                      break;
                    case "daily_450":
                      setRateType("daily");
                      setRateValue("450");
                      break;
                    case "daily_489":
                      setRateType("daily");
                      setRateValue("489");
                      break;
                    case "daily_custom":
                      setRateType("daily");
                      setRateValue("");
                      break;
                    case "weekly_1645":
                      setRateType("weekly");
                      setRateValue("1645");
                      break;
                    case "weekly_custom":
                      setRateType("weekly");
                      setRateValue("");
                      break;
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Abrechnungsart wählen..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly_custom">Stundensatz (individuell)</SelectItem>
                  <SelectItem value="daily_349">Tagessatz – LKW-Fahrer CE – 349,00 €</SelectItem>
                  <SelectItem value="daily_450">Tagessatz – nur Fernverkehr (Tarif Fernfahrer) – 450,00 € vor Provision</SelectItem>
                  <SelectItem value="daily_489">Tagessatz – Baumaschinenführer / Fahrmischerfahrer / Event-Tourneepauschale – 489,00 €</SelectItem>
                  <SelectItem value="daily_custom">Tagessatz (individuell)</SelectItem>
                  <SelectItem value="weekly_1645">Wochenpreis – LKW-Fahrer CE – 1.645,00 € (5 Einsatztage)</SelectItem>
                  <SelectItem value="weekly_custom">Wochenpreis (individuell)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="driver-rate">Vergütungsgrundlage netto vor Provision (€ {rateType === "daily" ? "je Einsatztag" : rateType === "weekly" ? "je Woche" : "je Stunde"})</Label>
              <Input
                type="number"
                value={rateValue}
                onChange={(e) => setRateValue(e.target.value)}
                placeholder={rateType === "daily" ? "349.00" : rateType === "weekly" ? "1645.00" : "25.00"}
                step="0.01"
                min="0"
                id="driver-rate"
              />
              <p className="mt-1 text-xs text-muted-foreground">Der Fahrer-Nettobetrag nach einmaligem Provisionsabzug wird unten ausgewiesen.</p>
            </div>
          </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Einsatzbeginn (Datum)</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <Label>Einsatzende (Datum)</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>{jobData?.tarif_type === "event" ? "Agenturprovision Fahrerexpress" : "Vermittlungsprovision"}</Label>
            <Select disabled={autoCommissionPct !== null} value={String(selectedCommissionPct)} onValueChange={(v) => setCommissionPct(v as "20" | "25")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="20">20 % – Tarif LKW-Fahrer CE (Tagespreis 349,00 € und Wochenpreis 1.645,00 €)</SelectItem>
                <SelectItem value="25">{jobData?.tarif_type === "event" ? "Agenturprovision Fahrerexpress (25 %) – Event-Tourneepauschale" : "25 % – alle anderen Tarife (Fernfahrer, Baumaschinen/Spezialfahrzeuge, Überführung, Sonderauftrag)"}</SelectItem>
              </SelectContent>
            </Select>
            <p className="mt-1 text-xs text-muted-foreground">
              {autoCommissionPct !== null
                ? "Automatisch festgelegt, ein Satz je Auftrag: LKW-Fahrer CE Tagestarif und CE-Wochenpreis 20 % (alle Positionen einschließlich Zuschlägen), alle anderen Tarife 25 % (Fernfahrer, Spezialfahrzeuge/Baumaschinen, Event, Überführung); früher eingegangene Aufträge unverändert. "
                : ""}Wird dem Fahrer im Vertragstext zur verbindlichen Annahme angezeigt.
            </p>
          </div>

          {isFernfahrerTarif && (
            <div className="space-y-2 rounded-md border border-border p-3 text-sm" data-testid="fernfahrer-days">
              <p className="font-medium">Abrechenbare Einsatztage aus dem gebuchten Zeitraum</p>
              {fernfahrerRegular ? (
                <p>
                  {fernfahrerRegular.calendarDays} Kalendertage, davon <strong data-testid="fernfahrer-regular-days">{fernfahrerRegular.days}</strong> {fernfahrerRegular.gebucht ? 'vom Auftraggeber im Buchungskalender gewählte Einsatztage.' : 'reguläre Einsatztage (Montag–Freitag ohne gesetzliche Feiertage).'}
                  {fernfahrerRegular.holidays.length > 0 && ` Nicht gezählt: ${fernfahrerRegular.holidays.join(", ")}.`}
                </p>
              ) : (
                <p className="text-muted-foreground">Bitte Einsatzbeginn und Einsatzende wählen.</p>
              )}
              <p className={fernfahrerRegular?.gebucht ? "hidden" : "text-xs text-muted-foreground"}>
                Samstage, Sonntage und Feiertage werden nie automatisch vergütet. Berücksichtigt sind die bundesweiten gesetzlichen Feiertage; ein zusätzlicher regionaler Feiertag am Einsatzort wird nicht automatisch erkannt – bitte prüfen und gegebenenfalls unten die abweichende Zahl bestätigen.
              </p>
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-1" checked={deviatingDays} onChange={(e) => { setDeviatingDays(e.target.checked); if (!e.target.checked) setPaidCount(""); }} data-testid="fernfahrer-deviating" />
                <span>Abweichende Zahl ist ausdrücklich mit dem Auftraggeber vereinbart (z. B. zusätzlich bestellte Wochenend- oder Feiertagseinsätze, regionaler Feiertag)</span>
              </label>
              {deviatingDays && (
                <div className="space-y-1">
                  <Label htmlFor="paid-units">Ausdrücklich vereinbarte abrechenbare Einsatztage insgesamt *</Label>
                  <Input id="paid-units" type="number" min="1" max={periodCalendarDays ?? undefined} step="1" value={paidCount} onChange={(e) => setPaidCount(e.target.value)} />
                  <p className="text-xs text-muted-foreground">Höchstens {periodCalendarDays ?? "–"} (Kalendertage des Zeitraums). Die Bestätigung wird mit der Vereinbarung gespeichert.</p>
                </div>
              )}
            </div>
          )}

          {unitsManual && (
            <div className="space-y-2">
              <Label htmlFor="paid-units">Vergütete Stunden *</Label>
              <Input id="paid-units" type="number" min="0" step="0.25" value={paidCount} onChange={(e) => setPaidCount(e.target.value)} />
            </div>
          )}

          <div className="rounded-md border border-border bg-muted/40 p-3 text-sm space-y-2" aria-live="polite" data-testid="driver-net-preview">
            <p className="font-semibold">Fahrer-Nettovergütung nach einmaligem Provisionsabzug</p>
            {buchung ? (
              <div data-testid="buchung-verguetung" className="space-y-2">
                <p><span className="text-muted-foreground">Vom Auftraggeber im Buchungskalender gebuchte Einsatztage:</span> <strong data-testid="paid-units-shown">{buchung.tage.length}</strong></p>
                <ul className="list-disc pl-5">{buchung.positionen.map((p) => <li key={p.label}>{p.label}: {formatEuro(p.betrag)}</li>)}</ul>
                <p><span className="text-muted-foreground">Auftragswert netto nach gebuchtem Tarif:</span> {formatEuro(buchung.grossCents / 100)}</p>
                <p><span className="text-muted-foreground">Vermittlungsprovision {buchung.pctLabel}:</span> − {formatEuro(buchung.commissionCents / 100)}{buchung.anteile.length > 1 && ` (${buchung.anteile.map((x) => `${x.pct} % auf ${formatEuro(x.grossCents / 100)} = ${formatEuro(x.commissionCents / 100)}`).join("; ")})`}</p>
                <p className="text-base"><span className="text-muted-foreground">Gesamtes Fahrerhonorar netto für die gebuchten Einsatztage:</span> <strong data-testid="total-net">{formatEuro(buchung.driverCents / 100)}</strong></p>
              </div>
            ) : ceCalculation ? (
              <>
                <p><span className="text-muted-foreground">Reguläre Mo–Fr-Einsatztage:</span> <strong data-testid="regular-days">{ceCalculation.regularDays}</strong></p>
                <p><span className="text-muted-foreground">Fahrer-Netto je volle Mo–Fr-Woche:</span> <strong data-testid="weekly-net">{formatEuro(ceCalculation.weeklyNetCents / 100)}</strong></p>
                <p><span className="text-muted-foreground">Fahrer-Netto je regulärem Mo–Fr-Einsatztag:</span> <strong>{formatEuro(ceCalculation.dailyNetCents / 100)}</strong></p>
                <p className="text-xs text-muted-foreground">Berechnung: {ceCalculation.paidUnits} × {formatEuro(ceCalculation.rateValue)} vor Provision − {selectedCommissionPct} % = {formatEuro(ceCalculation.totalNetCents / 100)}</p>
                <p className="text-base"><span className="text-muted-foreground">Gesamtes Fahrerhonorar netto:</span> <strong data-testid="total-net">{formatEuro(ceCalculation.totalNetCents / 100)}</strong></p>
              </>
            ) : staffel ? (
              <>
                <p><span className="text-muted-foreground">{fernfahrerDays?.deviating ? "Ausdrücklich vereinbarte abrechenbare Einsatztage" : fernfahrerRegular?.gebucht ? "Vom Auftraggeber gebuchte Einsatztage" : "Abrechenbare Einsatztage (Mo–Fr ohne Feiertage)"}:</span> <strong data-testid="paid-units-shown">{staffel.days}</strong>{staffel.blocks > 0 && ` (${staffel.breakdown})`}</p>
                <p><span className="text-muted-foreground">Auftragswert netto nach gebuchtem Tarif:</span> <span data-testid="staffel-formula">{staffel.formula}</span></p>
                <p><span className="text-muted-foreground">Vermittlungsprovision {staffel.pct} % (einmal auf den Gesamtbetrag):</span> <span data-testid="staffel-commission">− {formatEuro(staffel.commissionCents / 100)}</span></p>
                <p className="text-base"><span className="text-muted-foreground">Gesamtes Fahrerhonorar netto für den vereinbarten Einsatz:</span> <strong data-testid="total-net">{formatEuro(staffel.driverCents / 100)}</strong></p>
              </>
            ) : totalNetCents !== null && unitNetCents !== null ? (
              <>
                <p><span className="text-muted-foreground">Vergütete Einheiten:</span> <strong data-testid="paid-units-shown">{effectivePaidUnits}</strong> {effectiveRateType === "daily" ? "Einsatztage" : effectiveRateType === "weekly" ? (isFernfahrerTarif ? "Wochen (je 5 abrechenbare Einsatztage)" : "Wochen") : "Stunden"}</p>
                <p><span className="text-muted-foreground">Fahrer-Netto je Einheit:</span> {formatEuro(unitNetCents / 100)}</p>
                <p className="text-xs text-muted-foreground">Berechnung: {effectivePaidUnits} × {formatEuro(Number(effectiveRateValue))} vor Provision − {selectedCommissionPct} % = {formatEuro(totalNetCents / 100)}</p>
                <p className="text-base"><span className="text-muted-foreground">Gesamtes Fahrerhonorar netto:</span> <strong data-testid="total-net">{formatEuro(totalNetCents / 100)}</strong></p>
              </>
            ) : (
              <p className="text-muted-foreground">Bitte Fahrer, Tarif und gültigen Einsatzzeitraum auswählen.</p>
            )}
            <p className="text-xs text-muted-foreground">{buchung ? "Einschließlich der Zuschläge für einzeln gebuchte Samstage, Sonntage und Feiertage laut Kundenbuchung." : "Ohne zusätzliche gesondert vereinbarte Zuschläge."} Mit dem Zuweisen bestätigen Sie die ausgewiesene Vergütungsgrundlage, Einheit und Anzahl.</p>
            {visibleOfferErrors.length > 0 && <div role="alert" className="text-destructive"><p className="font-semibold">Bestehende Prüfung sperrt die Zuweisung:</p><ul className="list-disc pl-5">{visibleOfferErrors.map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
            <p className="text-xs text-muted-foreground">Bereits versendete oder angenommene Angebote bleiben unverändert.</p>
          </div>

          <div>
            <Label>Notiz (optional)</Label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Zusätzliche Informationen..."
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="attach-pdf"
              checked={attachPdf}
              onCheckedChange={setAttachPdf}
            />
            <Label htmlFor="attach-pdf">PDF als Anhang senden (sonst nur Link)</Label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Abbrechen
            </Button>
            <Button 
              onClick={handleAssignAndSend} 
              disabled={isAssigning || !selectedDriverId || offerErrors.length > 0 || filteredDrivers.length === 0 || !allDataComplete}
              className="flex-1"
            >
              {isAssigning ? "Zuweisen..." : "Zuweisen & Bestätigung senden"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}