// ─── Bulk generated RDV data — covers all sources across 2025-2026 ───────────
// Auto-generated to populate Manager tables with realistic data

import type { Prospect } from "./prospectsData";

const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function d(year: number, month: number, day: number, hour: number): string {
  return `${MONTHS_EN[month]} ${day}, ${year} at ${hour}:00 ${hour < 12 ? "AM" : "PM"}`;
}

type S = "qualifie" | "nouveau" | "non_qualifie" | "perdu" | "client";
const ST = ["qualifié","qualifié","qualifié","nouveau","non qualifié","perdu","client"] as const;
type PS = typeof ST[number];

function st(i: number): PS { return ST[i % ST.length]; }

// Source → [OTA names, agence, pays]
// For "Prospection directe" we use ALL OTA agents so every row has data
const ALL_OTAS = [
  "Patrick KAZ","Stephane Brelinsky","Vincent Vuillemin","Maxime Pernin",
  "Sophie Martin","Lucas Bernard","Emma Dubois","Thomas Leroy","Camille Moreau",
  "Olivier","Yanis GÂCHOT","Joas Matoto","Anthony Monnier","Mauricio Rocha",
  "Nicolas Simon","Julie Laurent","Pierre Petit","Marie Roux","Antoine Fournier",
  "Isabelle Girard","François Bonnet","Dominique DELZENNE","Anissa Servaes","Jean Pierre Delmelle",
];

const SRC: Record<string, [string[], string, string]> = {
  "Call Maroc":           [["Anissa Servaes","Jean Pierre Delmelle"],                    "Call Maroc",              "Maroc"     ],
  "Réference Active":     [["Isabelle Girard","Marie Roux","Antoine Fournier"],           "Capner Switzerland",      "Belgique"  ],
  "TEAC Capner":          [["François Bonnet","Dominique DELZENNE","Pierre Petit"],       "INSTALLATEUR PV CAPNER",  "Suisse"    ],
  "Prospection directe":  [ALL_OTAS,                                                      "Electron Libre",          "France"    ],
  "HDA Stefan":           [["Patrick KAZ","Vincent Vuillemin","Maxime Pernin"],           "HDA Luxembourg",          "Luxembourg"],
  "HDA Simon":            [["Marie Roux","Antoine Fournier","Nicolas Simon"],             "HDA Luxembourg",          "Luxembourg"],
  "HDA Fa":               [["Sophie Martin","Lucas Bernard","Emma Dubois"],               "Electron Libre",          "France"    ],
  "HDA Anthony":          [["Anthony Monnier","Joas Matoto","Mauricio Rocha"],            "BESTIAL",                 "France"    ],
  "HDA Perso":            [["Nicolas Simon","Camille Moreau","Thomas Leroy"],             "Dragons",                 "France"    ],
  "HDA Elizabeth":        [["Julie Laurent","Pierre Petit","Nicolas Simon"],              "Agence Bari",             "Italie"    ],
  "HDA Sophie":           [["Camille Moreau","Thomas Leroy","Emma Dubois"],               "Peaky Blinders",          "France"    ],
  "TalkLab":              [["Maxime Pernin","Sophie Martin","Lucas Bernard"],             "Electricien Capner",      "Suisse"    ],
  "HDA Younes":           [["Anissa Servaes","Jean Pierre Delmelle","Marie Roux"],        "Call Maroc",              "Maroc"     ],
  "Lead TA":              [["Yanis GÂCHOT","Olivier","Joas Matoto"],                      "Phoenix",                 "France"    ],
  "Lead réseaux Sociaux": [["Stephane Brelinsky","Vincent Vuillemin","Anthony Monnier"],  "Blue Bulls",              "France"    ],
};


// Counts per month: [Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec]
const COUNTS_2025 = [8,9,10,11,12,10,9,11,13,10,9,8];
const COUNTS_2026 = [10,11,13,12,15,0,0,0,0,0,0,0]; // up to May 2026

let _pid = 100;
let _rid = 3000;

function makeProspects(source: string): Prospect[] {
  const [otas, agence, pays] = SRC[source];
  const result: Prospect[] = [];

  for (let year = 2025; year <= 2026; year++) {
    const counts = year === 2025 ? COUNTS_2025 : COUNTS_2026;
    for (let month = 0; month < 12; month++) {
      const count = counts[month];
      if (count === 0) continue;

      const rdvs = Array.from({ length: Math.max(count, otas.length) }, (_, i) => {
        const day = 1 + (i * 2) % 26;
        const hour = 9 + (i % 8);
        const ota = otas[i % otas.length];
        const priseDay = Math.max(1, day - 2);
        return {
          id: `bx${_rid++}`,
          ota,
          dateDebut:    d(year, month, day, hour),
          dateFin:      d(year, month, day, hour + 1),
          datePriseRdv: d(year, month, priseDay, 9),
          status:       st(i + month) as PS,
          nom:          agence,
          telepro:      "Agent",
          source,
          typeRdv:      i % 2 === 0 ? "Commercial" : "Technique",
          commentaire:  "",
        };
      });

      result.push({
        id: `bg${_pid++}`,
        firstName: "Contact",
        lastName:  `${source.replace(/ /g, "_")}_${year}_${String(month + 1).padStart(2, "0")}`,
        email:     `bulk${_pid}@example.com`,
        phone:     "+33 6 00 00 00 00",
        phonePrefix: "FR",
        postalCode: "75000",
        city:      "Paris",
        country:   pays,
        status:    "qualifié",
        dossiers:  count,
        origin:    source as Prospect["origin"],
        source,
        roofState: "Bon",
        createdBy: "agent@capner.fr",
        createdAt: `${year}-${String(month + 1).padStart(2, "0")}-01`,
        agence,
        rdvs,
        logs:      [],
      });
    }
  }
  return result;
}

export const bulkProspects: Prospect[] = Object.keys(SRC).flatMap(makeProspects);
