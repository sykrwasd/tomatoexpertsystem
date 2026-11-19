// Knowledge base for the Tomato Disease Diagnostic Expert System (ISP543).
// Facts = symptom codes G01–G50, conclusions = diseases P01–P15 and pests H01–H05,
// production rules R001–R110 with certainty factors.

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
  { id: "fruit", title: "Fruit Symptoms", subtitle: "Inspect the fruit skin, blossom end and stem shoulder.", art: "fruitHealthy" },
  { id: "plant", title: "Root & Whole Plant", subtitle: "Consider the roots and the overall condition of the plant.", art: "wilt" },
  { id: "env", title: "Insects & Environment", subtitle: "Insects present and recent growing conditions.", art: "whitefly" },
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
  ]),
  ...S("stem", [
    ["G19", "Stem cracking, swelling, or dark bacterial ooze discharge."],
    ["G20", "White stream oozing from cut stem submerged in clean water."],
    ["G21", "Brown discoloration of internal vascular bundles when stem is split."],
    ["G22", "Dark brown/black stem rot near soil level with peeling bark."],
    ["G23", "Stem severed or pinched right at ground level."],
    ["G24", "Abundant adventitious root formation along lower stem."],
    ["G25", "Dark brown to black longitudinal streaks on stems."],
    ["G26", "Small dark speckles on stems and petioles."],
    ["G27", "Seedling stem collapsing and falling over at nursery stage."],
  ]),
  ...S("fruit", [
    ["G28", "Flattened, leathery black/brown rot at blossom end of fruit."],
    ["G29", "Sunken entry holes bored through fruit skin."],
    ["G30", "Presence of small larvae/worms feeding inside fruit cavity."],
    ["G31", "Small raised scab-like or sunken spots on fruit skin."],
    ["G32", "Rapid wet rot and premature fruit dropping."],
    ["G33", "Silvery or white superficial flecking on fruit surface."],
    ["G34", "Wrinkled, stunted, and underdeveloped fruit."],
    ["G35", "Radial or concentric cracking around fruit stem shoulder."],
    ["G36", "Gray fuzzy mold growing over rotting fruit surface."],
    ["G37", "Uneven fruit ripening with persistent green/yellow streaks."],
  ]),
  ...S("plant", [
    ["G38", "Blackened, water-soaked rotting roots with foul odor."],
    ["G39", "Severe overall plant stunting and growth retardation."],
    ["G40", "Daytime wilting with temporary recovery during night."],
    ["G41", "Sudden, total plant death within 2 to 4 days."],
    ["G42", "Swollen root galls or root-knot nematode swellings."],
    ["G43", "General yellowing of entire canopy from top to bottom."],
    ["G44", "Premature blossom drop and failure to set fruit."],
  ]),
  ...S("env", [
    ["G45", "Clouds of small white insects flying when foliage is moved (whiteflies)."],
    ["G46", "Clusters of small green/yellow soft-bodied insects under leaves (aphids)."],
    ["G47", "Visible caterpillars or worms on soil or foliage."],
    ["G48", "High relative humidity (>85%) and rainy weather."],
    ["G49", "High heat combined with dry soil moisture stress."],
    ["G50", "Heavy application of chemical pesticides or fertilizers."],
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
  treatment: string[];
}

export const CONCLUSIONS: Conclusion[] = [
  {
    id: "P01", kind: "Disease", name: "Early Blight", latin: "Alternaria solani", type: "Fungal", art: "concentric",
    description: "A fungal disease that causes dark brown spots with concentric target-like rings, starting on older, lower leaves. Infected leaves yellow and drop, and dark lesions can appear on stems and fruit.",
    treatment: ["Remove and destroy infected leaves.", "Apply a recommended fungicide (e.g., mancozeb or chlorothalonil).", "Practise crop rotation and good field sanitation.", "Mulch and water at the base to prevent soil splash."],
  },
  {
    id: "P02", kind: "Disease", name: "Septoria Leaf Spot", latin: "Septoria lycopersici", type: "Fungal", art: "septoria",
    description: "A fungal leaf disease producing many small, circular gray spots with dark brown margins on lower leaves. Heavy infection causes severe defoliation, especially in wet weather.",
    treatment: ["Remove infected lower leaves and plant debris.", "Apply chlorothalonil, mancozeb or copper-based fungicides.", "Avoid overhead irrigation and working among wet plants.", "Rotate crops away from tomato for at least 1–2 years."],
  },
  {
    id: "P03", kind: "Disease", name: "Late Blight", latin: "Phytophthora infestans", type: "Oomycete", art: "blotch",
    description: "A fast-spreading water mould favoured by cool, humid, rainy weather. It causes rapidly expanding dark, water-soaked lesions on leaves, dark streaks on stems and rapid fruit rot.",
    treatment: ["Remove and destroy infected plants immediately.", "Apply protective fungicides (mancozeb, copper, or metalaxyl-based).", "Improve spacing and air circulation; avoid wetting foliage.", "Destroy volunteer tomato and potato plants nearby."],
  },
  {
    id: "P04", kind: "Disease", name: "Fusarium Wilt", latin: "Fusarium oxysporum", type: "Fungal", art: "onesided",
    description: "A soil-borne fungus that blocks the plant's vascular system. Yellowing often begins on one side of a branch, the stem shows brown internal discoloration, and plants become stunted.",
    treatment: ["Remove and destroy infected plants, including roots.", "Plant resistant varieties (labelled 'F' or 'FF').", "Practise long crop rotation (4–6 years) with non-solanaceous crops.", "Raise soil pH to 6.5–7.0 and avoid excess nitrogen."],
  },
  {
    id: "P05", kind: "Disease", name: "Bacterial Wilt", latin: "Ralstonia solanacearum", type: "Bacterial", art: "ooze",
    description: "A bacterial disease of warm regions that causes rapid wilting while foliage stays green. A cut stem placed in clean water releases a milky white stream of bacteria.",
    treatment: ["Uproot and destroy infected plants; do not compost them.", "Rotate with non-host crops (maize, beans) for at least 3 years.", "Use resistant rootstocks and disease-free transplants.", "Improve drainage and disinfect tools between plants."],
  },
  {
    id: "P06", kind: "Disease", name: "Leaf Mold", latin: "Fulvia fulva", type: "Fungal", art: "leafmold",
    description: "A fungal disease common in humid greenhouses. Pale yellow patches appear on the upper leaf surface with olive-gray to purple mould underneath; leaves later wither and drop.",
    treatment: ["Reduce humidity below 85% by ventilating and spacing plants.", "Remove and destroy infected leaves.", "Apply chlorothalonil or copper-based fungicides.", "Grow resistant varieties in greenhouses."],
  },
  {
    id: "P07", kind: "Disease", name: "Damping Off", latin: "Pythium / Rhizoctonia spp.", type: "Fungal", art: "seedling",
    description: "A nursery disease in which seedling stems rot at soil level, become pinched and collapse. It is favoured by wet, poorly drained growing media and high humidity.",
    treatment: ["Use sterile, well-drained growing media and clean trays.", "Avoid overwatering and overcrowding seedlings.", "Treat seed or media with a recommended fungicide (e.g., metalaxyl, captan).", "Remove collapsed seedlings promptly."],
  },
  {
    id: "P08", kind: "Disease", name: "Tomato Mosaic Virus", latin: "Tomato mosaic virus (ToMV / TMV)", type: "Viral", art: "mosaic",
    description: "A highly stable virus spread by hands, tools and seed. It causes light and dark green mosaic mottling, leaf distortion (shoestring leaves) and uneven fruit ripening.",
    treatment: ["Remove and destroy infected plants; there is no chemical cure.", "Wash hands and disinfect tools when handling plants.", "Use certified virus-free seed and resistant varieties ('Tm' rating).", "Avoid tobacco use near tomato plants."],
  },
  {
    id: "P09", kind: "Disease", name: "Tomato Yellow Leaf Curl Virus", latin: "TYLCV (Begomovirus)", type: "Viral", art: "yellowcurl",
    description: "A virus transmitted by whiteflies. Leaves curl upward with yellow margins, plants become severely stunted, and flowers drop without setting fruit.",
    treatment: ["Control whiteflies with yellow sticky traps and approved insecticides.", "Remove and destroy infected plants early.", "Use insect-proof netting in nurseries.", "Plant TYLCV-resistant varieties."],
  },
  {
    id: "P10", kind: "Disease", name: "Powdery Mildew", latin: "Oidium neolycopersici", type: "Fungal", art: "powder",
    description: "A fungal disease forming white, powdery patches on the upper leaf surface. Affected leaves yellow, dry out and may drop, reducing plant vigour.",
    treatment: ["Remove heavily infected leaves.", "Apply sulphur, potassium bicarbonate or another approved fungicide.", "Improve air flow and avoid excess nitrogen fertiliser.", "Grow tolerant varieties where available."],
  },
  {
    id: "P11", kind: "Disease", name: "Gray Mold", latin: "Botrytis cinerea", type: "Fungal", art: "gray",
    description: "A fungus favoured by high humidity that produces gray, fuzzy mould on rotting fruit, flowers and stem wounds.",
    treatment: ["Remove infected fruit, flowers and plant debris promptly.", "Reduce humidity: ventilate and space plants well.", "Prune cleanly and avoid wounding plants.", "Apply a registered fungicide (e.g., fenhexamid, iprodione) if pressure is high."],
  },
  {
    id: "P12", kind: "Disease", name: "Bacterial Leaf & Fruit Spot", latin: "Xanthomonas perforans", type: "Bacterial", art: "bacterialspot",
    description: "A bacterial disease causing small irregular spots on leaves, dark specks on stems and raised scab-like spots on fruit. It spreads quickly in warm, wet weather.",
    treatment: ["Use disease-free seed and transplants.", "Apply copper-based bactericides combined with mancozeb.", "Avoid overhead irrigation and handling wet plants.", "Remove crop debris and rotate crops."],
  },
  {
    id: "P13", kind: "Disease", name: "Blossom End Rot", latin: "Calcium deficiency (abiotic)", type: "Abiotic", art: "blossomEnd",
    description: "A physiological disorder caused by poor calcium supply to developing fruit, usually from irregular watering. A flattened, leathery black/brown patch forms at the blossom end.",
    treatment: ["Keep soil moisture even with regular, deep watering and mulch.", "Apply calcium (e.g., gypsum or calcium nitrate) if soil is deficient.", "Avoid excessive nitrogen and root damage.", "Remove affected fruit."],
  },
  {
    id: "P14", kind: "Disease", name: "Pesticide Toxicity", latin: "Chemical injury (abiotic)", type: "Abiotic", art: "scorch",
    description: "Injury caused by excessive or incorrect use of pesticides or fertilizers. Symptoms include leaf margin scorch, necrosis and thick, brittle downward-curling leaves.",
    treatment: ["Stop the offending application and follow label rates.", "Irrigate thoroughly to leach excess salts or chemicals.", "Avoid spraying in high heat or with incompatible mixtures.", "Remove severely damaged foliage; new growth usually recovers."],
  },
  {
    id: "P15", kind: "Disease", name: "Sunscald / Heat Stress", latin: "Heat & sun injury (abiotic)", type: "Abiotic", art: "sunscald",
    description: "Damage to fruit exposed to intense sun and heat, often after leaf loss. Fruit shows white or silvery patches and may crack around the shoulder.",
    treatment: ["Maintain healthy foliage cover over fruit.", "Use shade netting (30–40%) during extreme heat.", "Water consistently to reduce moisture stress.", "Control leaf diseases that cause defoliation."],
  },
  {
    id: "H01", kind: "Pest", name: "Tomato Fruitworm", latin: "Helicoverpa armigera", type: "Insect pest", art: "fruitworm",
    description: "Caterpillars that bore into fruit, leaving sunken entry holes and feeding inside the fruit cavity, which leads to rot and fruit drop.",
    treatment: ["Hand-pick caterpillars and destroy damaged fruit.", "Use pheromone traps to monitor moth activity.", "Apply Bacillus thuringiensis (Bt) or approved insecticides early.", "Encourage natural enemies such as Trichogramma wasps."],
  },
  {
    id: "H02", kind: "Pest", name: "Cutworm / Soil Worm", latin: "Agrotis ipsilon", type: "Insect pest", art: "cutworm",
    description: "Soil-dwelling caterpillars that feed at night and cut young plants off at ground level.",
    treatment: ["Place collars (cardboard or plastic) around transplant stems.", "Search the soil near damaged plants at night and remove larvae.", "Keep fields weed-free before planting.", "Apply approved soil insecticide or bait if infestation is heavy."],
  },
  {
    id: "H03", kind: "Pest", name: "Whitefly", latin: "Bemisia tabaci", type: "Insect pest", art: "whitefly",
    description: "Tiny white flying insects that feed on plant sap under leaves and transmit viruses such as TYLCV.",
    treatment: ["Use yellow sticky traps to monitor and reduce numbers.", "Apply neem oil, insecticidal soap or approved insecticides.", "Use insect-proof netting in nurseries.", "Remove heavily infested leaves and weed hosts."],
  },
  {
    id: "H04", kind: "Pest", name: "Green Peach Aphid", latin: "Myzus persicae", type: "Insect pest", art: "aphid",
    description: "Small soft-bodied insects that cluster under leaves and on shoots, sucking sap, causing curling, and spreading viruses.",
    treatment: ["Spray with a strong jet of water or insecticidal soap.", "Encourage natural enemies (ladybirds, lacewings).", "Apply neem oil or approved systemic insecticides if severe.", "Avoid excess nitrogen, which promotes soft growth."],
  },
  {
    id: "H05", kind: "Pest", name: "Fruit Fly", latin: "Bactrocera spp.", type: "Insect pest", art: "fruitfly",
    description: "Flies that lay eggs under the fruit skin; the larvae feed inside, causing rapid wet rot and premature fruit drop.",
    treatment: ["Collect and destroy fallen and infested fruit.", "Use protein bait or methyl eugenol traps.", "Bag fruits where practical.", "Apply approved bait sprays during fruiting."],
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
R003: IF [G01 AND G26] THEN [P01] (CF: 0.80)
R004: IF [G01 AND G31] THEN [P01] (CF: 0.85)
R005: IF [G01 AND G04 AND G18] THEN [P01] (CF: 0.90)
R006: IF [G01 AND G04 AND G26 AND G31] THEN [P01] (CF: 0.96)
R007: IF [G01 AND G31 AND G48] THEN [P01] (CF: 0.88)
R008: IF [G02] THEN [P02] (CF: 0.60)
R009: IF [G02 AND G04] THEN [P02] (CF: 0.72)
R010: IF [G02 AND G18] THEN [P02] (CF: 0.80)
R011: IF [G02 AND G26] THEN [P02] (CF: 0.83)
R012: IF [G02 AND G04 AND G18] THEN [P02] (CF: 0.89)
R013: IF [G02 AND G04 AND G18 AND G26] THEN [P02] (CF: 0.96)
R014: IF [G02 AND G18 AND G48] THEN [P02] (CF: 0.91)
R015: IF [G08] THEN [P03] (CF: 0.65)
R016: IF [G08 AND G25] THEN [P03] (CF: 0.78)
R017: IF [G08 AND G32] THEN [P03] (CF: 0.84)
R018: IF [G08 AND G48] THEN [P03] (CF: 0.86)
R019: IF [G08 AND G07 AND G25] THEN [P03] (CF: 0.90)
R020: IF [G08 AND G25 AND G32] THEN [P03] (CF: 0.94)
R021: IF [G08 AND G07 AND G25 AND G32] THEN [P03] (CF: 0.98)
R022: IF [G08 AND G32 AND G48] THEN [P03] (CF: 0.93)
R023: IF [G03] THEN [P04] (CF: 0.55)
R024: IF [G03 AND G21] THEN [P04] (CF: 0.78)
R025: IF [G03 AND G39] THEN [P04] (CF: 0.75)
R026: IF [G03 AND G22] THEN [P04] (CF: 0.82)
R027: IF [G03 AND G21 AND G39] THEN [P04] (CF: 0.88)
R028: IF [G03 AND G21 AND G22] THEN [P04] (CF: 0.92)
R029: IF [G03 AND G21 AND G38] THEN [P04] (CF: 0.94)
R030: IF [G03 AND G21 AND G22 AND G38] THEN [P04] (CF: 0.99)
R031: IF [G05] THEN [P05] (CF: 0.60)
R032: IF [G05 AND G20] THEN [P05] (CF: 0.88)
R033: IF [G05 AND G24] THEN [P05] (CF: 0.75)
R034: IF [G05 AND G40] THEN [P05] (CF: 0.80)
R035: IF [G05 AND G41] THEN [P05] (CF: 0.85)
R036: IF [G05 AND G20 AND G24] THEN [P05] (CF: 0.93)
R037: IF [G05 AND G20 AND G40] THEN [P05] (CF: 0.95)
R038: IF [G05 AND G20 AND G24 AND G41] THEN [P05] (CF: 0.99)
R039: IF [G07] THEN [P06] (CF: 0.65)
R040: IF [G07 AND G15] THEN [P06] (CF: 0.82)
R041: IF [G07 AND G18] THEN [P06] (CF: 0.80)
R042: IF [G07 AND G15 AND G18] THEN [P06] (CF: 0.91)
R043: IF [G07 AND G15 AND G48] THEN [P06] (CF: 0.89)
R044: IF [G07 AND G15 AND G18 AND G48] THEN [P06] (CF: 0.97)
R045: IF [G27] THEN [P07] (CF: 0.70)
R046: IF [G22 AND G27] THEN [P07] (CF: 0.85)
R047: IF [G23 AND G27] THEN [P07] (CF: 0.88)
R048: IF [G22 AND G23 AND G27] THEN [P07] (CF: 0.96)
R049: IF [G27 AND G48] THEN [P07] (CF: 0.91)
R050: IF [G11] THEN [P08] (CF: 0.65)
R051: IF [G11 AND G12] THEN [P08] (CF: 0.84)
R052: IF [G11 AND G16] THEN [P08] (CF: 0.80)
R053: IF [G11 AND G37] THEN [P08] (CF: 0.78)
R054: IF [G11 AND G12 AND G16] THEN [P08] (CF: 0.92)
R055: IF [G11 AND G12 AND G16 AND G37] THEN [P08] (CF: 0.97)
R056: IF [G09] THEN [P09] (CF: 0.60)
R057: IF [G09 AND G39] THEN [P09] (CF: 0.78)
R058: IF [G09 AND G45] THEN [P09] (CF: 0.85)
R059: IF [G09 AND G44] THEN [P09] (CF: 0.80)
R060: IF [G09 AND G39 AND G45] THEN [P09] (CF: 0.93)
R061: IF [G09 AND G39 AND G44 AND G45] THEN [P09] (CF: 0.98)
R062: IF [G06] THEN [P10] (CF: 0.70)
R063: IF [G06 AND G04] THEN [P10] (CF: 0.82)
R064: IF [G06 AND G18] THEN [P10] (CF: 0.85)
R065: IF [G06 AND G04 AND G18] THEN [P10] (CF: 0.93)
R066: IF [G06 AND G48] THEN [P10] (CF: 0.88)
R067: IF [G36] THEN [P11] (CF: 0.75)
R068: IF [G08 AND G36] THEN [P11] (CF: 0.88)
R069: IF [G36 AND G48] THEN [P11] (CF: 0.86)
R070: IF [G08 AND G36 AND G48] THEN [P11] (CF: 0.95)
R071: IF [G08 AND G25 AND G36] THEN [P11] (CF: 0.92)
R072: IF [G14] THEN [P12] (CF: 0.55)
R073: IF [G14 AND G31] THEN [P12] (CF: 0.80)
R074: IF [G14 AND G26] THEN [P12] (CF: 0.78)
R075: IF [G14 AND G31 AND G48] THEN [P12] (CF: 0.90)
R076: IF [G14 AND G26 AND G31] THEN [P12] (CF: 0.94)
R077: IF [G14 AND G26 AND G31 AND G48] THEN [P12] (CF: 0.98)
R078: IF [G28] THEN [P13] (CF: 0.80)
R079: IF [G28 AND G49] THEN [P13] (CF: 0.88)
R080: IF [G28 AND G34] THEN [P13] (CF: 0.85)
R081: IF [G28 AND G49 AND G34] THEN [P13] (CF: 0.95)
R082: IF [G28 AND G35] THEN [P13] (CF: 0.90)
R083: IF [G50] THEN [P14] (CF: 0.60)
R084: IF [G13 AND G50] THEN [P14] (CF: 0.82)
R085: IF [G10 AND G50] THEN [P14] (CF: 0.80)
R086: IF [G10 AND G13 AND G50] THEN [P14] (CF: 0.94)
R087: IF [G33] THEN [P15] (CF: 0.65)
R088: IF [G33 AND G49] THEN [P15] (CF: 0.85)
R089: IF [G33 AND G35] THEN [P15] (CF: 0.80)
R090: IF [G33 AND G35 AND G49] THEN [P15] (CF: 0.93)
R091: IF [G29] THEN [H01] (CF: 0.70)
R092: IF [G29 AND G30] THEN [H01] (CF: 0.92)
R093: IF [G29 AND G47] THEN [H01] (CF: 0.88)
R094: IF [G29 AND G30 AND G47] THEN [H01] (CF: 0.99)
R095: IF [G29 AND G32] THEN [H01] (CF: 0.82)
R096: IF [G23] THEN [H02] (CF: 0.75)
R097: IF [G23 AND G47] THEN [H02] (CF: 0.92)
R098: IF [G22 AND G23] THEN [H02] (CF: 0.85)
R099: IF [G22 AND G23 AND G47] THEN [H02] (CF: 0.97)
R100: IF [G45] THEN [H03] (CF: 0.80)
R101: IF [G45 AND G09] THEN [H03] (CF: 0.88)
R102: IF [G45 AND G39] THEN [H03] (CF: 0.85)
R103: IF [G45 AND G09 AND G39] THEN [H03] (CF: 0.96)
R104: IF [G46] THEN [H04] (CF: 0.80)
R105: IF [G46 AND G10] THEN [H04] (CF: 0.88)
R106: IF [G46 AND G16] THEN [H04] (CF: 0.85)
R107: IF [G46 AND G10 AND G16] THEN [H04] (CF: 0.95)
R108: IF [G32 AND G30] THEN [H05] (CF: 0.85)
R109: IF [G31 AND G32] THEN [H05] (CF: 0.80)
R110: IF [G31 AND G32 AND G30] THEN [H05] (CF: 0.96)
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
export const symptomsInGroup = (group: string) => SYMPTOMS.filter((s) => s.group === group);
export const rulesFor = (id: ConclusionId) => RULES.filter((r) => r.then === id);

/** All symptoms that appear in any rule concluding the given disease/pest. */
export const keySymptoms = (id: ConclusionId) =>
  [...new Set(rulesFor(id).flatMap((r) => r.if))].sort().map(symptomById);
