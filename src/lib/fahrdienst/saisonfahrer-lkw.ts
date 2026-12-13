import type { FahrdienstSeite } from "../fahrdienstSeiten";

const seite: FahrdienstSeite = {
  pfad: "/saisonfahrer-lkw",
  kurz: "Saisonfahrer für LKW",
  teaser: "Ernte, Kampagne und andere planbare Spitzen: zusätzliche Fahrer für einige Wochen im Jahr.",
  title: "Saisonfahrer LKW – Ernte und Saisonspitzen | Fahrerexpress",
  description: "Saisonfahrer für LKW in Erntelogistik, Rübenkampagne, Getränke- und Baustoffsaison: selbstständige Fahrer für zeitlich begrenzte Spitzen anfragen.",
  "h1": "Saisonfahrer für LKW – Fahrer für Ernte, Kampagne und Saisonspitzen",
  einleitung: [
    "Manche Transporte fallen nur wenige Wochen im Jahr an, dann aber in großer Menge: Getreide und Mais zur Ernte, Zuckerrüben in der Kampagne, Getränke im Sommer, Streusalz im Winter. Für diese Zeit zusätzliche Fahrer fest einzustellen, lohnt sich selten.",
    "Fahrerexpress vermittelt selbstständige Fahrer für zeitlich begrenzte Einsätze mit Fahrzeugen des Auftraggebers."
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
        "Winterdienst und Streugutversorgung"
      ]
    },
    {
      titel: "Erforderliche Qualifikationen",
      text: [
        "Welche Fahrerlaubnis benötigt wird, hängt vom Fahrzeug ab. Für Sattelzüge und Gliederzüge ist in der Regel die Klasse CE erforderlich, für land- und forstwirtschaftliche Zugmaschinen gelten eigene Klassen. Im gewerblichen Güterverkehr kommen Berufskraftfahrerqualifikation und Fahrerkarte hinzu.",
        "Für Schubboden, Kippsattel, Silofahrzeug oder Überladetechnik ist Erfahrung mit dem Aufbau hilfreich. Bitte nennen Sie Fahrzeug, Aufbau und Ladegut in der Anfrage."
      ]
    },
    {
      titel: "Frühzeitig anfragen",
      text: [
        "Saisonspitzen treffen viele Betriebe gleichzeitig. Je früher Zeitraum, Einsatzort und voraussichtliche Einsatztage feststehen, desto eher lässt sich ein passender Fahrer finden. Da Erntetermine vom Wetter abhängen, sollte die Anfrage den geplanten Zeitraum und die mögliche Verschiebung beschreiben.",
        "Im Buchungsformular wählen Sie die Einsatztage einzeln aus. Samstage, Sonntage und Feiertage werden nur berechnet, wenn Sie diese Tage ausdrücklich anklicken."
      ]
    }
  ],
  auftraggeber: [
    "Fahrzeug und Aufbau einschließlich Zulassung und Versicherung",
    "Einweisung in Fahrzeug, Ladestellen und Abladestellen",
    "Angaben zu Schichtzeiten sowie zu Wochenend- und Feiertagseinsätzen",
    "Unterkunft bzw. Abstimmung der Übernachtung bei auswärtigen Fahrern"
  ],
  faq: [
    {
      frage: "Für welchen Zeitraum kann ein Saisonfahrer angefragt werden?",
      antwort: "Von einzelnen Tagen bis zu mehreren Wochen. Im Buchungsformular werden die konkreten Einsatztage ausgewählt."
    },
    {
      frage: "Werden auch Fahrer für landwirtschaftliche Zugmaschinen vermittelt?",
      antwort: "Der Schwerpunkt liegt auf LKW. Anfragen für andere Fahrzeuge werden im Einzelfall geprüft. Eine Zuordnung setzt die passende Fahrerlaubnis voraus."
    },
    {
      frage: "Was gilt an Sonn- und Feiertagen?",
      antwort: "Ob an diesen Tagen gefahren werden darf, hängt von Fahrzeug, Ladegut und den geltenden Fahrverboten ab. Die Prüfung liegt beim Auftraggeber. Zuschläge richten sich nach dem gebuchten Tarif."
    }
  ],
  verwandt: [
    {
      pfad: "/lkw-fahrer-kurzfristig",
      text: "LKW-Fahrer kurzfristig"
    },
    {
      pfad: "/mietfahrer",
      text: "Mietfahrer"
    },
    {
      pfad: "/kraftfahrer-mieten",
      text: "Kraftfahrer mieten"
    }
  ]
};

export default seite;
