import { Link } from "react-router-dom";
import { Info, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useSEO } from "@/hooks/useSEO";
import { BOOKING_LINK } from "@/lib/bookingNavigation";
import { BESTEHENDE_LEISTUNGEN, FAHRDIENST_SEITEN, FAHRDIENST_UEBERSICHT, SONDERFAELLE, UEBERSICHT_SEO } from "@/lib/fahrdienstSeiten";

const BASE = "https://www.kraftfahrer-mieten.com";
const URL = `${BASE}${FAHRDIENST_UEBERSICHT}`;
const linkClass = "text-primary underline underline-offset-2 hover:no-underline font-medium";

const Karte = ({ pfad, titel, text }: { pfad: string; titel: string; text: string }) => (
  <li className="border rounded-lg p-5 bg-background">
    <h3 className="text-lg font-semibold mb-2">
      <Link to={pfad} className={linkClass}>{titel}</Link>
    </h3>
    <p className="text-muted-foreground">{text}</p>
  </li>
);

const Fahrdienstleistungen = () => {
  useSEO({
    title: UEBERSICHT_SEO.title,
    description: UEBERSICHT_SEO.description,
    hreflang: { de: URL, "x-default": URL },
    breadcrumbs: [
      { name: "Startseite", url: BASE },
      { name: "Fahrdienstleistungen für Unternehmen", url: URL },
    ],
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: UEBERSICHT_SEO.title,
      description: UEBERSICHT_SEO.description,
      url: URL,
    },
  });

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50">
        Zum Hauptinhalt springen
      </a>
      <Navigation />

      <main id="main-content" className="pt-16">
        <section className="py-12 md:py-16 px-4 bg-gradient-to-br from-background to-muted/30">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 break-words hyphens-auto">{UEBERSICHT_SEO.h1}</h1>
            <p className="text-lg text-muted-foreground mb-4 leading-relaxed max-w-3xl">
              Sie haben das Fahrzeug, aber für eine Fahrt, eine Tour oder einige Wochen fehlt der Fahrer? Fahrerexpress vermittelt selbstständige Fahrer an Unternehmen in ganz Deutschland. Diese Übersicht ordnet die Leistungen nach Fahrzeugart, Einsatzbereich und Branche, damit Sie schnell die passende Beschreibung finden.
            </p>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-3xl">
              Jede Anfrage wird einzeln geprüft. Ob ein Fahrer mit der passenden Qualifikation zur Verfügung steht, erfahren Sie nach Ihrer Anfrage.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild className="text-lg px-8 py-3 bg-red-600 hover:bg-red-700 text-white">
                <Link to={BOOKING_LINK} className="no-underline">Fahrer unverbindlich anfragen</Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="text-lg px-8 py-3">
                <a href="tel:+4915771442285" className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Anrufen
                </a>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-12 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Fahrer nach Einsatzbereich und Branche</h2>
            <p className="text-muted-foreground mb-6 max-w-3xl">
              Fahrzeugbewegungen, besondere Fahrzeugarten und Einsätze außerhalb des klassischen Speditionsgeschäfts.
            </p>
            <ul className="grid md:grid-cols-2 gap-4">
              {FAHRDIENST_SEITEN.map((s) => (
                <Karte key={s.pfad} pfad={s.pfad} titel={s.kurz} text={s.teaser} />
              ))}
            </ul>
          </div>
        </section>

        <section className="py-12 px-4 bg-muted/50">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Besondere Fahrzeuge direkt finden</h2>
            <p className="text-muted-foreground mb-6 max-w-3xl">
              Sie suchen einen Fahrer für ein bestimmtes Fahrzeug? Diese Verweise führen direkt zum passenden Abschnitt.
            </p>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
              {SONDERFAELLE.map((f) => (
                <li key={f.anker}>
                  <Link to={`${f.pfad}#${f.anker}`} className={linkClass}>{f.text}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-12 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Kernleistungen von Fahrerexpress</h2>
            <p className="text-muted-foreground mb-6 max-w-3xl">
              Die folgenden Seiten beschreiben die häufigsten Anfragen. Die dort genannten Tarife gelten unverändert.
            </p>
            <ul className="grid md:grid-cols-2 gap-4">
              {BESTEHENDE_LEISTUNGEN.map((s) => (
                <Karte key={s.pfad} pfad={s.pfad} titel={s.text} text={s.teaser} />
              ))}
            </ul>
          </div>
        </section>

        <section className="py-12 px-4 bg-muted/50">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">So läuft eine Anfrage ab</h2>
            <ol className="space-y-4 max-w-3xl">
              {[
                ["Anfrage senden", "Sie beschreiben im Buchungsformular Fahrzeug, Tätigkeit, Einsatzort und die gewünschten Einsatztage."],
                ["Prüfung", "Fahrerexpress prüft, ob ein selbstständiger Fahrer mit passender Qualifikation für den Zeitraum in Frage kommt."],
                ["Bestätigung", "Ein Auftrag kommt erst zustande, wenn ein Fahrer zugeteilt ist und Fahrerexpress den Einsatz in Textform bestätigt."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4 p-4 bg-background border rounded-lg">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">{i + 1}</span>
                  <p><strong>{t}:</strong> <span className="text-muted-foreground">{d}</span></p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-6 px-4 pb-12">
          <div className="max-w-5xl mx-auto border-2 border-primary/20 rounded-lg p-6 bg-primary/5">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" aria-hidden="true" /> Was Fahrerexpress nicht anbietet
            </h2>
            <p className="text-muted-foreground mb-3">
              Fahrerexpress stellt keine Fahrzeuge, beschäftigt keine Fahrer und betreibt keine Arbeitnehmerüberlassung. Fahrten mit Fahrgästen werden nicht vermittelt. Fahrzeugtransporte auf Tieflader oder Anhänger gehören nicht zum Angebot.
            </p>
            <p className="text-muted-foreground">
              Tarife und Zuschlagsregeln stehen unter{" "}
              <Link to="/preise-und-ablauf" className={linkClass}>Preise &amp; Ablauf</Link>, die Grundlagen der Zusammenarbeit unter{" "}
              <Link to="/vermittlung" className={linkClass}>Vermittlung</Link>.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Fahrdienstleistungen;
