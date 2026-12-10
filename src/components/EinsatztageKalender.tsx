import { Check } from "lucide-react";
import { listSurchargeDays } from "@/lib/germanHolidays";

/**
 * Einzeltagesauswahl im Buchungsformular: reine Anzeige und Klickfläche.
 * Welche Tage gewählt sind und was sie kosten, bestimmt ausschließlich die Vorkalkulation (kostenUebersicht).
 */
interface Props {
  start: string;
  end: string;
  bundesland?: string | null;
  selected: string[];
  onToggle: (iso: string) => void;
}

const WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WOCHENTAG_LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const pad = (n: number) => String(n).padStart(2, '0');

const FARBE = {
  werktag: 'bg-background text-foreground',
  wochenende: 'bg-amber-100 text-amber-950',
  feiertag: 'bg-red-100 text-red-950',
};

const EinsatztageKalender = ({ start, end, bundesland, selected, onToggle }: Props) => {
  const gewaehlt = new Set(selected);
  const frei = new Map(listSurchargeDays(start, end, bundesland).map((d) => [d.date, d]));
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end.split('-').map(Number);
  const monate: { jahr: number; monat: number }[] = [];
  for (let y = sy, m = sm; y < ey || (y === ey && m <= em); m === 12 ? (y += 1, m = 1) : (m += 1)) monate.push({ jahr: y, monat: m });

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Farblegende">
        <li className="flex items-center gap-1.5"><span className={`inline-block h-4 w-4 rounded border border-border ${FARBE.werktag}`} aria-hidden="true" />Werktag (Mo–Fr)</li>
        <li className="flex items-center gap-1.5"><span className={`inline-block h-4 w-4 rounded border border-amber-300 ${FARBE.wochenende}`} aria-hidden="true" />Samstag / Sonntag</li>
        <li className="flex items-center gap-1.5"><span className={`inline-block h-4 w-4 rounded border border-red-300 ${FARBE.feiertag}`} aria-hidden="true" />Gesetzlicher Feiertag</li>
        <li className="flex items-center gap-1.5"><span className="inline-flex h-4 w-4 items-center justify-center rounded border-2 border-foreground" aria-hidden="true"><Check className="h-3.5 w-3.5 text-green-600" strokeWidth={3.5} /></span>ausgewählt</li>
        <li className="flex items-center gap-1.5"><span className="inline-block h-4 w-4 rounded border-2 border-dashed border-muted-foreground/50" aria-hidden="true" />nicht ausgewählt</li>
      </ul>
      <div className="grid gap-4 sm:grid-cols-2">
        {monate.map(({ jahr, monat }) => {
          const tageImMonat = new Date(Date.UTC(jahr, monat, 0)).getUTCDate();
          const versatz = (new Date(Date.UTC(jahr, monat - 1, 1)).getUTCDay() + 6) % 7;
          return (
            <div key={`${jahr}-${monat}`} role="group" aria-label={`${MONATE[monat - 1]} ${jahr}`} className="min-w-0">
              <p className="text-sm font-medium mb-1">{MONATE[monat - 1]} {jahr}</p>
              <div className="grid grid-cols-7 gap-1 text-center">
                {WOCHENTAGE.map((w) => (
                  <span key={w} className="text-[11px] text-muted-foreground" aria-hidden="true">{w}</span>
                ))}
                {Array.from({ length: versatz }, (_, i) => <span key={`l${i}`} aria-hidden="true" />)}
                {Array.from({ length: tageImMonat }, (_, i) => {
                  const tag = i + 1;
                  const iso = `${jahr}-${pad(monat)}-${pad(tag)}`;
                  if (iso < start || iso > end) {
                    return <span key={iso} className="h-10 flex items-center justify-center text-xs text-muted-foreground/40" aria-hidden="true">{tag}</span>;
                  }
                  const f = frei.get(iso);
                  const dow = new Date(Date.UTC(jahr, monat - 1, tag)).getUTCDay();
                  const feiertagName = f?.kind === 'feiertag' ? f.label.replace(/^.*\((.*)\)$/, '$1') : '';
                  const art = feiertagName ? `gesetzlicher Feiertag: ${feiertagName}` : WOCHENTAG_LANG[dow];
                  const an = gewaehlt.has(iso);
                  const farbe = feiertagName ? FARBE.feiertag : f ? FARBE.wochenende : FARBE.werktag;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => onToggle(iso)}
                      aria-pressed={an}
                      aria-label={`${pad(tag)}.${pad(monat)}.${jahr}, ${art}, ${an ? 'ausgewählt' : 'nicht ausgewählt'}`}
                      title={feiertagName || WOCHENTAG_LANG[dow]}
                      data-tag={iso}
                      data-art={feiertagName ? 'feiertag' : f ? 'wochenende' : 'werktag'}
                      className={`relative h-10 w-full rounded-md border-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${farbe} ${an ? 'border-foreground font-bold' : 'border-dashed border-muted-foreground/50'}`}
                    >
                      {tag}
                      {an && <Check className="absolute right-0 top-0 h-3.5 w-3.5 text-green-600" strokeWidth={3.5} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EinsatztageKalender;
