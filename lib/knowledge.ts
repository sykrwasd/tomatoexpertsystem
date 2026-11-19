// Knowledge base for the Tomato Disease Diagnostic Expert System.
// Facts (symptoms), conclusions (diseases) and production rules with certainty factors.

export type LeafVariant =
  | "healthy"
  | "concentric"
  | "yellowing"
  | "wilt"
  | "stem"
  | "ooze"
  | "blotch"
  | "fuzz"
  | "gray"
  | "powder"
  | "mosaic"
  | "curl"
  | "fruit"
  | "fruitHealthy"
  | "onesided";

export type SymptomId =
  | "S1" | "S2" | "S3" | "S4" | "S5" | "S6" | "S7"
  | "S8" | "S9" | "S10" | "S11" | "S12" | "S13";

export interface Symptom {
  id: SymptomId;
  area: "Leaf" | "Stem" | "Fruit" | "Whole plant";
  question: string;
  hint: string;
  art: LeafVariant;
}

export type DiseaseId =
  | "fusarium"
  | "bacterial"
  | "early"
  | "late"
  | "gray"
  | "powdery"
  | "tmv";

export interface Disease {
  id: DiseaseId;
  name: string;
  pathogen: string;
  type: "Fungal" | "Bacterial" | "Oomycete" | "Viral";
  art: LeafVariant;
  description: string;
  symptoms: string[];
  treatment: string[];
}

export interface Rule {
  id: string;
  if: SymptomId[]; // conjunction (AND) of premises
  then: DiseaseId;
  cf: number; // expert's certainty in the rule
}

export const SYMPTOMS: Symptom[] = [
  { id: "S1", area: "Leaf", question: "Are there brown spots with concentric rings (a target pattern) on the leaves?", hint: "Usually starts on the oldest, lowest leaves.", art: "concentric" },
  { id: "S2", area: "Leaf", question: "Are the lower leaves turning yellow?", hint: "Yellowing that begins at the bottom of the plant and moves upward.", art: "yellowing" },
  { id: "S3", area: "Whole plant", question: "Is the plant wilting even though the soil is moist?", hint: "Leaves droop during the day, sometimes recovering at night.", art: "wilt" },
  { id: "S13", area: "Whole plant", question: "Does the yellowing or wilting affect only one side of the plant or one side of a leaf?", hint: "One-sided symptoms are typical of vascular infections.", art: "onesided" },
  { id: "S4", area: "Stem", question: "When you cut the lower stem lengthwise, is the inside streaked brown?", hint: "Look for brown discoloration of the water-conducting tissue.", art: "stem" },
  { id: "S5", area: "Stem", question: "Does a milky white ooze come out of a freshly cut stem placed in water?", hint: "The classic 'stem streaming' test for bacteria.", art: "ooze" },
  { id: "S6", area: "Leaf", question: "Are there large, dark, water-soaked or greasy-looking patches on the leaves?", hint: "Patches spread quickly in cool, wet weather.", art: "blotch" },
  { id: "S7", area: "Leaf", question: "Is there white fuzzy growth on the underside of the leaves, around the patches?", hint: "Most visible early in the morning in humid conditions.", art: "fuzz" },
  { id: "S12", area: "Fruit", question: "Do the fruits have firm, dark, greasy-brown lesions?", hint: "Lesions are usually on the upper half or shoulder of the fruit.", art: "fruit" },
  { id: "S8", area: "Fruit", question: "Is there grey, fuzzy mould on the fruit, flowers or stems?", hint: "A dusty grey cloud of spores may rise when touched.", art: "gray" },
  { id: "S9", area: "Leaf", question: "Are there white, powdery patches on the upper surface of the leaves?", hint: "Looks like flour dusted on the leaf; can be wiped off.", art: "powder" },
  { id: "S10", area: "Leaf", question: "Do the leaves show a mottled light and dark green (mosaic) pattern?", hint: "Irregular patchwork of light and dark green areas.", art: "mosaic" },
  { id: "S11", area: "Leaf", question: "Are the young leaves distorted, curled or narrow and fern-like?", hint: "Growth points may look stunted or puckered.", art: "curl" },
];

export const DISEASES: Disease[] = [
  {
    id: "fusarium",
    name: "Fusarium Wilt",
    pathogen: "Fusarium oxysporum f. sp. lycopersici",
    type: "Fungal",
    art: "onesided",
    description:
      "A soil-borne fungus that invades the roots and blocks the plant's water-conducting tissue. Lower leaves yellow (often on one side), the plant wilts, and the stem shows brown streaks inside.",
    symptoms: ["Yellowing of lower leaves, often one-sided", "Wilting during the heat of the day", "Brown vascular streaks inside the stem"],
    treatment: [
      "Remove and destroy infected plants, including roots.",
      "Plant resistant varieties (look for 'F' or 'FF' on the label).",
      "Practise long crop rotation (4–6 years) away from tomato, potato, pepper and eggplant.",
      "Raise soil pH to 6.5–7.0 and avoid excessive nitrogen.",
    ],
  },
  {
    id: "bacterial",
    name: "Bacterial Wilt",
    pathogen: "Ralstonia solanacearum",
    type: "Bacterial",
    art: "ooze",
    description:
      "A bacterial disease of warm climates that causes rapid wilting of the whole plant without yellowing. A cut stem placed in water releases a milky stream of bacteria.",
    symptoms: ["Sudden wilting of the whole plant while leaves stay green", "Brown discoloration inside the stem", "Milky white ooze from a cut stem"],
    treatment: [
      "Uproot and destroy infected plants immediately; do not compost them.",
      "Rotate with non-host crops such as maize or beans for at least 3 years.",
      "Use resistant rootstocks (grafting) and disease-free transplants.",
      "Improve drainage and disinfect tools between plants.",
    ],
  },
  {
    id: "early",
    name: "Early Blight",
    pathogen: "Alternaria solani",
    type: "Fungal",
    art: "concentric",
    description:
      "A fungal disease that causes brown spots with concentric rings on older leaves. Surrounding tissue yellows and leaves eventually drop, exposing fruit to sunscald.",
    symptoms: ["Brown spots with target-like concentric rings", "Yellowing around spots on lower leaves", "Leaf drop from the bottom of the plant"],
    treatment: [
      "Remove and destroy infected leaves.",
      "Apply a recommended fungicide (e.g., mancozeb or chlorothalonil).",
      "Practise crop rotation and good sanitation.",
      "Mulch and water at the base to stop soil splashing onto leaves.",
    ],
  },
  {
    id: "late",
    name: "Late Blight",
    pathogen: "Phytophthora infestans",
    type: "Oomycete",
    art: "blotch",
    description:
      "A fast-spreading water mould that thrives in cool, wet weather. It causes large dark, greasy patches on leaves with white growth underneath and firm brown rot on fruit.",
    symptoms: ["Large dark, water-soaked leaf patches", "White fuzzy growth on leaf undersides", "Firm, greasy-brown fruit lesions"],
    treatment: [
      "Remove and bag infected plants at once; the disease spreads quickly.",
      "Apply protective fungicides (e.g., mancozeb, copper, or metalaxyl-based products).",
      "Avoid overhead watering and improve air circulation.",
      "Destroy volunteer potatoes and tomato plants nearby.",
    ],
  },
  {
    id: "gray",
    name: "Gray Mold",
    pathogen: "Botrytis cinerea",
    type: "Fungal",
    art: "gray",
    description:
      "A fungus favoured by high humidity, especially in greenhouses. It produces a grey, fuzzy mould on flowers, fruit and stem wounds, and can cause 'ghost spots' on fruit.",
    symptoms: ["Grey fuzzy mould on fruit, flowers or stems", "Soft rot of fruit", "Stem cankers at pruning wounds"],
    treatment: [
      "Remove infected fruit, flowers and plant debris promptly.",
      "Reduce humidity: ventilate greenhouses and space plants well.",
      "Prune cleanly and avoid wounding plants.",
      "Apply a registered fungicide (e.g., fenhexamid or iprodione) if pressure is high.",
    ],
  },
  {
    id: "powdery",
    name: "Powdery Mildew",
    pathogen: "Oidium neolycopersici / Leveillula taurica",
    type: "Fungal",
    art: "powder",
    description:
      "A fungal disease that forms white, powdery patches on the leaf surface. Leaves later yellow and dry out, reducing the plant's vigour and yield.",
    symptoms: ["White powdery patches on upper leaf surface", "Yellowing of affected leaves", "Leaves dry and shrivel"],
    treatment: [
      "Remove heavily infected leaves.",
      "Apply sulphur, potassium bicarbonate, or another approved fungicide.",
      "Improve airflow and avoid excess nitrogen fertiliser.",
      "Grow tolerant varieties where available.",
    ],
  },
  {
    id: "tmv",
    name: "Tomato Mosaic Virus",
    pathogen: "Tomato mosaic virus (ToMV) / TMV",
    type: "Viral",
    art: "mosaic",
    description:
      "A highly stable virus spread by hands, tools and seed. It causes a light and dark green mosaic on leaves, leaf distortion, and stunted growth. There is no cure once infected.",
    symptoms: ["Light and dark green mosaic mottling", "Distorted, fern-like or curled leaves", "Stunted plants with reduced yield"],
    treatment: [
      "Remove and destroy infected plants; there is no chemical cure.",
      "Wash hands and disinfect tools (e.g., with milk or 10% bleach) when handling plants.",
      "Use certified virus-free seed and resistant varieties ('Tm' rating).",
      "Do not smoke or handle tobacco near tomato plants.",
    ],
  },
];

export const RULES: Rule[] = [
  // Fusarium wilt
  { id: "R1", if: ["S2", "S13"], then: "fusarium", cf: 0.7 },
  { id: "R2", if: ["S3", "S4"], then: "fusarium", cf: 0.6 },
  { id: "R3", if: ["S13", "S4"], then: "fusarium", cf: 0.8 },
  // Bacterial wilt
  { id: "R4", if: ["S3", "S5"], then: "bacterial", cf: 0.9 },
  { id: "R5", if: ["S4", "S5"], then: "bacterial", cf: 0.7 },
  { id: "R6", if: ["S3"], then: "bacterial", cf: 0.3 },
  // Early blight
  { id: "R7", if: ["S1"], then: "early", cf: 0.7 },
  { id: "R8", if: ["S1", "S2"], then: "early", cf: 0.6 },
  // Late blight
  { id: "R9", if: ["S6", "S7"], then: "late", cf: 0.9 },
  { id: "R10", if: ["S6"], then: "late", cf: 0.5 },
  { id: "R11", if: ["S12"], then: "late", cf: 0.6 },
  // Gray mold
  { id: "R12", if: ["S8"], then: "gray", cf: 0.85 },
  // Powdery mildew
  { id: "R13", if: ["S9"], then: "powdery", cf: 0.85 },
  { id: "R14", if: ["S9", "S2"], then: "powdery", cf: 0.3 },
  // Tomato mosaic virus
  { id: "R15", if: ["S10"], then: "tmv", cf: 0.7 },
  { id: "R16", if: ["S10", "S11"], then: "tmv", cf: 0.8 },
  { id: "R17", if: ["S11"], then: "tmv", cf: 0.4 },
];

export const diseaseById = (id: DiseaseId) => DISEASES.find((d) => d.id === id)!;
export const symptomById = (id: SymptomId) => SYMPTOMS.find((s) => s.id === id)!;
