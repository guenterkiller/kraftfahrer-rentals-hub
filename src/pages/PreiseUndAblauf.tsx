import Navigation from "@/components/Navigation";
import { RECHNUNGSSTELLUNG_TEXT, ZAHLUNGSZIEL_TEXT, BANKARBEITSTAG_DEFINITION } from "@/lib/zahlungsbedingungen";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Euro, FileText, Shield, Truck, AlertCircle } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { Link } from "react-router-dom";
import TarifCardText, { HaeufigGebuchtAufkleber } from "@/components/TarifCardText";
import { TARIF_TEXTE, tarifTitel, PREISKARTEN_HINWEIS } from "@/lib/tarifTexte";
import { useGoToBooking, BOOKING_LINK } from "@/lib/bookingNavigation";
import { OVERNIGHT_COSTS, TRAVEL_COSTS } from "@/lib/overnightCosts";
const PreiseUndAblauf = () => {
  useSEO({
    title: "Preise & Ablauf – LKW Fahrer mieten ab 349 € tageweise",
    description: "LKW CE Fahrer, Baumaschinenführer und Mischmeister für Flüssigboden – transparente Tagessätze & Ablauf. Ab 349 €/Tag.",
    keywords: "LKW Fahrer mieten Preis, Fahrer leihen Kosten, Fahrer bestellen Tagessatz, Mietfahrer Preis, Leihfahrer Kosten, Aushilfsfahrer Tagessatz, Ersatzfahrer LKW Preis, Fahrer tageweise, Fahrer wochenweise, Fahrer auf Abruf, Kipper Fahrer Preis, Baustellen Fahrer Kosten, Fahrmischer Fahrer, Sattelzug Fahrer, Fahrer Dienstleister, Fahrer-Dienstleistungen Kosten, externe LKW Fahrer, LKW Fahrer Vermittlung",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Service",
      "serviceType": "Fahrervermittlung für selbstständige Unternehmer",
      "provider": {
        "@type": "LocalBusiness",
        "name": "Fahrerexpress-Agentur - Günter Killer",
        "telephone": "+49-1577-1442285"
      },
      "areaServed": {
        "@type": "Country",
        "name": "Deutschland"
      },
      "audience": {
        "@type": "BusinessAudience",
        "audienceType": "B2B"
      },
      "description": "Vermittlung von LKW CE Fahrern, Baumaschinenführern und Mischmeistern als selbstständige Subunternehmer für Speditionen, Bauunternehmen und Logistikdienstleister deutschlandweit."
    }
  });

  const scrollToBooking = useGoToBooking();

  return (
    <div>
      <Navigation />
      <div className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-6xl mx-auto">
            
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Fahrer mieten, leihen oder bestellen – Preise & Ablauf
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-3">
                Selbstständige Unternehmer tageweise oder wochenweise für flexible Fahrereinsätze. Transparente Tagessätze für externe Fahrer-Dienstleistungen.
              </p>
              <p className="text-sm text-muted-foreground max-w-3xl mx-auto">
                Die Fahrerexpress-Agentur vermittelt ausschließlich selbstständige Unternehmer mit eigenem Gewerbe für Fahrerdienstleistungen – Fahrzeuge werden nicht gestellt.
              </p>
            </div>

            {/* Kompakte Preisstruktur */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-center mb-4">Mietfahrer & selbstständige Fahrer – Preise</h2>
              <p className="text-center text-sm text-muted-foreground max-w-3xl mx-auto mb-8">
                Die Fahrerexpress-Agentur vermittelt selbstständige Unternehmer für Fahrerdienstleistungen. Fahrzeuge werden nicht gestellt. {PREISKARTEN_HINWEIS}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto mb-6">
                <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-red-100 hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg sm:text-xl text-red-900 leading-snug">
                      LKW-Fahrer CE
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-center">
                      <TarifCardText
                              tarif={TARIF_TEXTE.lkw_ce}
                              amountClassName="text-4xl font-bold text-red-700 mb-2"
                              unitClassName="text-red-800 font-medium text-sm"
                              detailClassName="text-red-700 text-xs mt-2 leading-snug"
                            />
                    </div>
                  </CardContent>
                </Card>

                <Card className="relative border border-red-200 bg-red-50/50 hover:shadow-lg transition-shadow">
                  <span className="absolute top-3 right-3 z-10 bg-red-700 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap">
                    Planbar buchen
                  </span>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg sm:text-xl text-red-900 leading-snug pr-28">
                      LKW-Fahrer CE – Wochenpreis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-center">
                      <TarifCardText
                              tarif={TARIF_TEXTE.lkw_ce_woche}
                              amountClassName="text-4xl font-bold text-red-700 mb-2"
                              unitClassName="text-red-800 font-medium text-sm"
                              detailClassName="text-red-700 text-xs mt-2 leading-snug"
                            />
                    </div>
                  </CardContent>
                </Card>

                <Card className="relative border-2 border-green-200 bg-gradient-to-br from-green-50 to-green-100 hover:shadow-lg transition-shadow">
                  <HaeufigGebuchtAufkleber className="top-3 right-3" />
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg sm:text-xl text-green-900 leading-snug pr-28">
                      Fernfahrer-Pauschale
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-center">
                      <TarifCardText
                              tarif={TARIF_TEXTE.fernfahrer}
                              amountClassName="text-4xl font-bold text-green-700 mb-2"
                              unitClassName="text-green-800 font-medium text-sm"
                              detailClassName="text-green-700 text-xs mt-2 leading-snug"
                            />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm sm:text-base text-orange-900 leading-snug break-words hyphens-none">
                      {tarifTitel(TARIF_TEXTE.baumaschine.name)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-center">
                      <TarifCardText
                              tarif={TARIF_TEXTE.baumaschine}
                              amountClassName="text-4xl font-bold text-orange-700 mb-2"
                              unitClassName="text-orange-800 font-medium text-sm"
                              detailClassName="text-orange-700 text-xs mt-2 leading-snug"
                            />
                      <p className="text-sm text-foreground mt-4">
                        <Link to="/showtruck-eventfahrer" className="text-primary underline">Showtruck-Fahrer, Werbefahrzeuge, Promotionfahrzeuge und Eventfahrzeuge</Link>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-muted/50 border border-border rounded-lg p-4 max-w-4xl mx-auto mb-4">
                <p className="text-sm font-semibold text-foreground mb-2">{TARIF_TEXTE.lkw_ce_woche.name}</p>
                {TARIF_TEXTE.lkw_ce_woche.notes?.map((n) => (
                  <p key={n} className="text-sm text-foreground mt-2">{n}</p>
                ))}
              </div>

              <div className="bg-muted/50 border border-border rounded-lg p-4 max-w-4xl mx-auto mb-4">
                <p className="text-sm font-semibold text-foreground mb-2">{TARIF_TEXTE.event.name}</p>
                <p className="text-sm text-foreground">{TARIF_TEXTE.event.priceLine}</p>
                <ul className="mt-2 ml-4 list-disc space-y-1 text-sm text-foreground">
                  {TARIF_TEXTE.event.details.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </div>

              <div className="bg-muted/50 border border-border rounded-lg p-4 max-w-4xl mx-auto">
                <p className="text-sm text-foreground">
                  Die veröffentlichten Mehrstundensätze, die An- und Abfahrt sowie die Wochenend- und Feiertagszuschläge gelten automatisch; eine zusätzliche Vereinbarung ist hierfür nicht erforderlich. Bei der Fernfahrer-Pauschale und im Event-Tourneetarif fallen keine Samstags-, Sonntags- oder Feiertagszuschläge an. Weitere, nicht veröffentlichte Kosten entstehen nur nach vorheriger ausdrücklicher Vereinbarung.
                </p>
              </div>
              <section className="max-w-4xl mx-auto mt-6 space-y-3 text-sm text-foreground border rounded-lg p-4 border-red-200 bg-red-50/40" aria-labelledby="overnight-costs-heading">
                <h2 id="overnight-costs-heading" className="text-lg font-semibold">{OVERNIGHT_COSTS.title}</h2>
                {OVERNIGHT_COSTS.standard.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <h3 className="text-base font-semibold">{OVERNIGHT_COSTS.fernfahrerTitle}</h3>
                {OVERNIGHT_COSTS.fernfahrer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <h3 className="text-base font-semibold">{OVERNIGHT_COSTS.hotelAuftraggeberTitle}</h3>
                {OVERNIGHT_COSTS.hotelAuftraggeber.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <p>{OVERNIGHT_COSTS.legal}</p>
                <h3 className="text-base font-semibold">{OVERNIGHT_COSTS.multiWeekTitle}</h3>
                <p>{OVERNIGHT_COSTS.multiWeek}</p>
              </section>
            </div>

            {/* Vergleich zu Zeitarbeit */}
            <Card className="mb-12 border-green-200 bg-gradient-to-br from-green-50 to-white">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  Vorteile gegenüber klassischer Zeitarbeit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-white border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-3xl mb-2">✅</div>
                    <p className="font-semibold text-green-900 mb-1">Keine Arbeitnehmerüberlassung (AÜG)</p>
                    <p className="text-sm text-muted-foreground">Vermittlung selbstständiger Unternehmer</p>
                  </div>
                  <div className="bg-white border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-3xl mb-2">💰</div>
                    <p className="font-semibold text-green-900 mb-1">Transparente Abrechnung</p>
                    <p className="text-sm text-muted-foreground">Abrechnung über klare Dienstleistungspreise – eine Rechnung von Fahrerexpress</p>
                  </div>
                  <div className="bg-white border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-3xl mb-2">⚡</div>
                    <p className="font-semibold text-green-900 mb-1">Keine Bindungsfristen</p>
                    <p className="text-sm text-muted-foreground">Flexibel ab 1 Tag buchbar, keine Kündigungsfristen</p>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-green-900"><strong>💡 Unser Modell:</strong> Die Fahrerexpress-Agentur vermittelt ausschließlich selbstständige Unternehmer mit eigenem Gewerbe für Fahrerdienstleistungen auf Basis eines Dienst-/Werkvertrags. Es erfolgt ausdrücklich keine Überlassung von Arbeitnehmern. Die eingesetzten Unternehmer entscheiden eigenständig über die konkrete Ausführung der Tätigkeit im Rahmen des vereinbarten Auftrags. Der Auftraggeber beschränkt sich auf die Beschreibung des gewünschten Arbeitsergebnisses. Eine fachliche Weisungsbefugnis gegenüber dem eingesetzten Unternehmer besteht nicht.</p>
                </div>
              </CardContent>
            </Card>

            {/* An- und Abfahrt */}
            <Card className="mb-12 border-red-200 bg-red-50/40">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Truck className="h-6 w-6 text-primary" />
                  An- und Abfahrt
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Die An- und Abfahrt wird zusätzlich zum Tagessatz berechnet und vor Auftragserteilung klar ausgewiesen.
                </p>
                <div>
                  <p className="font-semibold mb-2">{TRAVEL_COSTS.title}:</p>
                  <ul className="space-y-1 text-muted-foreground ml-4">
                    {TRAVEL_COSTS.rules.map((r) => <li key={r}>• {r}</li>)}
                  </ul>
                  <p className="font-semibold mt-4 mb-2">{TRAVEL_COSTS.exampleTitle}:</p>
                  <ul className="space-y-1 text-muted-foreground ml-4">
                    {TRAVEL_COSTS.example.map((r) => <li key={r}>• {r}</li>)}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Einsatzzeit-Definition */}
            <Card className="mb-12">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Clock className="h-6 w-6 text-primary" />
                  Einsatzzeit – was ist enthalten?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-muted-foreground">
                <p>
                  Der Tagessatz gilt für die <strong className="text-foreground">gesamte Einsatzzeit</strong>,
                  nicht ausschließlich für die reine Fahrzeit. Die Einsatzdauer beträgt
                  <strong className="text-foreground"> maximal 9 Stunden je Einsatztag</strong>
                  {' '}(Baumaschinenführer / Mischmeister: bis zu 8 Stunden Einsatzzeit).
                </p>
                <div>
                  <p className="font-semibold text-foreground mb-1">Zur Einsatzzeit zählen u. a.:</p>
                  <ul className="ml-4 space-y-1">
                    <li>• Fahrzeugübernahme</li>
                    <li>• Abfahrtskontrolle</li>
                    <li>• gesetzliche Pausen</li>
                    <li>• Wartezeiten</li>
                    <li>• Dokumentation</li>
                    <li>• Be-/Entladeabstimmung</li>
                    <li>• Übergaben</li>
                    <li>• Fahrzeit</li>
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-1">Gesetzliche Lenkzeiten (Hinweis):</p>
                  <ul className="ml-4 space-y-1">
                    <li>• Die gesetzliche Tageslenkzeit beträgt in der Regel maximal 9 Stunden.</li>
                    <li>• Eine gesetzlich zulässige Verlängerung der täglichen Lenkzeit ist nur im engen Rahmen der geltenden Vorschriften möglich.</li>
                    <li>• Nach spätestens 4,5 Stunden Lenkzeit ist eine gesetzliche Pause erforderlich.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Mehrstundenregelung */}
            <Card className="mb-12 border-red-200 bg-red-50/40">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Clock className="h-6 w-6 text-primary" />
                  Mehrstunden&shy;regelung
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-muted-foreground">
                <p>
                  Mehrstunden über die vereinbarte Einsatzzeit hinaus werden zusätzlich berechnet,
                  sofern sie erforderlich sind oder durch den Auftraggeber verursacht bzw.
                  angeordnet werden.
                </p>
                <ul className="ml-4 space-y-1">
                  <li>• <strong className="text-foreground">LKW-Fahrer CE:</strong> 45,00 € netto je angefangene Stunde</li>
                  <li>• <strong className="text-foreground">Baumaschinenführer / Mischmeister:</strong> 60,00 € netto je angefangene Stunde</li>
                  <li>• <strong className="text-foreground">Event- und Tourneeeinsätze:</strong> 60,00 € netto je angefangene, vereinbarte und tatsächlich geleistete Stunde über 8 Stunden je Einsatztag</li>
                </ul>
                <div className="pt-3 border-t">
                  <p className="font-semibold text-foreground mb-1">Mehrstunden über Mitternacht / Folgetag</p>
                  <p>
                    Einsätze, die erheblich über die vereinbarte Einsatzzeit hinausgehen oder in
                    den nächsten Kalendertag hineinreichen, können als
                    <strong className="text-foreground"> zusätzlicher Einsatztag</strong> oder
                    <strong className="text-foreground"> Fernverkehrseinsatz</strong> berechnet
                    werden.
                  </p>
                </div>
                <div className="pt-3 border-t">
                  <p className="font-semibold text-foreground mb-1">Wochenend- und Feiertagszuschläge</p>
                  <p>
                    Für Einsätze an Samstagen, Sonntagen und gesetzlichen Feiertagen gelten
                    Zuschläge auf den jeweiligen Tagessatz. Nacht- und Sonderleistungen werden
                    gesondert abgestimmt.
                  </p>
                  <ul className="ml-4 mt-2 space-y-1">
                    <li>• Samstag: 25 % Zuschlag auf den jeweiligen Tagessatz</li>
                    <li>• Sonntag und gesetzliche Feiertage: 50 % Zuschlag auf den jeweiligen Tagessatz</li>
                  </ul>
                  <p className="mt-2">
                    Diese Zuschläge gelten automatisch nach der veröffentlichten Preisregel. Eine
                    zusätzliche Vereinbarung ist hierfür nicht erforderlich.
                  </p>
                  <p className="mt-2">
                    Ausnahmen: Bei der Fernfahrer-Pauschale und im Event-Tourneetarif fallen keine
                    Samstags-, Sonntags- oder Feiertagszuschläge an.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Fernverkehr */}
            <Card className="mb-12 border-green-200 bg-green-50/30">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Truck className="h-6 w-6 text-green-700" />
                  Fernverkehr – Definition
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-muted-foreground">
                <p>Als Fernverkehrseinsatz gelten insbesondere:</p>
                <ul className="ml-4 space-y-1">
                  <li>• längere <Link to="/lkw-ueberfuehrung" className="underline text-primary">Überführungsfahrten</Link></li>
                  <li>• bundesweite Transporte</li>
                  <li>• Einsätze mit auswärtiger Übernachtung</li>
                  <li>• Einsätze mit längerer Tagesabwesenheit</li>
                </ul>
                <p>
                  Die <strong className="text-foreground">Fernfahrer-Pauschale (450,00 € netto je tatsächlichem Fernverkehrs-Einsatztag)</strong>
                  {' '}kann anstelle des normalen Tagessatzes verwendet werden.
                </p>
              </CardContent>
            </Card>

            {/* Langzeiteinsätze */}
            <Card className="mb-12 border-blue-200 bg-blue-50/30">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Clock className="h-6 w-6 text-blue-600" />
                  Langzeiteinsätze
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Langzeiteinsätze ab 3 Monaten werden individuell kalkuliert. Sprechen Sie uns an für ein individuelles Angebot.
                </p>
              </CardContent>
            </Card>

            {/* Stornierungsregelungen */}
            <Card className="mb-12 border-red-200 bg-red-50/40">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <AlertCircle className="h-6 w-6 text-amber-600" />
                  Stornierungs&shy;regelungen
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <p><strong>Storno bis 24 Std. vorher</strong> → kostenlos</p>
                </div>
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p><strong>Storno unter 24 Std.</strong> → Wir behalten uns vor, den entgangenen Aufwand pauschal mit 80 % des vereinbarten Tagessatzes zu berechnen, sofern kein geringerer Schaden nachgewiesen wird.</p>
                </div>
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <p><strong>Absage am Einsatztag oder Nichterscheinen</strong> → 100 % des vereinbarten Tagessatzes</p>
                </div>
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <p>Kurzfristige Einsätze ab etwa 24 Stunden Vorlauf sind je nach Fahrerverfügbarkeit möglich. Eine kurzfristige Vermittlung können wir jedoch nicht garantieren.</p>
                </div>
              </CardContent>
            </Card>

            {/* Buchungsprozess */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold text-center mb-8">So einfach funktioniert die Buchung</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="text-center">
                  <CardHeader>
                    <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                      <span className="text-2xl font-bold text-primary">1</span>
                    </div>
                    <CardTitle>Anfrage stellen</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-2">Im Online-Formular Fahrzeugtyp, Einsatzort, Zeitraum & Besonderheiten angeben.</p>
                    <p className="text-sm text-primary font-semibold">⏱️ 2–3 Minuten</p>
                  </CardContent>
                </Card>

                <Card className="text-center">
                  <CardHeader>
                    <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                      <span className="text-2xl font-bold text-primary">2</span>
                    </div>
                    <CardTitle>Einsatzbestätigung</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-2">Fahrerexpress weist einen Fahrer verbindlich zu. Sie erhalten die Einsatzbestätigung mit den vereinbarten Konditionen und Fahrerdaten in Textform.</p>
                  </CardContent>
                </Card>

                <Card className="text-center">
                  <CardHeader>
                    <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                      <span className="text-2xl font-bold text-primary">3</span>
                    </div>
                    <CardTitle>Einsatz startet & Abrechnung</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-2">Der selbstständige Unternehmer meldet sich direkt zur Abstimmung und erscheint pünktlich zum Termin. Sie erhalten eine übersichtliche Rechnung direkt von der Fahrerexpress-Agentur.</p>
                    <p className="text-sm text-primary font-semibold">💼 Mit der Einsatzbestätigung durch Fahrerexpress entsteht der kostenpflichtige Auftrag.</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Rechtliche Hinweise */}
            <Card className="mb-12 border-blue-200 bg-blue-50/50">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Shield className="h-6 w-6 text-blue-600" />
                  Rechtliche Hinweise
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Keine eigene Fahrerstellung</h3>
                  <p className="text-muted-foreground">Die Fahrerexpress-Agentur vermittelt ausschließlich selbstständige Unternehmer mit eigenem Gewerbe für Fahrerdienstleistungen – Fahrzeuge werden nicht gestellt.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Keine Arbeitnehmerüberlassung (AÜG)</h3>
                  <p className="text-muted-foreground">Es erfolgt ausdrücklich keine Überlassung von Arbeitnehmern, sondern die Vermittlung selbstständiger Unternehmer auf Basis eines Dienst-/Werkvertrags. Der Subunternehmer ist in der Ausführung seiner Tätigkeit fachlich eigenverantwortlich und nicht in die Arbeitsorganisation des Auftraggebers eingegliedert.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Sozialversicherung</h3>
                  <p className="text-muted-foreground">Die eingesetzten Unternehmer sind eigenständig tätig. Eine sozialversicherungsrechtliche Bewertung erfolgt im Einzelfall durch die zuständigen Behörden.</p>
                </div>
              </CardContent>
            </Card>

            {/* Zahlungsbedingungen */}
            <Card className="mb-12">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <Euro className="h-6 w-6 text-primary" />
                  Zahlungs&shy;bedingungen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{RECHNUNGSSTELLUNG_TEXT}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{ZAHLUNGSZIEL_TEXT} {BANKARBEITSTAG_DEFINITION}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>Nettopreise zzgl. gesetzlicher MwSt.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Mini-AGB für Auftraggeber */}
            <Card className="mb-12 border-gray-300 bg-gray-50/50">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2 hyphens-auto [overflow-wrap:anywhere]">
                  <FileText className="h-6 w-6 text-gray-700" />
                  Allgemeine Vertrags&shy;bedingungen
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg mb-2">1. Vertragsverhältnis</h3>
                  <p className="text-muted-foreground">Die Fahrerexpress-Agentur organisiert und vermittelt Fahrerdienstleistungen mit selbstständigen Subunternehmern. Vertragspartner des Auftraggebers ist ausschließlich die Fahrerexpress-Agentur. Die konkrete Leistungserbringung erfolgt durch selbstständige Unternehmer in eigener Verantwortung.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">2. Einsatzdurchführung</h3>
                  <p className="text-muted-foreground">Die Leistung wird durch geeignete Subunternehmer ausgeführt. Ein Wechsel der Einsatzperson ist zulässig, sofern die Leistung gleichwertig erbracht wird.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">3. Haftung</h3>
                  <p className="text-muted-foreground">Die Fahrerexpress-Agentur haftet nach den gesetzlichen Vorschriften für eigenes Verschulden. Die eingesetzten Unternehmer handeln eigenverantwortlich.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">4. Abrechnung</h3>
                  <p className="text-muted-foreground">Vertragspartner des Auftraggebers ist die Fahrerexpress-Agentur. Die Rechnungsstellung erfolgt wöchentlich jeweils freitags über die bis dahin erbrachten Leistungen durch die Fahrerexpress-Agentur gemäß Auftragsbestätigung.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">5. Verbot der Direktbeauftragung</h3>
                  <p className="text-muted-foreground">Die direkte Beauftragung eines durch Fahrerexpress vermittelten Unternehmers außerhalb der Fahrerexpress-Agentur ist ohne vorherige Zustimmung nicht zulässig.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">6. Gerichtsstand</h3>
                  <p className="text-muted-foreground">Gerichtsstand ist – soweit gesetzlich zulässig – Frankfurt am Main.</p>
                </div>
              </CardContent>
            </Card>

            {/* Interne Verlinkung zu Landingpages */}
            <Card className="mb-12 border-gray-200">
              <CardHeader>
                <CardTitle className="text-xl">Passende Fahrer für Ihren Bedarf</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Link to="/ersatzfahrer-lkw" className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <Truck className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">Ersatzfahrer bei Fahrerausfall buchen</span>
                  </Link>
                  <Link to="/mietfahrer" className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <Truck className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">Mietfahrer für flexible Einsätze</span>
                  </Link>
                  <Link to="/lkw-fahrer-kurzfristig" className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <Clock className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">LKW-Fahrer kurzfristig verfügbar</span>
                  </Link>
                  <Link to="/fahrer-fuer-speditionen" className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">Fahrer für Speditionen bundesweit</span>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* CTA */}
            <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl mb-2">Bereit für Ihre Fahreranfrage?</CardTitle>
                <CardDescription className="text-base">
                  Nutzen Sie das Online-Formular oder rufen Sie direkt an – wir beraten Sie gerne.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="text-2xl font-bold text-primary mb-4">
                  📞 +49 1577 1442285
                </div>
                <Button onClick={scrollToBooking} size="lg" className="text-lg px-8 py-6">
                  👉 Jetzt Fahrer buchen
                </Button>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PreiseUndAblauf;
