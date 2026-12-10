import type { TarifText } from "@/lib/tarifTexte";
import { PREISKARTEN_HINWEIS, PREISKARTEN_LINK_TEXT, FERNVERKEHR_WOCHENARBEITSZEIT_HINWEIS } from "@/lib/tarifTexte";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

interface TarifCardTextProps {
  tarif: TarifText;
  amountClassName?: string;
  unitClassName?: string;
  detailClassName?: string;
  /** Stichpunkte der Preiskarte; ersetzt Kurzzeilen und den Rechtshinweis (dieser steht dann gemeinsam unter den Karten). */
  points?: readonly string[];
}

/** Wochenpreis-Zeile einer Karte wird deutlich hervorgehoben (nur Darstellung, Text unverändert). */
const istWochenpreis = (zeile: string) => zeile.startsWith('Wochenpreis:');
const WOCHENPREIS_KLASSE = 'rounded-md bg-green-50 ring-1 ring-green-300 px-1.5 py-1 text-sm font-extrabold !text-green-900';

/** Aufkleber der Fernfahrer-Karte; die Karte braucht dafür `relative`. */
export const HaeufigGebuchtAufkleber = ({ className = "-top-2.5 right-3" }: { className?: string }) => (
  <span className={`absolute z-10 bg-green-700 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap ${className}`}>
    Häufig gebucht
  </span>
);

/**
 * Einheitliche, kompakte Darstellung eines Preisschilds / einer Tarifkarte.
 * Texte kommen ausschließlich aus src/lib/tarifTexte.ts.
 * Keine Wiederholungen, keine Ausschlüsse, keine Zusatzkonditionen.
 */
const TarifCardText = ({
  tarif,
  amountClassName = "text-4xl font-bold text-foreground",
  unitClassName = "text-sm font-medium text-foreground",
  detailClassName = "text-xs text-muted-foreground",
  points,
}: TarifCardTextProps) => (
  <>
    <div className={amountClassName}>{tarif.amount}</div>
    <p className={unitClassName}>{tarif.cardUnit}</p>
    {points ? (
      <ul className={`${detailClassName} space-y-1.5 pt-2 text-left`}>
        {points.map((d) => (
          <li key={d} className={`flex gap-1.5 ${istWochenpreis(d) ? WOCHENPREIS_KLASSE : ''}`}>
            <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-green-700" aria-hidden="true" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{d}</span>
          </li>
        ))}
      </ul>
    ) : (
      <>
        {tarif.cardLines.map((d) => (
          <p key={d} className={`${detailClassName} ${istWochenpreis(d) ? WOCHENPREIS_KLASSE : ''}`}>{d}</p>
        ))}
        {tarif.legalNote && <p className={detailClassName}>{tarif.legalNote}</p>}
      </>
    )}
  </>
);

/** Gemeinsamer Rechtshinweis unter den Preiskarten (statt nur in der Fernfahrerkarte). */
export const PreiskartenRechtshinweis = ({ className = "" }: { className?: string }) => (
  <p className={`text-xs text-muted-foreground ${className}`}>{FERNVERKEHR_WOCHENARBEITSZEIT_HINWEIS}</p>
);

/** Einmaliger Hinweis oberhalb aller Preiskarten. */
export const PreiskartenHinweis = ({ className = "" }: { className?: string }) => (
  <p className={`text-sm text-muted-foreground text-center ${className}`}>{PREISKARTEN_HINWEIS}</p>
);

/** Gemeinsamer Link unterhalb der Preiskarten. */
export const PreiskartenDetailsLink = ({ className = "" }: { className?: string }) => (
  <div className={`text-center ${className}`}>
    <Link
      to="/preise-und-ablauf"
      className="text-primary underline decoration-primary/50 hover:decoration-primary font-medium"
    >
      {PREISKARTEN_LINK_TEXT}
    </Link>
  </div>
);

export default TarifCardText;
