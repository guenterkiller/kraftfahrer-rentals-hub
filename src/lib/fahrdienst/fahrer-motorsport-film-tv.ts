import type { FahrdienstSeite } from "../fahrdienstSeiten";
import renntransporter480 from "@/assets/fahrdienst-renntransporter-480.webp";
import renntransporter768 from "@/assets/fahrdienst-renntransporter-768.webp";
import renntransporter1024 from "@/assets/fahrdienst-renntransporter-1024.webp";
import uewagen480 from "@/assets/fahrdienst-uewagen-480.webp";
import uewagen768 from "@/assets/fahrdienst-uewagen-768.webp";
import uewagen1024 from "@/assets/fahrdienst-uewagen-1024.webp";

const seite: FahrdienstSeite = {
  pfad: "/fahrer-motorsport-film-tv",
  kurz: "Fahrer für Renntransporter und Produktionsfahrzeuge",
  teaser: "Renntransporter und Team-Trucks, Übertragungswagen und Technikfahrzeuge für Film- und Fernsehproduktionen.",
  title: "Fahrer für Renntransporter und Ü-Wagen | Fahrerexpress",
  description: "Fahrer für Renntransporter, Team-Trucks, Übertragungswagen und Technik-LKW von Film- und TV-Produktionen: selbstständige Fahrer für Ihr Fahrzeug.",
  "h1": "Fahrer für Motorsport-, Film- und TV-Produktionsfahrzeuge",
  einleitung: [
    "Rennteams und Produktionsfirmen haben eines gemeinsam: Ihre Fahrzeuge sind rollende Arbeitsplätze mit teurer Technik an Bord, und der Terminplan steht lange vorher fest. Fällt der Fahrer aus oder reicht die eigene Mannschaft für eine Veranstaltung nicht, steht mehr auf dem Spiel als eine verspätete Lieferung.",
    "Fahrerexpress vermittelt selbstständige Fahrer mit der passenden Fahrerlaubnis, die Ihren Renntransporter, Ihren Übertragungswagen oder Ihr Technikfahrzeug an den Einsatzort und zurück fahren.",
    "Hier geht es um Renntransporter, Team-Trucks und Produktionsfahrzeuge. Showtrucks, Roadshows sowie Messe- und Tourneefahrzeuge mit ihren eigenen Tätigkeiten finden Sie auf der Seite Showtruck- und Eventfahrer."
  ],
  abschnitte: [
    {
      titel: "Renntransporter und Team-Trucks im Motorsport",
      id: "motorsport",
      bild: {
        alt: "Dunkelgrauer Renntransporter-Sattelzug mit ausgefahrenem Vordach im Fahrerlager einer Rennstrecke",
        src: renntransporter1024,
        srcSet: `${renntransporter480} 480w, ${renntransporter768} 768w, ${renntransporter1024} 1024w`
      },
      text: [
        "Zwischen Werkstatt, Teststrecke und Rennwochenende liegen oft mehrere hundert Kilometer, und der Auflieger muss zu einer festen Zeit im Fahrerlager stehen. Sie können einen Fahrer für einzelne Veranstaltungen, für Testtage oder für mehrere Termine einer Saison anfragen.",
        "Vereinbart wird die Fahrleistung. Wenn der Fahrer beim Rangieren im Fahrerlager oder beim Auf- und Abbau mit anpacken soll, beschreiben Sie das bitte in der Anfrage."
      ],
      liste: [
        "Renntransporter für Fahrzeuge und Ersatzteile",
        "Team-Trucks mit Werkstatt- und Büroauflieger",
        "Hospitality- und Cateringauflieger",
        "Reifen-, Kraftstoff- und Materialtransporter der Teams"
      ]
    },
    {
      titel: "Übertragungswagen und Fahrzeuge für Film- und TV-Produktionen",
      id: "film-tv",
      bild: {
        alt: "Weißer Übertragungswagen mit aufgerichteter Satellitenantenne und Kabeltrommeln vor einem Stadion",
        src: uewagen1024,
        srcSet: `${uewagen480} 480w, ${uewagen768} 768w, ${uewagen1024} 1024w`
      },
      text: [
        "Bei Dreharbeiten und Live-Übertragungen wechseln die Fahrzeuge häufig den Standort, oft früh am Morgen oder nach Drehschluss. Produktionsfirmen, Sender und Technikdienstleister fragen Fahrer an, die das Fahrzeug zum Motiv oder Veranstaltungsort bringen und dort nach Anweisung abstellen.",
        "Die Bedienung von Sende-, Bild- und Tontechnik bleibt bei Ihrem Team. Der Fahrer übernimmt die Fahrt und, wenn vereinbart, das Rangieren am Einsatzort."
      ],
      liste: [
        "Übertragungswagen und Rüstwagen",
        "Licht-, Kamera- und Bühnenbau-LKW",
        "Aggregat- und Generatorfahrzeuge",
        "Garderoben-, Masken- und Aufenthaltsmobile",
        "Requisiten- und Ausstattungstransporte"
      ]
    },
    {
      titel: "Planung mit festen Terminen",
      text: [
        "Rennkalender und Drehpläne stehen früh fest. Fragen Sie deshalb mit Vorlauf an und nennen Sie alle Stationen, Fahrzeugabmessungen, die erforderliche Fahrerlaubnisklasse und Übernachtungen. Bei Auslandsterminen kommen Einsatzland und Route hinzu.",
        "Im Buchungsformular wählen Sie die Einsatztage einzeln aus. Reisetage und Tage vor Ort können Sie so getrennt angeben."
      ]
    },
    {
      titel: "Abgrenzung zu Showtrucks und Tourneen",
      text: [
        "Für Showtrucks, Werbefahrzeuge, Roadshows sowie Konzert- und Musicaltourneen gibt es eine eigene Leistungsseite mit eigenem Tarif. Welcher Tarif für Ihren Einsatz gilt, richtet sich nach Fahrzeug und Tätigkeit. Die veröffentlichten Tarife stehen auf der Seite Preise & Ablauf."
      ]
    }
  ],
  auftraggeber: [
    "Fahrzeug einschließlich Zulassung und Versicherung, auch für die transportierte Technik",
    "Zufahrtsberechtigungen, Akkreditierung und Stellplatz am Einsatzort",
    "Termin- und Routenplan mit Ansprechpartnern",
    "Unterkunft bzw. Abstimmung der Übernachtung bei mehrtägigen Einsätzen"
  ],
  faq: [
    {
      frage: "Kann ein Fahrer für eine ganze Rennsaison angefragt werden?",
      antwort: "Sie können mehrere Termine anfragen. Jeder Einsatz wird einzeln abgestimmt und hängt davon ab, ob zum Termin ein passender selbstständiger Fahrer verfügbar ist."
    },
    {
      frage: "Bedient der Fahrer die Technik im Übertragungswagen?",
      antwort: "Nein. Vermittelt wird die Fahrleistung. Die Technik bedient Ihr eigenes Team."
    },
    {
      frage: "Wer versichert Fahrzeug und Ladung?",
      antwort: "Fahrzeug, Ausrüstung und transportierte Technik versichert der Auftraggeber."
    }
  ],
  verwandt: [
    {
      pfad: "/showtruck-eventfahrer",
      text: "Showtruck- und Eventfahrer"
    },
    {
      pfad: "/lkw-fahrer-europaweit",
      text: "LKW-Fahrer für Europa-Touren"
    },
    {
      pfad: "/preise-und-ablauf",
      text: "Preise & Ablauf"
    }
  ]
};

export default seite;
