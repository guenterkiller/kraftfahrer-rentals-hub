import { Link } from "react-router-dom";
import { CheckCircle, Info, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NotFound from "./NotFound";
import { useSEO } from "@/hooks/useSEO";
import { BOOKING_LINK } from "@/lib/bookingNavigation";
import { FAHRDIENST_SEITEN, FAHRDIENST_UEBERSICHT, findFahrdienstSeite, type FahrdienstSeite as Seite } from "@/lib/fahrdienstSeiten";

import feuerwehr from "@/assets/fahrdienst-feuerwehr.webp";
import abschlepp from "@/assets/fahrdienst-abschlepp.webp";
import wohnmobil from "@/assets/fahrdienst-wohnmobil.webp";
import renntransporter from "@/assets/fahrdienst-renntransporter.webp";
import uewagen from "@/assets/fahrdienst-uewagen.webp";
import hilfsgueter from "@/assets/fahrdienst-hilfsgueter.webp";
import mobilkran from "@/assets/fahrdienst-mobilkran.webp";
import tanksilo from "@/assets/fahrdienst-tanksilo.webp";

const BILDER: Record<string, string> = { feuerwehr, abschlepp, wohnmobil, renntransporter, uewagen, hilfsgueter, mobilkran, tanksilo };

const BASE = "https://www.kraftfahrer-mieten.com";
const linkClass = "text-primary underline underline-offset-2 hover:no-underline font-medium";

const Inhalt = ({ seite }: { seite: Seite }) => {
  const url = `${BASE}${seite.pfad}`;
  useSEO({
    title: seite.title,
    description: seite.description,
    hreflang: { de: url, "x-default": url },
    breadcrumbs: [
      { name: "Startseite", url: BASE },
      { name: "Fahrdienstleistungen für Unternehmen", url: `${BASE}${FAHRDIENST_UEBERSICHT}` },
      { name: seite.kurz, url },
    ],
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Service",
      name: seite.kurz,
      serviceType: "B2B Fahrervermittlung",
      description: seite.description,
      url,
      provider: {
        "@type": "LocalBusiness",
        name: "Fahrerexpress-Agentur – Günter Killer",
        url: BASE,
        telephone: "+49-1577-1442285",
      },
      areaServed: { "@type": "Country", name: "Deutschland" },
    },
  });

  const weitere = FAHRDIENST_SEITEN.filter((s) => s.pfad !== seite.pfad);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50">
        Zum Hauptinhalt springen
      </a>
      <Navigation />

      <main id="main-content" className="pt-16">
        <section className="py-12 md:py-16 px-4 bg-gradient-to-br from-background to-muted/30">
          <div className="max-w-4xl mx-auto">
            <nav aria-label="Brotkrumen" className="text-sm text-muted-foreground mb-6">
              <Link to="/" className="underline">Startseite</Link>
              <span aria-hidden="true"> › </span>
              <Link to={FAHRDIENST_UEBERSICHT} className="underline">Fahrdienstleistungen</Link>
              <span aria-hidden="true"> › </span>
              <span>{seite.kurz}</span>
            </nav>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 break-words hyphens-auto">{seite.h1}</h1>
            {seite.einleitung.map((p) => (
              <p key={p} className="text-lg text-muted-foreground mb-4 leading-relaxed">{p}</p>
            ))}
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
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

        {seite.abschnitte.map((a, i) => (
          <section key={a.titel} id={a.id} className={`py-10 px-4 scroll-mt-20 ${i % 2 === 1 ? "bg-muted/50" : ""}`}>
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">{a.titel}</h2>
              {a.bild && BILDER[a.bild.name] && (
                <figure className="mb-6">
                  <img
                    src={BILDER[a.bild.name]}
                    alt={a.bild.alt}
                    width={1024}
                    height={683}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto rounded-lg border"
                  />
                  <figcaption className="text-xs text-muted-foreground mt-2">Symbolbild</figcaption>
                </figure>
              )}
              {a.text?.map((p) => (
                <p key={p} className="text-muted-foreground mb-4 leading-relaxed">{p}</p>
              ))}
              {a.liste && (
                <ul className="grid sm:grid-cols-2 gap-3 mt-2">
                  {a.liste.map((v) => (
                    <li key={v} className="flex items-start gap-2 p-3 border rounded-lg bg-background">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}

        <section className="py-10 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{seite.auftraggeberTitel ?? "Was der Auftraggeber stellt"}</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              {seite.auftraggeber.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-6 px-4">
          <div className="max-w-4xl mx-auto border-2 border-primary/20 rounded-lg p-6 bg-primary/5">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" aria-hidden="true" /> So arbeitet Fahrerexpress
            </h2>
            <p className="text-muted-foreground mb-3">
              Fahrerexpress vermittelt selbstständige Fahrer an Unternehmen. Fahrerexpress stellt keine Fahrzeuge und beschäftigt keine Fahrer. Ihre Anfrage ist unverbindlich; ein Auftrag kommt erst zustande, wenn ein Fahrer zugeteilt ist und Fahrerexpress den Einsatz in Textform bestätigt.
            </p>
            <p className="text-muted-foreground">
              Die geltenden Tarife finden Sie unter{" "}
              <Link to="/preise-und-ablauf" className={linkClass}>Preise &amp; Ablauf</Link>, die Einzelheiten der Vermittlung unter{" "}
              <Link to="/vermittlung" className={linkClass}>Vermittlung</Link>.
            </p>
          </div>
        </section>

        <section className="py-10 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">Häufige Fragen</h2>
            <div className="space-y-4">
              {seite.faq.map((f) => (
                <details key={f.frage} className="group rounded-lg border border-muted p-4">
                  <summary className="font-semibold cursor-pointer group-open:text-primary">{f.frage}</summary>
                  <p className="mt-3 text-muted-foreground">{f.antwort}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="py-10 px-4 bg-muted/50">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Passende Leistungen</h2>
            <ul className="space-y-2 mb-8">
              {seite.verwandt.map((v) => (
                <li key={v.pfad}>
                  <Link to={v.pfad} className={linkClass}>{v.text}</Link>
                </li>
              ))}
            </ul>
            <h3 className="text-lg font-semibold mb-3">Weitere Fahrdienstleistungen</h3>
            <ul className="grid sm:grid-cols-2 gap-2 mb-8">
              {weitere.map((s) => (
                <li key={s.pfad}>
                  <Link to={s.pfad} className={linkClass}>{s.kurz}</Link>
                </li>
              ))}
              <li>
                <Link to={FAHRDIENST_UEBERSICHT} className={linkClass}>Alle Fahrdienstleistungen im Überblick</Link>
              </li>
            </ul>
            <Button size="lg" asChild className="text-lg px-8 py-3 bg-red-600 hover:bg-red-700 text-white">
              <Link to={BOOKING_LINK} className="no-underline">Zum Buchungsformular</Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

const FahrdienstSeite = ({ pfad }: { pfad: string }) => {
  const seite = findFahrdienstSeite(pfad);
  return seite ? <Inhalt seite={seite} /> : <NotFound />;
};

export default FahrdienstSeite;
