import type { FahrdienstSeite } from "../fahrdienstSeiten";
import hilfsgueter480 from "@/assets/fahrdienst-hilfsgueter-480.webp";
import hilfsgueter768 from "@/assets/fahrdienst-hilfsgueter-768.webp";
import hilfsgueter1024 from "@/assets/fahrdienst-hilfsgueter-1024.webp";

const seite: FahrdienstSeite = {
  pfad: "/fahrer-humanitaere-logistik",
  kurz: "Fahrer für Hilfsgüter- und Versorgungsfahrten",
  teaser: "Für Hilfsorganisationen, Unternehmen und öffentliche Auftraggeber: Fahrer für Hilfsgüter, Material- und Versorgungsfahrten mit Ihrem Fahrzeug.",
  title: "Fahrer für Hilfsgüter & Versorgungsfahrten | Fahrerexpress",
  description: "Fahrer für Hilfsgüter, zivile und militärische Material- und Versorgungsfahrten, Katastrophenlogistik, Ukraine und Krisengebiete – auf Anfrage.",
  "h1": "Fahrer für humanitäre Logistik, Hilfsgüter- und Versorgungsfahrten",
  einleitung: [
    "Hilfsorganisationen, Vereine und Unternehmen, die Sachspenden oder Hilfsgüter transportieren, verfügen häufig über ein Fahrzeug oder mieten eines an, haben aber keinen Fahrer mit der erforderlichen Fahrerlaubnis. Das gilt für Sammeltransporte ebenso wie für die Versorgung nach Hochwasser oder Sturm.",
    "Fahrerexpress vermittelt dafür selbstständige LKW-Fahrer – für Hilfsgütertransporte ebenso wie für zivile und militärische Material- und Versorgungsfahrten und für Sondereinsätze im In- und Ausland. Schildern Sie uns Ihr Vorhaben, wir stimmen den Einsatz persönlich mit Ihnen ab."
  ],
  abschnitte: [
    {
      titel: "Mögliche Einsätze",
      bild: {
        alt: "Weißer Sattelzug mit geöffneter Plane wird an einer Lagerrampe mit Paletten voller Hilfsgüter und Trinkwasser beladen",
        src: hilfsgueter1024,
        srcSet: `${hilfsgueter480} 480w, ${hilfsgueter768} 768w, ${hilfsgueter1024} 1024w`
      },
      liste: [
        "Transport von Sachspenden von Sammelstellen zu Zentrallagern",
        "Versorgungsfahrten mit Trinkwasser, Lebensmitteln, Decken oder Baumaterial nach Unwetter und Hochwasser im Inland",
        "Transporte zu Umschlagpunkten und Lagern von Hilfsorganisationen in Europa",
        "Rückführung von Leihgeräten und Material nach Ende eines Einsatzes",
        "Material- und Versorgungsfahrten für zivile und militärische Auftraggeber",
        "Sondereinsätze im In- und Ausland auf Anfrage"
      ]
    },
    {
      titel: "Fahrten in die Ukraine und in andere Krisen- und Kriegsgebiete",
      id: "ukraine-krisengebiete",
      text: [
        "Fahrten in die Ukraine und in andere Krisen- und Kriegsgebiete können Sie bei Fahrerexpress anfragen – für Hilfsgüter ebenso wie für Material- und Versorgungsfahrten. Wir stimmen Route, Übergabepunkt, Zeitplan und Ansprechpartner mit Ihnen ab und suchen für Ihre Tour einen passend qualifizierten Fahrer.",
        "Die Fahrt kann an einem Umschlaglager im Nachbarland, an einem vereinbarten Übergabepunkt oder am Bestimmungsort im Land enden – so, wie es Ihr Einsatz erfordert. Bitte halten Sie die für Strecke und Zielland gültige Fahrzeugversicherung sowie die Begleitpapiere bereit und benennen Sie einen erreichbaren Ansprechpartner am Ziel."
      ]
    },
    {
      titel: "Zivile und militärische Material- und Versorgungsfahrten",
      id: "material-versorgungsfahrten",
      text: [
        "Fahrerexpress vermittelt Fahrer auch für Material- und Versorgungsfahrten ziviler und militärischer Auftraggeber sowie für Sondereinsätze, zum Beispiel mit Ausrüstung, Ersatzteilen, Verpflegung, Betriebsstoffen oder Fahrzeugen auf eigener Achse. Branche, Ladegut, Einsatzzweck und Einsatzort stehen einer Anfrage nicht entgegen.",
        "Sie stellen das Fahrzeug und halten die für Ladung und Strecke erforderlichen Genehmigungen und Begleitpapiere bereit. Der Fahrer bringt die für Fahrzeug und Ladung nötigen Fahrerlaubnisse und Nachweise mit. Auf Ihre Anfrage erhalten Sie eine klare Rückmeldung. Fahrten mit Fahrgästen vermittelt Fahrerexpress nicht."
      ]
    },
    {
      titel: "Was Organisationen vorbereiten sollten",
      text: [
        "Für die Abstimmung werden Angaben zu Fahrzeug, Ladung, Gewicht, Route und Empfänger benötigt. Bei Fahrten ins Ausland kommen Zoll- und Begleitpapiere, eine für die Zielländer gültige Fahrzeugversicherung sowie ein Ansprechpartner am Zielort hinzu.",
        "Auch bei gemeinnützigen Transporten gelten die Vorschriften des Straßenverkehrs, darunter Lenk- und Ruhezeiten und Ladungssicherung."
      ]
    },
    {
      titel: "Vergütung",
      text: [
        "Die Fahrer sind selbstständige Unternehmer und werden für ihre Leistung vergütet. Es gelten die Tarife der Seite Preise & Ablauf, sofern nicht für einen besonderen Einsatz eine individuelle Vereinbarung getroffen wird."
      ]
    }
  ],
  auftraggeber: [
    "eigenes oder angemietetes Fahrzeug mit gültiger Versicherung für die gesamte Strecke",
    "Lade- und Begleitpapiere, bei Auslandsfahrten Zollunterlagen",
    "Ansprechpartner an Lade- und Entladeort",
    "Hilfe beim Be- und Entladen, soweit erforderlich"
  ],
  faq: [
    {
      frage: "Fahren die vermittelten Fahrer in Kriegsgebiete?",
      antwort: "Solche Einsätze können Sie anfragen – in die Ukraine ebenso wie in andere Krisen- und Kriegsgebiete. Fahrerexpress stimmt Route, Übergabepunkt oder Bestimmungsort und Zeitplan mit Ihnen ab und sucht dafür einen qualifizierten Fahrer."
    },
    {
      frage: "Vermittelt Fahrerexpress auch Fahrer für militärische Transporte?",
      antwort: "Ja. Material- und Versorgungsfahrten für militärische Auftraggeber können Sie ebenso anfragen wie zivile. Die erforderlichen Genehmigungen und Begleitpapiere stellt der Auftraggeber."
    },
    {
      frage: "Stellt Fahrerexpress einen LKW für den Hilfstransport?",
      antwort: "Nein. Fahrerexpress vermittelt nur Fahrer. Das Fahrzeug stellt die Organisation oder mietet es bei einem Fahrzeugvermieter."
    },
    {
      frage: "Arbeiten die Fahrer ehrenamtlich?",
      antwort: "Nein. Vermittelt werden selbstständige Fahrer gegen Vergütung nach den geltenden Tarifen."
    }
  ],
  verwandt: [
    {
      pfad: "/lkw-fahrer-kurzfristig",
      text: "LKW-Fahrer kurzfristig"
    },
    {
      pfad: "/lkw-ueberfuehrung",
      text: "LKW-Überführung auf eigener Achse"
    },
    {
      pfad: "/preise-und-ablauf",
      text: "Preise & Ablauf"
    }
  ]
};

export default seite;
