import type { FahrdienstSeite } from "../fahrdienstSeiten";

const seite: FahrdienstSeite = {
  pfad: "/fahrer-firmenfuhrpark",
  kurz: "Fahrer für den Firmenfuhrpark",
  teaser: "Für Industrie, Handel und Handwerk mit eigenem LKW: Vertretung, wenn der Stammfahrer fehlt.",
  title: "Fahrer für den Firmenfuhrpark | Fahrerexpress",
  description: "Eigener LKW, aber der Fahrer fehlt? Selbstständige Fahrer für den Werkverkehr in Industrie, Baustoffhandel, Getränke, Holz, Metall und Entsorgung.",
  "h1": "Fahrer für den eigenen Firmenfuhrpark – Vertretung bei Urlaub und Krankheit",
  einleitung: [
    "Viele Unternehmen sind keine Speditionen, betreiben aber einen oder wenige eigene LKW, um ihre Ware selbst auszuliefern oder Material zu holen. Fällt dort ein Fahrer aus, steht nicht nur das Fahrzeug, sondern oft die gesamte Auslieferung.",
    "Fahrerexpress vermittelt für diese Fälle selbstständige Fahrer, die für einen vereinbarten Zeitraum mit Ihrem Fahrzeug fahren.",
    "Diese Seite beschreibt den planbaren Einsatz im eigenen Werkverkehr, geordnet nach Branchen. Fällt Ihr Fahrer überraschend durch Krankheit oder Urlaub aus, führt die Seite Ersatzfahrer LKW am schnellsten zum Ziel."
  ],
  abschnitte: [
    {
      titel: "Branchen mit eigenem Fuhrpark",
      liste: [
        "Verzinkereien, Stahl- und Metallverarbeitung",
        "Baustoffhandel und Baustoffwerke",
        "Holzhandel, Sägewerke und Holzbau",
        "Getränkehersteller und Getränkefachgroßhandel",
        "Lebensmittelproduktion und Großhandel",
        "Entsorgung und Recycling",
        "Maschinen- und Anlagenbau"
      ]
    },
    {
      titel: "Wann Unternehmen einen Vertretungsfahrer anfragen",
      liste: [
        "Krankheit des Stammfahrers",
        "Urlaubszeit, wenn sich Abwesenheiten überschneiden",
        "saisonale Spitzen oder ein zusätzlicher Großauftrag",
        "Übergangszeit, bis eine offene Stelle wieder besetzt ist"
      ]
    },
    {
      titel: "Branchentypische Anforderungen in der Anfrage nennen",
      text: [
        "Im Werkverkehr gehört zur Tour meist mehr als das Fahren. Lange Stahlteile verlangen sichere Ladungssicherung, Getränke werden mit Hubwagen oder Ladebordwand zugestellt, Baustoffe mit dem Ladekran abgeladen, Lebensmittel unter Temperaturführung transportiert. Beschreiben Sie diese Tätigkeiten bitte im Feld für die Tätigkeitsbeschreibung, damit die Qualifikation des Fahrers dazu passt.",
        "Wenn für Ihr Fahrzeug Zusatznachweise nötig sind, etwa für Ladekran, Mitnahmestapler oder Gefahrgut, sollte das in der Anfrage stehen."
      ]
    }
  ],
  auftraggeber: [
    "eigenes Fahrzeug einschließlich Zulassung, Versicherung und Ausrüstung zur Ladungssicherung",
    "Tourenplanung und Lieferpapiere",
    "Einweisung in Fahrzeug, Ladehilfen und Kundenbesonderheiten",
    "Angabe der vorausgesetzten Zusatznachweise"
  ],
  faq: [
    {
      frage: "Wir sind keine Spedition. Können wir trotzdem anfragen?",
      antwort: "Ja. Die Vermittlung richtet sich an Unternehmen aller Branchen, die ein eigenes Fahrzeug betreiben und dafür zeitweise einen Fahrer benötigen."
    },
    {
      frage: "Was kostet ein Vertretungsfahrer?",
      antwort: "Es gelten die auf der Seite Preise & Ablauf genannten Tarife. Zusatzkosten wie An- und Abfahrt werden Ihnen vor einer verbindlichen Beauftragung mitgeteilt."
    },
    {
      frage: "Ist das Arbeitnehmerüberlassung?",
      antwort: "Nein. Fahrerexpress vermittelt selbstständige Unternehmer auf Dienst- oder Werkvertragsbasis und betreibt keine Arbeitnehmerüberlassung."
    }
  ],
  verwandt: [
    {
      pfad: "/ersatzfahrer-lkw",
      text: "Ersatzfahrer LKW"
    },
    {
      pfad: "/mietfahrer",
      text: "Mietfahrer"
    },
    {
      pfad: "/lkw-fahrer-kurzfristig",
      text: "LKW-Fahrer kurzfristig"
    }
  ]
};

export default seite;
