// Historical eras (1826–2026) and three 2050 development futures for the
// Todos Santos – El Pescadero – Playa Los Cerritos corridor (Baja California Sur).

export const ERAS = [
  {
    id: 0,
    year: "1826",
    short: "1826",
    title: "Mission oasis & mule trails",
    desc: "As the Santa Rosa mission is secularized (1825–33), Sierra de la Laguna springs sustain two green valleys. Mule trails skirt the empty dunes of El Gavilán and Playa Los Cerritos.",
    stats: [
      ["Roads", "Mule trail"],
      ["Water", "Natural springs"],
      ["Power", "None"],
      ["Land use", "Oasis ranches"]
    ]
  },
  {
    id: 1,
    year: "1860",
    short: "1860",
    title: "The sugarcane mill boom",
    desc: "Brick chimneys rise above Todos Santos as up to eight mills (trapiches like El Progreso and San Pablo) crush cane into panocha brown sugar, hauled out by oxcart to Pacific coves.",
    stats: [
      ["Roads", "Cart tracks"],
      ["Water", "Irrigation canals"],
      ["Industry", "8 sugar mills"],
      ["Land use", "Cane fields"]
    ]
  },
  {
    id: 2,
    year: "1950",
    short: "1950",
    title: "Ejidos, drought & first surfers",
    desc: "Land reform creates Ejido El Pescadero and Ejido Todos Santos. An early-1950s drought shuts down the sugar mills, and by the late 1950s–60s California surfers camp beside Cerritos point.",
    stats: [
      ["Roads", "Rough dirt track"],
      ["Water", "Wells under strain"],
      ["Power", "Local generators"],
      ["Coast", "Surf campers"]
    ]
  },
  {
    id: 3,
    year: "1985",
    short: "1985",
    title: "Highway 19 paved & export farms",
    desc: "After Federal Hwy 1 (1973) and Los Cabos (1974), SCT paves Highway 19 (1984–85). Rains refill wells and El Pescadero blooms with organic basil, chiles, strawberries, and tomatoes.",
    stats: [
      ["Roads", "2-lane Hwy 19 paved"],
      ["Water", "Farm wells"],
      ["Power", "CFE town grid"],
      ["Economy", "Export farming"]
    ]
  },
  {
    id: 4,
    year: "2006",
    short: "2006",
    title: "Pueblo Mágico & Cerritos anchors",
    desc: "SECTUR names Todos Santos a Pueblo Mágico (2006). Hacienda Cerritos (2005–06) rises above the rocky headland and Cerritos Beach Club (2007) anchors the surf break below.",
    stats: [
      ["Roads", "2-lane + dirt turnoff"],
      ["Water", "Wells & first pipas"],
      ["Power", "Hwy 19 CFE feeders"],
      ["Coast", "Surf inns & galleries"]
    ]
  },
  {
    id: 5,
    year: "2014",
    short: "2014",
    title: "Gravel plant, 4-lane Hwy 19 & bypass",
    desc: "SCT builds the Todos Santos Bypass (~342M MXN, 2015) and widens Hwy 19 to 4 lanes. Aggregate crushing & concrete batching yards (trituradora / concretera) along the Arroyo Grande / Hwy 19 corridor supply the coastal construction wave.",
    stats: [
      ["Roads", "4-lane + TS bypass"],
      ["Industry", "Gravel & concrete plant"],
      ["Power", "Grid + Aura Solar"],
      ["Drive to Cabo", "~45 minutes"]
    ]
  },
  {
    id: 6,
    year: "2026",
    short: "2026",
    title: "Coastal boom, Starlink & water limits",
    desc: "Villas and condos fill El Gavilán and Cerritos; Kimpton Mas Olas opens (2024, 94 rooms). Telmex TMX5 submarine fiber (2025) & Starlink bring fast internet, while CONAGUA Aquifer 0313 sits in deficit (−2.96M m³/yr) and pipa trucks haul water daily.",
    stats: [
      ["Water", "Aquifer deficit / pipas"],
      ["Power", "Isolated BCS grid"],
      ["Internet", "TMX5 fiber + Starlink"],
      ["Next step", "Pick a 2050 plan →"]
    ]
  }
];

export const PLANS = [
  {
    id: "desal",
    badge: "Plan 1 · Water & Managed Growth",
    badgeColor: "#146c94",
    title: "Solar Desalination & Managed Growth",
    summary: "Build a coastal solar-powered reverse-osmosis desalination plant to relieve the stressed aquifers, pipe municipal water to Cerritos, and cluster growth in walkable 2–3 story villages.",
    bullets: [
      "Coastal RO desalination plant + solar/battery microgrid + offshore brine diffuser",
      "Piped municipal water reaches El Gavilán & Cerritos (retiring daily pipa trucks)",
      "Aquifers 0313 & 0314 recover for El Pescadero farms and historic oasis",
      "Clustered 2–3 story village nodes with protected coastal dune greenbelts"
    ],
    stats: [
      ["Water (2050)", "+4.5M m³/yr desal surplus"],
      ["Housing", "Managed 2–3 story nodes"],
      ["Power", "Solar + battery microgrid"],
      ["Trade-off", "Higher water bills & plant footprint"]
    ]
  },
  {
    id: "conservation",
    badge: "Plan 2 · Watershed & Eco-Village",
    badgeColor: "#387552",
    title: "Watershed Conservation & Low-Impact Eco-Village",
    summary: "No large desalination plant. Cap growth at strict PSDU 2-story (7.5 m) limits, mandate rainwater/greywater recycling, relocate gravel yards out of arroyos, and protect dunes and organic farms.",
    bullets: [
      "Strict groundwater extraction cap & mandatory home greywater/rainwater cisterns",
      "Enforced 7.5 m / 2-story coastal limit + permanent ZOFEMAT dune buffer",
      "Gravel/concrete yards relocated away from Arroyo Grande & residential zones",
      "El Pescadero agricultural reserve preserved; quiet surf-town character intact"
    ],
    stats: [
      ["Water (2050)", "Balanced via strict caps"],
      ["Housing", "Low-density, high prices"],
      ["Coast", "Pristine dunes & surf"],
      ["Trade-off", "Housing scarcity & slower growth"]
    ]
  },
  {
    id: "corridor",
    badge: "Plan 3 · High-Capacity Resort Corridor",
    badgeColor: "#c85a32",
    title: "Cabo-Style Resort Corridor & Infrastructure",
    summary: "Expand the corridor into a high-capacity luxury resort & residential zone with 5–6 story beachfront towers, private resort desal plants, paved coastal boulevards, and expanded aggregate/power capacity.",
    bullets: [
      "5–6 story resorts & condo towers along Playa Los Cerritos & El Gavilán",
      "Multiple private resort desal plants + new CFE Hwy 19 substation",
      "Paved 4-lane coastal boulevard, beach clubs & commercial surf marina",
      "Expanded concrete/gravel supply & major tourism/construction job boom"
    ],
    stats: [
      ["Water (2050)", "Private resort desal"],
      ["Housing", "High-rise resorts & condos"],
      ["Traffic", "Heavy Hwy 19 & beach flow"],
      ["Trade-off", "Loses quiet surf-village feel"]
    ]
  }
];

export const TELEPORT_SPOTS = {
  todos:     { x: -10, z: -26, yaw: 0.4,  label: "Todos Santos historic center" },
  gravel:    { x: 11,  z: -6,  yaw: -0.9, label: "Gravel & concrete plant on Hwy 19" },
  pescadero: { x: 2,   z: 4,   yaw: 0.2,  label: "El Pescadero organic farms" },
  cerritos:  { x: -14, z: 22,  yaw: 1.1,  label: "Playa Los Cerritos surf point" },
  desal:     { x: -16.5, z: 18.5, yaw: -0.25, label: "Coastal desalination plant site" }
};
