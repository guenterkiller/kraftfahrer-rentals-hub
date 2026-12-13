// Inhalte der ergänzenden Leistungsseiten (Fahrerarten und Branchen).
// Reine Informationsseiten: keine Preise, keine Formularlogik – Anfrage läuft über das bestehende Buchungsformular.

export const FAHRDIENST_UEBERSICHT = "/fahrdienstleistungen-fuer-unternehmen";

export interface FahrdienstAbschnitt {
  titel: string;
  id?: string; // Sprungmarke für die Übersicht
  bild?: { name: string; alt: string }; // Datei in FahrdienstSeite.tsx zugeordnet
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
      "Diese Seite richtet sich an Unternehmen, die solche Fahrzeugbewegungen regelmäßig oder in einzelnen Fällen auslagern möchten. Die allgemeine Beschreibung der Leistung finden Sie auf der Seite zur LKW-Überführung, Feuerwehrfahrzeuge, Bergefahrzeuge, Reisemobile und leere Busse auf der Seite für Sonderfahrzeuge.",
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
        id: "exportfahrzeuge",
        text: [
          "Bei Exportfahrzeugen endet die Fahrt häufig an einem Hafen, einem Zolllager oder an der Übergabe an einen weiteren Dienstleister. Zollabwicklung, Ausfuhrpapiere und Kennzeichen liegen beim Auftraggeber. Ob eine Fahrt über die Grenze möglich ist, wird im Einzelfall mit Blick auf Fahrzeug, Strecke und Einsatzland abgestimmt.",
        ],
      },
      {
        titel: "Test- und Erprobungsfahrten mit Nutzfahrzeugen",
        id: "erprobungsfahrten",
        text: [
          "Hersteller, Aufbauhersteller und Zulieferer brauchen für Erprobungen Fahrer, die ein Fahrzeug nach festen Vorgaben bewegen: definierte Strecken, vorgegebene Beladung, Kilometer für den Dauerlauf oder Fahrten zu Mess- und Prüfterminen. Dafür können Sie einen selbstständigen Fahrer mit der passenden Fahrerlaubnis anfragen.",
          "Der Fahrer fährt nach Ihrem Fahrprogramm und hält Auffälligkeiten nach Ihren Vorgaben fest. Technische Auswertung und Bewertung bleiben bei Ihren Fachleuten. Vertraulichkeit bei Vorserienfahrzeugen, Versicherung und Kennzeichen regeln Sie als Auftraggeber vor dem Einsatz.",
        ],
        liste: [
          "Dauerlauf- und Kilometerfahrten nach Fahrprogramm",
          "Zuführung zu Prüfgelände, Prüfstand oder Abnahme",
          "Vergleichsfahrten mit vorgegebener Beladung",
          "Fahrten mit Aufbauten und Anbaugeräten in der Erprobung",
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
        titel: "Fahrzeugauktionen und Verwertung",
        id: "fahrzeugauktionen",
        text: [
          "Leasingrückläufer, Flottenfahrzeuge und Bestände aus Insolvenzen werden häufig über Nutzfahrzeugauktionen vermarktet. Davor und danach müssen die Fahrzeuge bewegt werden: vom letzten Nutzer zum Auktionsgelände, vom Auktionsgelände zum Käufer oder zurück in den Bestand, wenn kein Zuschlag erfolgt ist.",
          "Händler, die ein Fahrzeug ersteigert haben, können die Abholung ebenfalls anfragen. Voraussetzung ist ein fahrbereites Fahrzeug mit gültiger Kennzeichnung und Versicherung, die der Auftraggeber organisiert.",
        ],
        liste: [
          "Zuführung zum Auktionsgelände oder Sammelplatz",
          "Abholung ersteigerter Fahrzeuge für Händler und Käufer",
          "Rückführung nicht verkaufter Fahrzeuge",
          "Fahrt zum Verwerter oder Exporteur",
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
        titel: "Mobilkran und Autokran",
        id: "mobilkran-autokran",
        bild: { name: "mobilkran", alt: "Gelber Mobilkran mit eingefahrenem Ausleger in Transportstellung auf einer Bundesstraße" },
        text: [
          "Bei Mobilkranen sind zwei Aufgaben zu unterscheiden. Für die Fahrt auf der Straße, etwa vom Betriebshof zur Baustelle oder zwischen zwei Einsatzorten, braucht der Fahrer die zum Fahrzeug passende Fahrerlaubnis und Erfahrung mit schweren, mehrachsigen Fahrzeugen. Für den Kranbetrieb selbst ist zusätzlich die Befähigung als Kranführer erforderlich, und der Kranführer muss vom Unternehmer mit dem Führen des Krans beauftragt sein.",
          "Fahrerexpress ordnet Anfragen für Mobil- und Autokrane nur Fahrern zu, die die verlangte Qualifikation nachweisen können. Bitte geben Sie an, ob nur die Straßenfahrt oder auch der Kranbetrieb gemeint ist, und nennen Sie Krantyp, Traglastklasse und die geforderten Nachweise. Ausnahmegenehmigungen und Auflagen für die Straßenfahrt liegen beim Auftraggeber.",
        ],
      },
      {
        titel: "Tankwagen, Silofahrzeuge und Gefahrgut (ADR)",
        id: "tank-silo-adr",
        bild: { name: "tanksilo", alt: "Silofahrzeug und Edelstahl-Tankauflieger an einer industriellen Ladestation" },
        text: [
          "Tank- und Silofahrzeuge verlangen mehr als das Fahren: Die Ladung bewegt sich im Behälter, und beim Be- und Entladen arbeitet der Fahrer mit Schläuchen, Kupplungen, Pumpe oder Kompressor. Für Gefahrgut in Tanks ist die ADR-Bescheinigung mit dem dafür vorgesehenen Aufbaukurs Voraussetzung.",
          "Im Buchungsformular können Sie ADR sowie Tank- oder Silotransporte als Anforderung auswählen. Nennen Sie zusätzlich das Produkt und die Art der Entladung, damit die Erfahrung des Fahrers dazu passt.",
        ],
        liste: [
          "Tankzüge für Mineralöl und Kraftstoffe",
          "Chemie- und Flüssigkeitstransporte im Tankauflieger",
          "Lebensmitteltank, zum Beispiel für Milch oder Speiseöl",
          "Silofahrzeuge für Zement, Kalk und andere Baustoffe",
          "Silofahrzeuge für Granulat, Futtermittel und Mehl",
        ],
      },
      {
        titel: "Schwertransport und Tieflader mit Ihrem Fahrzeug",
        id: "schwertransport-tieflader",
        text: [
          "Wenn Ihre Schwerlastzugmaschine oder Ihr Tiefladerzug bereitsteht und der Fahrer fehlt, können Sie einen selbstständigen Fahrer mit Erfahrung im Großraum- und Schwerverkehr anfragen. Typische Ladungen sind Baumaschinen, Krane in Teilen, Behälter, Trafos und Fertigteile.",
          "Genehmigungen, Streckenprüfung, Auflagen und Begleitung organisiert der Auftraggeber. Fahrer für Begleitfahrzeuge mit BF3-Berechtigung finden Sie auf der Seite zu BF3-Begleitfahrzeugen. Einen eigenen Tieflader oder eine Zugmaschine stellt Fahrerexpress nicht.",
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
          "Einsätze in Staaten außerhalb der Europäischen Union können Sie ebenfalls anfragen. Route, Dokumente und Versicherung stimmen wir vorab mit Ihnen ab.",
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
        antwort: "Sie können Touren in jedes Land anfragen. Fahrerexpress stimmt Einsatzland, Strecke und Ladung mit Ihnen ab und sucht dafür einen passenden Fahrer.",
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
    kurz: "Fahrer für Hilfsgüter- und Versorgungsfahrten",
    teaser: "Für Hilfsorganisationen, Unternehmen und öffentliche Auftraggeber: Fahrer für Hilfsgüter, Material- und Versorgungsfahrten mit Ihrem Fahrzeug.",
    title: "Fahrer für Hilfsgüter & Versorgungsfahrten | Fahrerexpress",
    description: "Fahrer für Hilfsgüter, zivile und militärische Material- und Versorgungsfahrten, Katastrophenlogistik sowie Einsätze in der Ukraine und in Krisengebieten – auf Anfrage.",
    h1: "Fahrer für humanitäre Logistik, Hilfsgüter- und Versorgungsfahrten",
    einleitung: [
      "Hilfsorganisationen, Vereine und Unternehmen, die Sachspenden oder Hilfsgüter transportieren, verfügen häufig über ein Fahrzeug oder mieten eines an, haben aber keinen Fahrer mit der erforderlichen Fahrerlaubnis. Das gilt für Sammeltransporte ebenso wie für die Versorgung nach Hochwasser oder Sturm.",
      "Fahrerexpress vermittelt dafür selbstständige LKW-Fahrer – für Hilfsgütertransporte ebenso wie für zivile und militärische Material- und Versorgungsfahrten und für Sondereinsätze im In- und Ausland. Schildern Sie uns Ihr Vorhaben, wir stimmen den Einsatz persönlich mit Ihnen ab.",
    ],
    abschnitte: [
      {
        titel: "Mögliche Einsätze",
        bild: { name: "hilfsgueter", alt: "Weißer Sattelzug mit geöffneter Plane wird an einer Lagerrampe mit Paletten voller Hilfsgüter und Trinkwasser beladen" },
        liste: [
          "Transport von Sachspenden von Sammelstellen zu Zentrallagern",
          "Versorgungsfahrten mit Trinkwasser, Lebensmitteln, Decken oder Baumaterial nach Unwetter und Hochwasser im Inland",
          "Transporte zu Umschlagpunkten und Lagern von Hilfsorganisationen in Europa",
          "Rückführung von Leihgeräten und Material nach Ende eines Einsatzes",
          "Material- und Versorgungsfahrten für zivile und militärische Auftraggeber",
          "Sondereinsätze im In- und Ausland auf Anfrage",
        ],
      },
      {
        titel: "Fahrten in die Ukraine und in andere Krisen- und Kriegsgebiete",
        id: "ukraine-krisengebiete",
        text: [
          "Fahrten in die Ukraine und in andere Krisen- und Kriegsgebiete können Sie bei Fahrerexpress anfragen – für Hilfsgüter ebenso wie für Material- und Versorgungsfahrten. Wir stimmen Route, Übergabepunkt, Zeitplan und Ansprechpartner mit Ihnen ab und suchen für Ihre Tour einen passend qualifizierten Fahrer.",
          "Die Fahrt kann an einem Umschlaglager im Nachbarland, an einem vereinbarten Übergabepunkt oder am Bestimmungsort im Land enden – so, wie es Ihr Einsatz erfordert. Bitte halten Sie die für Strecke und Zielland gültige Fahrzeugversicherung sowie die Begleitpapiere bereit und benennen Sie einen erreichbaren Ansprechpartner am Ziel.",
        ],
      },
      {
        titel: "Zivile und militärische Material- und Versorgungsfahrten",
        id: "material-versorgungsfahrten",
        text: [
          "Fahrerexpress vermittelt Fahrer auch für Material- und Versorgungsfahrten ziviler und militärischer Auftraggeber sowie für Sondereinsätze, zum Beispiel mit Ausrüstung, Ersatzteilen, Verpflegung, Betriebsstoffen oder Fahrzeugen auf eigener Achse. Branche, Ladegut, Einsatzzweck und Einsatzort stehen einer Anfrage nicht entgegen.",
          "Sie stellen das Fahrzeug und halten die für Ladung und Strecke erforderlichen Genehmigungen und Begleitpapiere bereit. Der Fahrer bringt die für Fahrzeug und Ladung nötigen Fahrerlaubnisse und Nachweise mit. Auf Ihre Anfrage erhalten Sie eine klare Rückmeldung. Fahrten mit Fahrgästen vermittelt Fahrerexpress nicht.",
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
        antwort: "Solche Einsätze können Sie anfragen – in die Ukraine ebenso wie in andere Krisen- und Kriegsgebiete. Fahrerexpress stimmt Route, Übergabepunkt oder Bestimmungsort und Zeitplan mit Ihnen ab und sucht dafür einen qualifizierten Fahrer.",
      },
      {
        frage: "Vermittelt Fahrerexpress auch Fahrer für militärische Transporte?",
        antwort: "Ja. Material- und Versorgungsfahrten für militärische Auftraggeber können Sie ebenso anfragen wie zivile. Die erforderlichen Genehmigungen und Begleitpapiere stellt der Auftraggeber.",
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
    pfad: "/sonderfahrzeuge-ueberfuehren",
    kurz: "Sonderfahrzeuge überführen",
    teaser: "Feuerwehrfahrzeuge, Abschlepp- und Bergefahrzeuge, Reisemobile und leere Busse auf eigener Achse zum Ziel bringen.",
    title: "Sonderfahrzeuge überführen lassen | Fahrerexpress",
    description: "Feuerwehrfahrzeug, Abschlepp- oder Bergefahrzeug, Reisemobil oder leeren Bus überführen lassen: Fahrerexpress vermittelt selbstständige Fahrer mit passender Fahrerlaubnis.",
    h1: "Sonderfahrzeuge überführen – Feuerwehr, Bergefahrzeug, Reisemobil und Bus",
    einleitung: [
      "Ein neues Löschfahrzeug soll vom Aufbauhersteller zur Wache, ein Bergefahrzeug zum neuen Standort, ein Reisemobil vom Werk zum Händler. Solche Fahrzeuge fährt man nicht nebenbei: Abmessungen, Gewicht und Aufbau verlangen einen Fahrer, der die passende Fahrerlaubnis hat und mit großen Fahrzeugen sicher umgeht.",
      "Fahrerexpress vermittelt selbstständige Fahrer, die Ihr fahrbereites Sonderfahrzeug auf eigener Achse überführen. Sie nennen Fahrzeug, Strecke und Termin, wir prüfen, ob ein passender Fahrer zur Verfügung steht.",
    ],
    abschnitte: [
      {
        titel: "Feuerwehrfahrzeuge überführen",
        id: "feuerwehrfahrzeuge",
        bild: { name: "feuerwehr", alt: "Rotes Löschfahrzeug ohne Beschriftung bei einer Überführungsfahrt auf einer Landstraße" },
        text: [
          "Aufbauhersteller, Kommunen, Werkfeuerwehren und Händler gebrauchter Einsatzfahrzeuge fragen Überführungen an, wenn ein Fahrzeug ausgeliefert, zum Ausbau gebracht oder nach dem Verkauf abgeholt werden soll. Die Fahrt ist eine gewöhnliche Überführung ohne Sonderrechte. Blaulicht und Einsatzhorn bleiben ausgeschaltet.",
          "Die erforderliche Fahrerlaubnis richtet sich nach der zulässigen Gesamtmasse des Fahrzeugs. Bitte nennen Sie Fahrzeugtyp, Gewicht und Besonderheiten wie Drehleiter, Allradantrieb oder Überhöhe.",
        ],
        liste: [
          "Löschfahrzeuge und Tanklöschfahrzeuge",
          "Drehleitern und Hubrettungsfahrzeuge",
          "Rüstwagen, Gerätewagen und Wechselladerfahrzeuge",
          "Gebrauchte Einsatzfahrzeuge nach Verkauf oder Aussonderung",
        ],
      },
      {
        titel: "Abschlepp- und Bergefahrzeuge überführen",
        id: "abschlepp-bergefahrzeuge",
        bild: { name: "abschlepp", alt: "Gelbes schweres Bergefahrzeug für LKW mit eingefahrenem Bergekran bei der Fahrt auf der Autobahn" },
        text: [
          "Abschleppunternehmen, Aufbauhersteller und Händler lassen Fahrzeuge überführen, wenn ein Neufahrzeug abgeholt, ein Fahrzeug an einen anderen Standort verlegt oder zur Werkstatt gebracht werden soll. Überführt wird das unbeladene Fahrzeug auf eigener Achse.",
          "Fahrerexpress vermittelt den Fahrer für Ihr Fahrzeug und betreibt selbst keinen Abschlepp- oder Bergedienst. Benötigen Sie als Abschlepp- oder Bergeunternehmen einen Fahrer für Ihr Einsatzfahrzeug, können Sie das ebenfalls anfragen.",
        ],
        liste: [
          "Schwere Bergefahrzeuge für LKW und Busse",
          "Plateaufahrzeuge und Abschleppwagen mit Hubbrille",
          "Bergekrane und Unterfahrlifte auf LKW-Fahrgestell",
        ],
      },
      {
        titel: "Wohnmobile und Reisemobile überführen",
        id: "reisemobile",
        bild: { name: "wohnmobil", alt: "Weißes integriertes Reisemobil bei einer Überführungsfahrt auf einer Landstraße" },
        text: [
          "Hersteller, Händler und Vermieter von Reisemobilen bewegen regelmäßig Fahrzeuge zwischen Werk, Handelsstandort, Messe und Vermietstation. Große Reisemobile überschreiten je nach Ausführung die Gewichtsgrenze der Pkw-Fahrerlaubnis, sodass eine höhere Fahrerlaubnisklasse erforderlich ist.",
          "Das Angebot richtet sich an gewerbliche Auftraggeber. Nennen Sie bitte zulässige Gesamtmasse, Länge und Höhe des Fahrzeugs sowie Abhol- und Zielort.",
        ],
        liste: [
          "Auslieferung vom Werk zum Händler",
          "Fahrten zu Messen und Ausstellungen und zurück",
          "Umsetzung zwischen Vermietstationen",
          "Fahrt zu Ausbau, Werkstatt oder Aufbereitung",
        ],
      },
      {
        titel: "Leere Busse ohne Fahrgäste",
        id: "busse-ohne-fahrgaeste",
        text: [
          "Busse können überführt werden, wenn sie leer fahren: vom Hersteller zum Verkehrsbetrieb, zwischen Betriebshöfen, zur Werkstatt, zur Folierung oder nach dem Verkauf an den neuen Eigentümer. Voraussetzung ist ein Fahrer mit der für Busse erforderlichen Fahrerlaubnis.",
          "Fahrten mit Fahrgästen vermittelt Fahrerexpress nicht, weder im Linien- noch im Gelegenheitsverkehr.",
        ],
      },
      {
        titel: "Was für jede Sonderüberführung gilt",
        text: [
          "Das Fahrzeug muss fahrbereit und verkehrssicher sein. Kennzeichen, Zulassung oder die für die Fahrt erforderliche Kennzeichnung sowie den Versicherungsschutz organisiert der Auftraggeber. Rote Kennzeichen oder Kurzzeitkennzeichen stellt Fahrerexpress nicht. Die Kosten richten sich nach Strecke, Fahrzeug und Zeitaufwand. Sie erhalten nach Ihrer Anfrage ein individuelles Angebot.",
        ],
      },
    ],
    auftraggeber: [
      "fahrbereites und verkehrssicheres Fahrzeug",
      "Kennzeichen, Zulassung bzw. erforderliche Kennzeichnung und Versicherungsschutz",
      "Angaben zu Gewicht, Abmessungen und Aufbau",
      "Ansprechpartner für Übergabe und Übernahme sowie Fahrzeugpapiere",
    ],
    faq: [
      {
        frage: "Darf der Fahrer bei der Überführung eines Feuerwehrfahrzeugs Blaulicht nutzen?",
        antwort: "Nein. Eine Überführung ist keine Einsatzfahrt. Sondersignale bleiben ausgeschaltet, es gelten die allgemeinen Verkehrsregeln.",
      },
      {
        frage: "Überführt Fahrerexpress auch private Wohnmobile?",
        antwort: "Die Vermittlung richtet sich an gewerbliche Auftraggeber wie Hersteller, Händler und Vermieter.",
      },
      {
        frage: "Kann ein Bus mit Fahrgästen gefahren werden?",
        antwort: "Nein. Vermittelt werden nur Überführungen leerer Busse.",
      },
      {
        frage: "Schleppt Fahrerexpress liegengebliebene Fahrzeuge ab?",
        antwort: "Fahrerexpress betreibt keinen eigenen Abschlepp- oder Bergedienst und stellt keine Fahrzeuge. Abschlepp- und Bergeunternehmen können aber einen Fahrer für ihr eigenes Fahrzeug anfragen.",
      },
    ],
    verwandt: [
      { pfad: "/lkw-ueberfuehrung", text: "LKW-Überführung auf eigener Achse" },
      { pfad: "/ueberfuehrungsfahrer-nutzfahrzeuge", text: "Überführungsfahrer für Handel, Hersteller und Werkstätten" },
      { pfad: "/spezialfahrzeug-fahrer", text: "Fahrer für Spezialfahrzeuge" },
    ],
  },
  {
    pfad: "/fahrer-motorsport-film-tv",
    kurz: "Fahrer für Renntransporter und Produktionsfahrzeuge",
    teaser: "Renntransporter und Team-Trucks, Übertragungswagen und Technikfahrzeuge für Film- und Fernsehproduktionen.",
    title: "Fahrer für Renntransporter und Ü-Wagen | Fahrerexpress",
    description: "Fahrer für Renntransporter, Team-Trucks, Übertragungswagen und Technik-LKW von Film- und TV-Produktionen. Fahrerexpress vermittelt selbstständige Fahrer für Ihr Fahrzeug.",
    h1: "Fahrer für Motorsport-, Film- und TV-Produktionsfahrzeuge",
    einleitung: [
      "Rennteams und Produktionsfirmen haben eines gemeinsam: Ihre Fahrzeuge sind rollende Arbeitsplätze mit teurer Technik an Bord, und der Terminplan steht lange vorher fest. Fällt der Fahrer aus oder reicht die eigene Mannschaft für eine Veranstaltung nicht, steht mehr auf dem Spiel als eine verspätete Lieferung.",
      "Fahrerexpress vermittelt selbstständige Fahrer mit der passenden Fahrerlaubnis, die Ihren Renntransporter, Ihren Übertragungswagen oder Ihr Technikfahrzeug an den Einsatzort und zurück fahren.",
    ],
    abschnitte: [
      {
        titel: "Renntransporter und Team-Trucks im Motorsport",
        id: "motorsport",
        bild: { name: "renntransporter", alt: "Dunkelgrauer Renntransporter-Sattelzug mit ausgefahrenem Vordach im Fahrerlager einer Rennstrecke" },
        text: [
          "Zwischen Werkstatt, Teststrecke und Rennwochenende liegen oft mehrere hundert Kilometer, und der Auflieger muss zu einer festen Zeit im Fahrerlager stehen. Sie können einen Fahrer für einzelne Veranstaltungen, für Testtage oder für mehrere Termine einer Saison anfragen.",
          "Vereinbart wird die Fahrleistung. Wenn der Fahrer beim Rangieren im Fahrerlager oder beim Auf- und Abbau mit anpacken soll, beschreiben Sie das bitte in der Anfrage.",
        ],
        liste: [
          "Renntransporter für Fahrzeuge und Ersatzteile",
          "Team-Trucks mit Werkstatt- und Büroauflieger",
          "Hospitality- und Cateringauflieger",
          "Reifen-, Kraftstoff- und Materialtransporter der Teams",
        ],
      },
      {
        titel: "Übertragungswagen und Fahrzeuge für Film- und TV-Produktionen",
        id: "film-tv",
        bild: { name: "uewagen", alt: "Weißer Übertragungswagen mit aufgerichteter Satellitenantenne und Kabeltrommeln vor einem Stadion" },
        text: [
          "Bei Dreharbeiten und Live-Übertragungen wechseln die Fahrzeuge häufig den Standort, oft früh am Morgen oder nach Drehschluss. Produktionsfirmen, Sender und Technikdienstleister fragen Fahrer an, die das Fahrzeug zum Motiv oder Veranstaltungsort bringen und dort nach Anweisung abstellen.",
          "Die Bedienung von Sende-, Bild- und Tontechnik bleibt bei Ihrem Team. Der Fahrer übernimmt die Fahrt und, wenn vereinbart, das Rangieren am Einsatzort.",
        ],
        liste: [
          "Übertragungswagen und Rüstwagen",
          "Licht-, Kamera- und Bühnenbau-LKW",
          "Aggregat- und Generatorfahrzeuge",
          "Garderoben-, Masken- und Aufenthaltsmobile",
          "Requisiten- und Ausstattungstransporte",
        ],
      },
      {
        titel: "Planung mit festen Terminen",
        text: [
          "Rennkalender und Drehpläne stehen früh fest. Fragen Sie deshalb mit Vorlauf an und nennen Sie alle Stationen, Fahrzeugabmessungen, die erforderliche Fahrerlaubnisklasse und Übernachtungen. Bei Auslandsterminen kommen Einsatzland und Route hinzu.",
          "Im Buchungsformular wählen Sie die Einsatztage einzeln aus. Reisetage und Tage vor Ort können Sie so getrennt angeben.",
        ],
      },
      {
        titel: "Abgrenzung zu Showtrucks und Tourneen",
        text: [
          "Für Showtrucks, Werbefahrzeuge, Roadshows sowie Konzert- und Musicaltourneen gibt es eine eigene Leistungsseite mit eigenem Tarif. Welcher Tarif für Ihren Einsatz gilt, richtet sich nach Fahrzeug und Tätigkeit. Die veröffentlichten Tarife stehen auf der Seite Preise & Ablauf.",
        ],
      },
    ],
    auftraggeber: [
      "Fahrzeug einschließlich Zulassung und Versicherung, auch für die transportierte Technik",
      "Zufahrtsberechtigungen, Akkreditierung und Stellplatz am Einsatzort",
      "Termin- und Routenplan mit Ansprechpartnern",
      "Unterkunft bzw. Abstimmung der Übernachtung bei mehrtägigen Einsätzen",
    ],
    faq: [
      {
        frage: "Kann ein Fahrer für eine ganze Rennsaison angefragt werden?",
        antwort: "Sie können mehrere Termine anfragen. Jeder Einsatz wird einzeln abgestimmt und hängt davon ab, ob zum Termin ein passender selbstständiger Fahrer verfügbar ist.",
      },
      {
        frage: "Bedient der Fahrer die Technik im Übertragungswagen?",
        antwort: "Nein. Vermittelt wird die Fahrleistung. Die Technik bedient Ihr eigenes Team.",
      },
      {
        frage: "Wer versichert Fahrzeug und Ladung?",
        antwort: "Fahrzeug, Ausrüstung und transportierte Technik versichert der Auftraggeber.",
      },
    ],
    verwandt: [
      { pfad: "/showtruck-eventfahrer", text: "Showtruck- und Eventfahrer" },
      { pfad: "/lkw-fahrer-europaweit", text: "LKW-Fahrer für Europa-Touren" },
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
  description: "Übersicht der Fahrdienstleistungen von Fahrerexpress: selbstständige Fahrer für Überführung, Sonder- und Spezialfahrzeuge, Motorsport, Film und TV, Baustelle und Fuhrpark.",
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
