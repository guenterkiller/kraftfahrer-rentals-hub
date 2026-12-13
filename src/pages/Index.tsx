import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import { useSEO } from "@/hooks/useSEO";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Suspense, lazy } from "react";
import { ArrowRight } from "lucide-react";
import showtruckMobile from "@/assets/showtruck-event-640.webp";
import showtruckDesktop from "@/assets/showtruck-event-1024.webp";

// ============================================
// DIRECT IMPORTS für zuverlässiges Rendering
// Lazy-loading nur für Footer (below-fold)
// ============================================
import ProductCards from "@/components/ProductCards";
import ProcessSteps from "@/components/ProcessSteps";
import WhyFahrerexpress from "@/components/WhyFahrerexpress";
import TestimonialsSection from "@/components/TestimonialsSection";

import FahreranfrageSection from "@/components/FahreranfrageSection";

// Abschnitte unterhalb des Buchungsformulars als eigene Code-Teile laden (kleinerer Startcode).
// Formular und alles darüber bleiben direkt eingebunden (Sprungziel und Installationsknopf stabil).
const LegalSecuritySection = lazy(() => import("@/components/LegalSecuritySection"));
const BookingPriorityBanner = lazy(() => import("@/components/BookingPriorityBanner"));
const EUDriverRecruitment = lazy(() => import("@/components/EUDriverRecruitment"));
const ContactSection = lazy(() => import("@/components/ContactSection"));

// Footer lazy-loaded (ganz unten)
const Footer = lazy(() => import("@/components/Footer"));

const Index = () => {
  useSEO({
    title: "LKW Fahrer buchen & mieten – deutschlandweit ab 349 €",
    description: "LKW Fahrer deutschlandweit buchen – Ersatzfahrer, Aushilfsfahrer & Mietfahrer bundesweit. Kurzfristig, auf Abruf, ohne Arbeitnehmerüberlassung.",
    keywords: "LKW Fahrer buchen deutschlandweit, Kraftfahrer mieten bundesweit, CE Fahrer deutschlandweit, Ersatzfahrer LKW, Aushilfsfahrer LKW, Mietfahrer LKW, Leihfahrer LKW, Fahrer leihen, Fahrer bestellen, Fahrer-Dienstleistungen, externe LKW Fahrer, Fahrer Dienstleister, Fahrer sofort, Fahrer auf Abruf, Fahrer tageweise, Fahrer wochenweise, Notfallfahrer, Urlaubsvertretung Fahrer, Krankheitsvertretung Fahrer, Vertretungsfahrer, Fahrerausfall, Kipper Fahrer, Baustellen Fahrer, Sattelzug Fahrer, Fahrmischer Fahrer, Baumaschinenführer buchen, LKW Fahrer Vermittlung, Fahrer kurzfristig verfügbar",
    ogImage: "https://www.kraftfahrer-mieten.com/uploads/facebook-preview-v2.jpg",
    hreflang: {
      'de': 'https://www.kraftfahrer-mieten.com/',
      'de-AT': 'https://www.kraftfahrer-mieten.com/',
      'de-CH': 'https://www.kraftfahrer-mieten.com/',
      'en': 'https://www.kraftfahrer-mieten.com/',
      'pl': 'https://www.kraftfahrer-mieten.com/',
      'ro': 'https://www.kraftfahrer-mieten.com/',
      'bg': 'https://www.kraftfahrer-mieten.com/',
      'hu': 'https://www.kraftfahrer-mieten.com/',
      'x-default': 'https://www.kraftfahrer-mieten.com/'
    },
    faqData: [
      {
        question: "Ist Fahrerexpress eine Zeitarbeitsfirma?",
        answer: "Nein."
      },
      {
        question: "Stellen Sie Fahrzeuge oder Maschinen?",
        answer: "Nein."
      },
      {
        question: "Arbeiten die Fahrer selbstständig?",
        answer: "Ja."
      },
      {
        question: "Gibt es Arbeitnehmerüberlassung?",
        answer: "Nein."
      },
      {
        question: "Wie funktioniert die Zusammenarbeit?",
        answer: "Sie erhalten eine übersichtliche Rechnung direkt von der Fahrerexpress-Agentur. Die Einsätze werden über uns gebündelt abgerechnet – die Fahrer arbeiten als selbstständige Unternehmer. Hinweis: Unsere Fahrer arbeiten als selbstständige Unternehmer auf Basis eines Dienst- oder Werkvertrags. Es handelt sich nicht um Arbeitnehmerüberlassung."
      },
      {
        question: "Wie schnell können Fahrer verfügbar sein?",
        answer: "Kurzfristige Einsätze ab etwa 24 Stunden Vorlauf können möglich sein; eine kurzfristige Vermittlung ist nicht garantiert. Sie erhalten zunächst die Bestätigung „Ihre Fahreranfrage ist eingegangen“ – unverbindlich und ohne Kosten. Nach der verbindlichen Zuweisung erhalten Sie die Einsatzbestätigung durch Fahrerexpress mit den vereinbarten Konditionen und Fahrerdaten."
      },
      {
        question: "Welche Führerscheinklassen sind verfügbar?",
        answer: "C+E (Sattelzug), C, C1+E, ADR-Schein, Ladekran-Erfahrung, Fahrmischer-Qualifikation und weitere Spezialführerscheine je nach Anfrage."
      },
      {
        question: "Sind die Fahrer versichert?",
        answer: "Für die ordnungsgemäße Durchführung des Einsatzes ist der eingesetzte selbstständige Unternehmer im Rahmen der gesetzlichen Vorschriften eigenverantwortlich. Eine Prüfung des konkreten Versicherungsschutzes obliegt dem jeweiligen Einzelfall."
      }
    ],
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
        "name": "LKW-Fahrer buchen deutschlandweit & Kraftfahrer mieten bundesweit - Fahrerexpress",
        "description": "LKW-Fahrer deutschlandweit buchen und Kraftfahrer bundesweit mieten - selbstständige Berufskraftfahrer in ganz Deutschland ohne Arbeitnehmerüberlassung",
      "url": "https://www.kraftfahrer-mieten.com/",
      "mainEntity": {
        "@type": "LocalBusiness",
        "name": "Fahrerexpress-Agentur - Günter Killer",
        "description": "LKW CE Fahrer (349 €) sowie Baumaschinenführer / Mischmeister (489 €) deutschlandweit buchen – selbstständige Subunternehmer bundesweit verfügbar, keine Arbeitnehmerüberlassung",
        "url": "https://www.kraftfahrer-mieten.com",
        "telephone": "+49-1577-1442285",
        "priceRange": "Faire Preise",
        "areaServed": {
          "@type": "Country",
          "name": "Deutschland"
        },
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Walther-von-Cronberg-Platz 12",
          "addressLocality": "Frankfurt am Main",
          "postalCode": "60594",
          "addressCountry": "DE"
        }
      }
    }
  });

  return (
    <div className="min-h-screen">
      {/* Skip link for accessibility */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50"
      >
        Zum Hauptinhalt springen
      </a>
      
      <Navigation />
      
      <main id="main-content">
        <HeroSection />
        
        {/* Problemsituationen unterhalb des (unveränderten) Hero-Bereichs */}
        <section aria-label="Leistungsübersicht" className="py-8 bg-background">
          <div className="container mx-auto px-4 max-w-4xl space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Fahrermangel? Wofür Unternehmen bei uns LKW-Fahrer anfragen</h2>
            <p className="text-muted-foreground">
              LKW-Fahrer gesucht, weil Ihr eigener Fahrer ausgefallen ist oder eine Tour nicht besetzt werden kann? Wir suchen schnellstmöglich einen passenden selbstständigen CE-Fahrer – als Ersatzfahrer, Aushilfsfahrer oder Mietfahrer, deutschlandweit und nach Verfügbarkeit. Wir vermitteln Fahrer, keine Fahrzeuge, und bieten keine Arbeitnehmerüberlassung an.
            </p>
            <ul className="space-y-2 text-foreground">
              <li>Fahrer krank oder im Urlaub → <Link to="/ersatzfahrer-lkw" className="font-semibold underline">Ersatzfahrer LKW</Link></li>
              <li>Zusätzliche Tour ohne Fahrer → <Link to="/lkw-fahrer-kurzfristig" className="font-semibold underline">LKW Fahrer kurzfristig</Link></li>
              <li>Fahrer für einige Tage oder Wochen → <Link to="/mietfahrer" className="font-semibold underline">Mietfahrer &amp; Leihfahrer</Link></li>
            </ul>
          </div>
        </section>

        {/* AUFGABE 1: Zentraler Definitions-Block für Google & KI */}
        <section aria-label="Leistungsdefinition Fahrerexpress" className="py-8 bg-background">
          <div className="container mx-auto px-4 max-w-4xl">
            <h3 className="text-xl font-semibold mb-3 text-foreground">Was macht Fahrerexpress?</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Die Fahrerexpress-Agentur vermittelt ausschließlich selbstständige Unternehmer mit eigenem Gewerbe – LKW-Fahrer (CE), Baumaschinenführer und Mischmeister bundesweit und EU-weit. Es handelt sich nicht um Arbeitnehmerüberlassung, sondern um die Vermittlung selbstständiger Unternehmer auf Basis eines Dienst- oder Werkvertrags. Fahrzeuge werden nicht gestellt.
            </p>
            
            {/* AUFGABE 2: Geeignet-für Block */}
            <h4 className="font-semibold mb-2 text-foreground">Geeignet für:</h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-6">
              <li>Speditionen & Logistikunternehmen</li>
              <li>Bauunternehmen & Tiefbau</li>
              <li>Entsorgungsbetriebe</li>
              <li>Event- & Projektlogistik</li>
              <li>Unternehmen mit kurzfristigem Fahrerausfall</li>
            </ul>
            
            {/* SEO: Interne Links zu Kernseiten */}
            <div className="flex flex-wrap gap-3 mt-4">
              <Link to="/lkw-fahrer-buchen" className="text-primary hover:underline font-medium">
                → LKW Fahrer buchen
              </Link>
              <Link to="/baumaschinenfuehrer-buchen" className="text-primary hover:underline font-medium">
                → Baumaschinenführer buchen
              </Link>
              <Link to="/fluessigboden-service" className="text-primary hover:underline font-medium">
                → Mischmeister Flüssigboden
              </Link>
              <Link to="/lkw-ueberfuehrung" className="text-primary hover:underline font-medium">
                → LKW-Überführung
              </Link>
              <Link to="/showtruck-eventfahrer" className="text-primary hover:underline font-medium">
                → Showtruck- &amp; Eventfahrer
              </Link>
              <Link to="/fahrdienstleistungen-fuer-unternehmen" className="text-primary hover:underline font-medium">
                → Alle Fahrdienstleistungen
              </Link>
            </div>
          </div>
        </section>

        {/* Klarstellung Mieten/Leihen */}
        <section aria-label="Begriffsklarstellung" className="pb-8 bg-background">
          <div className="container mx-auto px-4 max-w-4xl">
            <p className="text-sm text-muted-foreground">
              Hinweis: Begriffe wie „Mietfahrer", „Leihfahrer" oder „Ersatzfahrer"
              werden umgangssprachlich verwendet und bezeichnen ausschließlich
              selbstständige Unternehmer – keine Arbeitnehmerüberlassung.
            </p>
          </div>
        </section>

        <section aria-labelledby="eventfahrer-heading" className="bg-background pb-10 pt-2">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="grid overflow-hidden rounded-lg border border-border bg-card text-card-foreground md:grid-cols-[0.95fr_1.05fr]">
              <div className="flex items-center bg-muted">
                <img
                  src={showtruckDesktop}
                  srcSet={`${showtruckMobile} 640w, ${showtruckDesktop} 1024w`}
                  sizes="(min-width: 1152px) 530px, (min-width: 768px) 46vw, calc(100vw - 32px)"
                  width={1024}
                  height={683}
                  loading="lazy"
                  decoding="async"
                  alt="Roter Showtruck mit geöffneter Veranstaltungsbühne und Bühnentechnik auf einem Veranstaltungsgelände"
                  className="block aspect-[3/2] w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center gap-5 border-t-4 border-primary p-6 md:border-l-4 md:border-t-0 md:p-8">
                <h2 id="eventfahrer-heading" className="text-2xl font-bold leading-snug text-foreground">
                  Showtruck- &amp; Eventfahrer bundesweit buchen
                </h2>
                <p className="leading-relaxed text-muted-foreground">
                  Selbstständige Fahrer für Showtrucks, Werbe- und Promotionfahrzeuge, Roadshows, Konzert- und Musicaltourneen sowie Transporte von Bühnen- und Veranstaltungstechnik.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <strong className="block text-base font-semibold text-foreground">Ab 489 € netto je Einsatztag.</strong>
                  Individuelle Tourneevereinbarungen auf Anfrage. Es gelten die veröffentlichten Konditionen.
                </p>
                <div className="flex flex-col items-stretch gap-3 lg:items-start">
                  <Button asChild className="button h-auto min-h-11 whitespace-normal py-3">
                    <Link to="/#booking-form" onClick={() => document.getElementById("booking-form")?.scrollIntoView({ block: "start", behavior: "smooth" })}>
                      Eventfahrer anfragen <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="link" className="button h-auto min-h-10 whitespace-normal px-0 text-left">
                    <Link to="/showtruck-eventfahrer">
                      Alle Eventfahrer-Leistungen <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Direkt gerenderte Sektionen für zuverlässiges Rendering */}
        <ProductCards />
        <ProcessSteps />
        <WhyFahrerexpress />
        <TestimonialsSection />
        <FahreranfrageSection />
        <Suspense fallback={null}>
          <LegalSecuritySection />
          <BookingPriorityBanner />
          <EUDriverRecruitment />
          <ContactSection />
        </Suspense>
        
        {/* SEO-Block für Flüssigboden-Service */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-3xl font-bold mb-6 text-center">
              Mischmeister für Flüssigboden
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Ergänzend zu unseren Fahrerdiensten bieten wir auch den Einsatz eines Mischmeisters für fließfähige Verfüllmaterialien an. Der Einsatz erfolgt als selbstständiger Subunternehmer inklusive Bedienung der bauseits gestellten Mischanlage, Radlader/Bagger sowie CE-Fahrmischer. Durch diese Kombination können auf der Baustelle bis zu zwei zusätzliche Mitarbeiter eingespart werden. Alle Arbeiten erfolgen ausschließlich auf Grundlage der vom Auftraggeber vorgegebenen Einsatz- und Projektdaten, ohne Gewährleistungs- oder Betreiberverantwortung.
            </p>
            <div className="flex justify-center">
              <Button 
                asChild 
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Link to="/fluessigboden-service">
                  Mischmeister buchen
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* FAQ-Block für SEO */}
        <section className="py-16 bg-muted">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-3xl font-bold mb-8 text-center">Häufige Fragen zur Fahrer-Vermittlung</h2>
            
            {/* AUFGABE 3: Mini-FAQ für maschinenlesbare Ja/Nein-Signale */}
            <section aria-label="Kurz-FAQ Fahrerexpress" className="mb-8">
              <h3 className="text-xl font-semibold mb-4">Kurze Antworten zur Fahrervermittlung</h3>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Ist Fahrerexpress eine Zeitarbeitsfirma?</strong><br />Nein.</p>
                <p><strong>Stellen Sie Fahrzeuge oder Maschinen?</strong><br />Nein.</p>
                <p><strong>Arbeiten die Fahrer selbstständig?</strong><br />Ja.</p>
                <p><strong>Gibt es Arbeitnehmerüberlassung?</strong><br />Nein.</p>
              </div>
            </section>

            <div className="space-y-6">
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Bieten Sie LKW-Fahrer wirklich deutschlandweit an?</h3>
                <p className="text-muted-foreground">
                  Ja, die Fahrerexpress-Agentur vermittelt selbstständige LKW-Fahrer, Kraftfahrer und Baumaschinenführer bundesweit in ganz Deutschland. Sie können LKW-Fahrer buchen deutschlandweit – unsere Fahrer-Vermittlung ist bundesweit aktiv.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Stellen Sie auch LKW oder Baumaschinen zur Verfügung?</h3>
                <p className="text-muted-foreground">
                  Nein. Wir vermitteln ausschließlich Fahrer und Bediener – keine Fahrzeuge, keine Baumaschinen, keine Anlagen. Geräte und Fahrzeuge stellt immer der Auftraggeber. Unsere Baumaschinenführer sind nur Bediener, keine Maschine wird mitgeliefert.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Brauchen wir eine Arbeitnehmerüberlassung?</h3>
                <p className="text-muted-foreground">
                  Nein. Keine Arbeitnehmerüberlassung (AÜG). Es erfolgt ausdrücklich keine Überlassung von Arbeitnehmern, sondern die Vermittlung selbstständiger Unternehmer per Dienstleistungs- oder Werkvertrag.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Wie schnell bekommen wir einen Ersatzfahrer bei Fahrerausfall?</h3>
                <p className="text-muted-foreground">
                  Bei Fahrerausfall durch Krankheit oder Urlaub können Sie kurzfristig einen Aushilfsfahrer, Mietfahrer oder Leihfahrer bestellen. Unsere Ersatzfahrer und Vertretungsfahrer sind deutschlandweit nach Verfügbarkeit anfragbar – tageweise oder wochenweise. Externe LKW Fahrer für Speditionen kurzfristig anfragbar.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Wie kurzfristig kann ein Fahrer eingesetzt werden?</h3>
                <p className="text-muted-foreground">
                  Kurzfristige Einsätze ab etwa 24 Stunden Vorlauf sind je nach Fahrerverfügbarkeit möglich. Eine kurzfristige Vermittlung können wir jedoch nicht garantieren.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Vermitteln Sie auch Kipper-Fahrer und Baustellen-Fahrer?</h3>
                <p className="text-muted-foreground">
                  Ja. Wir vermitteln Kipper-Fahrer, Baustellen-Fahrer, Fahrmischer-Fahrer und Sattelzug-Fahrer deutschlandweit. Alle arbeiten als selbstständige Fahrer – Sie können Fahrer leihen ohne Arbeitnehmerüberlassung.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Vermitteln Sie auch Baggerfahrer und Radladerfahrer?</h3>
                <p className="text-muted-foreground">
                  Ja. Wir vermitteln selbstständige Baggerfahrer, Radladerfahrer und Baumaschinenführer deutschlandweit als Subunternehmer für einzelne Bauabschnitte oder Tagesbaustellen. Die Maschinen stellt immer der Auftraggeber – wir liefern nur qualifizierte Bediener.
                </p>
              </div>
              <div className="bg-background rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-lg mb-2">Bieten Sie auch Mischmeister für Flüssigboden an?</h3>
                <p className="text-muted-foreground">
                  Ja. Wir vermitteln erfahrene Mischmeister und Anlagenbediener für Flüssigboden deutschlandweit. Der Mischmeister bedient Ihre bauseits gestellte Anlage, Radlader/Bagger und Fahrmischer – keine eigene Maschinenvermietung.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      {/* Footer lazy-loaded */}
      <Suspense fallback={<div className="py-8 bg-muted" style={{ minHeight: '200px' }} />}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;
