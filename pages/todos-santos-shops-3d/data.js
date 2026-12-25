// Todos Santos 9-shop walk filmed Dec 23, 2026 (12:15–12:55 PM, Calle Centenario & Juárez)
// Reference exchange rate: ~20 MXN = $1 USD. Prices reflect 2026 mainland Mexican wholesale/artisan
// costs vs. typical Todos Santos Pueblo Mágico tourist-zone quotes.

export const SHOPS = [
  {
    id: 1,
    name: "Baja Boho Home & Textiles",
    shortName: "1. Boho Home",
    clips: "IMG_6724, IMG_6725",
    gps: "23.4498° N, 110.2235° W",
    tier: "high",
    tierLabel: "3×–5× boutique markup",
    photo: "assets/shop1-boho.jpg",
    originSummary: "Oaxaca, Chiapas, Jalisco & Bali imports",
    summary: "Two-story design boutique selling curated neutral throw pillows, woven palm lampshades, Zapotec wool wall rugs, terracotta chimineas, and home fragrances. Priced for luxury vacation-home buyers rather than local markets.",
    tip: "Fixed-price boutique — aggressive bargaining isn't expected. If you love the curation, you're paying for design selection and Baja shipping. For woven palm lampshades or Zapotec rugs, buying direct in Oaxaca or Guadalajara saves 60–75%.",
    pos: { x: -12, z: -28, side: "left" },
    style: { w: 7.2, h: 6.4, d: 6.2, wall: 0xf4e4cf, trim: 0x8f5b3c, roof: 0xb85836, awning: 0x3b6e75, twoStory: true },
    items: [
      {
        name: "Woven palm / rattan pendant lampshade",
        source: "Oaxaca / Guerrero or Bali wholesale",
        realUsd: "$12–$25",
        touristUsd: "$85–$160",
        fairUsd: "$40–$65",
        markup: "4×–6×"
      },
      {
        name: "Hand-loomed Zapotec wool wall rug (3×5 ft)",
        source: "Teotitlán del Valle, Oaxaca",
        realUsd: "$55–$110",
        touristUsd: "$240–$450",
        fairUsd: "$140–$220",
        markup: "3.5×–4.5×"
      },
      {
        name: "Cotton / linen throw pillow cover",
        source: "Chiapas / Oaxaca looms",
        realUsd: "$8–$15",
        touristUsd: "$45–$75",
        fairUsd: "$25–$35",
        markup: "4×–5×"
      },
      {
        name: "Terracotta clay chiminea",
        source: "Tonalá / Tlaquepaque, Jalisco",
        realUsd: "$30–$50",
        touristUsd: "$140–$220",
        fairUsd: "$80–$110",
        markup: "3.5×–4.5×"
      }
    ]
  },
  {
    id: 2,
    name: "Local Printmaking Studio (Taller de Gráfica)",
    shortName: "2. Print Studio",
    clips: "IMG_6726",
    gps: "23.4496° N, 110.2235° W",
    tier: "local",
    tierLabel: "1.1×–1.5× local artist",
    photo: "assets/shop2-printstudio.jpg",
    originSummary: "Made locally in Todos Santos",
    summary: "Working artist print shop with an actual steel intaglio/etching press right on the studio floor. Original linocuts, woodblocks, hand-printed totes, and small-run artist books.",
    tip: "Best value per dollar in town. Because you are buying straight from the printmaker's press with zero middleman, prices are fair and support the local art scene directly. Don't haggle on signed editions.",
    pos: { x: 12, z: -24, side: "right" },
    style: { w: 6.4, h: 4.5, d: 5.8, wall: 0xfaf6ef, trim: 0x3f7d58, roof: 0x6f7f73, awning: 0x3f7d58, twoStory: false },
    items: [
      {
        name: "Original hand-pulled linocut print (unframed)",
        source: "Pulled on-site in Todos Santos",
        realUsd: "$20–$40 (artist time/paper)",
        touristUsd: "$45–$120",
        fairUsd: "$45–$100",
        markup: "1.2×–1.5×"
      },
      {
        name: "Block-printed cotton tote bag",
        source: "Printed on-site in Todos Santos",
        realUsd: "$6–$10",
        touristUsd: "$20–$32",
        fairUsd: "$18–$28",
        markup: "2×–2.5×"
      },
      {
        name: "Framed limited-edition etching",
        source: "Local artist + framing",
        realUsd: "$70–$120",
        touristUsd: "$160–$320",
        fairUsd: "$150–$260",
        markup: "1.5×–2×"
      }
    ]
  },
  {
    id: 3,
    name: "Folk Art, Blown Glass & Rug Bazaar",
    shortName: "3. Glass & Rugs",
    clips: "IMG_6727",
    gps: "23.4498° N, 110.2235° W",
    tier: "mid",
    tierLabel: "2.5×–4× craft markup",
    photo: "assets/shop3-folkart.jpg",
    originSummary: "Tonalá (Jalisco), Oaxaca & Puebla",
    summary: "Packed classic Mexican folk-art store: hand-blown recycled glass tumblers and pitchers, stamped-tin butterflies and milagros, stacks of Zapotec wool runners, cotton rebozos, and painted plates.",
    tip: "Tonalá recycled blown glass is famously inexpensive at the factory ($1.50–$3 per glass) but fragile to truck/ferry to Baja. Asking for a bundle price on 4–6 glasses or a rug + runner combo usually trims 15–25%.",
    pos: { x: -12, z: -14, side: "left" },
    style: { w: 7.4, h: 4.8, d: 6.0, wall: 0xead2a8, trim: 0xc85a32, roof: 0xb34d2c, awning: 0xc85a32, twoStory: false },
    items: [
      {
        name: "Hand-blown recycled glass tumbler (each)",
        source: "Tonalá / Tlaquepaque, Jalisco",
        realUsd: "$1.50–$3",
        touristUsd: "$10–$18",
        fairUsd: "$6–$9",
        markup: "4×–6×"
      },
      {
        name: "Stamped-tin wall butterfly / milagro",
        source: "Oaxaca / San Miguel de Allende",
        realUsd: "$3–$7",
        touristUsd: "$18–$35",
        fairUsd: "$10–$16",
        markup: "4×–5×"
      },
      {
        name: "Zapotec wool runner / small rug (2×3 ft)",
        source: "Teotitlán del Valle, Oaxaca",
        realUsd: "$25–$45",
        touristUsd: "$90–$160",
        fairUsd: "$55–$85",
        markup: "3×–4×"
      },
      {
        name: "Woven cotton shawl / rebozo",
        source: "Chiapas / Oaxaca / Tlaxcala",
        realUsd: "$7–$14",
        touristUsd: "$30–$55",
        fairUsd: "$18–$28",
        markup: "3×–4×"
      }
    ]
  },
  {
    id: 4,
    name: "Mata Ortiz Fine Pottery Gallery",
    shortName: "4. Mata Ortiz",
    clips: "IMG_6728",
    gps: "23.4501° N, 110.2238° W",
    tier: "mid",
    tierLabel: "2×–3× gallery markup",
    photo: "assets/shop4-mataortiz.jpg",
    originSummary: "Juan Mata Ortiz, Chihuahua",
    summary: "Dedicated fine-ceramics gallery displaying unmistakable hand-coiled, human-hair-brush painted Mata Ortiz pots and platters alongside stoneware tableware.",
    tip: "Always flip the pot to check the artist's signature on the base. Student/unsigned pieces should be $40–$90; signed mid-tier artists run $150–$450; master families (Quezada, Ortiz, Quintana) are genuine collectible art ($600+).",
    pos: { x: 12, z: -10, side: "right" },
    style: { w: 6.8, h: 4.8, d: 6.0, wall: 0xe6c79c, trim: 0x5c3d28, roof: 0x8f4e2d, awning: 0x5c3d28, twoStory: false },
    items: [
      {
        name: "Small Mata Ortiz pot (student / entry)",
        source: "Juan Mata Ortiz, Chihuahua",
        realUsd: "$35–$65",
        touristUsd: "$110–$180",
        fairUsd: "$75–$110",
        markup: "2.5×–3×"
      },
      {
        name: "Medium signed Mata Ortiz vessel / platter",
        source: "Juan Mata Ortiz, Chihuahua",
        realUsd: "$120–$280",
        touristUsd: "$320–$750",
        fairUsd: "$220–$450",
        markup: "2×–2.8×"
      },
      {
        name: "Stoneware ceramic coffee mug",
        source: "Tonalá / Mexican studio kiln",
        realUsd: "$4–$7",
        touristUsd: "$18–$28",
        fairUsd: "$12–$16",
        markup: "3×–4×"
      }
    ]
  },
  {
    id: 5,
    name: "Sombrero, Palm Bag & Curio Market",
    shortName: "5. Hats & Curios",
    clips: "IMG_6729",
    gps: "23.4501° N, 110.2239° W",
    tier: "high",
    tierLabel: "4×–7× tourist markup",
    photo: "assets/shop5-hats.jpg",
    originSummary: "Guanajuato, Guerrero & wholesale curios",
    summary: "High-volume souvenir market stacked floor-to-ceiling with straw sun hats, woven palm market totes, magnets, shell/shark-tooth jewelry, leather wallets, and graphic tees.",
    tip: "Classic no-price-tag negotiation zone. Start politely around 50–60% of the first quote if buying 2+ items, especially in cash (pesos). Check hat weave tightness — paper-straw hats cost $3 wholesale; real palma hats last years.",
    pos: { x: -12, z: 0, side: "left" },
    style: { w: 7.0, h: 4.4, d: 5.8, wall: 0xf7e7ce, trim: 0xd4922a, roof: 0xa66b24, awning: 0xd4922a, twoStory: false },
    items: [
      {
        name: "Woven straw / palm sun hat",
        source: "San Francisco del Rincón, Guanajuato",
        realUsd: "$3–$8",
        touristUsd: "$25–$45",
        fairUsd: "$12–$20",
        markup: "5×–7×"
      },
      {
        name: "Woven palm beach tote bag",
        source: "Guerrero / Oaxaca",
        realUsd: "$4–$8",
        touristUsd: "$25–$40",
        fairUsd: "$12–$18",
        markup: "4×–6×"
      },
      {
        name: "Todos Santos resin fridge magnet",
        source: "CDMX / China souvenir wholesale",
        realUsd: "$0.60–$1.20",
        touristUsd: "$5–$8",
        fairUsd: "$2.50–$4",
        markup: "5×–8×"
      },
      {
        name: "Stamped leather wallet / belt",
        source: "León, Guanajuato",
        realUsd: "$8–$15",
        touristUsd: "$35–$60",
        fairUsd: "$20–$30",
        markup: "3.5×–4.5×"
      }
    ]
  },
  {
    id: 6,
    name: "Huichol Beaded Art & Onyx Shop",
    shortName: "6. Huichol Art",
    clips: "IMG_6730, IMG_6731",
    gps: "23.4500° N, 110.2238° W",
    tier: "mid",
    tierLabel: "3×–5× gallery/curio markup",
    photo: "assets/shop6-huichol.jpg",
    originSummary: "Jalisco / Nayarit & Guadalajara wholesalers",
    summary: "Shelves packed with Wixárika (Huichol) beaded cacti, turtles, lizards, and cow skulls, plus painted ceramic fruit jars, alebrijes, onyx carvings, and beaded earrings.",
    tip: "Look closely at bead density and wax adhesion. Authentic Wixárika pieces use fine glass chaquira beads pressed into Campeche beeswax in tight symmetrical patterns; loose plastic-bead pieces are mass-assembled for coastal tourist shops.",
    pos: { x: 12, z: 4, side: "right" },
    style: { w: 6.8, h: 4.5, d: 5.8, wall: 0xe8b594, trim: 0x1b6b7a, roof: 0xa64b2e, awning: 0x1b6b7a, twoStory: false },
    items: [
      {
        name: "Small Huichol beaded turtle / cactus (4–6 in)",
        source: "Guadalajara / Nayarit cooperatives",
        realUsd: "$15–$35",
        touristUsd: "$65–$130",
        fairUsd: "$35–$60",
        markup: "3×–4.5×"
      },
      {
        name: "Large beaded cow skull",
        source: "Guadalajara / Jalisco",
        realUsd: "$180–$350",
        touristUsd: "$650–$1,400",
        fairUsd: "$380–$600",
        markup: "3×–4×"
      },
      {
        name: "Painted ceramic fruit / animal jar",
        source: "Tonalá, Jalisco",
        realUsd: "$4–$8",
        touristUsd: "$20–$38",
        fairUsd: "$10–$16",
        markup: "4×–5×"
      },
      {
        name: "Beaded Huichol earrings / bracelet",
        source: "Guadalajara / Nayarit",
        realUsd: "$2–$5",
        touristUsd: "$15–$28",
        fairUsd: "$8–$12",
        markup: "5×–6×"
      }
    ]
  },
  {
    id: 7,
    name: "Open-Air Palapa Hammock & Novelty Stall",
    shortName: "7. Palapa Stall",
    clips: "IMG_6732",
    gps: "23.4500° N, 110.2240° W",
    tier: "high",
    tierLabel: "4×–8× street-stall markup",
    photo: "assets/shop7-palapa.jpg",
    originSummary: "Yucatán (hammocks), Chiapas & novelty wholesale",
    summary: "Sunlit palm-thatch palapa right on the street selling Yucatán woven hammocks, pom-pom garlands, novelty stamped license plates ('NO-BAD-DAYS', '1-LOVE-BAJA'), magnets, masks, and Aztec calendar replicas.",
    tip: "Novelty plates and magnets are classic 6×–8× impulse buys ($1.50 wholesale). Yucatán cotton hammocks are genuinely great — test the cord count (tightly woven matrimonial/king hammocks are worth $45–$70; thin nylon ones are $20–$30).",
    pos: { x: -12, z: 14, side: "left" },
    style: { w: 6.6, h: 4.0, d: 5.4, wall: 0xd9c29c, trim: 0x8a6432, roof: 0xc29b58, awning: 0xc94a38, palapa: true },
    items: [
      {
        name: "Yucatán woven cotton hammock (matrimonial)",
        source: "Mérida / Tixkokob, Yucatán",
        realUsd: "$18–$32",
        touristUsd: "$75–$130",
        fairUsd: "$45–$65",
        markup: "3.5×–4.5×"
      },
      {
        name: "Novelty stamped metal license plate",
        source: "Tijuana / Guadalajara / China wholesale",
        realUsd: "$1.50–$2.50",
        touristUsd: "$12–$18",
        fairUsd: "$6–$8",
        markup: "6×–8×"
      },
      {
        name: "Chiapas wool pom-pom garland",
        source: "San Cristóbal de las Casas, Chiapas",
        realUsd: "$3–$6",
        touristUsd: "$18–$30",
        fairUsd: "$10–$14",
        markup: "4×–5×"
      },
      {
        name: "Aztec calendar wall plaque (resin/stone)",
        source: "Teotihuacán / State of Mexico",
        realUsd: "$8–$15",
        touristUsd: "$40–$75",
        fairUsd: "$22–$32",
        markup: "4×–5×"
      }
    ]
  },
  {
    id: 8,
    name: "Mega Talavera & Tin Mirror Warehouse",
    shortName: "8. Talavera Hall",
    clips: "IMG_6734, IMG_6736",
    gps: "23.4502° N, 110.2240° W",
    tier: "mid",
    tierLabel: "2.5×–4.5× bulk craft markup",
    photo: "assets/shop8-talavera.jpg",
    originSummary: "Dolores Hidalgo (Guanajuato) & Oaxaca",
    summary: "Deep multi-room warehouse packed with wall-to-wall hand-painted Talavera plates, bowls, tile boxes, ceramic suns, stamped-tin mirrors, stacks of Mexican cotton blankets, and embroidered shirts.",
    tip: "90%+ of colorful Talavera in Baja comes from Dolores Hidalgo (Guanajuato), NOT certified Puebla Denomination-of-Origin workshops — still hand-painted and charming, just much cheaper wholesale! Great place to negotiate a multi-piece bundle.",
    pos: { x: 12, z: 18, side: "right" },
    style: { w: 8.0, h: 5.0, d: 6.6, wall: 0xf0d6b3, trim: 0x2a5c8f, roof: 0xb85836, awning: 0x2a5c8f, twoStory: false },
    items: [
      {
        name: "Hand-painted Talavera dinner plate / wall platter",
        source: "Dolores Hidalgo, Guanajuato",
        realUsd: "$4–$9",
        touristUsd: "$22–$45",
        fairUsd: "$12–$20",
        markup: "4×–5×"
      },
      {
        name: "Talavera ceramic tile (4×4 in, each)",
        source: "Dolores Hidalgo, Guanajuato",
        realUsd: "$0.60–$1.10",
        touristUsd: "$3–$5",
        fairUsd: "$1.50–$2.50",
        markup: "4×–5×"
      },
      {
        name: "Stamped-tin frame mirror (medium)",
        source: "San Miguel de Allende / Oaxaca",
        realUsd: "$12–$22",
        touristUsd: "$55–$95",
        fairUsd: "$30–$48",
        markup: "3.5×–4.5×"
      },
      {
        name: "Woven Mexican cotton blanket / tablecloth",
        source: "Tlaxcala / Oaxaca",
        realUsd: "$7–$12",
        touristUsd: "$30–$50",
        fairUsd: "$16–$25",
        markup: "3.5×–4.5×"
      }
    ]
  },
  {
    id: 9,
    name: "Checkered-Floor Clothing, Hats & Bags Boutique",
    shortName: "9. Clothing & Hats",
    clips: "IMG_6738",
    gps: "23.4499° N, 110.2245° W",
    tier: "high",
    tierLabel: "3×–5× resortwear markup",
    photo: "assets/shop9-textiles.jpg",
    originSummary: "Chiapas, Oaxaca & Puebla apparel",
    summary: "Black-and-white checkered floor boutique featuring embroidered Mexican cotton dresses, kids' rompers, woven handbags, stacked felt/straw fedoras, and macramé wall hangings.",
    tip: "Flip embroidered garments inside-out: hand-embroidery (Chiapas/Oaxaca) shows slight knot variations and is worth $45–$85; uniform backing paper or tight machine-stitching comes from Puebla/CDMX wholesale ($8–$14 cost) and shouldn't exceed $25–$35.",
    pos: { x: -12, z: 28, side: "left" },
    style: { w: 7.0, h: 4.8, d: 6.0, wall: 0xf7efe5, trim: 0x241c15, roof: 0xb85836, awning: 0x241c15, twoStory: false },
    items: [
      {
        name: "Embroidered Mexican cotton dress (machine-stitched)",
        source: "Puebla / CDMX apparel wholesale",
        realUsd: "$9–$15",
        touristUsd: "$48–$85",
        fairUsd: "$25–$38",
        markup: "4×–5.5×"
      },
      {
        name: "Hand-embroidered artisanal blouse / dress",
        source: "San Antonino (Oaxaca) / Chiapas",
        realUsd: "$22–$40",
        touristUsd: "$85–$150",
        fairUsd: "$55–$85",
        markup: "3×–4×"
      },
      {
        name: "Kids' embroidered cotton romper / shirt",
        source: "Chiapas / Oaxaca / Puebla",
        realUsd: "$5–$10",
        touristUsd: "$28–$45",
        fairUsd: "$15–$22",
        markup: "4×–5×"
      },
      {
        name: "Felt or structured straw fedora",
        source: "Guanajuato / Jalisco hatters",
        realUsd: "$10–$18",
        touristUsd: "$45–$80",
        fairUsd: "$25–$38",
        markup: "3.5×–4.5×"
      }
    ]
  }
];

export const CALC_ITEMS = [
  { id: "rug-sm", label: "Zapotec wool rug (small 2×3 ft)", source: "Teotitlán del Valle, Oaxaca", costUsd: [25, 45], fairUsd: [55, 85], touristUsd: [90, 160] },
  { id: "rug-lg", label: "Zapotec wool rug (medium 4×6 ft)", source: "Teotitlán del Valle, Oaxaca", costUsd: [150, 280], fairUsd: [260, 420], touristUsd: [480, 950] },
  { id: "glass", label: "Hand-blown Mexican tumbler (1 glass)", source: "Tonalá, Jalisco", costUsd: [1.5, 3], fairUsd: [6, 9], touristUsd: [10, 18] },
  { id: "talavera-plate", label: "Talavera painted plate / platter", source: "Dolores Hidalgo, Guanajuato", costUsd: [4, 9], fairUsd: [12, 20], touristUsd: [22, 45] },
  { id: "mata-sm", label: "Mata Ortiz pot (small / student)", source: "Juan Mata Ortiz, Chihuahua", costUsd: [35, 65], fairUsd: [75, 110], touristUsd: [110, 180] },
  { id: "mata-md", label: "Mata Ortiz pot (medium signed)", source: "Juan Mata Ortiz, Chihuahua", costUsd: [120, 280], fairUsd: [220, 450], touristUsd: [320, 750] },
  { id: "huichol-sm", label: "Huichol beaded turtle / cactus (4–6 in)", source: "Guadalajara / Nayarit", costUsd: [15, 35], fairUsd: [35, 60], touristUsd: [65, 130] },
  { id: "hammock", label: "Yucatán woven cotton hammock", source: "Mérida / Tixkokob, Yucatán", costUsd: [18, 32], fairUsd: [45, 65], touristUsd: [75, 130] },
  { id: "hat", label: "Woven straw / palm sun hat", source: "Guanajuato", costUsd: [3, 8], fairUsd: [12, 20], touristUsd: [25, 45] },
  { id: "dress-mach", label: "Embroidered dress (machine-stitched)", source: "Puebla / CDMX wholesale", costUsd: [9, 15], fairUsd: [25, 38], touristUsd: [48, 85] },
  { id: "dress-hand", label: "Embroidered dress (true hand-stitched)", source: "Oaxaca / Chiapas", costUsd: [22, 40], fairUsd: [55, 85], touristUsd: [85, 150] },
  { id: "lamp", label: "Woven palm / rattan pendant lamp", source: "Oaxaca / Bali wholesale", costUsd: [12, 25], fairUsd: [40, 65], touristUsd: [85, 160] },
  { id: "blanket", label: "Mexican woven cotton blanket", source: "Tlaxcala / Oaxaca", costUsd: [7, 12], fairUsd: [16, 25], touristUsd: [30, 50] },
  { id: "plate-nov", label: "Novelty stamped license plate", source: "Tijuana / China wholesale", costUsd: [1.5, 2.5], fairUsd: [6, 8], touristUsd: [12, 18] },
  { id: "magnet", label: "Todos Santos resin fridge magnet", source: "CDMX / China wholesale", costUsd: [0.6, 1.2], fairUsd: [2.5, 4], touristUsd: [5, 8] },
  { id: "print", label: "Local artist signed linocut print", source: "Todos Santos local studio", costUsd: [20, 40], fairUsd: [45, 100], touristUsd: [45, 120] }
];
