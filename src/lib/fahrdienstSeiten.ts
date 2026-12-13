// Inhalte der ergänzenden Leistungsseiten (Fahrerarten und Branchen).
// Reine Informationsseiten: keine Preise, keine Formularlogik – Anfrage läuft über das bestehende Buchungsformular.

export const FAHRDIENST_UEBERSICHT = "/fahrdienstleistungen-fuer-unternehmen";

export interface FahrdienstAbschnitt {
  titel: string;
  id?: string; // Sprungmarke für die Übersicht
  bild?: { alt: string; src: string; srcSet: string }; // 1024 px sowie 480/768/1024 px
  text?: string[];
  liste?: string[];
}

export interface FahrdienstSeite {
  pfad: string;
  kurz: string; // Linktext in Übersicht und Querverweisen
  teaser: string; // ein Satz für die Übersicht
  title: string;
  description: string;
  h1: string;
  einleitung: string[];
  abschnitte: FahrdienstAbschnitt[];
  auftraggeber: string[]; // was der Auftraggeber stellt bzw. klärt
  auftraggeberTitel?: string;
  faq: { frage: string; antwort: string }[];
  verwandt: { pfad: string; text: string }[]; // bestehende Seiten
}

// Verzeichnis aller ergänzenden Leistungsseiten (Linktext und Kurzbeschreibung).
// Der vollständige Text je Seite liegt in src/lib/fahrdienst/<pfad>.ts und wird über fahrdienstLader.ts einzeln geladen.
export const FAHRDIENST_INDEX: { pfad: string; kurz: string; teaser: string }[] = [
  { pfad: "/ueberfuehrungsfahrer-nutzfahrzeuge", kurz: "Überführungsfahrer für Nutzfahrzeuge", teaser: "Für Handel, Hersteller, Aufbauhersteller und Werkstätten: Fahrer, die Neu- und Gebrauchtfahrzeuge auf eigener Achse bewegen." },
  { pfad: "/fahrer-fuer-miet-und-leasing-lkw", kurz: "Fahrer für Miet- und Leasing-LKW", teaser: "Für Vermieter, Leasinggesellschaften und Flottenmanager: Zustellung, Abholung und Rückführung von Fahrzeugen." },
  { pfad: "/spezialfahrzeug-fahrer", kurz: "Fahrer für Spezialfahrzeuge", teaser: "Abrollkipper, Kommunal- und Entsorgungsfahrzeuge, Saugwagen, Fahrmischer: Fahrer mit Erfahrung auf dem jeweiligen Aufbau." },
  { pfad: "/rangierfahrer-werksverkehr", kurz: "Rangierfahrer für Hof und Werksverkehr", teaser: "Trailer, Wechselbrücken und Fahrzeuge auf dem Betriebsgelände bewegen – für abgegrenzte Einsätze." },
  { pfad: "/fahrer-firmenfuhrpark", kurz: "Fahrer für den Firmenfuhrpark", teaser: "Für Industrie, Handel und Handwerk mit eigenem LKW: Vertretung, wenn der Stammfahrer fehlt." },
  { pfad: "/baustellen-lkw-fahrer", kurz: "LKW-Fahrer für Baustellen", teaser: "Kipper, Fahrmischer, Ladekran und Baustellenanlieferung: Fahrer, die Baustellenverkehr kennen." },
  { pfad: "/saisonfahrer-lkw", kurz: "Saisonfahrer für LKW", teaser: "Ernte, Kampagne und andere planbare Spitzen: zusätzliche Fahrer für einige Wochen im Jahr." },
  { pfad: "/lkw-fahrer-europaweit", kurz: "LKW-Fahrer für Europa-Touren", teaser: "Internationale Touren mit Ihrem Fahrzeug: worauf es bei Qualifikation und Einsatzland ankommt." },
  { pfad: "/fahrer-humanitaere-logistik", kurz: "Fahrer für Hilfsgüter- und Versorgungsfahrten", teaser: "Für Hilfsorganisationen, Unternehmen und öffentliche Auftraggeber: Fahrer für Hilfsgüter, Material- und Versorgungsfahrten mit Ihrem Fahrzeug." },
  { pfad: "/sonderfahrzeuge-ueberfuehren", kurz: "Sonderfahrzeuge überführen", teaser: "Feuerwehrfahrzeuge, Abschlepp- und Bergefahrzeuge, Reisemobile und leere Busse auf eigener Achse zum Ziel bringen." },
  { pfad: "/fahrer-motorsport-film-tv", kurz: "Fahrer für Renntransporter und Produktionsfahrzeuge", teaser: "Renntransporter und Team-Trucks, Übertragungswagen und Technikfahrzeuge für Film- und Fernsehproduktionen." },
  { pfad: "/fahrer-befristet-vermitteln", kurz: "Fahrer zur befristeten Direktanstellung", teaser: "Sonderfall: Der Auftraggeber stellt den vermittelten Fahrer für den benötigten Zeitraum selbst befristet ein." },
];

export const UEBERSICHT_SEO = {
  title: "Fahrdienstleistungen für Unternehmen | Fahrerexpress",
  description: "Fahrdienstleistungen von Fahrerexpress im Überblick: selbstständige Fahrer für Überführung, Spezialfahrzeuge, Motorsport, Film und TV, Baustelle und Fuhrpark.",
  h1: "Fahrdienstleistungen für Unternehmen – Fahrer für Ihr Fahrzeug",
};

// Bereits bestehende Leistungsseiten, auf die die Übersicht verweist (Inhalte dort unverändert).
export const BESTEHENDE_LEISTUNGEN: { pfad: string; text: string; teaser: string }[] = [
  { pfad: "/lkw-fahrer-buchen", text: "LKW CE Fahrer buchen", teaser: "Fahrer für Sattelzug, Gliederzug und Verteilerverkehr." },
  { pfad: "/ersatzfahrer-lkw", text: "Ersatzfahrer LKW", teaser: "Wenn ein Fahrer krank ist oder ausfällt." },
  { pfad: "/mietfahrer", text: "Mietfahrer", teaser: "Fahrer tageweise oder wochenweise buchen." },
  { pfad: "/lkw-fahrer-kurzfristig", text: "LKW-Fahrer kurzfristig", teaser: "Anfragen mit kurzem Vorlauf." },
  { pfad: "/fahrer-fuer-speditionen", text: "Fahrer für Speditionen", teaser: "Unterstützung für Speditionen und Logistikunternehmen." },
  { pfad: "/lkw-ueberfuehrung", text: "LKW-Überführung", teaser: "Fahrzeuge auf eigener Achse überführen lassen." },
  { pfad: "/baumaschinenfuehrer-buchen", text: "Baumaschinenführer buchen", teaser: "Führer für Bagger, Radlader und weitere Baumaschinen." },
  { pfad: "/fluessigboden-service", text: "Mischmeister für Flüssigboden", teaser: "Bediener für Flüssigbodenanlagen." },
  { pfad: "/showtruck-eventfahrer", text: "Showtruck- und Eventfahrer", teaser: "Fahrer für Werbefahrzeuge, Tourneen und Roadshows." },
  { pfad: "/begleitfahrzeuge-bf3", text: "BF3-Begleitfahrzeuge", teaser: "Begleitung von Großraum- und Schwertransporten." },
];

// Sprungziele der Übersicht zu einzelnen Fahrzeug- und Einsatzarten (Abschnitte mit id).
export const SONDERFAELLE: { text: string; pfad: string; anker: string }[] = [
  { text: "Feuerwehrfahrzeuge überführen", pfad: "/sonderfahrzeuge-ueberfuehren", anker: "feuerwehrfahrzeuge" },
  { text: "Abschlepp- und Bergefahrzeuge", pfad: "/sonderfahrzeuge-ueberfuehren", anker: "abschlepp-bergefahrzeuge" },
  { text: "Wohnmobile und Reisemobile", pfad: "/sonderfahrzeuge-ueberfuehren", anker: "reisemobile" },
  { text: "Leere Busse ohne Fahrgäste", pfad: "/sonderfahrzeuge-ueberfuehren", anker: "busse-ohne-fahrgaeste" },
  { text: "Mobilkran und Autokran", pfad: "/spezialfahrzeug-fahrer", anker: "mobilkran-autokran" },
  { text: "Tankwagen, Silofahrzeuge, ADR", pfad: "/spezialfahrzeug-fahrer", anker: "tank-silo-adr" },
  { text: "Schwertransport und Tieflader", pfad: "/spezialfahrzeug-fahrer", anker: "schwertransport-tieflader" },
  { text: "Test- und Erprobungsfahrten", pfad: "/ueberfuehrungsfahrer-nutzfahrzeuge", anker: "erprobungsfahrten" },
  { text: "Exportfahrzeuge und Hafenzuführung", pfad: "/ueberfuehrungsfahrer-nutzfahrzeuge", anker: "exportfahrzeuge" },
  { text: "Fahrzeugauktionen und Rückführungen", pfad: "/fahrer-fuer-miet-und-leasing-lkw", anker: "fahrzeugauktionen" },
  { text: "Renntransporter und Team-Trucks", pfad: "/fahrer-motorsport-film-tv", anker: "motorsport" },
  { text: "Übertragungswagen, Film und TV", pfad: "/fahrer-motorsport-film-tv", anker: "film-tv" },
  { text: "Ukraine, Krisen- und Kriegsgebiete", pfad: "/fahrer-humanitaere-logistik", anker: "ukraine-krisengebiete" },
  { text: "Zivile und militärische Versorgungsfahrten", pfad: "/fahrer-humanitaere-logistik", anker: "material-versorgungsfahrten" },
];
