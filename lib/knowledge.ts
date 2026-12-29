// Knowledge base for the Tomato Disease Diagnostic Expert System (ISP543).
// Facts = symptom codes G01–G63, conclusions = diseases P01–P15 and pests H01–H05,
// production rules R001–R110 with certainty factors, treatments T01–T20.

export type ArtVariant =
  | "healthy" | "concentric" | "septoria" | "blotch" | "onesided" | "ooze" | "leafmold"
  | "seedling" | "mosaic" | "yellowcurl" | "powder" | "gray" | "bacterialspot" | "blossomEnd"
  | "scorch" | "sunscald" | "fruitworm" | "cutworm" | "whitefly" | "aphid" | "fruitfly"
  | "stem" | "wilt" | "fruitHealthy";

export type SymptomId = `G${string}`;
export type ConclusionId = `P${string}` | `H${string}`;

/* ------------------------------------------------------------ symptoms */

export interface SymptomGroup {
  id: string;
  title: string;
  subtitle: string;
  art: ArtVariant;
}

export const GROUPS: SymptomGroup[] = [
  { id: "leaf", title: "Leaf Symptoms", subtitle: "Look at the upper and lower surfaces of the leaves.", art: "healthy" },
  { id: "stem", title: "Stem & Collar Symptoms", subtitle: "Check the stems, petioles and the base of the plant at soil level.", art: "stem" },
  { id: "fruit", title: "Fruit Symptoms", subtitle: "Inspect the fruit skin, blossom end, stem shoulder and inside the fruit.", art: "fruitHealthy" },
  { id: "plant", title: "Root & Whole Plant", subtitle: "Consider the roots and the overall condition of the plant.", art: "wilt" },
  { id: "env", title: "Insects & Environment", subtitle: "Insects present, recent growing conditions and chemical use.", art: "whitefly" },
];

export interface Symptom {
  id: SymptomId;
  group: string;
  text: string;
}

const S = (group: string, list: [SymptomId, string][]): Symptom[] =>
  list.map(([id, text]) => ({ id, group, text }));

export const SYMPTOMS: Symptom[] = [
  ...S("leaf", [
    ["G01", "Dark brown to black leaf spots with concentric target-like rings."],
    ["G02", "Small gray circular leaf spots with dark brown margins on lower leaves."],
    ["G03", "Progressive leaf yellowing starting on one side of a plant branch."],
    ["G04", "Foliage yellowing progressing upward from lower to upper leaves."],
    ["G05", "Rapid leaf wilting while foliage retains its green color."],
    ["G06", "White powdery fungal dusting covering upper leaf surface."],
    ["G07", "Pale yellow leaf patches with gray/purple mold underneath."],
    ["G08", "Rapidly expanding dark, water-soaked leaf lesions."],
    ["G09", "Leaves curling upward accompanied by stunted plant growth."],
    ["G10", "Leaves curling downward, feeling thick and brittle."],
    ["G11", "Mottled light green and dark green leaf mosaic patterns."],
    ["G12", "Extreme leaf reduction resulting in a shoestring appearance."],
    ["G13", "Marginal leaf scorch and tissue necrosis."],
    ["G14", "Irregular pale yellow spots or flecks across leaf surface."],
    ["G15", "Chlorotic patches appearing on upper leaf surface."],
    ["G16", "Translucent leaf veins with noticeable foliage crinkling."],
    ["G17", "Chewed holes and feeding damage along leaf margins."],
    ["G18", "Premature defoliation (severe leaf drop)."],
    ["G19", "Small leaf spots with gray or tan centers and tiny black dots (pycnidia) inside the lesions."],
    ["G20", "White fuzzy growth appearing around water-soaked leaf lesions, especially on the underside of leaves during humid conditions."],
    ["G21", "Small dark brown to black leaf lesions, sometimes water-soaked, with surrounding yellow halos."],
  ]),
  ...S("stem", [
    ["G22", "Stem cracking, swelling, or dark bacterial ooze discharge."],
    ["G23", "White stream oozing from cut stem submerged in clean water."],
    ["G24", "Brown discoloration of internal vascular bundles when stem is split."],
    ["G25", "Dark brown/black stem rot near soil level with peeling bark."],
    ["G26", "Stem severed or pinched right at ground level."],
    ["G27", "Abundant adventitious root formation along lower stem."],
    ["G28", "Dark brown to black longitudinal streaks on stems."],
    ["G29", "Small dark speckles on stems and petioles."],
    ["G30", "Seedling stem collapsing and falling over at nursery stage."],
    ["G31", "Seedling stem becomes soft, water-soaked, and constricted near the soil line before collapse."],
  ]),
  ...S("fruit", [
    ["G32", "Flattened, leathery black/brown rot at blossom end of fruit."],
    ["G33", "Sunken entry holes bored through fruit skin."],
    ["G34", "Presence of small larvae/worms feeding inside fruit cavity."],
    ["G35", "Small raised scab-like or sunken spots on fruit skin."],
    ["G36", "Rapid wet rot and premature fruit dropping."],
    ["G37", "Silvery or white superficial flecking on fruit surface."],
    ["G38", "Wrinkled, stunted, and underdeveloped fruit."],
    ["G39", "Radial or concentric cracking around fruit stem shoulder."],
    ["G40", "Gray fuzzy mold growing over rotting fruit surface."],
    ["G41", "Uneven fruit ripening with persistent green/yellow streaks."],
    ["G42", "Blossom-end discoloration begins on young green fruits before ripening (supporting observation; not independent of G32)."],
    ["G43", "White or pale yellow, sunken or papery patches on the sun-exposed side of tomato fruit."],
    ["G44", "Small puncture marks on tomato fruit skin with soft, decaying tissue underneath."],
    ["G45", "Small, legless, pale-colored maggots feeding inside damaged fruit."],
  ]),
  ...S("plant", [
    ["G46", "Blackened, water-soaked rotting roots with foul odor."],
    ["G47", "Severe overall plant stunting and growth retardation."],
    ["G48", "Daytime wilting with temporary recovery during night."],
    ["G49", "Sudden, total plant death within 2 to 4 days."],
    ["G50", "Swollen root galls or root-knot nematode swellings."],
    ["G51", "General yellowing of entire canopy from top to bottom."],
    ["G52", "Premature blossom drop and failure to set fruit."],
  ]),
  ...S("env", [
    ["G53", "Clouds of small white insects flying when foliage is moved (whiteflies)."],
    ["G54", "Clusters of small green/yellow soft-bodied insects under leaves (aphids)."],
    ["G55", "Visible caterpillars or worms on soil or foliage."],
    ["G56", "High relative humidity (>85%) and rainy weather."],
    ["G57", "High heat combined with dry soil moisture stress."],
    ["G58", "Recent application of an unknown chemical product before plant injury (context only; investigate whether pesticide or fertilizer)."],
    ["G59", "Progressive wilting of lower leaves, often beginning on one side of the plant, with yellowing that becomes permanent."],
    ["G60", "Recent pesticide application followed by abnormal leaf damage or distortion."],
    ["G61", "Recent excessive fertilizer application followed by leaf scorch or plant damage."],
    ["G62", "Tomato fruits are directly exposed to strong sunlight due to insufficient leaf cover."],
    ["G63", "Irregular soil moisture caused by alternating dry and excessively wet conditions."],
  ]),
];

/* --------------------------------------------------------- conclusions */

export type ConclusionType = "Fungal" | "Oomycete" | "Bacterial" | "Viral" | "Abiotic" | "Insect pest";

export interface Conclusion {
  id: ConclusionId;
  kind: "Disease" | "Pest";
  name: string;
  latin: string;
  type: ConclusionType;
  art: ArtVariant;
  description: string;
  treatmentId: string;
  treatment: string[];
}

/** Splits a treatment protocol written as "step; step; step." into steps. */
const steps = (text: string) =>
  text
    .split(/;\s*/)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1) + ".");

export const CONCLUSIONS: Conclusion[] = [
  {
    id: "P01", kind: "Disease", name: "Early Blight", latin: "Alternaria solani", type: "Fungal", art: "concentric",
    description: "A fungal disease that causes dark brown spots with concentric target-like rings, starting on older, lower leaves. Infected leaves yellow and drop, and lesions can also appear on the fruit.",
    treatmentId: "T01",
    treatment: steps("Prune infected lower leaves; apply copper-based fungicide or chlorothalonil every 7–10 days; avoid overhead watering; remove yellowing leaves; apply organic mulch."),
  },
  {
    id: "P02", kind: "Disease", name: "Septoria Leaf Spot", latin: "Septoria lycopersici", type: "Fungal", art: "septoria",
    description: "A fungal leaf disease producing many small, circular gray spots with dark brown margins and tiny black dots (pycnidia) in the centre. Heavy infection causes severe defoliation, especially in wet weather.",
    treatmentId: "T02",
    treatment: steps("Remove affected lower leaves; spray liquid copper or chlorothalonil fungicide; apply straw mulch to stop soil splash; rake and burn fallen leaves."),
  },
  {
    id: "P03", kind: "Disease", name: "Late Blight", latin: "Phytophthora infestans", type: "Oomycete", art: "blotch",
    description: "A fast-spreading water mould favoured by cool, humid, rainy weather. It causes rapidly expanding dark, water-soaked lesions with white fuzzy growth on the leaf underside, and rapid fruit rot.",
    treatmentId: "T03",
    treatment: steps("Immediately isolate affected plants; spray systemic fungicide containing metalaxyl, cymoxanil, or mefenoxam; destroy all rotting fruit and crop residues."),
  },
  {
    id: "P04", kind: "Disease", name: "Fusarium Wilt", latin: "Fusarium oxysporum", type: "Fungal", art: "onesided",
    description: "A soil-borne fungus that blocks the plant's vascular system. Wilting and yellowing often begin on one side of the plant, the stem shows brown internal discoloration, and plants become stunted.",
    treatmentId: "T04",
    treatment: steps("Adjust soil pH to 6.5–7.0; uproot severely affected plants; drench soil with bio-fungicide (Trichoderma harzianum); practice 3 to 4-year crop rotation."),
  },
  {
    id: "P05", kind: "Disease", name: "Bacterial Wilt", latin: "Ralstonia solanacearum", type: "Bacterial", art: "ooze",
    description: "A bacterial disease of warm regions that causes rapid wilting while foliage stays green. A cut stem placed in clean water releases a milky white stream of bacteria.",
    treatmentId: "T05",
    treatment: steps("Uproot and burn infected plants immediately; perform stem water-stream test; solarize soil for 6 weeks; disinfect gardening tools with 10% bleach solution."),
  },
  {
    id: "P06", kind: "Disease", name: "Leaf Mold", latin: "Fulvia fulva", type: "Fungal", art: "leafmold",
    description: "A fungal disease common in humid greenhouses. Pale yellow patches appear on the upper leaf surface with olive-gray to purple mould underneath; leaves later wither and drop.",
    treatmentId: "T06",
    treatment: steps("Open greenhouse vents to lower relative humidity below 85%; prune crowded lower canopy; spray sulfur-based fungicide or copper octanoate under leaf surfaces."),
  },
  {
    id: "P07", kind: "Disease", name: "Damping Off", latin: "Pythium / Rhizoctonia", type: "Fungal", art: "seedling",
    description: "A nursery disease in which seedling stems become soft, water-soaked and constricted at the soil line, then collapse. It is favoured by wet, poorly drained growing media and high humidity.",
    treatmentId: "T07",
    treatment: steps("Reduce nursery watering; use sterile growing medium; drench tray soil with metalaxyl or propamocarb; sterilize seedling trays with bleach."),
  },
  {
    id: "P08", kind: "Disease", name: "Tomato Mosaic Virus", latin: "ToMV", type: "Viral", art: "mosaic",
    description: "A highly stable virus spread mainly by contaminated hands, tools and seed. It causes light and dark green mosaic mottling, leaf distortion (shoestring leaves) and uneven fruit ripening.",
    treatmentId: "T08",
    treatment: steps("Remove heavily affected plants; avoid sharing contaminated tools and stakes; wash hands and disinfect tools between plants; avoid handling healthy plants after touching infected material or tobacco. Aphids are not the main transmission route for ToMV."),
  },
  {
    id: "P09", kind: "Disease", name: "Tomato Yellow Leaf Curl Virus", latin: "TYLCV", type: "Viral", art: "yellowcurl",
    description: "A virus transmitted by whiteflies. Leaves curl upward, plants become severely stunted, and flowers drop without setting fruit.",
    treatmentId: "T09",
    treatment: steps("Hang yellow sticky traps; cover beds with 50-mesh insect netting; spray insecticidal soap, neem oil, or imidacloprid to control whiteflies."),
  },
  {
    id: "P10", kind: "Disease", name: "Powdery Mildew", latin: "Oidium neolycopersici", type: "Fungal", art: "powder",
    description: "A fungal disease forming white, powdery patches on the upper leaf surface. Affected leaves yellow, dry out and may drop, reducing plant vigour.",
    treatmentId: "T10",
    treatment: steps("Increase direct sunlight exposure; spray sulfur-based fungicide, potassium bicarbonate, diluted milk (1:9 ratio), or azoxystrobin."),
  },
  {
    id: "P11", kind: "Disease", name: "Gray Mold", latin: "Botrytis cinerea", type: "Fungal", art: "gray",
    description: "A fungus favoured by high humidity that produces gray, fuzzy mould on rotting fruit, flowers and stem wounds.",
    treatmentId: "T11",
    treatment: steps("Prune dead flowers and moldy stems; reduce relative humidity below 80%; spray iprodione, pyrimethanil, or boscalid fungicide; sanitize tools."),
  },
  {
    id: "P12", kind: "Disease", name: "Bacterial Leaf & Fruit Spot", latin: "Xanthomonas perforans", type: "Bacterial", art: "bacterialspot",
    description: "A bacterial disease causing small dark leaf lesions with yellow halos, dark specks on stems and raised scab-like spots on fruit. It spreads quickly in warm, wet weather.",
    treatmentId: "T12",
    treatment: steps("Avoid handling wet plants; spray tank-mix of copper hydroxide and mancozeb; soak seeds in hot water/trisodium phosphate before planting."),
  },
  {
    id: "P13", kind: "Disease", name: "Blossom End Rot", latin: "Calcium-related physiological disorder", type: "Abiotic", art: "blossomEnd",
    description: "A physiological disorder linked to poor calcium supply to developing fruit, usually caused by irregular soil moisture. A flattened, leathery black/brown patch forms at the blossom end.",
    treatmentId: "T13",
    treatment: steps("Maintain even soil moisture and good drainage; mulch appropriately; avoid excess nitrogen and root damage; add calcium amendments only if soil testing or professional advice indicates a need — foliar calcium is not a reliable cure for existing affected fruit."),
  },
  {
    id: "P14", kind: "Disease", name: "Pesticide Toxicity", latin: "Chemical injury", type: "Abiotic", art: "scorch",
    description: "Injury caused by excessive or incorrect pesticide use. Symptoms appear after a recent application and include leaf margin scorch, necrosis and thick, brittle downward-curling leaves.",
    treatmentId: "T14",
    treatment: steps("Pause all chemical applications immediately; flush soil root zone with clean water; spray biostimulants (amino acids/seaweed extract) to support recovery."),
  },
  {
    id: "P15", kind: "Disease", name: "Sunscald", latin: "Heat & sun injury", type: "Abiotic", art: "sunscald",
    description: "Damage to fruit directly exposed to strong sun and heat, often after leaf loss. Fruit shows white or pale yellow, sunken or papery patches on the exposed side.",
    treatmentId: "T15",
    treatment: steps("Maintain leaf canopy cover during pruning to shade fruits; install 30% shade cloth during peak summer heat; apply kaolin clay protective spray on fruits."),
  },
  {
    id: "H01", kind: "Pest", name: "Tomato Fruitworm", latin: "Helicoverpa armigera", type: "Insect pest", art: "fruitworm",
    description: "Caterpillars that bore into fruit, leaving sunken entry holes and feeding inside the fruit cavity, which leads to rot and fruit drop.",
    treatmentId: "T16",
    treatment: steps("Handpick visible caterpillars; spray Bacillus thuringiensis (Bt), Spinosad, or indoxacarb; release Trichogramma parasitic wasps; destroy infested fruits."),
  },
  {
    id: "H02", kind: "Pest", name: "Cutworm / Soil Worm", latin: "Agrotis ipsilon", type: "Insect pest", art: "cutworm",
    description: "Soil-dwelling caterpillars that feed at night, chewing leaves and cutting young plants off at ground level.",
    treatmentId: "T17",
    treatment: steps("Place cardboard collars/protective sleeves around seedling stems at soil line; handpick cutworms at night; apply beneficial nematodes (Steinernema carpocapsae) or diatomaceous earth."),
  },
  {
    id: "H03", kind: "Pest", name: "Whitefly", latin: "Bemisia tabaci", type: "Insect pest", art: "whitefly",
    description: "Tiny white flying insects that feed on plant sap under leaves and transmit viruses such as TYLCV.",
    treatmentId: "T18",
    treatment: steps("Hang yellow sticky traps; spray insecticidal soap, neem oil, or buprofezin targeting under leaf surfaces; use reflective silver mulch."),
  },
  {
    id: "H04", kind: "Pest", name: "Green Peach Aphid", latin: "Myzus persicae", type: "Insect pest", art: "aphid",
    description: "Small soft-bodied insects that cluster under leaves and on shoots, sucking sap, causing leaf curling and crinkling.",
    treatmentId: "T19",
    treatment: steps("Spray foliage with strong jet of water; release natural predators (ladybugs/lacewings); spray insecticidal soap, neem oil, or flonicamid."),
  },
  {
    id: "H05", kind: "Pest", name: "Fruit Fly", latin: "Bactrocera spp.", type: "Insect pest", art: "fruitfly",
    description: "Flies that puncture the fruit skin to lay eggs; legless maggots feed inside, causing soft decay, rapid wet rot and premature fruit drop.",
    treatmentId: "T20",
    treatment: steps("Bag developing fruits with protective paper/cloth bags; install methyl eugenol pheromone traps; apply protein bait spray mixed with spinosad."),
  },
];

/* ------------------------------------------------------------ rules */

export interface Rule {
  id: string;
  if: SymptomId[]; // conjunction (AND)
  then: ConclusionId;
  cf: number;
}

const RULES_TEXT = `
R001: IF [G01] THEN [P01] (CF: 0.60)
R002: IF [G01 AND G04] THEN [P01] (CF: 0.75)
R003: IF [G01 AND G18] THEN [P01] (CF: 0.80)
R004: IF [G01 AND G35] THEN [P01] (CF: 0.85)
R005: IF [G01 AND G04 AND G18] THEN [P01] (CF: 0.90)
R006: IF [G01 AND G04 AND G18 AND G35] THEN [P01] (CF: 0.91)
R007: IF [G01 AND G35 AND G56] THEN [P01] (CF: 0.88)
R008: IF [G02] THEN [P02] (CF: 0.60)
R009: IF [G02 AND G04] THEN [P02] (CF: 0.72)
R010: IF [G02 AND G18] THEN [P02] (CF: 0.80)
R011: IF [G02 AND G19] THEN [P02] (CF: 0.83)
R012: IF [G02 AND G04 AND G18] THEN [P02] (CF: 0.89)
R013: IF [G02 AND G04 AND G18 AND G19] THEN [P02] (CF: 0.96)
R014: IF [G02 AND G18 AND G56] THEN [P02] (CF: 0.91)
R015: IF [G08] THEN [P03] (CF: 0.65)
R016: IF [G08 AND G20] THEN [P03] (CF: 0.82)
R017: IF [G08 AND G36] THEN [P03] (CF: 0.84)
R018: IF [G08 AND G56] THEN [P03] (CF: 0.86)
R019: IF [G08 AND G20 AND G56] THEN [P03] (CF: 0.89)
R020: IF [G08 AND G20 AND G36] THEN [P03] (CF: 0.91)
R021: IF [G08 AND G20 AND G36 AND G56] THEN [P03] (CF: 0.94)
R022: IF [G08 AND G36 AND G56] THEN [P03] (CF: 0.93)
R023: IF [G03] THEN [P04] (CF: 0.55)
R024: IF [G03 AND G24] THEN [P04] (CF: 0.78)
R025: IF [G03 AND G47] THEN [P04] (CF: 0.75)
R026: IF [G59 AND G47] THEN [P04] (CF: 0.72)
R027: IF [G03 AND G24 AND G47] THEN [P04] (CF: 0.88)
R028: IF [G24 AND G59] THEN [P04] (CF: 0.86)
R029: IF [G24 AND G47 AND G59] THEN [P04] (CF: 0.89)
R030: IF [G03 AND G24 AND G47 AND G48] THEN [P04] (CF: 0.90)
R031: IF [G05] THEN [P05] (CF: 0.60)
R032: IF [G05 AND G23] THEN [P05] (CF: 0.88)
R033: IF [G05 AND G27] THEN [P05] (CF: 0.75)
R034: IF [G05 AND G48] THEN [P05] (CF: 0.80)
R035: IF [G05 AND G49] THEN [P05] (CF: 0.85)
R036: IF [G05 AND G23 AND G27] THEN [P05] (CF: 0.93)
R037: IF [G05 AND G23 AND G48] THEN [P05] (CF: 0.95)
R038: IF [G05 AND G23 AND G27 AND G49] THEN [P05] (CF: 0.99)
R039: IF [G07] THEN [P06] (CF: 0.65)
R040: IF [G07 AND G15] THEN [P06] (CF: 0.82)
R041: IF [G07 AND G18] THEN [P06] (CF: 0.80)
R042: IF [G07 AND G15 AND G18] THEN [P06] (CF: 0.91)
R043: IF [G07 AND G15 AND G56] THEN [P06] (CF: 0.89)
R044: IF [G07 AND G15 AND G18 AND G56] THEN [P06] (CF: 0.97)
R045: IF [G30] THEN [P07] (CF: 0.70)
R046: IF [G25 AND G30] THEN [P07] (CF: 0.76)
R047: IF [G30 AND G31] THEN [P07] (CF: 0.88)
R048: IF [G30 AND G31 AND G56] THEN [P07] (CF: 0.90)
R049: IF [G30 AND G56] THEN [P07] (CF: 0.72)
R050: IF [G11] THEN [P08] (CF: 0.65)
R051: IF [G11 AND G12] THEN [P08] (CF: 0.84)
R052: IF [G11 AND G16] THEN [P08] (CF: 0.80)
R053: IF [G11 AND G41] THEN [P08] (CF: 0.78)
R054: IF [G11 AND G12 AND G16] THEN [P08] (CF: 0.92)
R055: IF [G11 AND G12 AND G16 AND G41] THEN [P08] (CF: 0.97)
R056: IF [G09] THEN [P09] (CF: 0.60)
R057: IF [G09 AND G47] THEN [P09] (CF: 0.78)
R058: IF [G09 AND G53] THEN [P09] (CF: 0.85)
R059: IF [G09 AND G52] THEN [P09] (CF: 0.80)
R060: IF [G09 AND G47 AND G53] THEN [P09] (CF: 0.93)
R061: IF [G09 AND G47 AND G52 AND G53] THEN [P09] (CF: 0.98)
R062: IF [G06] THEN [P10] (CF: 0.70)
R063: IF [G06 AND G04] THEN [P10] (CF: 0.82)
R064: IF [G06 AND G18] THEN [P10] (CF: 0.85)
R065: IF [G06 AND G04 AND G18] THEN [P10] (CF: 0.93)
R066: IF [G06 AND G56] THEN [P10] (CF: 0.88)
R067: IF [G40] THEN [P11] (CF: 0.75)
R068: IF [G08 AND G40] THEN [P11] (CF: 0.88)
R069: IF [G40 AND G56] THEN [P11] (CF: 0.86)
R070: IF [G08 AND G40 AND G56] THEN [P11] (CF: 0.95)
R071: IF [G40 AND G36 AND G56] THEN [P11] (CF: 0.88)
R072: IF [G21] THEN [P12] (CF: 0.55)
R073: IF [G21 AND G35] THEN [P12] (CF: 0.80)
R074: IF [G21 AND G29] THEN [P12] (CF: 0.65)
R075: IF [G21 AND G35 AND G56] THEN [P12] (CF: 0.90)
R076: IF [G21 AND G29 AND G35] THEN [P12] (CF: 0.82)
R077: IF [G21 AND G29 AND G35 AND G56] THEN [P12] (CF: 0.86)
R078: IF [G32] THEN [P13] (CF: 0.80)
R079: IF [G32 AND G63] THEN [P13] (CF: 0.87)
R080: IF [G32 AND G38] THEN [P13] (CF: 0.78)
R081: IF [G32 AND G38 AND G63] THEN [P13] (CF: 0.83)
R082: IF [G32 AND G57 AND G63] THEN [P13] (CF: 0.89)
R083: IF [G60] THEN [P14] (CF: 0.60)
R084: IF [G13 AND G60] THEN [P14] (CF: 0.82)
R085: IF [G10 AND G60] THEN [P14] (CF: 0.80)
R086: IF [G10 AND G13 AND G60] THEN [P14] (CF: 0.94)
R087: IF [G43] THEN [P15] (CF: 0.65)
R088: IF [G43 AND G57] THEN [P15] (CF: 0.85)
R089: IF [G43 AND G62] THEN [P15] (CF: 0.80)
R090: IF [G43 AND G57 AND G62] THEN [P15] (CF: 0.93)
R091: IF [G33] THEN [H01] (CF: 0.70)
R092: IF [G33 AND G34] THEN [H01] (CF: 0.92)
R093: IF [G33 AND G55] THEN [H01] (CF: 0.88)
R094: IF [G33 AND G34 AND G55] THEN [H01] (CF: 0.99)
R095: IF [G33 AND G36] THEN [H01] (CF: 0.82)
R096: IF [G26] THEN [H02] (CF: 0.75)
R097: IF [G26 AND G55] THEN [H02] (CF: 0.92)
R098: IF [G26 AND G17] THEN [H02] (CF: 0.78)
R099: IF [G26 AND G17 AND G55] THEN [H02] (CF: 0.88)
R100: IF [G53] THEN [H03] (CF: 0.80)
R101: IF [G53 AND G09] THEN [H03] (CF: 0.88)
R102: IF [G53 AND G47] THEN [H03] (CF: 0.85)
R103: IF [G53 AND G09 AND G47] THEN [H03] (CF: 0.96)
R104: IF [G54] THEN [H04] (CF: 0.80)
R105: IF [G54 AND G10] THEN [H04] (CF: 0.88)
R106: IF [G54 AND G16] THEN [H04] (CF: 0.85)
R107: IF [G54 AND G10 AND G16] THEN [H04] (CF: 0.95)
R108: IF [G45] THEN [H05] (CF: 0.75)
R109: IF [G44 AND G36] THEN [H05] (CF: 0.77)
R110: IF [G44 AND G45 AND G36] THEN [H05] (CF: 0.91)
`;

export const RULES: Rule[] = RULES_TEXT.trim()
  .split("\n")
  .map((line) => {
    const m = line.match(/^(R\d+): IF \[(.+)\] THEN \[(\w+)\] \(CF: ([\d.]+)\)$/);
    if (!m) throw new Error(`Malformed rule: ${line}`);
    return {
      id: m[1],
      if: m[2].split(" AND ") as SymptomId[],
      then: m[3] as ConclusionId,
      cf: Number(m[4]),
    };
  });

/* ------------------------------------------------------------ lookups */

const symptomMap = new Map(SYMPTOMS.map((s) => [s.id, s]));
const conclusionMap = new Map(CONCLUSIONS.map((c) => [c.id, c]));

// Integrity check: every rule must reference known codes.
for (const r of RULES) {
  if (!conclusionMap.has(r.then)) throw new Error(`${r.id}: unknown conclusion ${r.then}`);
  for (const s of r.if) if (!symptomMap.has(s)) throw new Error(`${r.id}: unknown symptom ${s}`);
}

export const symptomById = (id: SymptomId) => symptomMap.get(id)!;
export const conclusionById = (id: ConclusionId) => conclusionMap.get(id)!;
const usedSymptoms = new Set(RULES.flatMap((r) => r.if));

/** Questions to ask for a plant area. Symptoms that no rule uses are skipped, as they cannot affect the diagnosis. */
export const symptomsInGroup = (group: string) => SYMPTOMS.filter((s) => s.group === group && usedSymptoms.has(s.id));

/** Symptoms that are unlikely to be true of the same plant at the same time. */
export interface Conflict {
  pair: [SymptomId, SymptomId];
  reason: string;
}

export const CONFLICTS: Conflict[] = [
  { pair: ["G09", "G10"], reason: "Leaves normally curl either upward or downward, not both." },
  { pair: ["G05", "G59"], reason: "The leaves either stay green while wilting, or turn permanently yellow." },
  { pair: ["G56", "G57"], reason: "Recent weather is either humid and rainy, or hot with dry soil." },
];
export const rulesFor = (id: ConclusionId) => RULES.filter((r) => r.then === id);

/** All symptoms that appear in any rule concluding the given disease/pest. */
export const keySymptoms = (id: ConclusionId) =>
  [...new Set(rulesFor(id).flatMap((r) => r.if))].sort().map(symptomById);
