import type { FahrdienstSeite } from "../fahrdienstSeiten";
import feuerwehr480 from "@/assets/fahrdienst-feuerwehr-480.webp";
import feuerwehr768 from "@/assets/fahrdienst-feuerwehr-768.webp";
import feuerwehr1024 from "@/assets/fahrdienst-feuerwehr-1024.webp";
import abschlepp480 from "@/assets/fahrdienst-abschlepp-480.webp";
import abschlepp768 from "@/assets/fahrdienst-abschlepp-768.webp";
import abschlepp1024 from "@/assets/fahrdienst-abschlepp-1024.webp";
import wohnmobil480 from "@/assets/fahrdienst-wohnmobil-480.webp";
import wohnmobil768 from "@/assets/fahrdienst-wohnmobil-768.webp";
import wohnmobil1024 from "@/assets/fahrdienst-wohnmobil-1024.webp";

const seite: FahrdienstSeite = {
  pfad: "/sonderfahrzeuge-ueberfuehren",
  kurz: "Sonderfahrzeuge überführen",
  teaser: "Feuerwehrfahrzeuge, Abschlepp- und Bergefahrzeuge, Reisemobile und leere Busse auf eigener Achse zum Ziel bringen.",
  title: "Sonderfahrzeuge überführen lassen | Fahrerexpress",
  description: "Feuerwehrfahrzeug, Abschlepp- oder Bergefahrzeug, Reisemobil oder leeren Bus überführen lassen: selbstständige Fahrer mit passender Fahrerlaubnis.",
  "h1": "Sonderfahrzeuge überführen – Feuerwehr, Bergefahrzeug, Reisemobil und Bus",
  einleitung: [
    "Ein neues Löschfahrzeug soll vom Aufbauhersteller zur Wache, ein Bergefahrzeug zum neuen Standort, ein Reisemobil vom Werk zum Händler. Solche Fahrzeuge fährt man nicht nebenbei: Abmessungen, Gewicht und Aufbau verlangen einen Fahrer, der die passende Fahrerlaubnis hat und mit großen Fahrzeugen sicher umgeht.",
    "Fahrerexpress vermittelt selbstständige Fahrer, die Ihr fahrbereites Sonderfahrzeug auf eigener Achse überführen. Sie nennen Fahrzeug, Strecke und Termin, wir prüfen, ob ein passender Fahrer zur Verfügung steht.",
    "Die Überführung von LKW, Sattelzugmaschinen und Anhängern beschreibt die Seite LKW-Überführung, wiederkehrende Fahrten für Handel, Hersteller und Werkstätten die Seite Überführungsfahrer für Nutzfahrzeuge."
  ],
  abschnitte: [
    {
      titel: "Feuerwehrfahrzeuge überführen",
      id: "feuerwehrfahrzeuge",
      bild: {
        alt: "Rotes Löschfahrzeug ohne Beschriftung bei einer Überführungsfahrt auf einer Landstraße",
        src: feuerwehr1024,
        srcSet: `${feuerwehr480} 480w, ${feuerwehr768} 768w, ${feuerwehr1024} 1024w`
      },
      text: [
        "Aufbauhersteller, Kommunen, Werkfeuerwehren und Händler gebrauchter Einsatzfahrzeuge fragen Überführungen an, wenn ein Fahrzeug ausgeliefert, zum Ausbau gebracht oder nach dem Verkauf abgeholt werden soll. Die Fahrt ist eine gewöhnliche Überführung ohne Sonderrechte. Blaulicht und Einsatzhorn bleiben ausgeschaltet.",
        "Die erforderliche Fahrerlaubnis richtet sich nach der zulässigen Gesamtmasse des Fahrzeugs. Bitte nennen Sie Fahrzeugtyp, Gewicht und Besonderheiten wie Drehleiter, Allradantrieb oder Überhöhe."
      ],
      liste: [
        "Löschfahrzeuge und Tanklöschfahrzeuge",
        "Drehleitern und Hubrettungsfahrzeuge",
        "Rüstwagen, Gerätewagen und Wechselladerfahrzeuge",
        "Gebrauchte Einsatzfahrzeuge nach Verkauf oder Aussonderung"
      ]
    },
    {
      titel: "Abschlepp- und Bergefahrzeuge überführen",
      id: "abschlepp-bergefahrzeuge",
      bild: {
        alt: "Gelbes schweres Bergefahrzeug für LKW mit eingefahrenem Bergekran bei der Fahrt auf der Autobahn",
        src: abschlepp1024,
        srcSet: `${abschlepp480} 480w, ${abschlepp768} 768w, ${abschlepp1024} 1024w`
      },
      text: [
        "Abschleppunternehmen, Aufbauhersteller und Händler lassen Fahrzeuge überführen, wenn ein Neufahrzeug abgeholt, ein Fahrzeug an einen anderen Standort verlegt oder zur Werkstatt gebracht werden soll. Überführt wird das unbeladene Fahrzeug auf eigener Achse.",
        "Fahrerexpress vermittelt den Fahrer für Ihr Fahrzeug und betreibt selbst keinen Abschlepp- oder Bergedienst. Benötigen Sie als Abschlepp- oder Bergeunternehmen einen Fahrer für Ihr Einsatzfahrzeug, können Sie das ebenfalls anfragen."
      ],
      liste: [
        "Schwere Bergefahrzeuge für LKW und Busse",
        "Plateaufahrzeuge und Abschleppwagen mit Hubbrille",
        "Bergekrane und Unterfahrlifte auf LKW-Fahrgestell"
      ]
    },
    {
      titel: "Wohnmobile und Reisemobile überführen",
      id: "reisemobile",
      bild: {
        alt: "Weißes integriertes Reisemobil bei einer Überführungsfahrt auf einer Landstraße",
        src: wohnmobil1024,
        srcSet: `${wohnmobil480} 480w, ${wohnmobil768} 768w, ${wohnmobil1024} 1024w`
      },
      text: [
        "Hersteller, Händler und Vermieter von Reisemobilen bewegen regelmäßig Fahrzeuge zwischen Werk, Handelsstandort, Messe und Vermietstation. Große Reisemobile überschreiten je nach Ausführung die Gewichtsgrenze der Pkw-Fahrerlaubnis, sodass eine höhere Fahrerlaubnisklasse erforderlich ist.",
        "Das Angebot richtet sich an gewerbliche Auftraggeber. Nennen Sie bitte zulässige Gesamtmasse, Länge und Höhe des Fahrzeugs sowie Abhol- und Zielort."
      ],
      liste: [
        "Auslieferung vom Werk zum Händler",
        "Fahrten zu Messen und Ausstellungen und zurück",
        "Umsetzung zwischen Vermietstationen",
        "Fahrt zu Ausbau, Werkstatt oder Aufbereitung"
      ]
    },
    {
      titel: "Leere Busse ohne Fahrgäste",
      id: "busse-ohne-fahrgaeste",
      text: [
        "Busse können überführt werden, wenn sie leer fahren: vom Hersteller zum Verkehrsbetrieb, zwischen Betriebshöfen, zur Werkstatt, zur Folierung oder nach dem Verkauf an den neuen Eigentümer. Voraussetzung ist ein Fahrer mit der für Busse erforderlichen Fahrerlaubnis.",
        "Fahrten mit Fahrgästen vermittelt Fahrerexpress nicht, weder im Linien- noch im Gelegenheitsverkehr."
      ]
    },
    {
      titel: "Was für jede Sonderüberführung gilt",
      text: [
        "Das Fahrzeug muss fahrbereit und verkehrssicher sein. Kennzeichen, Zulassung oder die für die Fahrt erforderliche Kennzeichnung sowie den Versicherungsschutz organisiert der Auftraggeber. Rote Kennzeichen oder Kurzzeitkennzeichen stellt Fahrerexpress nicht. Die Kosten richten sich nach Strecke, Fahrzeug und Zeitaufwand. Sie erhalten nach Ihrer Anfrage ein individuelles Angebot."
      ]
    }
  ],
  auftraggeber: [
    "fahrbereites und verkehrssicheres Fahrzeug",
    "Kennzeichen, Zulassung bzw. erforderliche Kennzeichnung und Versicherungsschutz",
    "Angaben zu Gewicht, Abmessungen und Aufbau",
    "Ansprechpartner für Übergabe und Übernahme sowie Fahrzeugpapiere"
  ],
  faq: [
    {
      frage: "Darf der Fahrer bei der Überführung eines Feuerwehrfahrzeugs Blaulicht nutzen?",
      antwort: "Nein. Eine Überführung ist keine Einsatzfahrt. Sondersignale bleiben ausgeschaltet, es gelten die allgemeinen Verkehrsregeln."
    },
    {
      frage: "Überführt Fahrerexpress auch private Wohnmobile?",
      antwort: "Die Vermittlung richtet sich an gewerbliche Auftraggeber wie Hersteller, Händler und Vermieter."
    },
    {
      frage: "Kann ein Bus mit Fahrgästen gefahren werden?",
      antwort: "Nein. Vermittelt werden nur Überführungen leerer Busse."
    },
    {
      frage: "Schleppt Fahrerexpress liegengebliebene Fahrzeuge ab?",
      antwort: "Fahrerexpress betreibt keinen eigenen Abschlepp- oder Bergedienst und stellt keine Fahrzeuge. Abschlepp- und Bergeunternehmen können aber einen Fahrer für ihr eigenes Fahrzeug anfragen."
    }
  ],
  verwandt: [
    {
      pfad: "/lkw-ueberfuehrung",
      text: "LKW-Überführung auf eigener Achse"
    },
    {
      pfad: "/ueberfuehrungsfahrer-nutzfahrzeuge",
      text: "Überführungsfahrer für Handel, Hersteller und Werkstätten"
    },
    {
      pfad: "/spezialfahrzeug-fahrer",
      text: "Fahrer für Spezialfahrzeuge"
    }
  ]
};

export default seite;
