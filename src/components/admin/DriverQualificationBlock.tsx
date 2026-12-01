import React from "react";
import { displayAvailability } from "@/lib/driverRegistration";
import { manualDriverExperienceLabel } from "@/lib/manualDriver";

interface DriverQualificationBlockProps {
  erfahrung_jahre?: number | null;
  spezialisierungen?: string[] | null;
  spezialanforderungen?: string[] | null;
  bf2_erlaubnis?: boolean | null;
  bf3_erlaubnis?: boolean | null;
  verfuegbare_regionen?: string[] | null;
  verfuegbarkeit?: string | null;
}

const NOT_SET = "nicht erfasst";

/**
 * Zeigt die gespeicherten Qualifikationsangaben eines Fahrers an.
 * Reine Anzeige gespeicherter Felder – keine Ableitungen, keine Änderungen.
 */
export const DriverQualificationBlock: React.FC<DriverQualificationBlockProps> = ({
  erfahrung_jahre, spezialisierungen, spezialanforderungen, bf2_erlaubnis, bf3_erlaubnis,
  verfuegbare_regionen, verfuegbarkeit,
}) => {
  const liste = (werte?: string[] | null) =>
    werte?.length ? werte.join(", ") : <span className="text-muted-foreground">{NOT_SET}</span>;
  const bf = [bf2_erlaubnis ? "BF2" : null, bf3_erlaubnis ? "BF3" : null].filter(Boolean).join(", ");

  return (
    <div className="rounded border border-border bg-muted/40 p-2 text-xs space-y-0.5 break-words">
      <div className="font-semibold uppercase tracking-wide text-[10px] text-muted-foreground">
        Qualifikation und Einsatz
      </div>
      <div>
        <span className="text-muted-foreground">Berufserfahrung: </span>
        {manualDriverExperienceLabel(erfahrung_jahre) ?? <span className="text-muted-foreground">{NOT_SET}</span>}
      </div>
      <div><span className="text-muted-foreground">Spezialisierungen: </span>{liste(spezialisierungen)}</div>
      <div><span className="text-muted-foreground">Spezialanforderungen: </span>{liste(spezialanforderungen)}</div>
      <div>
        <span className="text-muted-foreground">Begleitfahrzeug-Erlaubnisse: </span>
        {bf || <span className="text-muted-foreground">keine erfasst</span>}
      </div>
      <div><span className="text-muted-foreground">Einsatzregionen: </span>{liste(verfuegbare_regionen)}</div>
      <div><span className="text-muted-foreground">Verfügbarkeit: </span>{displayAvailability(verfuegbarkeit)}</div>
    </div>
  );
};
