import { ADMIN_BEREICHE, type AdminBereich } from "@/lib/adminFilters";

/** Reiterleiste des Adminbereichs. Schaltet nur die Sichtbarkeit der Bereiche um. */
export function AdminBereichNav({ bereich, onChange, hinweise }: {
  bereich: AdminBereich;
  onChange: (bereich: AdminBereich) => void;
  hinweise?: Partial<Record<AdminBereich, number>>;
}) {
  return (
    <nav
      aria-label="Adminbereiche"
      className="sticky top-0 z-20 -mx-4 mb-6 border-b border-border bg-background/95 px-4 backdrop-blur"
    >
      <div className="flex gap-1 overflow-x-auto py-2">
        {ADMIN_BEREICHE.map((b) => {
          const aktiv = b.id === bereich;
          const n = hinweise?.[b.id];
          return (
            <button
              key={b.id}
              type="button"
              aria-current={aktiv ? "page" : undefined}
              onClick={() => onChange(b.id)}
              className={`shrink-0 whitespace-nowrap rounded-md px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                aktiv ? "bg-foreground text-background" : "text-foreground hover:bg-muted"
              }`}
            >
              {b.label}
              {typeof n === "number" && n > 0 && (
                <span
                  className={`ml-2 inline-flex min-w-5 justify-center rounded-full px-1.5 text-xs ${
                    aktiv ? "bg-background text-foreground" : "bg-foreground text-background"
                  }`}
                >
                  {n}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
