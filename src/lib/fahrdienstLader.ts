// Lädt je Leistungsseite nur deren eigenen Text und deren eigene Bilder (ein Paket je Seite).
import type { FahrdienstSeite } from "./fahrdienstSeiten";

export const FAHRDIENST_LADER: Record<string, () => Promise<{ default: FahrdienstSeite }>> = {
  "/ueberfuehrungsfahrer-nutzfahrzeuge": () => import("./fahrdienst/ueberfuehrungsfahrer-nutzfahrzeuge"),
  "/fahrer-fuer-miet-und-leasing-lkw": () => import("./fahrdienst/fahrer-fuer-miet-und-leasing-lkw"),
  "/spezialfahrzeug-fahrer": () => import("./fahrdienst/spezialfahrzeug-fahrer"),
  "/rangierfahrer-werksverkehr": () => import("./fahrdienst/rangierfahrer-werksverkehr"),
  "/fahrer-firmenfuhrpark": () => import("./fahrdienst/fahrer-firmenfuhrpark"),
  "/baustellen-lkw-fahrer": () => import("./fahrdienst/baustellen-lkw-fahrer"),
  "/saisonfahrer-lkw": () => import("./fahrdienst/saisonfahrer-lkw"),
  "/lkw-fahrer-europaweit": () => import("./fahrdienst/lkw-fahrer-europaweit"),
  "/fahrer-humanitaere-logistik": () => import("./fahrdienst/fahrer-humanitaere-logistik"),
  "/sonderfahrzeuge-ueberfuehren": () => import("./fahrdienst/sonderfahrzeuge-ueberfuehren"),
  "/fahrer-motorsport-film-tv": () => import("./fahrdienst/fahrer-motorsport-film-tv"),
  "/fahrer-befristet-vermitteln": () => import("./fahrdienst/fahrer-befristet-vermitteln"),
};
