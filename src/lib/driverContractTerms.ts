// Vertragsbedingungen für die verbindliche Fahrerannahme (Webseite).
// WORTGLEICH zu supabase/functions/_shared/driver-contract-terms.ts halten (Test prüft Gleichheit).
// Keine Imports – Datei wird auch vom Frontend-Test gelesen.

export const DRIVER_CONTRACT_VERSION = "2026-12-11";

export const BINDING_CONSENT_TEXT =
  "Ich habe die oben dargestellten Auftragsdaten und Vertragsbedingungen vollständig gelesen und nehme den Auftrag zu diesen Bedingungen als selbstständiger Unternehmer verbindlich an.";

export type CommissionPct = 20 | 25;

export function normalizeCommissionPct(v: unknown): CommissionPct {
  return Number(v) === 25 ? 25 : 20;
}

export function buildDriverContractSections(commissionPct: CommissionPct): { title: string; paragraphs: string[] }[] {
  return [
    {
      title: "1. Vermittlungsprovision",
      paragraphs: [
        `Für diesen Auftrag beträgt die Vermittlungsprovision ${commissionPct} %. Maßgeblich ist der für diesen Auftrag ausgewiesene Satz.`,
        "Für Aufträge, die ab dem 10.12.2026, 19:37 Uhr (MEZ), bei Fahrerexpress eingehen, gilt genau ein Provisionssatz je Auftrag: im Tarif LKW-Fahrer CE (regulärer Tagespreis 349,00 € netto) 20 % – auch bei Buchung zum Wochenpreis von 1.645,00 € netto je 5 Einsatztage, bei längerer Einsatzdauer, für weitere Einsatztage und für Zuschläge; in allen anderen Tarifen 25 %. Für Aufträge, die vom 02.12.2026 bis dahin eingegangen sind, gilt unverändert je Netto-Tarifposition: bei einem Tarifpreis unter 450,00 € netto je Tarifeinheit 20 %, bei einem Tarifpreis ab 450,00 € netto je Tarifeinheit (Einsatztag oder Woche) sowie bei Sonderaufträgen 25 %. Für vor dem 02.12.2026 eingegangene Aufträge gilt unverändert: normale Aufträge 20 %, Sonderaufträge 25 %.",
        "Berechnungsgrundlage sind sämtliche vereinbarten Nettovergütungen aus der Fahrleistung, einschließlich Mehrstunden und einsatzbezogener Zuschläge.",
        "An- und Abfahrtskosten sind provisionsfrei.",
      ],
    },
    {
      title: "2. Zahlungsbedingungen",
      paragraphs: [
        "Die Auszahlung an den Fahrer erfolgt grundsätzlich nach Eingang der entsprechenden Zahlung des Bestellers bei Fahrerexpress.",
        "Bei längeren Aufträgen kann eine wöchentliche Abrechnung individuell vereinbart werden.",
        "Individuelle Vereinbarungen müssen ausdrücklich dokumentiert werden.",
      ],
    },
    {
      title: "3. Leistungsbericht",
      paragraphs: [
        "Jeder Fahrer muss mit seiner Rechnung den zugehörigen Leistungsbericht einreichen.",
        "Der Leistungsbericht muss vom Besteller unterschrieben und abgestempelt sein.",
        "Ohne ordnungsgemäßen Leistungsbericht erfolgt keine Zahlungsfreigabe.",
      ],
    },
    {
      title: "4. Geltende Bedingungen",
      paragraphs: [
        "Ergänzend gilt der vom Fahrer im persönlichen Zustimmungsverfahren angenommene Vermittlungsvertrag von Fahrerexpress in der jeweils angenommenen Fassung. Der Einsatz erfolgt als selbstständiger Unternehmer; es handelt sich nicht um Arbeitnehmerüberlassung.",
      ],
    },
  ];
}

export function buildDriverContractText(commissionPct: CommissionPct): string {
  return buildDriverContractSections(commissionPct)
    .map((s) => `${s.title}\n${s.paragraphs.join("\n")}`)
    .join("\n\n");
}
