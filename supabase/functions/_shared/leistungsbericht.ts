import { LEISTUNGSBERICHT_BASE64 } from './leistungsbericht-pdf.ts';

export const LEISTUNGSBERICHT_FILENAME = 'Fahrerexpress-Leistungsbericht.pdf';

/** Anhang für Fahrer-Mails zur Zuteilung: fest im Funktionspaket, daher bei jedem Versand und jeder Wiederholung bytegleich. */
export const leistungsberichtAttachment = () => ({ filename: LEISTUNGSBERICHT_FILENAME, content: LEISTUNGSBERICHT_BASE64 });
