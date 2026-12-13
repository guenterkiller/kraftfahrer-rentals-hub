// @refresh reset
// Remount the preview after edits so reverted custom-hook signatures cannot reuse stale hook state.
import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import PageLoader from "./components/PageLoader";
import { usePrefetchRoutes } from "./hooks/usePrefetchRoutes";
import AdminRoute from "./components/AdminRoute";
import { FAHRDIENST_LADER } from "./lib/fahrdienstLader";

// Critical path: Index page loaded synchronously for fast initial render
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// ============================================
// CODE-SPLITTING: Lazy-loaded routes
// Diese werden erst geladen wenn benötigt
// ============================================

// Admin-Bereich (nur bei Zugriff geladen)
const Admin = lazy(() => import("./pages/Admin"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const DriverEmailPreview = lazy(() => import("./pages/DriverEmailPreview"));
const DriverJobResponse = lazy(() => import("./pages/DriverJobResponse"));
const FahrerAntwortBestaetigen = lazy(() => import("./pages/FahrerAntwortBestaetigen"));
const FahrerVertrag = lazy(() => import("./pages/FahrerVertrag"));

// Landing Pages (lazy für reduzierten initialen Bundle)
const LKWFahrerBuchen = lazy(() => import("./pages/LKWFahrerBuchen"));
const KraftfahrerMieten = lazy(() => import("./pages/KraftfahrerMieten"));
const ErsatzfahrerLkw = lazy(() => import("./pages/ErsatzfahrerLkw"));
const LkwUeberfuehrung = lazy(() => import("./pages/LkwUeberfuehrung"));
const ShowtruckEventfahrer = lazy(() => import("./pages/ShowtruckEventfahrer"));
const Mietfahrer = lazy(() => import("./pages/Mietfahrer"));
const LkwFahrerKurzfristig = lazy(() => import("./pages/LkwFahrerKurzfristig"));
const FahrerFuerSpeditionen = lazy(() => import("./pages/FahrerFuerSpeditionen"));
const BaumaschinenfuehrerBuchen = lazy(() => import("./pages/BaumaschinenfuehrerBuchen"));
const FlüssigbodenService = lazy(() => import("./pages/FlüssigbodenService"));
const BegleitfahrzeugeBF3 = lazy(() => import("./pages/BegleitfahrzeugeBF3"));
const BF3Ablauf = lazy(() => import("./pages/BF3Ablauf"));
const PreiseUndAblauf = lazy(() => import("./pages/PreiseUndAblauf"));
const Fahrdienstleistungen = lazy(() => import("./pages/Fahrdienstleistungen"));
// Je Leistungsseite ein eigenes Paket: Vorlage und Seitentext werden parallel geladen.
const fahrdienstSeiten = Object.fromEntries(
  Object.entries(FAHRDIENST_LADER).map(([pfad, ladeSeite]) => [
    pfad,
    lazy(async () => {
      const [{ default: Vorlage }, { default: seite }] = await Promise.all([import("./pages/FahrdienstSeite"), ladeSeite()]);
      return { default: () => <Vorlage seite={seite} /> };
    }),
  ]),
);
const FahrdienstSeite = ({ pfad }: { pfad: string }) => {
  const Seite = fahrdienstSeiten[pfad];
  return Seite ? <Seite /> : <NotFound />;
};

// Fahrer-Bereich (lazy)
const FahrerRegistrierung = lazy(() => import("./pages/FahrerRegistrierung"));
const FahrerInfos = lazy(() => import("./pages/FahrerInfos"));

// Info-Seiten (lazy)
const Wissenswertes = lazy(() => import("./pages/Wissenswertes"));
const Projekte = lazy(() => import("./pages/Projekte"));
const Vermittlung = lazy(() => import("./pages/Vermittlung"));
const Vermittlungsbedingungen = lazy(() => import("./pages/Vermittlungsbedingungen"));
const Versicherung = lazy(() => import("./pages/Versicherung"));

// Legal (lazy)
const Impressum = lazy(() => import("./pages/Impressum"));
const Datenschutz = lazy(() => import("./pages/Datenschutz"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));

const queryClient = new QueryClient();

// ============================================
// DEFERRED ANALYTICS: Tracking nach initialem Render
// Verwendet useRef um doppelte Events zu verhindern
// ============================================
function DeferredAnalytics() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    // Im Adminbereich keine Analytics/WebVitals laden
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return;
    }

    // Nur einmal laden - keine doppelten Events
    let mounted = true;
    
    const loadAnalytics = () => {
      if (mounted) {
        setShouldLoad(true);
      }
    };

    // Tracking erst nach initialem Render laden
    if ('requestIdleCallback' in window) {
      const id = (window as any).requestIdleCallback(loadAnalytics, { timeout: 2000 });
      return () => {
        mounted = false;
        (window as any).cancelIdleCallback(id);
      };
    } else {
      const timer = setTimeout(loadAnalytics, 1000);
      return () => {
        mounted = false;
        clearTimeout(timer);
      };
    }
  }, []);

  if (!shouldLoad) return null;

  return <LazyAnalyticsTracker />;
}

// Lazy-loaded Analytics Tracker
const LazyAnalyticsTracker = lazy(() => 
  import("./components/AnalyticsTracker").then(module => ({ default: module.AnalyticsTracker }))
);

// ============================================
// PREFETCH COMPONENT: Lädt wichtige Chunks nach First Paint
// ============================================
function RoutePrefetcher() {
  usePrefetchRoutes();
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        {/* Deferred Analytics - lädt nach initialem Render */}
        <Suspense fallback={null}>
          <DeferredAnalytics />
        </Suspense>
        
        {/* Prefetch wichtige Landingpages nach First Paint */}
        <RoutePrefetcher />
        
        <Toaster />
        <Sonner />
        <ScrollToTop />
        
        {/* Gemeinsames Suspense mit leichtgewichtigem PageLoader */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Critical path: Index synchron geladen */}
            <Route path="/" element={<Index />} />
            {/* Buchungsseite (gleiche Seite wie Start, Ziel für /fahrer-buchen#buchungsformular) */}
            <Route path="/fahrer-buchen" element={<Index />} />
            
            {/* Landing Pages - lazy loaded */}
            <Route path="/lkw-fahrer-buchen" element={<LKWFahrerBuchen />} />
            <Route path="/lkwfahrer-buchen" element={<Navigate to="/lkw-fahrer-buchen" replace />} />
            <Route path="/kraftfahrer-mieten" element={<KraftfahrerMieten />} />
            <Route path="/ersatzfahrer-lkw" element={<ErsatzfahrerLkw />} />
            <Route path="/lkw-ueberfuehrung" element={<LkwUeberfuehrung />} />
            <Route path="/showtruck-eventfahrer" element={<ShowtruckEventfahrer />} />
            <Route path="/mietfahrer" element={<Mietfahrer />} />
            <Route path="/lkw-fahrer-kurzfristig" element={<LkwFahrerKurzfristig />} />
            <Route path="/fahrer-fuer-speditionen" element={<FahrerFuerSpeditionen />} />
            <Route path="/baumaschinenfuehrer-buchen" element={<BaumaschinenfuehrerBuchen />} />
            <Route path="/fluessigboden-service" element={<FlüssigbodenService />} />
            
            {/* 301-äquivalent: Aliasrouten via Navigate replace → keine Duplicate-Content-Canonicals */}
            <Route path="/tankwagenfahrer-buchen" element={<Navigate to="/lkw-fahrer-buchen" replace />} />
            <Route path="/adr-fahrer-buchen" element={<Navigate to="/lkw-fahrer-buchen" replace />} />
            <Route path="/fahrmischerfahrer-buchen" element={<Navigate to="/lkw-fahrer-buchen" replace />} />
            <Route path="/fahrmischerfahrer-gesucht" element={<Navigate to="/lkw-fahrer-buchen" replace />} />
            
            <Route path="/begleitfahrzeuge-bf3" element={<BegleitfahrzeugeBF3 />} />
            <Route path="/preise-und-ablauf" element={<PreiseUndAblauf />} />
            <Route path="/bf3-ablauf-kosten" element={<BF3Ablauf />} />
            
            {/* Ergänzende Leistungsseiten (Fahrerarten und Branchen) – rein öffentliche Informationsseiten */}
            <Route path="/fahrdienstleistungen-fuer-unternehmen" element={<Fahrdienstleistungen />} />
            <Route path="/ueberfuehrungsfahrer-nutzfahrzeuge" element={<FahrdienstSeite pfad="/ueberfuehrungsfahrer-nutzfahrzeuge" />} />
            <Route path="/fahrer-fuer-miet-und-leasing-lkw" element={<FahrdienstSeite pfad="/fahrer-fuer-miet-und-leasing-lkw" />} />
            <Route path="/spezialfahrzeug-fahrer" element={<FahrdienstSeite pfad="/spezialfahrzeug-fahrer" />} />
            <Route path="/rangierfahrer-werksverkehr" element={<FahrdienstSeite pfad="/rangierfahrer-werksverkehr" />} />
            <Route path="/fahrer-firmenfuhrpark" element={<FahrdienstSeite pfad="/fahrer-firmenfuhrpark" />} />
            <Route path="/baustellen-lkw-fahrer" element={<FahrdienstSeite pfad="/baustellen-lkw-fahrer" />} />
            <Route path="/saisonfahrer-lkw" element={<FahrdienstSeite pfad="/saisonfahrer-lkw" />} />
            <Route path="/lkw-fahrer-europaweit" element={<FahrdienstSeite pfad="/lkw-fahrer-europaweit" />} />
            <Route path="/fahrer-humanitaere-logistik" element={<FahrdienstSeite pfad="/fahrer-humanitaere-logistik" />} />
            <Route path="/sonderfahrzeuge-ueberfuehren" element={<FahrdienstSeite pfad="/sonderfahrzeuge-ueberfuehren" />} />
            <Route path="/fahrer-motorsport-film-tv" element={<FahrdienstSeite pfad="/fahrer-motorsport-film-tv" />} />
            <Route path="/fahrer-befristet-vermitteln" element={<FahrdienstSeite pfad="/fahrer-befristet-vermitteln" />} />

            {/* Fahrer-Bereich */}
            <Route path="/fahrer-registrierung" element={<FahrerRegistrierung />} />
            <Route path="/fahrer-werden" element={<Navigate to="/fahrer-registrierung" replace />} />
            <Route path="/fahrer-infos" element={<FahrerInfos />} />
            
            {/* Info-Seiten */}
            <Route path="/vermittlung" element={<Vermittlung />} />
            <Route path="/vermittlungsbedingungen" element={<Vermittlungsbedingungen />} />
            <Route path="/wissenswertes" element={<Wissenswertes />} />
            <Route path="/projekte" element={<Projekte />} />
            <Route path="/versicherung" element={<Versicherung />} />
            
            {/* Admin-Bereich - lazy loaded */}
            <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
            <Route path="/admin/login" element={<AdminLogin />} />
            {import.meta.env.DEV && <Route path="/admin/email-vorschau" element={<DriverEmailPreview />} />}
            <Route path="/driver/accept" element={<DriverJobResponse />} />
            <Route path="/fahrer-antwort-bestaetigen" element={<FahrerAntwortBestaetigen />} />
            <Route path="/fahrer-vertrag" element={<FahrerVertrag />} />
            
            {/* Legal */}
            <Route path="/impressum" element={<Impressum />} />
            <Route path="/datenschutz" element={<Datenschutz />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            
            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
