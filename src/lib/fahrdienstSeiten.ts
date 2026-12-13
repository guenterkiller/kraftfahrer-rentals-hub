// Inhalte der ergänzenden Leistungsseiten (Fahrerarten und Branchen).
// Reine Informationsseiten: keine Preise, keine Formularlogik – Anfrage läuft über das bestehende Buchungsformular.

export const FAHRDIENST_UEBERSICHT = "/fahrdienstleistungen-fuer-unternehmen";

export interface FahrdienstAbschnitt {
  titel: string;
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

export const FAHRDIENST_SEITEN: FahrdienstSeite[] = [
  {
    pfad: "/ueberfuehrungsfahrer-nutzfahrzeuge",
    kurz: "Überführungsfahrer für Nutzfahrzeuge",
    teaser: "Für Handel, Hersteller, Aufbauhersteller und Werkstätten: Fahrer, die Neu- und Gebrauchtfahrzeuge auf eigener Achse bewegen.",
    title: "Überführungsfahrer für Nutzfahrzeuge | Fahrerexpress",
    description: "Überführungsfahrer für LKW-Handel, Hersteller, Aufbauhersteller und Werkstätten: Vermittlung selbstständiger Fahrer für Fahrten auf eigener Achse. Individuelle Anfrage.",
    h1: "Überführungsfahrer für Nutzfahrzeuge – für Handel, Hersteller und Werkstätten",
    einleitung: [
      "Zwischen Werk, Aufbauhersteller, Händler, Werkstatt und Kunde liegen bei Nutzfahrzeugen oft mehrere Fahrten, für die im eigenen Betrieb niemand eingeplant ist. Fahrerexpress vermittelt dafür selbstständige Fahrer mit der passenden Fahrerlaubnis, die Ihr Fahrzeug auf eigener Achse von einem Standort zum nächsten fahren.",
      "Diese Seite richtet sich an Unternehmen, die solche Fahrzeugbewegungen regelmäßig oder in einzelnen Fällen auslagern möchten. Die allgemeine Beschreibung der Leistung finden Sie auf der Seite zur LKW-Überführung.",
    ],
    abschnitte: [
      {
        titel: "Typische Fahrten im Nutzfahrzeughandel und in der Fertigung",
        liste: [
          "Neufahrzeug vom Herstellerwerk oder Auslieferungslager zum Händler",
          "Fahrgestell zum Aufbauhersteller und fertiges Fahrzeug zurück",
          "Auslieferung an den Endkunden oder an eine Niederlassung",
          "Fahrt zur Werkstatt, zur Lackierung, zum Umbau oder zur Abnahme",
          "Umsetzung zwischen Standorten eines Händlers",
          "Zubringerfahrt zum Hafen oder zu einem Übergabepunkt bei Exportfahrzeugen",
        ],
      },
      {
        titel: "Was Sie für die Anfrage angeben sollten",
        text: [
          "Je genauer die Angaben sind, desto besser lässt sich prüfen, ob ein Fahrer mit passender Qualifikation zur Verfügung steht. Wichtig sind Fahrzeugart und zulässige Gesamtmasse, die erforderliche Fahrerlaubnisklasse, Abhol- und Zielort mit Ansprechpartnern, der gewünschte Zeitraum sowie Besonderheiten wie Überbreite, fehlender Aufbau oder ein Anhänger.",
          "Mehrere Fahrzeuge oder wiederkehrende Strecken können in einer Anfrage beschrieben werden. An- und Rückreise des Fahrers werden bei der Abstimmung berücksichtigt.",
        ],
      },
      {
        titel: "Exportfahrzeuge und Fahrten ins Ausland",
        text: [
          "Bei Exportfahrzeugen endet die Fahrt häufig an einem Hafen, einem Zolllager oder an der Übergabe an einen weiteren Dienstleister. Zollabwicklung, Ausfuhrpapiere und Kennzeichen liegen beim Auftraggeber. Ob eine Fahrt über die Grenze möglich ist, wird im Einzelfall mit Blick auf Fahrzeug, Strecke und Einsatzland abgestimmt.",
        ],
      },
      {
        titel: "Leere Busse",
        text: [
          "Die Überführung eines leeren Busses ohne Fahrgäste kann angefragt werden, wenn ein Fahrer mit der dafür erforderlichen Fahrerlaubnis verfügbar ist. Fahrten mit Fahrgästen vermittelt Fahrerexpress nicht.",
        ],
      },
    ],
    auftraggeber: [
      "fahrbereites und verkehrssicheres Fahrzeug",
      "Kennzeichen, Zulassung bzw. die für die Fahrt erforderliche Kennzeichnung und Versicherungsschutz",
      "Fahrzeugpapiere, Kraftstoff und gegebenenfalls Mautabwicklung",
      "Ansprechpartner für Übergabe und Übernahme, auf Wunsch mit Übergabeprotokoll",
    ],
    faq: [
      {
        frage: "Stellt Fahrerexpress rote Kennzeichen oder Kurzzeitkennzeichen?",
        antwort: "Nein. Kennzeichen, Zulassung und Versicherung für die Überführungsfahrt stellt bzw. organisiert der Auftraggeber.",
      },
      {
        frage: "Werden Fahrzeuge auch auf einem Tieflader transportiert?",
        antwort: "Nein. Fahrerexpress vermittelt Fahrer, die das Fahrzeug auf eigener Achse fahren. Ein Fahrzeugtransport auf Tieflader oder Anhänger wird nicht angeboten.",
      },
      {
        frage: "Was kostet eine Überführungsfahrt?",
        antwort: "Das hängt von Strecke, Fahrzeug, Zeitaufwand und den Bedingungen des Einsatzes ab. Nach Ihrer Anfrage erhalten Sie ein individuelles Angebot.",
      },
      {
        frage: "Können regelmäßige Überführungen vereinbart werden?",
        antwort: "Wiederkehrende Fahrten können angefragt werden. Jede Fahrt wird einzeln abgestimmt und hängt davon ab, ob zum gewünschten Termin ein passender selbstständiger Fahrer verfügbar ist.",
      },
    ],
    verwandt: [
      { pfad: "/lkw-ueberfuehrung", text: "LKW-Überführung auf eigener Achse" },
      { pfad: "/fahrer-fuer-speditionen", text: "Fahrer für Speditionen" },
    ],
  },
  {
    pfad: "/fahrer-fuer-miet-und-leasing-lkw",
    kurz: "Fahrer für Miet- und Leasing-LKW",
    teaser: "Für Vermieter, Leasinggesellschaften und Flottenmanager: Zustellung, Abholung und Rückführung von Fahrzeugen.",
    title: "Fahrer für Miet-LKW und Leasingrückgabe | Fahrerexpress",
    description: "Miet-LKW zustellen, Leasingrückläufer zurückführen, Flottenfahrzeuge umsetzen: Fahrerexpress vermittelt selbstständige Fahrer für Ihre Fahrzeuge. Bundesweit auf Anfrage.",
    h1: "Fahrer für Miet-LKW, Leasingrückläufer und Flottenfahrzeuge",
    einleitung: [
      "Vermieter von Nutzfahrzeugen, Leasinggesellschaften und Flottenmanager müssen Fahrzeuge termingerecht beim Kunden bereitstellen und nach Vertragsende wieder einsammeln. Für diese Fahrten vermittelt Fahrerexpress selbstständige Fahrer, die das Fahrzeug des Auftraggebers auf eigener Achse fahren.",
      "Gemeint ist ausschließlich die Fahrleistung mit Ihrem Fahrzeug. Fahrerexpress vermietet und verleast keine Fahrzeuge.",
    ],
    abschnitte: [
      {
        titel: "Einsatzfälle im Vermiet- und Leasinggeschäft",
        liste: [
          "Zustellung eines Miet-LKW oder einer Sattelzugmaschine zum Mieter",
          "Abholung nach Mietende und Rückführung zur Station",
          "Rückführung von Leasingrückläufern zum Sammelplatz, Händler oder Verwerter",
          "Umsetzung von Fahrzeugen zwischen Stationen bei ungleicher Auslastung",
          "Fahrt zu Hauptuntersuchung, Wartung oder Aufbereitung zwischen zwei Vermietungen",
          "Bereitstellung von Ersatzfahrzeugen bei einem Werkstattaufenthalt des Kundenfahrzeugs",
        ],
      },
      {
        titel: "Übergabe beim Kunden",
        text: [
          "Bei Zustellung und Abholung zählt neben der Fahrt die geordnete Übergabe. Wenn Sie ein Übergabeprotokoll, Fotos des Fahrzeugzustands oder das Ablesen von Kilometer- und Tankstand wünschen, geben Sie das bitte in der Anfrage an. Der Umfang wird vor dem Einsatz festgelegt.",
          "Eine technische Begutachtung oder Bewertung von Schäden ist nicht Bestandteil der Fahrleistung.",
        ],
      },
      {
        titel: "Planung für Flottenmanager",
        text: [
          "Wer mehrere Fahrzeuge zu einem Stichtag bewegen muss, etwa beim Tausch einer Fahrzeuggeneration, sollte die Anfrage frühzeitig stellen und alle Standorte, Fahrzeugarten und Zeitfenster nennen. So kann geprüft werden, wie viele Fahrer mit passender Fahrerlaubnis für den Zeitraum in Frage kommen.",
        ],
      },
    ],
    auftraggeber: [
      "zugelassenes, versichertes und verkehrssicheres Fahrzeug",
      "Fahrzeugpapiere, Schlüsselübergabe und Ansprechpartner an beiden Orten",
      "Vorgaben zum Übergabeprotokoll, falls gewünscht",
      "Kraftstoff, Maut und sonstige fahrzeugbezogene Kosten",
    ],
    faq: [
      {
        frage: "Vermietet oder verleast Fahrerexpress Fahrzeuge?",
        antwort: "Nein. Fahrerexpress vermittelt ausschließlich selbstständige Fahrer. Das Fahrzeug stellt immer der Auftraggeber.",
      },
      {
        frage: "Wie kommt der Fahrer zum Abholort und wieder zurück?",
        antwort: "An- und Rückreise werden bei der Abstimmung des Einsatzes berücksichtigt und im Angebot ausgewiesen.",
      },
      {
        frage: "Kann der Fahrer das Fahrzeug bei der Rückgabe bewerten?",
        antwort: "Der Fahrer kann den sichtbaren Zustand nach Ihren Vorgaben dokumentieren. Eine Schadensbewertung oder ein Gutachten ist nicht Teil der Leistung.",
      },
    ],
    verwandt: [
      { pfad: "/lkw-ueberfuehrung", text: "LKW-Überführung auf eigener Achse" },
      { pfad: "/lkw-fahrer-kurzfristig", text: "LKW-Fahrer kurzfristig" },
    ],
  },
  {
    pfad: "/spezialfahrzeug-fahrer",
    kurz: "Fahrer für Spezialfahrzeuge",
    teaser: "Abrollkipper, Kommunal- und Entsorgungsfahrzeuge, Saugwagen, Fahrmischer: Fahrer mit Erfahrung auf dem jeweiligen Aufbau.",
    title: "Fahrer für Spezialfahrzeuge buchen | Fahrerexpress",
    description: "Fahrer für Abrollkipper, Absetzkipper, Fahrmischer, Entsorgungs- und Kommunalfahrzeuge, Kehrmaschinen und Saugfahrzeuge. Vermittlung selbstständiger Fahrer nach Qualifikation.",
    h1: "Fahrer für Spezialfahrzeuge – Kommunal-, Entsorgungs- und Baufahrzeuge",
    einleitung: [
      "Bei Spezialfahrzeugen reicht die Fahrerlaubnis allein selten aus. Wer einen Abrollkipper, ein Saugfahrzeug oder eine Kehrmaschine fährt, muss auch den Aufbau bedienen können. Fahrerexpress vermittelt selbstständige Fahrer und fragt deshalb neben der Führerscheinklasse die Erfahrung mit dem konkreten Fahrzeugtyp ab.",
      "Ob für Ihr Fahrzeug ein passender Fahrer zur Verfügung steht, wird für jede Anfrage einzeln geprüft.",
    ],
    abschnitte: [
      {
        titel: "Fahrzeugarten, für die Sie anfragen können",
        liste: [
          "Abrollkipper und Absetzkipper im Containerdienst",
          "Kipper und Muldenfahrzeuge",
          "Fahrmischer (Betonmischer)",
          "Abfallsammelfahrzeuge",
          "Kehrmaschinen und weitere Kommunalfahrzeuge",
          "Saug- und Spülfahrzeuge",
          "LKW mit Ladekran",
        ],
      },
      {
        titel: "Zusatzqualifikationen",
        text: [
          "Für manche Fahrzeuge und Ladungen sind über die Fahrerlaubnis hinaus Nachweise erforderlich, zum Beispiel ein Befähigungsnachweis für Ladekrane, eine ADR-Bescheinigung bei Gefahrgut oder betriebliche Unterweisungen für Aufbau und Arbeitsverfahren. Nennen Sie bitte in der Anfrage, welche Nachweise Sie voraussetzen.",
          "Krane und Ladekrane werden nur Fahrern zugeordnet, die die jeweils geforderte Zusatzqualifikation nachweisen können. Ist kein entsprechend qualifizierter Fahrer verfügbar, erhalten Sie dazu eine Rückmeldung.",
        ],
      },
      {
        titel: "Kommunale Betriebe und Entsorgung",
        text: [
          "Bauhöfe, Stadtreinigungen und Entsorgungsunternehmen fragen vor allem dann an, wenn ein Fahrzeug wegen eines fehlenden Fahrers stehen würde. Der vermittelte Fahrer übernimmt die vereinbarte Fahrleistung mit Ihrem Fahrzeug. Tourenplanung, Lader und Einweiser bleiben in Ihrer Organisation.",
        ],
      },
      {
        titel: "Abgrenzung zu Baumaschinen",
        text: [
          "Für Bagger, Radlader und andere Baumaschinen gibt es eine eigene Leistung mit eigenem Tarif. Dasselbe gilt für Mischmeister an Flüssigbodenanlagen.",
        ],
      },
    ],
    auftraggeber: [
      "Fahrzeug mit Aufbau in betriebssicherem Zustand einschließlich Versicherung",
      "Einweisung in das konkrete Fahrzeug und in betriebliche Sicherheitsregeln",
      "Angabe der vorausgesetzten Nachweise und Zusatzqualifikationen",
      "persönliche Schutzausrüstung, soweit sie betriebsspezifisch ist",
    ],
    faq: [
      {
        frage: "Vermittelt Fahrerexpress auch Kranführer?",
        antwort: "Anfragen für LKW mit Ladekran sind möglich. Eine Zuordnung erfolgt nur, wenn ein Fahrer die geforderte Zusatzqualifikation nachweisen kann.",
      },
      {
        frage: "Welcher Preis gilt für Spezialfahrzeuge?",
        antwort: "Die Einordnung richtet sich nach Fahrzeug und Tätigkeit. Die geltenden Tarife stehen auf der Seite Preise & Ablauf. Bei besonderem Bedarf erhalten Sie nach Ihrer Anfrage eine individuelle Rückmeldung.",
      },
      {
        frage: "Bringt der Fahrer ein Fahrzeug mit?",
        antwort: "Nein. Fahrerexpress vermittelt nur Fahrer. Fahrzeug und Aufbau stellt der Auftraggeber.",
      },
    ],
    verwandt: [
      { pfad: "/baumaschinenfuehrer-buchen", text: "Baumaschinenführer buchen" },
      { pfad: "/fluessigboden-service", text: "Mischmeister für Flüssigboden" },
      { pfad: "/lkw-fahrer-buchen", text: "LKW CE Fahrer buchen" },
    ],
  },
  {
    pfad: "/rangierfahrer-werksverkehr",
    kurz: "Rangierfahrer für Hof und Werksverkehr",
    teaser: "Trailer, Wechselbrücken und Fahrzeuge auf dem Betriebsgelände bewegen – für abgegrenzte Einsätze.",
    title: "Rangierfahrer für Hof und Werksverkehr | Fahrerexpress",
    description: "Rangierfahrer für Betriebshof, Lager und Werksgelände: Trailer umsetzen, Wechselbrücken tauschen, Fahrzeuge intern bewegen. Vermittlung selbstständiger Fahrer auf Anfrage.",
    h1: "Rangierfahrer für Betriebshof und Werksverkehr",
    einleitung: [
      "Auf Betriebshöfen, an Umschlaglagern und in Werken müssen Auflieger an die Rampe gestellt, Wechselbrücken getauscht und Fahrzeuge zwischen Hallen bewegt werden. Fällt der Hofrangierer aus oder steigt das Aufkommen für einige Wochen, bleibt diese Arbeit oft an den Fernfahrern hängen.",
      "Fahrerexpress vermittelt für solche zeitlich abgegrenzten Einsätze selbstständige Fahrer, die mit Ihren Fahrzeugen auf Ihrem Gelände rangieren.",
    ],
    abschnitte: [
      {
        titel: "Aufgaben im Rangierbetrieb",
        liste: [
          "Auflieger und Anhänger an Rampen und Tore stellen und wieder abziehen",
          "Wechselbrücken aufnehmen, absetzen und tauschen",
          "Fahrzeuge zwischen Waschhalle, Werkstatt, Tankstelle und Stellplatz bewegen",
          "Pendelfahrten zwischen benachbarten Werksteilen oder Außenlagern",
          "Bereitstellung von Fahrzeugen für die nächste Schicht",
        ],
      },
      {
        titel: "Betriebsgelände und öffentlicher Verkehr",
        text: [
          "Für die Anfrage ist wichtig, ob ausschließlich auf dem Betriebsgelände rangiert wird oder ob auch öffentliche Straßen befahren werden, etwa zwischen zwei Werksteilen. Davon hängt ab, welche Fahrerlaubnis und welche Nachweise der Fahrer benötigt. Bitte geben Sie auch an, ob mit Zugmaschine, Rangierfahrzeug (Terminaltraktor) oder Wechselbrückenfahrzeug gearbeitet wird.",
        ],
      },
      {
        titel: "Sicherheit auf dem Hof",
        text: [
          "Rangieren findet auf engem Raum zwischen Fußgängern, Staplern und anderen Fahrzeugen statt. Der Auftraggeber weist den Fahrer vor Einsatzbeginn in die Verkehrsregeln des Geländes, in Rampen- und Torbelegung und in die Sicherung abgestellter Einheiten ein.",
        ],
      },
      {
        titel: "Abgegrenzte Einsätze",
        text: [
          "Die vermittelten Fahrer sind selbstständige Unternehmer. Der Einsatz wird mit Zeitraum, Ort und Aufgabenbeschreibung vereinbart und eignet sich für Ausfälle, Auftragsspitzen und Projekte, nicht als dauerhafte Besetzung einer festen Stelle.",
        ],
      },
    ],
    auftraggeber: [
      "Zugmaschine, Rangierfahrzeug oder Wechselbrückenfahrzeug in betriebssicherem Zustand",
      "Einweisung in Gelände, Verkehrsregeln und Rampenbelegung",
      "Angabe, ob öffentliche Straßen befahren werden",
      "Ansprechpartner für die Abstimmung der Reihenfolge der Bewegungen",
    ],
    faq: [
      {
        frage: "Kann ein Rangierfahrer auch nur für einzelne Schichten angefragt werden?",
        antwort: "Ja, Anfragen für einzelne Tage sind möglich. Die Abrechnung richtet sich nach den geltenden Tarifen je Einsatztag.",
      },
      {
        frage: "Wird ein Rangierfahrzeug mitgebracht?",
        antwort: "Nein. Fahrerexpress vermittelt nur Fahrer. Alle Fahrzeuge stellt der Auftraggeber.",
      },
      {
        frage: "Übernimmt der Fahrer auch Be- und Entladung?",
        antwort: "Vereinbart wird die Fahr- und Rangierleistung. Weitere Tätigkeiten müssen in der Anfrage ausdrücklich beschrieben und vor dem Einsatz abgestimmt werden.",
      },
    ],
    verwandt: [
      { pfad: "/fahrer-fuer-speditionen", text: "Fahrer für Speditionen" },
      { pfad: "/ersatzfahrer-lkw", text: "Ersatzfahrer LKW" },
    ],
  },
  {
    pfad: "/fahrer-firmenfuhrpark",
    kurz: "Fahrer für den Firmenfuhrpark",
    teaser: "Für Industrie, Handel und Handwerk mit eigenem LKW: Vertretung, wenn der Stammfahrer fehlt.",
    title: "Fahrer für den Firmenfuhrpark | Fahrerexpress",
    description: "Eigener LKW, aber der Fahrer fehlt? Fahrerexpress vermittelt selbstständige Fahrer für Werkverkehr in Industrie, Baustoffhandel, Getränke, Holz, Metall und Entsorgung.",
    h1: "Fahrer für den eigenen Firmenfuhrpark – Vertretung bei Urlaub und Krankheit",
    einleitung: [
      "Viele Unternehmen sind keine Speditionen, betreiben aber einen oder wenige eigene LKW, um ihre Ware selbst auszuliefern oder Material zu holen. Fällt dort ein Fahrer aus, steht nicht nur das Fahrzeug, sondern oft die gesamte Auslieferung.",
      "Fahrerexpress vermittelt für diese Fälle selbstständige Fahrer, die für einen vereinbarten Zeitraum mit Ihrem Fahrzeug fahren.",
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
          "Maschinen- und Anlagenbau",
        ],
      },
      {
        titel: "Wann Unternehmen einen Vertretungsfahrer anfragen",
        liste: [
          "Krankheit des Stammfahrers",
          "Urlaubszeit, wenn sich Abwesenheiten überschneiden",
          "saisonale Spitzen oder ein zusätzlicher Großauftrag",
          "Übergangszeit, bis eine offene Stelle wieder besetzt ist",
        ],
      },
      {
        titel: "Branchentypische Anforderungen in der Anfrage nennen",
        text: [
          "Im Werkverkehr gehört zur Tour meist mehr als das Fahren. Lange Stahlteile verlangen sichere Ladungssicherung, Getränke werden mit Hubwagen oder Ladebordwand zugestellt, Baustoffe mit dem Ladekran abgeladen, Lebensmittel unter Temperaturführung transportiert. Beschreiben Sie diese Tätigkeiten bitte im Feld für die Tätigkeitsbeschreibung, damit die Qualifikation des Fahrers dazu passt.",
          "Wenn für Ihr Fahrzeug Zusatznachweise nötig sind, etwa für Ladekran, Mitnahmestapler oder Gefahrgut, sollte das in der Anfrage stehen.",
        ],
      },
    ],
    auftraggeber: [
      "eigenes Fahrzeug einschließlich Zulassung, Versicherung und Ausrüstung zur Ladungssicherung",
      "Tourenplanung und Lieferpapiere",
      "Einweisung in Fahrzeug, Ladehilfen und Kundenbesonderheiten",
      "Angabe der vorausgesetzten Zusatznachweise",
    ],
    faq: [
      {
        frage: "Wir sind keine Spedition. Können wir trotzdem anfragen?",
        antwort: "Ja. Die Vermittlung richtet sich an Unternehmen aller Branchen, die ein eigenes Fahrzeug betreiben und dafür zeitweise einen Fahrer benötigen.",
      },
      {
        frage: "Was kostet ein Vertretungsfahrer?",
        antwort: "Es gelten die auf der Seite Preise & Ablauf genannten Tarife. Zusatzkosten wie An- und Abfahrt werden Ihnen vor einer verbindlichen Beauftragung mitgeteilt.",
      },
      {
        frage: "Ist das Arbeitnehmerüberlassung?",
        antwort: "Nein. Fahrerexpress vermittelt selbstständige Unternehmer auf Dienst- oder Werkvertragsbasis und betreibt keine Arbeitnehmerüberlassung.",
      },
    ],
    verwandt: [
      { pfad: "/ersatzfahrer-lkw", text: "Ersatzfahrer LKW" },
      { pfad: "/mietfahrer", text: "Mietfahrer" },
      { pfad: "/lkw-fahrer-kurzfristig", text: "LKW-Fahrer kurzfristig" },
    ],
  },
  {
    pfad: "/baustellen-lkw-fahrer",
    kurz: "LKW-Fahrer für Baustellen",
    teaser: "Kipper, Fahrmischer, Ladekran und Baustellenanlieferung: Fahrer, die Baustellenverkehr kennen.",
    title: "LKW-Fahrer für Baustellen und Baulogistik | Fahrerexpress",
    description: "LKW-Fahrer für Baustellen: Kipper, Fahrmischer, Baustoffanlieferung mit Ladekran. Fahrerexpress vermittelt selbstständige Fahrer für Bauunternehmen und Baulogistik.",
    h1: "LKW-Fahrer für Baustellen – Kipper, Fahrmischer und Ladekran",
    einleitung: [
      "Baustellenverkehr unterscheidet sich deutlich vom Fahren auf der Autobahn: unbefestigter Untergrund, enge Zufahrten, Rückwärtsfahrten mit Einweiser, feste Zeitfenster für Beton und Asphalt. Bauunternehmen und Baulogistiker fragen deshalb gezielt nach Fahrern, die diese Bedingungen kennen.",
      "Fahrerexpress vermittelt selbstständige LKW-Fahrer für Baufahrzeuge des Auftraggebers.",
    ],
    abschnitte: [
      {
        titel: "Fahrzeuge in der Baulogistik",
        liste: [
          "Kipper und Sattelkipper für Erdbewegung, Schüttgut und Abbruch",
          "Fahrmischer für Transportbeton",
          "LKW mit Ladekran für Baustoffe, Schalung und Fertigteile",
          "Abroll- und Absetzkipper für Baustellencontainer",
          "Sattelzüge mit Tieflader des Auftraggebers für den Maschinentransport",
        ],
      },
      {
        titel: "Bedingungen, die vorab geklärt werden sollten",
        text: [
          "Nennen Sie in der Anfrage bitte Fahrzeug und Aufbau, die Art des Materials, Einsatzort und voraussichtliche Einsatztage. Wichtig sind außerdem Hinweise zu Schichtbeginn, zu Nacht- oder Wochenendarbeit und dazu, ob der Fahrer am Einsatzort übernachten muss.",
          "Für Ladekrane ist ein entsprechender Befähigungsnachweis erforderlich. Bei Großraum- und Schwertransporten liegen Genehmigungen, Streckenprüfung und Begleitung beim Auftraggeber. Für Begleitfahrzeuge gibt es eine eigene Leistungsseite.",
        ],
      },
      {
        titel: "Einweisung und Arbeitssicherheit",
        text: [
          "Der Auftraggeber weist den Fahrer in die Baustelle ein, benennt Einweiser für Rückwärtsfahrten und informiert über Kippstellen, Tragfähigkeit des Untergrunds und Verkehrsführung. Welche Schutzausrüstung auf der Baustelle vorgeschrieben ist und wer sie stellt, wird vor dem Einsatz abgestimmt.",
        ],
      },
      {
        titel: "Baumaschinen sind eine eigene Leistung",
        text: [
          "Wenn Sie keinen LKW-Fahrer, sondern einen Führer für Bagger, Radlader oder Walze benötigen, finden Sie die Angaben dazu auf der Seite für Baumaschinenführer.",
        ],
      },
    ],
    auftraggeber: [
      "Baufahrzeug mit Aufbau, Zulassung und Versicherung",
      "Einweisung in Baustelle, Kippstellen und Verkehrsführung",
      "Genehmigungen für Großraum- und Schwertransporte, sofern erforderlich",
      "Angabe erforderlicher Zusatznachweise, zum Beispiel für Ladekrane",
    ],
    faq: [
      {
        frage: "Welcher Tarif gilt für Fahrmischer und Kipper?",
        antwort: "Die Einordnung richtet sich nach Fahrzeug und Tätigkeit. Die geltenden Tarife und Zuschlagsregeln stehen auf der Seite Preise & Ablauf.",
      },
      {
        frage: "Kann der Fahrer auch den Ladekran bedienen?",
        antwort: "Nur wenn er den geforderten Befähigungsnachweis besitzt. Bitte geben Sie die Kranbedienung in der Anfrage ausdrücklich an.",
      },
      {
        frage: "Stellt Fahrerexpress einen Tieflader für Maschinentransporte?",
        antwort: "Nein. Fahrerexpress vermittelt nur Fahrer. Zugmaschine, Tieflader und erforderliche Genehmigungen stellt der Auftraggeber.",
      },
    ],
    verwandt: [
      { pfad: "/baumaschinenfuehrer-buchen", text: "Baumaschinenführer buchen" },
      { pfad: "/fluessigboden-service", text: "Mischmeister für Flüssigboden" },
      { pfad: "/begleitfahrzeuge-bf3", text: "BF3-Begleitfahrzeuge" },
    ],
  },
  {
    pfad: "/saisonfahrer-lkw",
    kurz: "Saisonfahrer für LKW",
    teaser: "Ernte, Kampagne und andere planbare Spitzen: zusätzliche Fahrer für einige Wochen im Jahr.",
    title: "Saisonfahrer LKW – Ernte und Saisonspitzen | Fahrerexpress",
    description: "Saisonfahrer für LKW in Erntelogistik, Rübenkampagne, Getränke- und Baustoffsaison. Fahrerexpress vermittelt selbstständige Fahrer für zeitlich begrenzte Spitzen.",
    h1: "Saisonfahrer für LKW – Fahrer für Ernte, Kampagne und Saisonspitzen",
    einleitung: [
      "Manche Transporte fallen nur wenige Wochen im Jahr an, dann aber in großer Menge: Getreide und Mais zur Ernte, Zuckerrüben in der Kampagne, Getränke im Sommer, Streusalz im Winter. Für diese Zeit zusätzliche Fahrer fest einzustellen, lohnt sich selten.",
      "Fahrerexpress vermittelt selbstständige Fahrer für zeitlich begrenzte Einsätze mit Fahrzeugen des Auftraggebers.",
    ],
    abschnitte: [
      {
        titel: "Saisonale Einsatzfelder",
        liste: [
          "Abfuhr von Getreide, Raps und Mais vom Feld oder Zwischenlager",
          "Rübenkampagne zwischen Feldrand und Zuckerfabrik",
          "Transporte für Lohnunternehmen, Landhandel und Genossenschaften",
          "Getränkelogistik in den Sommermonaten",
          "Baustoff- und Asphalttransporte in der Bausaison",
          "Winterdienst und Streugutversorgung",
        ],
      },
      {
        titel: "Erforderliche Qualifikationen",
        text: [
          "Welche Fahrerlaubnis benötigt wird, hängt vom Fahrzeug ab. Für Sattelzüge und Gliederzüge ist in der Regel die Klasse CE erforderlich, für land- und forstwirtschaftliche Zugmaschinen gelten eigene Klassen. Im gewerblichen Güterverkehr kommen Berufskraftfahrerqualifikation und Fahrerkarte hinzu.",
          "Für Schubboden, Kippsattel, Silofahrzeug oder Überladetechnik ist Erfahrung mit dem Aufbau hilfreich. Bitte nennen Sie Fahrzeug, Aufbau und Ladegut in der Anfrage.",
        ],
      },
      {
        titel: "Frühzeitig anfragen",
        text: [
          "Saisonspitzen treffen viele Betriebe gleichzeitig. Je früher Zeitraum, Einsatzort und voraussichtliche Einsatztage feststehen, desto eher lässt sich ein passender Fahrer finden. Da Erntetermine vom Wetter abhängen, sollte die Anfrage den geplanten Zeitraum und die mögliche Verschiebung beschreiben.",
          "Im Buchungsformular wählen Sie die Einsatztage einzeln aus. Samstage, Sonntage und Feiertage werden nur berechnet, wenn Sie diese Tage ausdrücklich anklicken.",
        ],
      },
    ],
    auftraggeber: [
      "Fahrzeug und Aufbau einschließlich Zulassung und Versicherung",
      "Einweisung in Fahrzeug, Ladestellen und Abladestellen",
      "Angaben zu Schichtzeiten sowie zu Wochenend- und Feiertagseinsätzen",
      "Unterkunft bzw. Abstimmung der Übernachtung bei auswärtigen Fahrern",
    ],
    faq: [
      {
        frage: "Für welchen Zeitraum kann ein Saisonfahrer angefragt werden?",
        antwort: "Von einzelnen Tagen bis zu mehreren Wochen. Im Buchungsformular werden die konkreten Einsatztage ausgewählt.",
      },
      {
        frage: "Werden auch Fahrer für landwirtschaftliche Zugmaschinen vermittelt?",
        antwort: "Der Schwerpunkt liegt auf LKW. Anfragen für andere Fahrzeuge werden im Einzelfall geprüft. Eine Zuordnung setzt die passende Fahrerlaubnis voraus.",
      },
      {
        frage: "Was gilt an Sonn- und Feiertagen?",
        antwort: "Ob an diesen Tagen gefahren werden darf, hängt von Fahrzeug, Ladegut und den geltenden Fahrverboten ab. Die Prüfung liegt beim Auftraggeber. Zuschläge richten sich nach dem gebuchten Tarif.",
      },
    ],
    verwandt: [
      { pfad: "/lkw-fahrer-kurzfristig", text: "LKW-Fahrer kurzfristig" },
      { pfad: "/mietfahrer", text: "Mietfahrer" },
      { pfad: "/kraftfahrer-mieten", text: "Kraftfahrer mieten" },
    ],
  },
  {
    pfad: "/lkw-fahrer-europaweit",
    kurz: "LKW-Fahrer für Europa-Touren",
    teaser: "Internationale Touren mit Ihrem Fahrzeug: worauf es bei Qualifikation und Einsatzland ankommt.",
    title: "LKW-Fahrer für Europa-Touren | Fahrerexpress",
    description: "LKW-Fahrer für internationale Touren und Fernverkehr in Europa: Fahrerexpress vermittelt selbstständige Fahrer für Ihr Fahrzeug. Abstimmung nach Qualifikation und Einsatzland.",
    h1: "LKW-Fahrer europaweit – Fahrer für internationale Touren",
    einleitung: [
      "Deutsche Unternehmen mit eigenem Fuhrpark fahren regelmäßig ins europäische Ausland, etwa zu Kunden, Werken oder Messen. Für solche Touren kommt nicht jeder Fahrer in Frage: Mehrtägige Abwesenheit, Übernachtung im Fahrzeug und die Regeln des jeweiligen Landes müssen zur Qualifikation und Bereitschaft des Fahrers passen.",
      "Fahrerexpress hat seinen Sitz in Deutschland und vermittelt selbstständige Fahrer an Auftraggeber mit Fahrzeugen hier. Touren, die von Deutschland aus in andere europäische Länder führen, können angefragt werden und werden im Einzelfall abgestimmt.",
    ],
    abschnitte: [
      {
        titel: "Was bei internationalen Touren zu klären ist",
        liste: [
          "Einsatzländer und Route einschließlich Transitländer",
          "Dauer der Tour und Zahl der Übernachtungen",
          "Fahrzeug, Ladegut und gegebenenfalls Gefahrgut",
          "Sprachkenntnisse für Be- und Entladestellen",
          "Maut, Fähren, Tunnel und Tankkarten",
          "Rückkehr des Fahrers nach Tourende",
        ],
      },
      {
        titel: "Qualifikation des Fahrers",
        text: [
          "Grundlage sind die Fahrerlaubnis für das Fahrzeug, die Berufskraftfahrerqualifikation und die Fahrerkarte. Je nach Ladung und Fahrzeug kommen weitere Nachweise hinzu, zum Beispiel die ADR-Bescheinigung.",
          "Fahrer aus EU- und EWR-Staaten sind verfügbar – je nach Qualifikation, Einsatzart und rechtlicher Einsatzmöglichkeit.",
        ],
      },
      {
        titel: "Vorschriften im Einsatzland",
        text: [
          "Lenk- und Ruhezeiten gelten europaweit, daneben bestehen in den einzelnen Ländern eigene Regeln, etwa zu Fahrverboten, Mautsystemen oder mitzuführenden Unterlagen. Welche Dokumente für Fahrzeug, Ladung und Fahrer im Einsatzland erforderlich sind, klärt der Auftraggeber vor Tourbeginn und stellt die fahrzeug- und ladungsbezogenen Unterlagen bereit.",
          "Einsätze in Staaten außerhalb der Europäischen Union werden nur nach gesonderter Prüfung abgestimmt.",
        ],
      },
      {
        titel: "Tarif für den Fernverkehr",
        text: [
          "Für mehrtägige Touren mit Übernachtung im Fahrzeug gibt es die Fernfahrer-Pauschale. Die geltenden Beträge und Bedingungen stehen auf der Seite Preise & Ablauf.",
        ],
      },
    ],
    auftraggeber: [
      "Fahrzeug mit für die Einsatzländer gültiger Versicherung und Ausrüstung",
      "Frachtpapiere, Genehmigungen und ladungsbezogene Dokumente",
      "Maut- und Tankabwicklung",
      "Tourenplanung unter Beachtung der Lenk- und Ruhezeiten",
    ],
    faq: [
      {
        frage: "Vermittelt Fahrerexpress Fahrer an Unternehmen im Ausland?",
        antwort: "Die Vermittlung richtet sich an Auftraggeber mit Fahrzeugen in Deutschland. Touren ins europäische Ausland können angefragt werden und werden einzeln abgestimmt.",
      },
      {
        frage: "Wer trägt Maut, Fähre und Kraftstoff?",
        antwort: "Fahrzeugbezogene Kosten trägt der Auftraggeber. Der Fahrer wird dafür mit Tank- und Mautkarten oder entsprechenden Mitteln des Auftraggebers ausgestattet.",
      },
      {
        frage: "Sind Touren in jedes Land möglich?",
        antwort: "Nein. Ob eine Tour übernommen werden kann, hängt von Einsatzland, Strecke, Ladung und der Bereitschaft eines passenden Fahrers ab.",
      },
    ],
    verwandt: [
      { pfad: "/preise-und-ablauf", text: "Preise & Ablauf" },
      { pfad: "/fahrer-fuer-speditionen", text: "Fahrer für Speditionen" },
      { pfad: "/lkw-fahrer-buchen", text: "LKW CE Fahrer buchen" },
    ],
  },
  {
    pfad: "/fahrer-humanitaere-logistik",
    kurz: "Fahrer für Hilfsgütertransporte",
    teaser: "Für Hilfsorganisationen und Initiativen: Fahrer für zivile Hilfsgüter mit eigenem oder gemietetem Fahrzeug.",
    title: "Fahrer für Hilfsgütertransporte | Fahrerexpress",
    description: "Fahrer für zivile Hilfsgütertransporte und Katastrophenlogistik: Fahrerexpress vermittelt selbstständige LKW-Fahrer an Hilfsorganisationen. Einzelabstimmung jeder Anfrage.",
    h1: "Fahrer für humanitäre Logistik und Hilfsgütertransporte",
    einleitung: [
      "Hilfsorganisationen, Vereine und Unternehmen, die Sachspenden oder Hilfsgüter transportieren, verfügen häufig über ein Fahrzeug oder mieten eines an, haben aber keinen Fahrer mit der erforderlichen Fahrerlaubnis. Das gilt für Sammeltransporte ebenso wie für die Versorgung nach Hochwasser oder Sturm.",
      "Fahrerexpress vermittelt für zivile Hilfsgütertransporte selbstständige LKW-Fahrer. Jede Anfrage wird einzeln geprüft.",
    ],
    abschnitte: [
      {
        titel: "Mögliche Einsätze",
        liste: [
          "Transport von Sachspenden von Sammelstellen zu Zentrallagern",
          "Versorgungsfahrten mit Trinkwasser, Lebensmitteln, Decken oder Baumaterial nach Unwetter und Hochwasser im Inland",
          "Transporte zu Umschlagpunkten und Lagern von Hilfsorganisationen in Europa",
          "Rückführung von Leihgeräten und Material nach Ende eines Einsatzes",
        ],
      },
      {
        titel: "Grenzen der Leistung",
        text: [
          "Vermittelt werden Fahrer für zivile Transporte. Militärische Transporte und Transporte von Rüstungsgütern sind ausgeschlossen. Fahrten in Kriegs- oder Krisengebiete werden nicht pauschal angeboten. Ob und bis zu welchem Übergabepunkt ein Fahrer eine Tour übernimmt, entscheidet sich im Einzelfall und hängt von der Sicherheitslage, vom Versicherungsschutz und von der Bereitschaft des Fahrers ab.",
          "Eine bestimmte Verfügbarkeit, etwa innerhalb weniger Stunden nach einem Schadensereignis, kann nicht zugesagt werden.",
        ],
      },
      {
        titel: "Was Organisationen vorbereiten sollten",
        text: [
          "Für die Abstimmung werden Angaben zu Fahrzeug, Ladung, Gewicht, Route und Empfänger benötigt. Bei Fahrten ins Ausland kommen Zoll- und Begleitpapiere, eine für die Zielländer gültige Fahrzeugversicherung sowie ein Ansprechpartner am Zielort hinzu.",
          "Auch bei gemeinnützigen Transporten gelten die Vorschriften des Straßenverkehrs, darunter Lenk- und Ruhezeiten und Ladungssicherung.",
        ],
      },
      {
        titel: "Vergütung",
        text: [
          "Die Fahrer sind selbstständige Unternehmer und werden für ihre Leistung vergütet. Es gelten die Tarife der Seite Preise & Ablauf, sofern nicht für einen besonderen Einsatz eine individuelle Vereinbarung getroffen wird.",
        ],
      },
    ],
    auftraggeber: [
      "eigenes oder angemietetes Fahrzeug mit gültiger Versicherung für die gesamte Strecke",
      "Lade- und Begleitpapiere, bei Auslandsfahrten Zollunterlagen",
      "Ansprechpartner an Lade- und Entladeort",
      "Hilfe beim Be- und Entladen, soweit erforderlich",
    ],
    faq: [
      {
        frage: "Fahren die vermittelten Fahrer in Kriegsgebiete?",
        antwort: "Das wird nicht pauschal angeboten. Eine Anfrage wird einzeln geprüft. Üblich ist die Fahrt bis zu einem sicheren Übergabepunkt, an dem die Organisation die Ladung übernimmt.",
      },
      {
        frage: "Stellt Fahrerexpress einen LKW für den Hilfstransport?",
        antwort: "Nein. Fahrerexpress vermittelt nur Fahrer. Das Fahrzeug stellt die Organisation oder mietet es bei einem Fahrzeugvermieter.",
      },
      {
        frage: "Arbeiten die Fahrer ehrenamtlich?",
        antwort: "Nein. Vermittelt werden selbstständige Fahrer gegen Vergütung nach den geltenden Tarifen.",
      },
    ],
    verwandt: [
      { pfad: "/lkw-fahrer-kurzfristig", text: "LKW-Fahrer kurzfristig" },
      { pfad: "/lkw-ueberfuehrung", text: "LKW-Überführung auf eigener Achse" },
      { pfad: "/preise-und-ablauf", text: "Preise & Ablauf" },
    ],
  },
  {
    pfad: "/fahrer-befristet-vermitteln",
    kurz: "Fahrer zur befristeten Direktanstellung",
    teaser: "Sonderfall: Der Auftraggeber stellt den vermittelten Fahrer für den benötigten Zeitraum selbst befristet ein.",
    title: "Fahrer befristet einstellen – Vermittlung | Fahrerexpress",
    description: "Fahrer für einen begrenzten Zeitraum selbst einstellen: Fahrerexpress vermittelt auf Anfrage geeignete Fahrer für eine befristete Direktanstellung beim Auftraggeber.",
    h1: "Fahrer befristet vermitteln – Direktanstellung beim Auftraggeber als Sonderfall",
    einleitung: [
      "Fahrerexpress vermittelt selbstständige Fahrer, die als Unternehmer für einen vereinbarten Einsatz tätig werden. Das ist und bleibt der Regelfall für alle Anfragen über das Buchungsformular.",
      "Manche Unternehmen möchten einen Fahrer für einen begrenzten Zeitraum lieber selbst einstellen, zum Beispiel weil er über mehrere Monate fest in den Betrieb eingebunden sein soll. Für diesen Sonderfall kann Fahrerexpress auf Anfrage einen geeigneten Fahrer vermitteln, den der Auftraggeber anschließend direkt und befristet bei sich beschäftigt.",
    ],
    abschnitte: [
      {
        titel: "Wer ist Arbeitgeber?",
        text: [
          "Bei einer befristeten Direktanstellung ist ausschließlich der Auftraggeber Arbeitgeber. Er schließt den Arbeitsvertrag mit dem Fahrer und klärt mit ihm Dauer, Arbeitszeit und Vergütung. Fahrerexpress stellt selbst keine Fahrer an, wird nicht Vertragspartei des Arbeitsvertrags und überlässt keine Arbeitnehmer.",
          "Die Rolle von Fahrerexpress beschränkt sich auf die Vermittlung: den Kontakt zu einem Fahrer herzustellen, dessen Qualifikation zu Ihrem Fahrzeug und Ihrem Einsatz passt und der zu einer befristeten Anstellung bereit ist.",
        ],
      },
      {
        titel: "Wann dieser Weg in Frage kommt",
        liste: [
          "längere Vertretung, etwa bei Elternzeit oder längerer Erkrankung eines Stammfahrers",
          "Einsätze, bei denen der Fahrer fest in Schichtpläne und Betriebsabläufe eingebunden sein soll",
          "Projekte mit absehbarem Ende, für die Sie bewusst ein Arbeitsverhältnis begründen möchten",
          "Fälle, in denen ein Einsatz als selbstständiger Unternehmer nicht zu Ihrem Bedarf passt",
        ],
      },
      {
        titel: "Vermittlungsvergütung",
        text: [
          "Für die Vermittlung in eine Direktanstellung erhält Fahrerexpress eine Vermittlungsvergütung, die vor der Vermittlung gesondert mit dem Auftraggeber vereinbart wird und sich an der bestehenden Preissystematik orientiert.",
          "Die auf der Seite Preise & Ablauf genannten Tarife gelten für Einsätze selbstständiger Fahrer. Sie sind kein Arbeitslohn und lassen sich nicht auf ein Arbeitsverhältnis übertragen. Den Lohn des Fahrers vereinbaren Sie als Arbeitgeber unmittelbar mit ihm.",
        ],
      },
      {
        titel: "So fragen Sie an",
        text: [
          "Nennen Sie am besten telefonisch Fahrzeug, Tätigkeit, Einsatzort und den geplanten Zeitraum und weisen Sie darauf hin, dass Sie eine befristete Direktanstellung wünschen. Fahrerexpress prüft dann, ob ein Fahrer dafür in Frage kommt. Eine Zusage, dass für jeden Zeitraum ein Fahrer zur Anstellung bereit ist, gibt es nicht.",
          "Das Buchungsformular und die dort angezeigte Kostenübersicht beziehen sich auf den Einsatz selbstständiger Fahrer. Wenn Sie das Formular nutzen, vermerken Sie den Wunsch nach Direktanstellung bitte in der Tätigkeitsbeschreibung.",
        ],
      },
      {
        titel: "Der Regelfall bleibt der selbstständige Fahrer",
        text: [
          "Für Vertretungen von wenigen Tagen oder Wochen, für Überführungen und für kurzfristigen Bedarf ist die Vermittlung eines selbstständigen Fahrers der übliche Weg. Dabei entsteht kein Arbeitsverhältnis, und die Abrechnung erfolgt nach den veröffentlichten Tarifen.",
        ],
      },
    ],
    auftraggeberTitel: "Was bei einer Direktanstellung beim Auftraggeber liegt",
    auftraggeber: [
      "Abschluss und Inhalt des befristeten Arbeitsvertrags",
      "Vergütung des Fahrers sowie Anmeldung und Abführung von Steuern und Sozialabgaben",
      "Prüfung der arbeitsrechtlichen Voraussetzungen der Befristung",
      "Fahrzeug, Einweisung und Arbeitsschutz im eigenen Betrieb",
    ],
    faq: [
      {
        frage: "Stellt Fahrerexpress den Fahrer an und überlässt ihn?",
        antwort: "Nein. Fahrerexpress stellt keine Fahrer an und betreibt keine Arbeitnehmerüberlassung. Arbeitgeber ist in diesem Sonderfall allein der Auftraggeber.",
      },
      {
        frage: "Entspricht der Tagespreis dem Lohn des Fahrers?",
        antwort: "Nein. Die veröffentlichten Tarife gelten für Einsätze selbstständiger Fahrer. Bei einer Direktanstellung vereinbart der Auftraggeber den Lohn mit dem Fahrer, die Vermittlungsvergütung wird gesondert mit Fahrerexpress vereinbart.",
      },
      {
        frage: "Berät Fahrerexpress zum Arbeitsvertrag?",
        antwort: "Nein. Fahrerexpress leistet keine Rechtsberatung. Gestaltung und Prüfung des Arbeitsvertrags liegen beim Auftraggeber.",
      },
      {
        frage: "Kann ein bereits vermittelter selbstständiger Fahrer ohne Weiteres eingestellt werden?",
        antwort: "Nicht ohne Abstimmung. Wenn Sie einen über Fahrerexpress vermittelten Fahrer einstellen möchten, sprechen Sie das bitte vorher mit Fahrerexpress ab.",
      },
    ],
    verwandt: [
      { pfad: "/ersatzfahrer-lkw", text: "Ersatzfahrer LKW" },
      { pfad: "/mietfahrer", text: "Mietfahrer" },
      { pfad: "/vermittlung", text: "Vermittlung selbstständiger Fahrer" },
    ],
  },
];

export const UEBERSICHT_SEO = {
  title: "Fahrdienstleistungen für Unternehmen | Fahrerexpress",
  description: "Übersicht der Fahrdienstleistungen von Fahrerexpress: selbstständige Fahrer für Überführung, Spezialfahrzeuge, Rangierbetrieb, Baustelle, Saison und Firmenfuhrpark.",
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

export const findFahrdienstSeite = (pfad: string) => FAHRDIENST_SEITEN.find((s) => s.pfad === pfad);
