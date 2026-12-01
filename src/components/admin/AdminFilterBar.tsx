import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

/** Filterknöpfe mit Zählern und optionalem Suchfeld. Reine Anzeige, keine Datenänderung. */
export function AdminFilterBar<T extends string>({
  name, optionen, labels, counts, wert, onWert, suche, onSuche, suchePlatzhalter, treffer, gesamt,
}: {
  name: string;
  optionen: T[];
  labels: Record<T, string>;
  counts: Record<T, number>;
  wert: T;
  onWert: (wert: T) => void;
  suche?: string;
  onSuche?: (suche: string) => void;
  suchePlatzhalter?: string;
  treffer: number;
  gesamt: number;
}) {
  return (
    <div className="mb-4 space-y-3">
      <div role="group" aria-label={`${name} filtern`} className="flex gap-2 overflow-x-auto pb-1">
        {optionen.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={o === wert}
            onClick={() => onWert(o)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              o === wert
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            {labels[o]} ({counts[o]})
          </button>
        ))}
      </div>
      {onSuche && (
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={suche ?? ""}
            onChange={(e) => onSuche(e.target.value)}
            placeholder={suchePlatzhalter}
            aria-label={`${name} durchsuchen`}
            className="pl-9 pr-9"
          />
          {suche && (
            <button
              type="button"
              onClick={() => onSuche("")}
              aria-label="Suche leeren"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {treffer} von {gesamt} angezeigt
      </p>
    </div>
  );
}
