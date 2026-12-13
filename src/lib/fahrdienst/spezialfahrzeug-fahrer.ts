import type { FahrdienstSeite } from "../fahrdienstSeiten";
import mobilkran480 from "@/assets/fahrdienst-mobilkran-480.webp";
import mobilkran768 from "@/assets/fahrdienst-mobilkran-768.webp";
import mobilkran1024 from "@/assets/fahrdienst-mobilkran-1024.webp";
import tanksilo480 from "@/assets/fahrdienst-tanksilo-480.webp";
import tanksilo768 from "@/assets/fahrdienst-tanksilo-768.webp";
import tanksilo1024 from "@/assets/fahrdienst-tanksilo-1024.webp";

const seite: FahrdienstSeite = {
  pfad: "/spezialfahrzeug-fahrer",
  kurz: "Fahrer für Spezialfahrzeuge",
  teaser: "Abrollkipper, Kommunal- und Entsorgungsfahrzeuge, Saugwagen, Fahrmischer: Fahrer mit Erfahrung auf dem jeweiligen Aufbau.",
  title: "Fahrer für Spezialfahrzeuge buchen | Fahrerexpress",
  description: "Fahrer für Abrollkipper, Fahrmischer, Entsorgungs- und Kommunalfahrzeuge, Mobilkran, Tank- und Silofahrzeuge: selbstständige Fahrer nach Qualifikation.",
  "h1": "Fahrer für Spezialfahrzeuge – Kommunal-, Entsorgungs- und Baufahrzeuge",
  einleitung: [
    "Bei Spezialfahrzeugen reicht die Fahrerlaubnis allein selten aus. Wer einen Abrollkipper, ein Saugfahrzeug oder eine Kehrmaschine fährt, muss auch den Aufbau bedienen können. Fahrerexpress vermittelt selbstständige Fahrer und fragt deshalb neben der Führerscheinklasse die Erfahrung mit dem konkreten Fahrzeugtyp ab.",
    "Ob für Ihr Fahrzeug ein passender Fahrer zur Verfügung steht, wird für jede Anfrage einzeln geprüft."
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
        "LKW mit Ladekran"
      ]
    },
    {
      titel: "Zusatzqualifikationen",
      text: [
        "Für manche Fahrzeuge und Ladungen sind über die Fahrerlaubnis hinaus Nachweise erforderlich, zum Beispiel ein Befähigungsnachweis für Ladekrane, eine ADR-Bescheinigung bei Gefahrgut oder betriebliche Unterweisungen für Aufbau und Arbeitsverfahren. Nennen Sie bitte in der Anfrage, welche Nachweise Sie voraussetzen.",
        "Krane und Ladekrane werden nur Fahrern zugeordnet, die die jeweils geforderte Zusatzqualifikation nachweisen können. Ist kein entsprechend qualifizierter Fahrer verfügbar, erhalten Sie dazu eine Rückmeldung."
      ]
    },
    {
      titel: "Mobilkran und Autokran",
      id: "mobilkran-autokran",
      bild: {
        alt: "Gelber Mobilkran mit eingefahrenem Ausleger in Transportstellung auf einer Bundesstraße",
        src: mobilkran1024,
        srcSet: `${mobilkran480} 480w, ${mobilkran768} 768w, ${mobilkran1024} 1024w`
      },
      text: [
        "Bei Mobilkranen sind zwei Aufgaben zu unterscheiden. Für die Fahrt auf der Straße, etwa vom Betriebshof zur Baustelle oder zwischen zwei Einsatzorten, braucht der Fahrer die zum Fahrzeug passende Fahrerlaubnis und Erfahrung mit schweren, mehrachsigen Fahrzeugen. Für den Kranbetrieb selbst ist zusätzlich die Befähigung als Kranführer erforderlich, und der Kranführer muss vom Unternehmer mit dem Führen des Krans beauftragt sein.",
        "Fahrerexpress ordnet Anfragen für Mobil- und Autokrane nur Fahrern zu, die die verlangte Qualifikation nachweisen können. Bitte geben Sie an, ob nur die Straßenfahrt oder auch der Kranbetrieb gemeint ist, und nennen Sie Krantyp, Traglastklasse und die geforderten Nachweise. Ausnahmegenehmigungen und Auflagen für die Straßenfahrt liegen beim Auftraggeber."
      ]
    },
    {
      titel: "Tankwagen, Silofahrzeuge und Gefahrgut (ADR)",
      id: "tank-silo-adr",
      bild: {
        alt: "Silofahrzeug und Edelstahl-Tankauflieger an einer industriellen Ladestation",
        src: tanksilo1024,
        srcSet: `${tanksilo480} 480w, ${tanksilo768} 768w, ${tanksilo1024} 1024w`
      },
      text: [
        "Tank- und Silofahrzeuge verlangen mehr als das Fahren: Die Ladung bewegt sich im Behälter, und beim Be- und Entladen arbeitet der Fahrer mit Schläuchen, Kupplungen, Pumpe oder Kompressor. Für Gefahrgut in Tanks ist die ADR-Bescheinigung mit dem dafür vorgesehenen Aufbaukurs Voraussetzung.",
        "Im Buchungsformular können Sie ADR sowie Tank- oder Silotransporte als Anforderung auswählen. Nennen Sie zusätzlich das Produkt und die Art der Entladung, damit die Erfahrung des Fahrers dazu passt."
      ],
      liste: [
        "Tankzüge für Mineralöl und Kraftstoffe",
        "Chemie- und Flüssigkeitstransporte im Tankauflieger",
        "Lebensmitteltank, zum Beispiel für Milch oder Speiseöl",
        "Silofahrzeuge für Zement, Kalk und andere Baustoffe",
        "Silofahrzeuge für Granulat, Futtermittel und Mehl"
      ]
    },
    {
      titel: "Schwertransport und Tieflader mit Ihrem Fahrzeug",
      id: "schwertransport-tieflader",
      text: [
        "Wenn Ihre Schwerlastzugmaschine oder Ihr Tiefladerzug bereitsteht und der Fahrer fehlt, können Sie einen selbstständigen Fahrer mit Erfahrung im Großraum- und Schwerverkehr anfragen. Typische Ladungen sind Baumaschinen, Krane in Teilen, Behälter, Trafos und Fertigteile.",
        "Genehmigungen, Streckenprüfung, Auflagen und Begleitung organisiert der Auftraggeber. Fahrer für Begleitfahrzeuge mit BF3-Berechtigung finden Sie auf der Seite zu BF3-Begleitfahrzeugen. Einen eigenen Tieflader oder eine Zugmaschine stellt Fahrerexpress nicht."
      ]
    },
    {
      titel: "Kommunale Betriebe und Entsorgung",
      text: [
        "Bauhöfe, Stadtreinigungen und Entsorgungsunternehmen fragen vor allem dann an, wenn ein Fahrzeug wegen eines fehlenden Fahrers stehen würde. Der vermittelte Fahrer übernimmt die vereinbarte Fahrleistung mit Ihrem Fahrzeug. Tourenplanung, Lader und Einweiser bleiben in Ihrer Organisation."
      ]
    },
    {
      titel: "Abgrenzung zu Baumaschinen",
      text: [
        "Für Bagger, Radlader und andere Baumaschinen gibt es eine eigene Leistung mit eigenem Tarif. Dasselbe gilt für Mischmeister an Flüssigbodenanlagen."
      ]
    }
  ],
  auftraggeber: [
    "Fahrzeug mit Aufbau in betriebssicherem Zustand einschließlich Versicherung",
    "Einweisung in das konkrete Fahrzeug und in betriebliche Sicherheitsregeln",
    "Angabe der vorausgesetzten Nachweise und Zusatzqualifikationen",
    "persönliche Schutzausrüstung, soweit sie betriebsspezifisch ist"
  ],
  faq: [
    {
      frage: "Vermittelt Fahrerexpress auch Kranführer?",
      antwort: "Anfragen für LKW mit Ladekran sind möglich. Eine Zuordnung erfolgt nur, wenn ein Fahrer die geforderte Zusatzqualifikation nachweisen kann."
    },
    {
      frage: "Welcher Preis gilt für Spezialfahrzeuge?",
      antwort: "Die Einordnung richtet sich nach Fahrzeug und Tätigkeit. Die geltenden Tarife stehen auf der Seite Preise & Ablauf. Bei besonderem Bedarf erhalten Sie nach Ihrer Anfrage eine individuelle Rückmeldung."
    },
    {
      frage: "Bringt der Fahrer ein Fahrzeug mit?",
      antwort: "Nein. Fahrerexpress vermittelt nur Fahrer. Fahrzeug und Aufbau stellt der Auftraggeber."
    }
  ],
  verwandt: [
    {
      pfad: "/baumaschinenfuehrer-buchen",
      text: "Baumaschinenführer buchen"
    },
    {
      pfad: "/fluessigboden-service",
      text: "Mischmeister für Flüssigboden"
    },
    {
      pfad: "/lkw-fahrer-buchen",
      text: "LKW CE Fahrer buchen"
    }
  ]
};

export default seite;
