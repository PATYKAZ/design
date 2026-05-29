// ─── Types ────────────────────────────────────────────────────────────────────

export type ProspectStatus = "nouveau" | "qualifié" | "non qualifié" | "client" | "perdu";
export type ProspectOrigin =
  | "Call Maroc"
  | "Réference Active"
  | "TEAC Capner"
  | "Prospection directe"
  | "HDA Stefan"
  | "HDA Simon"
  | "HDA Fa"
  | "HDA Anthony"
  | "HDA Perso"
  | "HDA Elizabeth"
  | "HDA Sophie"
  | "TalkLab"
  | "HDA Younes"
  | "Lead TA"
  | "Lead réseaux Sociaux";

export interface RdvEntry {
  id: string;
  ota: string;              // agent (vendeur)
  dateDebut: string;        // "June 1, 2026 at 11:30 AM"
  dateFin: string;          // "June 1, 2026 at 1:00 PM"
  datePriseRdv: string;     // "May 27, 2026 at 11:17 PM"
  status: ProspectStatus;
  nom: string;              // équipe / agence name e.g. "Peaky Blinders"
  telepro: string;          // person who took the call
  source: string;           // lead source
  typeRdv: string;          // "Commercial" | "Technique" | etc.
  commentaire: string;
}

export interface LogEntry {
  id: string;
  type: "création" | "modification";
  date: string;          // "27 mai 2026 à 23:17"
  author: string;
  fields: Record<string, string>;
}

export interface Prospect {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phonePrefix: string;
  streetNumber?: string;
  address?: string;
  postalCode: string;
  city: string;
  country: string;
  status: ProspectStatus;
  dossiers: number;
  origin: ProspectOrigin;
  source?: string;        // lead source (HDA Stefan, Call Maroc, etc.)
  roofState?: string;     // état de la toiture
  createdBy?: string;     // email of creator
  createdAt: string;
  agence?: string;
  rdvs: RdvEntry[];
  logs: LogEntry[];
}

export const leadSources = [
  "Call Maroc",
  "Réference Active",
  "TEAC Capner",
  "Prospection directe",
  "HDA Stefan",
  "HDA Simon",
  "HDA Fa",
  "HDA Anthony",
  "HDA Perso",
  "HDA Elizabeth",
  "HDA Sophie",
  "TalkLab",
  "HDA Younes",
  "Lead TA",
  "Lead réseaux Sociaux",
] as const;

// ─── Status badge colors ──────────────────────────────────────────────────────

export const STATUS_COLORS: Record<ProspectStatus, string> = {
  nouveau:     "bg-blue-100 text-blue-700",
  qualifié:    "bg-purple-100 text-purple-700",
  "non qualifié": "bg-yellow-100 text-yellow-700",
  client:      "bg-emerald-100 text-emerald-700",
  perdu:       "bg-red-100 text-red-700",
};

export const STATUS_LABELS: Record<ProspectStatus, string> = {
  nouveau:     "Nouveau",
  qualifié:    "Qualifié",
  "non qualifié": "Non qualifié",
  client:      "Client",
  perdu:       "Perdu",
};

// ─── Country flags ────────────────────────────────────────────────────────────

export const COUNTRY_FLAGS: Record<string, string> = {
  France:     "🇫🇷",
  Belgique:   "🇧🇪",
  Luxembourg: "🇱🇺",
  Suisse:     "🇨🇭",
  Italie:     "🇮🇹",
  Maroc:      "🇲🇦",
};

export const COUNTRY_PREFIXES: Record<string, string> = {
  France:     "FR",
  Belgique:   "BE",
  Luxembourg: "LU",
  Suisse:     "CH",
  Italie:     "IT",
  Maroc:      "MA",
};

// ─── Mock data ────────────────────────────────────────────────────────────────
// Reference date: 2026-05-28 (same as mockData.ts)

const REF = new Date("2026-05-28");

function daysAgo(n: number): string {
  const d = new Date(REF);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const prospects: Prospect[] = [
  {
    id: "p1",
    firstName: "Jean", lastName: "Dupont",
    email: "jean.dupont@email.com", phone: "+352 6 12 34 56 78", phonePrefix: "LU",
    streetNumber: "12", address: "Rue de la Paix", postalCode: "75001", city: "Paris", country: "France",
    status: "nouveau", dossiers: 10, origin: "HDA Stefan", source: "HDA Stefan",
    roofState: "Bon", createdBy: "patrick.kaz@capner.fr", createdAt: daysAgo(21), agence: "HDA Luxembourg",
    rdvs: [
      { id: "r1", ota: "Vincent Vuillemin", dateDebut: "June 1, 2026 at 11:30 AM", dateFin: "June 1, 2026 at 1:00 PM", datePriseRdv: "May 27, 2026 at 11:17 PM", status: "nouveau", nom: "Peaky Blinders", telepro: "Patrick KAZ", source: "HDA Stefan", typeRdv: "Commercial", commentaire: "Le rendez-vous est important" },
    ],
    logs: [
      { id: "l1", type: "modification", date: "27 mai 2026 à 23:18", author: "Patrick KAZ", fields: { "OTA": "Vincent Vuillemin" } },
      { id: "l2", type: "création", date: "27 mai 2026 à 23:17", author: "Patrick KAZ", fields: { "Nom": "Dupont", "Prénom": "Jean", "Numéro de rue": "12", "Adresse": "Rue de la Paix", "Code postal": "75001", "Ville": "Paris", "Pays": "France", "Téléphone": "+352 6 12 34 56 78", "Mail": "jean.dupont@email.com", "OTA": "" } },
    ],
  },
  {
    id: "p2",
    firstName: "Marie", lastName: "Lefevre",
    email: "marie.lefevre@gmail.com", phone: "+33 6 23 45 67 89", phonePrefix: "FR",
    streetNumber: "8", address: "Avenue des Fleurs", postalCode: "69001", city: "Lyon", country: "France",
    status: "non qualifié", dossiers: 3, origin: "Lead réseaux Sociaux", source: "Lead réseaux Sociaux",
    roofState: "Moyen", createdBy: "agent@capner.fr", createdAt: daysAgo(14), agence: "Electron Libre",
    rdvs: [],
    logs: [
      { id: "l3", type: "création", date: "14 mai 2026 à 10:05", author: "Agent", fields: { "Nom": "Lefevre", "Prénom": "Marie", "Pays": "France", "Téléphone": "+33 6 23 45 67 89", "Mail": "marie.lefevre@gmail.com", "OTA": "" } },
    ],
  },
  {
    id: "p3",
    firstName: "Ahmed", lastName: "Benali",
    email: "ahmed.benali@outlook.com", phone: "+212 6 61 23 45 67", phonePrefix: "MA",
    streetNumber: "5", address: "Boulevard Hassan II", postalCode: "20000", city: "Casablanca", country: "Maroc",
    status: "qualifié", dossiers: 7, origin: "Call Maroc", source: "Call Maroc",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(45), agence: "Call Maroc",
    rdvs: [
      { id: "r2", ota: "Anissa Servaes", dateDebut: "15 avril 2026 à 14:00", dateFin: "15 avril 2026 à 15:00", datePriseRdv: "13 avril 2026 à 09:00", status: "qualifié", nom: "Call Maroc", telepro: "Agent", source: "Call Maroc", typeRdv: "Commercial", commentaire: "Client intéressé" },
      { id: "r3", ota: "Jean Pierre Delmelle", dateDebut: "20 avril 2026 à 10:00", dateFin: "20 avril 2026 à 11:00", datePriseRdv: "18 avril 2026 à 08:00", status: "qualifié", nom: "Call Maroc", telepro: "Agent", source: "Call Maroc", typeRdv: "Technique", commentaire: "Devis envoyé" },
    ],
    logs: [
      { id: "l4", type: "modification", date: "15 avril 2026 à 14:05", author: "Anissa Servaes", fields: { "Statut": "qualifié", "OTA": "Anissa Servaes" } },
      { id: "l5", type: "création", date: "13 avril 2026 à 09:00", author: "Agent", fields: { "Nom": "Benali", "Prénom": "Ahmed", "Pays": "Maroc", "Téléphone": "+212 6 61 23 45 67", "Mail": "ahmed.benali@outlook.com", "OTA": "" } },
    ],
  },
  {
    id: "p4",
    firstName: "Sophie", lastName: "Müller",
    email: "sophie.muller@bluewin.ch", phone: "+41 79 123 45 67", phonePrefix: "CH",
    streetNumber: "3", address: "Rue du Rhône", postalCode: "1200", city: "Genève", country: "Suisse",
    status: "client", dossiers: 12, origin: "Réference Active", source: "Réference Active",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(60), agence: "Capner Switzerland",
    rdvs: [
      { id: "r4", ota: "Isabelle Girard", dateDebut: "28 mars 2026 à 09:30", dateFin: "28 mars 2026 à 10:30", datePriseRdv: "26 mars 2026 à 14:00", status: "client", nom: "Capner Switzerland", telepro: "Agent", source: "Réference Active", typeRdv: "Commercial", commentaire: "Contrat signé" },
    ],
    logs: [
      { id: "l6", type: "modification", date: "28 mars 2026 à 09:35", author: "Isabelle Girard", fields: { "Statut": "client" } },
      { id: "l7", type: "création", date: "28 mars 2026 à 08:00", author: "Agent", fields: { "Nom": "Müller", "Prénom": "Sophie", "Pays": "Suisse", "Téléphone": "+41 79 123 45 67", "Mail": "sophie.muller@bluewin.ch", "OTA": "" } },
    ],
  },
  {
    id: "p5",
    firstName: "Luca", lastName: "Rossi",
    email: "luca.rossi@libero.it", phone: "+39 333 123 4567", phonePrefix: "IT",
    streetNumber: "22", address: "Via Montenapoleone", postalCode: "20121", city: "Milano", country: "Italie",
    status: "nouveau", dossiers: 2, origin: "TEAC Capner", source: "TEAC Capner",
    roofState: "Bon", createdBy: "agent@capner.fr", createdAt: daysAgo(5), agence: "Agence Bari",
    rdvs: [],
    logs: [
      { id: "l8", type: "création", date: "23 mai 2026 à 11:00", author: "Agent", fields: { "Nom": "Rossi", "Prénom": "Luca", "Pays": "Italie", "Téléphone": "+39 333 123 4567", "Mail": "luca.rossi@libero.it", "OTA": "" } },
    ],
  },
  {
    id: "p6",
    firstName: "Claire", lastName: "Fontaine",
    email: "claire.fontaine@free.fr", phone: "+33 7 89 01 23 45", phonePrefix: "FR",
    streetNumber: "17", address: "Cours de l'Intendance", postalCode: "33000", city: "Bordeaux", country: "France",
    status: "perdu", dossiers: 1, origin: "Lead TA", source: "Lead TA",
    roofState: "Mauvais", createdBy: "agent@capner.fr", createdAt: daysAgo(75), agence: "Phoenix",
    rdvs: [
      { id: "r5", ota: "Yanis GÂCHOT", dateDebut: "12 mars 2026 à 15:00", dateFin: "12 mars 2026 à 16:00", datePriseRdv: "10 mars 2026 à 09:00", status: "perdu", nom: "Phoenix", telepro: "Agent", source: "Lead TA", typeRdv: "Commercial", commentaire: "Pas intéressé" },
    ],
    logs: [
      { id: "l9", type: "modification", date: "12 mars 2026 à 15:10", author: "Yanis GÂCHOT", fields: { "Statut": "perdu" } },
      { id: "l10", type: "création", date: "13 mars 2026 à 08:00", author: "Agent", fields: { "Nom": "Fontaine", "Prénom": "Claire", "Pays": "France", "Téléphone": "+33 7 89 01 23 45", "Mail": "claire.fontaine@free.fr", "OTA": "" } },
    ],
  },
  {
    id: "p7",
    firstName: "Pierre", lastName: "Schmitt",
    email: "pierre.schmitt@pt.lu", phone: "+352 691 234 567", phonePrefix: "LU",
    streetNumber: "4", address: "Avenue de la Liberté", postalCode: "1611", city: "Luxembourg", country: "Luxembourg",
    status: "qualifié", dossiers: 5, origin: "HDA Simon", source: "HDA Simon",
    roofState: "Bon", createdBy: "agent@capner.fr", createdAt: daysAgo(30), agence: "HDA Luxembourg",
    rdvs: [
      { id: "r6", ota: "Marie Roux", dateDebut: "5 mai 2026 à 10:00", dateFin: "5 mai 2026 à 11:00", datePriseRdv: "3 mai 2026 à 08:00", status: "qualifié", nom: "HDA Luxembourg", telepro: "Agent", source: "HDA Simon", typeRdv: "Commercial", commentaire: "Visite prévue" },
    ],
    logs: [
      { id: "l11", type: "modification", date: "5 mai 2026 à 10:05", author: "Marie Roux", fields: { "OTA": "Marie Roux", "Statut": "qualifié" } },
      { id: "l12", type: "création", date: "28 avril 2026 à 09:00", author: "Agent", fields: { "Nom": "Schmitt", "Prénom": "Pierre", "Pays": "Luxembourg", "Téléphone": "+352 691 234 567", "Mail": "pierre.schmitt@pt.lu", "OTA": "" } },
    ],
  },
  {
    id: "p8",
    firstName: "Fatima", lastName: "Zahra",
    email: "fatima.zahra@menara.ma", phone: "+212 5 22 34 56 78", phonePrefix: "MA",
    streetNumber: "9", address: "Avenue Mohammed V", postalCode: "10000", city: "Rabat", country: "Maroc",
    status: "qualifié", dossiers: 4, origin: "Call Maroc", source: "Call Maroc",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(18), agence: "Call Maroc",
    rdvs: [
      { id: "r7", ota: "Jean Pierre Delmelle", dateDebut: "18 mai 2026 à 14:30", dateFin: "18 mai 2026 à 15:30", datePriseRdv: "16 mai 2026 à 10:00", status: "qualifié", nom: "Call Maroc", telepro: "Agent", source: "Call Maroc", typeRdv: "Technique", commentaire: "Devis en cours" },
    ],
    logs: [
      { id: "l13", type: "création", date: "10 mai 2026 à 08:30", author: "Agent", fields: { "Nom": "Zahra", "Prénom": "Fatima", "Pays": "Maroc", "Téléphone": "+212 5 22 34 56 78", "Mail": "fatima.zahra@menara.ma", "OTA": "" } },
    ],
  },
  {
    id: "p9",
    firstName: "Marco", lastName: "Ferrari",
    email: "marco.ferrari@gmail.com", phone: "+39 347 987 6543", phonePrefix: "IT",
    streetNumber: "1", address: "Via del Corso", postalCode: "00100", city: "Roma", country: "Italie",
    status: "nouveau", dossiers: 6, origin: "Prospection directe", source: "Prospection directe",
    roofState: "Moyen", createdBy: "agent@capner.fr", createdAt: daysAgo(8), agence: "Capner italia Srl",
    rdvs: [],
    logs: [
      { id: "l14", type: "création", date: "20 mai 2026 à 10:00", author: "Agent", fields: { "Nom": "Ferrari", "Prénom": "Marco", "Pays": "Italie", "Téléphone": "+39 347 987 6543", "Mail": "marco.ferrari@gmail.com", "OTA": "" } },
    ],
  },
  {
    id: "p10",
    firstName: "Isabelle", lastName: "Renard",
    email: "isabelle.renard@wanadoo.fr", phone: "+33 6 45 67 89 01", phonePrefix: "FR",
    streetNumber: "33", address: "Rue Canebière", postalCode: "13001", city: "Marseille", country: "France",
    status: "client", dossiers: 9, origin: "HDA Anthony", source: "HDA Anthony",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(55), agence: "BESTIAL",
    rdvs: [
      { id: "r8", ota: "Emma Dubois", dateDebut: "2 avril 2026 à 09:00", dateFin: "2 avril 2026 à 10:00", datePriseRdv: "31 mars 2026 à 08:00", status: "client", nom: "BESTIAL", telepro: "Agent", source: "HDA Anthony", typeRdv: "Commercial", commentaire: "Installation confirmée" },
    ],
    logs: [
      { id: "l15", type: "modification", date: "2 avril 2026 à 09:10", author: "Emma Dubois", fields: { "Statut": "client" } },
      { id: "l16", type: "création", date: "3 avril 2026 à 08:00", author: "Agent", fields: { "Nom": "Renard", "Prénom": "Isabelle", "Pays": "France", "Téléphone": "+33 6 45 67 89 01", "Mail": "isabelle.renard@wanadoo.fr", "OTA": "" } },
    ],
  },
  {
    id: "p11",
    firstName: "Thomas", lastName: "Weber",
    email: "thomas.weber@sunrise.ch", phone: "+41 76 234 56 78", phonePrefix: "CH",
    streetNumber: "7", address: "Bundesgasse", postalCode: "3011", city: "Bern", country: "Suisse",
    status: "non qualifié", dossiers: 3, origin: "TalkLab", source: "TalkLab",
    roofState: "Mauvais", createdBy: "agent@capner.fr", createdAt: daysAgo(22), agence: "INSTALLATEUR PV CAPNER",
    rdvs: [],
    logs: [
      { id: "l17", type: "création", date: "6 mai 2026 à 14:00", author: "Agent", fields: { "Nom": "Weber", "Prénom": "Thomas", "Pays": "Suisse", "Téléphone": "+41 76 234 56 78", "Mail": "thomas.weber@sunrise.ch", "OTA": "" } },
    ],
  },
  {
    id: "p12",
    firstName: "Nadia", lastName: "Bouzid",
    email: "nadia.bouzid@gmail.com", phone: "+212 6 70 12 34 56", phonePrefix: "MA",
    streetNumber: "14", address: "Avenue Guemassa", postalCode: "40000", city: "Marrakech", country: "Maroc",
    status: "nouveau", dossiers: 1, origin: "HDA Younes", source: "HDA Younes",
    roofState: "Bon", createdBy: "agent@capner.fr", createdAt: daysAgo(3), agence: "Call Maroc",
    rdvs: [],
    logs: [
      { id: "l18", type: "création", date: "25 mai 2026 à 16:00", author: "Agent", fields: { "Nom": "Bouzid", "Prénom": "Nadia", "Pays": "Maroc", "Téléphone": "+212 6 70 12 34 56", "Mail": "nadia.bouzid@gmail.com", "OTA": "" } },
    ],
  },
  {
    id: "p13",
    firstName: "Antoine", lastName: "Moreau",
    email: "antoine.moreau@sfr.fr", phone: "+33 6 56 78 90 12", phonePrefix: "FR",
    streetNumber: "21", address: "Rue Faidherbe", postalCode: "59000", city: "Lille", country: "France",
    status: "qualifié", dossiers: 8, origin: "HDA Sophie", source: "HDA Sophie",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(40), agence: "Peaky Blinders",
    rdvs: [
      { id: "r9",  ota: "Camille Moreau",  dateDebut: "25 avril 2026 à 11:00", dateFin: "25 avril 2026 à 12:00", datePriseRdv: "23 avril 2026 à 09:00", status: "qualifié", nom: "Peaky Blinders", telepro: "Agent", source: "HDA Sophie", typeRdv: "Commercial", commentaire: "Rendez-vous confirmé" },
      { id: "r10", ota: "Thomas Leroy",    dateDebut: "2 mai 2026 à 14:00",    dateFin: "2 mai 2026 à 15:00",    datePriseRdv: "30 avril 2026 à 10:00",  status: "qualifié", nom: "Peaky Blinders", telepro: "Agent", source: "HDA Sophie", typeRdv: "Technique",  commentaire: "Suivi en cours" },
    ],
    logs: [
      { id: "l19", type: "modification", date: "25 avril 2026 à 11:05", author: "Camille Moreau", fields: { "Statut": "qualifié", "OTA": "Camille Moreau" } },
      { id: "l20", type: "création", date: "18 avril 2026 à 09:00", author: "Agent", fields: { "Nom": "Moreau", "Prénom": "Antoine", "Pays": "France", "Téléphone": "+33 6 56 78 90 12", "Mail": "antoine.moreau@sfr.fr", "OTA": "" } },
    ],
  },
  {
    id: "p14",
    firstName: "Elena", lastName: "Conti",
    email: "elena.conti@virgilio.it", phone: "+39 320 456 7890", phonePrefix: "IT",
    streetNumber: "6", address: "Via Trinchese", postalCode: "73100", city: "Lecce", country: "Italie",
    status: "perdu", dossiers: 2, origin: "Lead TA", source: "Lead TA",
    roofState: "Moyen", createdBy: "agent@capner.fr", createdAt: daysAgo(85), agence: "Agence Lecce",
    rdvs: [],
    logs: [
      { id: "l21", type: "création", date: "3 mars 2026 à 10:00", author: "Agent", fields: { "Nom": "Conti", "Prénom": "Elena", "Pays": "Italie", "Téléphone": "+39 320 456 7890", "Mail": "elena.conti@virgilio.it", "OTA": "" } },
    ],
  },
  {
    id: "p15",
    firstName: "Marc", lastName: "Hoffmann",
    email: "marc.hoffmann@pt.lu", phone: "+352 621 345 678", phonePrefix: "LU",
    streetNumber: "2", address: "Rue de l'Alzette", postalCode: "4210", city: "Esch-sur-Alzette", country: "Luxembourg",
    status: "nouveau", dossiers: 4, origin: "HDA Fa", source: "HDA Fa",
    roofState: "Bon", createdBy: "agent@capner.fr", createdAt: daysAgo(10), agence: "Luxembourg",
    rdvs: [],
    logs: [
      { id: "l22", type: "création", date: "18 mai 2026 à 09:30", author: "Agent", fields: { "Nom": "Hoffmann", "Prénom": "Marc", "Pays": "Luxembourg", "Téléphone": "+352 621 345 678", "Mail": "marc.hoffmann@pt.lu", "OTA": "" } },
    ],
  },
  {
    id: "p16",
    firstName: "Camille", lastName: "Dupuis",
    email: "camille.dupuis@orange.fr", phone: "+33 7 67 89 01 23", phonePrefix: "FR",
    streetNumber: "45", address: "Rue du Vieux Marché", postalCode: "67000", city: "Strasbourg", country: "France",
    status: "qualifié", dossiers: 5, origin: "HDA Perso", source: "HDA Perso",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(28), agence: "Dragons",
    rdvs: [
      { id: "r11", ota: "Nicolas Simon", dateDebut: "8 mai 2026 à 10:30", dateFin: "8 mai 2026 à 11:30", datePriseRdv: "6 mai 2026 à 09:00", status: "qualifié", nom: "Dragons", telepro: "Agent", source: "HDA Perso", typeRdv: "Commercial", commentaire: "Intéressé par l'offre" },
    ],
    logs: [
      { id: "l23", type: "modification", date: "8 mai 2026 à 10:35", author: "Nicolas Simon", fields: { "OTA": "Nicolas Simon" } },
      { id: "l24", type: "création", date: "30 avril 2026 à 11:00", author: "Agent", fields: { "Nom": "Dupuis", "Prénom": "Camille", "Pays": "France", "Téléphone": "+33 7 67 89 01 23", "Mail": "camille.dupuis@orange.fr", "OTA": "" } },
    ],
  },
  {
    id: "p17",
    firstName: "Youssef", lastName: "El Amrani",
    email: "youssef.elamrani@gmail.com", phone: "+212 6 62 34 56 78", phonePrefix: "MA",
    streetNumber: "11", address: "Rue Allal Ben Abdellah", postalCode: "30000", city: "Fès", country: "Maroc",
    status: "qualifié", dossiers: 6, origin: "Call Maroc", source: "Call Maroc",
    roofState: "Bon", createdBy: "agent@capner.fr", createdAt: daysAgo(50), agence: "Call Maroc",
    rdvs: [
      { id: "r12", ota: "Anissa Servaes", dateDebut: "10 avril 2026 à 09:00", dateFin: "10 avril 2026 à 10:00", datePriseRdv: "8 avril 2026 à 08:00", status: "qualifié", nom: "Call Maroc", telepro: "Agent", source: "Call Maroc", typeRdv: "Technique", commentaire: "Visite technique" },
    ],
    logs: [
      { id: "l25", type: "création", date: "8 avril 2026 à 08:00", author: "Agent", fields: { "Nom": "El Amrani", "Prénom": "Youssef", "Pays": "Maroc", "Téléphone": "+212 6 62 34 56 78", "Mail": "youssef.elamrani@gmail.com", "OTA": "" } },
    ],
  },
  {
    id: "p18",
    firstName: "Laura", lastName: "Bianchi",
    email: "laura.bianchi@alice.it", phone: "+39 366 789 0123", phonePrefix: "IT",
    streetNumber: "18", address: "Via Sparano", postalCode: "70121", city: "Bari", country: "Italie",
    status: "client", dossiers: 11, origin: "HDA Elizabeth", source: "HDA Elizabeth",
    roofState: "Excellent", createdBy: "agent@capner.fr", createdAt: daysAgo(70), agence: "Agence Bari",
    rdvs: [
      { id: "r13", ota: "Julie Laurent", dateDebut: "20 mars 2026 à 14:00", dateFin: "20 mars 2026 à 15:00", datePriseRdv: "18 mars 2026 à 09:00", status: "client", nom: "Agence Bari", telepro: "Agent", source: "HDA Elizabeth", typeRdv: "Commercial", commentaire: "Contrat finalisé" },
    ],
    logs: [
      { id: "l26", type: "modification", date: "20 mars 2026 à 14:10", author: "Julie Laurent", fields: { "Statut": "client" } },
      { id: "l27", type: "création", date: "18 mars 2026 à 09:00", author: "Agent", fields: { "Nom": "Bianchi", "Prénom": "Laura", "Pays": "Italie", "Téléphone": "+39 366 789 0123", "Mail": "laura.bianchi@alice.it", "OTA": "" } },
    ],
  },
  {
    id: "p19",
    firstName: "Nicolas", lastName: "Favre",
    email: "nicolas.favre@bluewin.ch", phone: "+41 78 345 67 89", phonePrefix: "CH",
    streetNumber: "30", address: "Bahnhofstrasse", postalCode: "8001", city: "Zürich", country: "Suisse",
    status: "nouveau", dossiers: 3, origin: "TEAC Capner", source: "TEAC Capner",
    roofState: "Moyen", createdBy: "agent@capner.fr", createdAt: daysAgo(7), agence: "Électricien Capner",
    rdvs: [],
    logs: [
      { id: "l28", type: "création", date: "21 mai 2026 à 15:00", author: "Agent", fields: { "Nom": "Favre", "Prénom": "Nicolas", "Pays": "Suisse", "Téléphone": "+41 78 345 67 89", "Mail": "nicolas.favre@bluewin.ch", "OTA": "" } },
    ],
  },
  {
    id: "p20",
    firstName: "Julie", lastName: "Marchand",
    email: "julie.marchand@laposte.net", phone: "+33 6 78 90 12 34", phonePrefix: "FR",
    streetNumber: "55", address: "Rue de la Paix", postalCode: "44000", city: "Nantes", country: "France",
    status: "perdu", dossiers: 2, origin: "Lead réseaux Sociaux", source: "Lead réseaux Sociaux",
    roofState: "Mauvais", createdBy: "agent@capner.fr", createdAt: daysAgo(90), agence: "Blue Bulls",
    rdvs: [],
    logs: [
      { id: "l29", type: "création", date: "28 février 2026 à 10:00", author: "Agent", fields: { "Nom": "Marchand", "Prénom": "Julie", "Pays": "France", "Téléphone": "+33 6 78 90 12 34", "Mail": "julie.marchand@laposte.net", "OTA": "" } },
    ],
  },
];

// ─── Derived lists ────────────────────────────────────────────────────────────

import { bulkProspects } from "./bulkRdvData";
// Merge bulk generated data with hand-crafted prospects
prospects.push(...bulkProspects);

export const prospectCountries = [...new Set(prospects.map((p) => p.country))].sort();
export const prospectOrigins = [...leadSources] as ProspectOrigin[];
export const prospectStatuses  = ["nouveau", "qualifié", "non qualifié", "client", "perdu"] as ProspectStatus[];

// ─── Stats helpers ────────────────────────────────────────────────────────────

const REF_DATE = "2026-05-28";

export function computeProspectStats(list: Prospect[]) {
  const refDate = new Date(REF_DATE);
  const thisMonthStart = new Date(refDate.getFullYear(), refDate.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const thisMonthEnd = new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  const total = list.length;

  const nouveauxCeMois = list.filter(
    (p) =>
      p.status === "nouveau" &&
      p.createdAt >= thisMonthStart &&
      p.createdAt <= thisMonthEnd
  ).length;

  const rdvPlanifies = list
    .filter((p) => p.status === "qualifié")
    .reduce((sum, p) => sum + p.dossiers, 0);

  const dossiersOuverts = list.reduce((sum, p) => sum + p.dossiers, 0);

  return { total, nouveauxCeMois, rdvPlanifies, dossiersOuverts };
}
