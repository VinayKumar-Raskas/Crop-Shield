/**
 * CropShield AI Pest Service Adapter
 * 
 * Provides an interface and implementations for Agricultural Pest & Insect Identification:
 * 1. DemoPestAdapter: High-precision entomological simulation with YOLO bounding boxes, ETL analysis & IPM timelines
 * 2. RealPestAdapter: Production adapter ready for live YOLOv8-Agri / Faster R-CNN detection API
 * 
 * All demo predictions are explicitly marked with isDemo: true and DEMO MODE badges.
 */

export type PestCategory =
  | 'Sucking Pest'
  | 'Chewing / Borer'
  | 'Defoliator'
  | 'Mite / Arachnid'
  | 'Nematode'
  | 'Beneficial Predator';

export type LifeStage =
  | 'Egg Cluster'
  | 'Nymph / Larval Stage'
  | 'Pupa / Cocoon'
  | 'Adult / Flying Stage'
  | 'Multiple Stages Active';

export type EtlStatus = 'BELOW_ETL' | 'APPROACHING_ETL' | 'ETL_EXCEEDED';

export interface PestBoundingBox {
  id: string;
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  width: number; // percentage
  height: number; // percentage
  label: string;
  stage: string;
  confidence: number;
}

export interface BiologicalPredator {
  name: string;
  scientificName: string;
  targetStages: string;
  releaseRate: string;
  imageUrl?: string;
  notes: string;
}

export interface ChemicalControlOption {
  activeIngredient: string;
  brandExample: string;
  dosage: string;
  modeOfAction: string;
  phiDays: number; // Pre-harvest interval in days
}

export interface IpmStep {
  dayRange: string;
  phase: 'Scout & Trap' | 'Biological Release' | 'Targeted Foliar' | 'Sanitation';
  action: string;
  icon: string;
}

export interface PestIdentificationResult {
  id: string;
  pestName: string;
  scientificName: string;
  commonNames: string[];
  category: PestCategory;
  targetCrops: string[];
  severity: 'Safe' | 'Mild' | 'Moderate' | 'High' | 'Critical';
  confidence: number; // 0 - 100
  densityEstimate: {
    countPerLeaf: number;
    unit: string;
    economicThresholdLevel: number;
    status: EtlStatus;
    statusSummary: string;
  };
  lifeStage: LifeStage;
  imageUrl: string;
  detectedBoundingBoxes: PestBoundingBox[];
  damagePattern: string;
  immediateContainment: string;
  biologicalPredators: BiologicalPredator[];
  organicControls: string[];
  chemicalControls: ChemicalControlOption[];
  ipmTimeline: IpmStep[];
  weatherRiskFactors: string;
  voiceScript: string;
  isDemo: boolean;
  engine: string;
  disclaimer: string;
  timestamp: string;
}

export interface IPestService {
  identifyPest(image: string | File, crop?: string): Promise<PestIdentificationResult>;
  getPestCatalog(): PestIdentificationResult[];
  getEtlThreshold(pestId: string, cropName: string): { etl: number; unit: string; recommendation: string };
  getModelMetadata(): {
    name: string;
    version: string;
    isDemo: boolean;
    supportedPestsCount: number;
    backbone: string;
    connectedEndpoint?: string;
  };
  setMode(mode: 'demo' | 'live', endpointUrl?: string): void;
}

// ==========================================
// DEMO PEST ADAPTER CATALOG
// ==========================================

export const DEMO_PEST_PROFILES: PestIdentificationResult[] = [
  {
    id: 'cotton-whitefly',
    pestName: 'Cotton Whitefly',
    scientificName: 'Bemisia tabaci',
    commonNames: ['Silverleaf Whitefly', 'Tobacco Whitefly', 'Kapus Mashi'],
    category: 'Sucking Pest',
    targetCrops: ['Cotton', 'Tomato', 'Chilli', 'Okra', 'Eggplant'],
    severity: 'Critical',
    confidence: 93.4,
    densityEstimate: {
      countPerLeaf: 18,
      unit: 'nymphs/adults per leaf',
      economicThresholdLevel: 8,
      status: 'ETL_EXCEEDED',
      statusSummary: 'CRITICAL: Density of 18 nymphs/leaf exceeds Economic Threshold Level (8/leaf) by 225%. Immediate knockdown required.',
    },
    lifeStage: 'Multiple Stages Active',
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    detectedBoundingBoxes: [
      { id: 'b1', x: 28, y: 32, width: 14, height: 12, label: 'Adult Whitefly', stage: 'Adult', confidence: 96.2 },
      { id: 'b2', x: 48, y: 44, width: 16, height: 16, label: 'Nymph Cluster', stage: 'Nymph', confidence: 94.0 },
      { id: 'b3', x: 68, y: 24, width: 12, height: 10, label: 'Adult Whitefly', stage: 'Adult', confidence: 91.8 },
      { id: 'b4', x: 38, y: 64, width: 22, height: 18, label: 'Sooty Mold Exudate', stage: 'Damage', confidence: 89.5 },
    ],
    damagePattern: 'Intensive phloem sap desiccation, sticky honeydew accumulation on lower leaves promoting black sooty mold fungus, and viral transmission of Cotton Leaf Curl Virus (CLCuV).',
    immediateContainment: 'Deploy yellow sticky traps immediately @ 25 traps/acre at crop canopy level. Spray systemic insect growth regulator (IGR).',
    biologicalPredators: [
      {
        name: 'Green Lacewing',
        scientificName: 'Chrysoperla carnea',
        targetStages: 'Eggs and early instar nymphs',
        releaseRate: '10,000 to 15,000 larvae per acre',
        notes: 'Voracious predator capable of consuming up to 30 whitefly nymphs per day per larva.',
      },
      {
        name: 'Parasitic Wasp',
        scientificName: 'Encarsia formosa',
        targetStages: 'Late instar nymphs (mummies)',
        releaseRate: '2,000 wasps per acre during early population buildup',
        notes: 'Parasitizes whitefly nymphs turning them into black or dark amber mummies.',
      },
      {
        name: 'Ladybird Beetle',
        scientificName: 'Coccinella septempunctata',
        targetStages: 'Nymphs and crawling adults',
        releaseRate: '500 beetles per acre',
        notes: 'Generalist biological predator with high canopy foraging speed.',
      },
    ],
    organicControls: [
      '10,000 PPM Azadirachtin (Neem Oil formulation) @ 2.5 ml/L mixed with 1 ml/L liquid organic soap',
      'Verticillium lecanii (Lecanicillium lecanii) entomopathogenic bio-fungus @ 5 g/L in evening hours',
      'Foliar spray of 5% Neem Seed Kernel Extract (NSKE) freshly prepared',
    ],
    chemicalControls: [
      {
        activeIngredient: 'Diafenthiuron 50% WP',
        brandExample: 'Pegasus / Polo',
        dosage: '1.2 g per liter (240g/acre in 200L water)',
        modeOfAction: 'Inhibits ATP synthase enzyme, providing quick knockdown of nymphs and adults',
        phiDays: 14,
      },
      {
        activeIngredient: 'Pyriproxyfen 10% + Clothianidin 10% EC',
        brandExample: 'Lano Plus',
        dosage: '1.5 ml per liter (300ml/acre)',
        modeOfAction: 'Dual juvenile hormone mimic + nicotinic acetylcholine receptor blocker',
        phiDays: 21,
      },
      {
        activeIngredient: 'Spiromesifen 22.9% SC',
        brandExample: 'Oberon',
        dosage: '1.0 ml per liter (200ml/acre)',
        modeOfAction: 'Lipid synthesis inhibitor preventing egg hatching and nymph moulting',
        phiDays: 10,
      },
    ],
    ipmTimeline: [
      { dayRange: 'Day 1', phase: 'Scout & Trap', action: 'Install 25 yellow sticky cards and prune lower heavily sooty leaves.', icon: '🪤' },
      { dayRange: 'Day 2–3', phase: 'Targeted Foliar', action: 'Foliar spray of Diafenthiuron 50 WP during low-wind morning hours.', icon: '🚿' },
      { dayRange: 'Day 5–7', phase: 'Biological Release', action: 'Release Chrysoperla carnea grubs once chemical residue drops below threshold.', icon: '🐞' },
      { dayRange: 'Day 10', phase: 'Sanitation', action: 'Re-inspect underleaf nymph count with 10x magnifying hand lens.', icon: '🔍' },
    ],
    weatherRiskFactors: 'Warm temperatures (31°C–36°C) combined with prolonged dry rainless spells accelerate reproductive generation time from 28 days down to 15 days.',
    voiceScript: 'Alert: Whitefly infestation identified with 93.4% confidence. Critical status. Density of 18 nymphs per leaf has exceeded the economic threshold. Install yellow sticky traps and spray Diafenthiuron at 1.2 grams per liter.',
    isDemo: true,
    engine: 'YOLOv8-Agri (Demo Pest Prototype)',
    disclaimer: '[DEMO MODE: Pest Detection Prototype] Results are simulated for prototyping and field UI testing. Always conduct manual 10-leaf field scouting before committing to chemical pesticide purchase.',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'maize-fall-armyworm',
    pestName: 'Fall Armyworm (FAW)',
    scientificName: 'Spodoptera frugiperda',
    commonNames: ['FAW', 'Corn Armyworm', 'Makka Laddi'],
    category: 'Chewing / Borer',
    targetCrops: ['Maize (Corn)', 'Sorghum', 'Rice', 'Sugarcane', 'Millets'],
    severity: 'Critical',
    confidence: 96.1,
    densityEstimate: {
      countPerLeaf: 3,
      unit: 'larvae per whorl',
      economicThresholdLevel: 1,
      status: 'ETL_EXCEEDED',
      statusSummary: 'SEVERE: 3 late-instar larvae per plant whorl. ETL is 1 larva per whorl at vegetative stage. Whorl destruction in progress.',
    },
    lifeStage: 'Nymph / Larval Stage',
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    detectedBoundingBoxes: [
      { id: 'b1', x: 34, y: 30, width: 28, height: 22, label: 'FAW Larva (3rd Instar)', stage: 'Larva', confidence: 97.2 },
      { id: 'b2', x: 58, y: 50, width: 20, height: 18, label: 'Whorl Frass Deposit', stage: 'Damage', confidence: 93.8 },
    ],
    damagePattern: 'Deep central whorl defoliation, "window-pane" papery patches, ragged shot-holes, and accumulation of moist sawdust frass choking the growing apical shoot ("dead heart").',
    immediateContainment: 'Direct nozzle spray deep into the funnel whorl. Apply dry sand mixed with neem seed powder (9:1 ratio) by hand into whorls.',
    biologicalPredators: [
      {
        name: 'Egg Parasitoid Wasp',
        scientificName: 'Trichogramma pretiosum',
        targetStages: 'Egg masses prior to hatch',
        releaseRate: '50,000 parasitized cards per acre (tricho-cards)',
        notes: 'Destroys FAW egg batches before caterpillars can hatch and burrow into whorls.',
      },
      {
        name: 'Earwig Predator',
        scientificName: 'Doru luteipes',
        targetStages: 'Young 1st and 2nd instar larvae',
        releaseRate: 'Conserve native field populations',
        notes: 'Night hunter that enters narrow maize whorls where sprays cannot easily reach.',
      },
    ],
    organicControls: [
      'Bacillus thuringiensis var. kurstaki (Bt) @ 2 g/L applied directly into central leaf whorls',
      'Metarhizium rileyi (Nomuraea rileyi) bio-fungal spore suspension @ 4 g/L',
      'Spodoptera frugiperda Multiple Nucleopolyhedrovirus (SfMNPV) bio-virus @ 1.5 ml/L',
    ],
    chemicalControls: [
      {
        activeIngredient: 'Chlorantraniliprole 18.5% SC',
        brandExample: 'Coragen / Ampligo',
        dosage: '0.4 ml per liter (80ml/acre in 200L water)',
        modeOfAction: 'Ryanodine receptor modulator causing rapid muscle contraction and feeding cessation within 2 hours',
        phiDays: 14,
      },
      {
        activeIngredient: 'Emamectin Benzoate 5% SG',
        brandExample: 'Proclaim / Missile',
        dosage: '0.5 g per liter (100g/acre)',
        modeOfAction: 'Glutamate-gated chloride channel allosteric activator',
        phiDays: 7,
      },
      {
        activeIngredient: 'Spinetoram 11.7% SC',
        brandExample: 'Delegate',
        dosage: '0.9 ml per liter (180ml/acre)',
        modeOfAction: 'Spinosyn neural receptor activator with translaminar foliage penetration',
        phiDays: 10,
      },
    ],
    ipmTimeline: [
      { dayRange: 'Day 1', phase: 'Scout & Trap', action: 'Erect 8 FAW pheromone traps per acre to track adult male moth flight surges.', icon: '🪤' },
      { dayRange: 'Day 2', phase: 'Targeted Foliar', action: 'Apply Chlorantraniliprole 18.5 SC directed at central whorls using a knapsack sprayer with solid cone nozzle.', icon: '🚿' },
      { dayRange: 'Day 6', phase: 'Biological Release', action: 'Pin Trichogramma tricho-cards on underside of leaves at 10m intervals.', icon: '🐞' },
      { dayRange: 'Day 10', phase: 'Sanitation', action: 'Handpick and crush surviving large caterpillars from border rows.', icon: '🧤' },
    ],
    weatherRiskFactors: 'Warm temperatures (28°C–34°C) accelerate larval development stages, while windy rainstorms transport adult moths across regional borders.',
    voiceScript: 'Alert: Fall Armyworm detected with 96.1% confidence. Critical damage risk. Caterpillars found inside the maize whorl. Apply Chlorantraniliprole directly into the central whorl at 0.4 ml per liter.',
    isDemo: true,
    engine: 'YOLOv8-Agri (Demo Pest Prototype)',
    disclaimer: '[DEMO MODE: Pest Detection Prototype] Results are simulated for prototyping and field UI testing. Always conduct manual 10-leaf field scouting before committing to chemical pesticide purchase.',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'green-peach-aphid',
    pestName: 'Green Peach Aphid',
    scientificName: 'Myzus persicae',
    commonNames: ['Green Aphid', 'Plant Louse', 'Mava'],
    category: 'Sucking Pest',
    targetCrops: ['Potato', 'Tomato', 'Chilli', 'Mustard', 'Cabbage'],
    severity: 'Moderate',
    confidence: 91.8,
    densityEstimate: {
      countPerLeaf: 28,
      unit: 'aphids per leaf',
      economicThresholdLevel: 20,
      status: 'APPROACHING_ETL',
      statusSummary: 'MODERATE: 28 aphids per leaf. Approaching critical threshold. Early control prevents leaf curling and viral vectoring.',
    },
    lifeStage: 'Multiple Stages Active',
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    detectedBoundingBoxes: [
      { id: 'b1', x: 40, y: 38, width: 24, height: 20, label: 'Aphid Colony Cluster', stage: 'Nymph & Adult', confidence: 93.5 },
    ],
    damagePattern: 'Heavy suction of sap from young tender shoots and lower leaf surfaces causing leaf chlorosis, curling, stunting, and transmitting Potato Virus Y (PVY).',
    immediateContainment: 'Spray jet of cold water or mild potassium soap solution to dislodge colonies, followed by bio-insecticide.',
    biologicalPredators: [
      {
        name: 'Ladybird Beetle',
        scientificName: 'Coccinella transversalis',
        targetStages: 'Both adult beetles and grubs devour aphids',
        releaseRate: '1,000 beetles per acre',
        notes: 'A single adult beetle can consume over 50 aphids per day.',
      },
      {
        name: 'Hoverfly Larvae',
        scientificName: 'Syrphus ribesii',
        targetStages: 'Aphid nymphs',
        releaseRate: 'Encourage flowering borders (marigold, dill, fennel)',
        notes: 'Hoverfly maggots feed extensively on dense aphid clusters.',
      },
    ],
    organicControls: [
      'Foliar spray of 5% Neem Seed Kernel Extract (NSKE) with 0.1% surfactant',
      'Beauveria bassiana entomopathogenic fungal formulation @ 5 g/L',
      'Spray of fresh tobacco leaf decoction / wood ash dust early morning when dew is present',
    ],
    chemicalControls: [
      {
        activeIngredient: 'Thiamethoxam 25% WG',
        brandExample: 'Actara / Areva',
        dosage: '0.3 g per liter (60g/acre in 200L water)',
        modeOfAction: 'Systemic neonicotinoid providing 14–21 days of sap-feeding protection',
        phiDays: 14,
      },
      {
        activeIngredient: 'Flonicamid 50% WG',
        brandExample: 'Ulala',
        dosage: '0.3 g per liter (60g/acre)',
        modeOfAction: 'Chordotonal organ modulator stopping aphid feeding within 30 minutes without harming honeybees',
        phiDays: 7,
      },
    ],
    ipmTimeline: [
      { dayRange: 'Day 1', phase: 'Scout & Trap', action: 'Inspect terminal shoots of 20 random plants across the field.', icon: '🔍' },
      { dayRange: 'Day 2', phase: 'Targeted Foliar', action: 'Spray Flonicamid 50 WG to eliminate colonies without harming pollinators.', icon: '🚿' },
      { dayRange: 'Day 5', phase: 'Biological Release', action: 'Introduce Ladybird beetles to clean up remaining isolated pockets.', icon: '🐞' },
    ],
    weatherRiskFactors: 'Cloudy, overcast weather with moderate temperatures (20°C–25°C) and relative humidity >70% causes explosive aphid multiplication.',
    voiceScript: 'Diagnosis: Green Peach Aphids detected with 91.8% confidence. Moderate severity. Apply Flonicamid or Thiamethoxam at 0.3 grams per liter to protect terminal shoots.',
    isDemo: true,
    engine: 'YOLOv8-Agri (Demo Pest Prototype)',
    disclaimer: '[DEMO MODE: Pest Detection Prototype] Results are simulated for prototyping and field UI testing. Always conduct manual 10-leaf field scouting before committing to chemical pesticide purchase.',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'chilli-thrips',
    pestName: 'Chilli Thrips',
    scientificName: 'Scirtothrips dorsalis',
    commonNames: ['Yellow Thrips', 'Murda Insect', 'Bokada'],
    category: 'Sucking Pest',
    targetCrops: ['Chilli Pepper', 'Capsicum', 'Cotton', 'Groundnut', 'Grape'],
    severity: 'High',
    confidence: 94.2,
    densityEstimate: {
      countPerLeaf: 12,
      unit: 'thrips per leaf',
      economicThresholdLevel: 5,
      status: 'ETL_EXCEEDED',
      statusSummary: 'HIGH: 12 thrips/leaf exceeds threshold (5/leaf). Upward leaf boat-shaping and bronzing observed.',
    },
    lifeStage: 'Multiple Stages Active',
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    detectedBoundingBoxes: [
      { id: 'b1', x: 30, y: 35, width: 40, height: 35, label: 'Thrips Rasping Bronzed Zone', stage: 'Nymphs & Damage', confidence: 95.0 },
    ],
    damagePattern: 'Rasping of upper epidermis followed by sap sucking resulting in upward boat-shaped leaf curling, bronze/brown streaks on leaf undersides, and flower bud drop.',
    immediateContainment: 'Install blue sticky traps (more attractive to thrips than yellow) @ 25 traps/acre.',
    biologicalPredators: [
      {
        name: 'Predatory Mite',
        scientificName: 'Amblyseius swirskii',
        targetStages: '1st and 2nd instar thrips larvae',
        releaseRate: '50 to 100 mites per square meter in protected fields',
        notes: 'Extremely efficient predator in high temperature, high humidity environments.',
      },
      {
        name: 'Minute Pirate Bug',
        scientificName: 'Orius insidiosus',
        targetStages: 'Thrips adults and nymphs',
        releaseRate: '1 to 2 bugs per square meter',
        notes: 'Aggressively attacks both larvae and fast-moving adult thrips.',
      },
    ],
    organicControls: [
      '10,000 PPM Neem Oil (Azadirachtin) @ 3 ml/L with soap emulsifier',
      'Lecanicillium lecanii bio-insecticide @ 5 g/L applied during late evening hours',
      'Garlic + Chilli extract (3%) fermented foliar deterrent spray',
    ],
    chemicalControls: [
      {
        activeIngredient: 'Fipronil 5% SC',
        brandExample: 'Regent',
        dosage: '2.0 ml per liter (400ml/acre in 200L water)',
        modeOfAction: 'GABA receptor antagonist providing long residual contact and ingestion control',
        phiDays: 14,
      },
      {
        activeIngredient: 'Spinetoram 11.7% SC',
        brandExample: 'Delegate',
        dosage: '0.9 ml per liter (180ml/acre)',
        modeOfAction: 'Targeted allosteric nicotinic acetylcholine receptor modulator',
        phiDays: 7,
      },
    ],
    ipmTimeline: [
      { dayRange: 'Day 1', phase: 'Scout & Trap', action: 'Hang 25 blue sticky traps at canopy level.', icon: '🪤' },
      { dayRange: 'Day 2', phase: 'Targeted Foliar', action: 'Foliar application of Spinetoram 11.7 SC at sunset.', icon: '🚿' },
      { dayRange: 'Day 7', phase: 'Biological Release', action: 'Introduce Amblyseius predatory mites once chemical persistence decays.', icon: '🐞' },
    ],
    weatherRiskFactors: 'Dry hot weather with temperatures >32°C accelerates the thrips lifecycle, completing an entire egg-to-adult generation in just 12 days.',
    voiceScript: 'Diagnosis: Chilli Thrips detected with 94.2% confidence. High damage risk. Upward leaf bronzing observed. Install blue sticky traps and spray Spinetoram at 0.9 ml per liter.',
    isDemo: true,
    engine: 'YOLOv8-Agri (Demo Pest Prototype)',
    disclaimer: '[DEMO MODE: Pest Detection Prototype] Results are simulated for prototyping and field UI testing. Always conduct manual 10-leaf field scouting before committing to chemical pesticide purchase.',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'ladybird-beneficial',
    pestName: 'Seven-Spotted Ladybird Beetle (Beneficial Bio-Predator)',
    scientificName: 'Coccinella septempunctata',
    commonNames: ['Ladybug', 'Farmer Friend Beetle', 'Sonkida'],
    category: 'Beneficial Predator',
    targetCrops: ['All Crops — Cotton, Tomato, Mustard, Wheat, Maize'],
    severity: 'Safe',
    confidence: 97.8,
    densityEstimate: {
      countPerLeaf: 4,
      unit: 'adults/grubs per plant',
      economicThresholdLevel: 0,
      status: 'BELOW_ETL',
      statusSummary: 'EXCELLENT: Natural bio-predator present in strong numbers. Natural pest suppression active. Avoid broad-spectrum chemical sprays.',
    },
    lifeStage: 'Adult / Flying Stage',
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    detectedBoundingBoxes: [
      { id: 'b1', x: 44, y: 40, width: 18, height: 18, label: 'Adult Coccinella septempunctata', stage: 'Beneficial Adult', confidence: 98.4 },
    ],
    damagePattern: 'NO CROP DAMAGE — Highly beneficial predator of aphids, whiteflies, thrips, spider mites, and small lepidopteran caterpillars.',
    immediateContainment: 'DO NOT SPRAY SYNTHETIC PESTICIDES. Conserve this population to maintain free biological pest control.',
    biologicalPredators: [],
    organicControls: [
      'Maintain flowering plants (marigold, coriander, sunflower, mustard) around borders as nectar refuges for adult ladybirds',
      'Avoid high-pressure chemical sprays that knock beneficial beetles off the foliage',
    ],
    chemicalControls: [
      {
        activeIngredient: 'PROTECTION NOTICE — No Chemical Required',
        brandExample: 'Conserve Bio-Predator',
        dosage: '0 ml / acre',
        modeOfAction: 'Preserve natural ecosystem balance',
        phiDays: 0,
      },
    ],
    ipmTimeline: [
      { dayRange: 'Ongoing', phase: 'Biological Release', action: 'Protect existing beetle colonies and minimize pyrethroid sprays.', icon: '🐞' },
    ],
    weatherRiskFactors: 'Ladybird activity peaks during sunny daytime temperatures of 22°C–29°C.',
    voiceScript: 'Great news! Seven-Spotted Ladybird Beetle detected with 97.8% confidence. This is a highly beneficial bio-predator that eats aphids and whiteflies. Do not apply chemical pesticides.',
    isDemo: true,
    engine: 'YOLOv8-Agri (Demo Pest Prototype)',
    disclaimer: '[DEMO MODE: Pest Detection Prototype] Results are simulated for prototyping and field UI testing.',
    timestamp: new Date().toISOString(),
  },
];

export class DemoPestAdapter implements IPestService {
  private catalog: PestIdentificationResult[] = DEMO_PEST_PROFILES;

  async identifyPest(image: string | File, crop?: string): Promise<PestIdentificationResult> {
    await new Promise((res) => setTimeout(res, 950));

    let matched: PestIdentificationResult;

    if (crop) {
      const filtered = this.catalog.filter((p) => p.targetCrops.some((c) => c.toLowerCase().includes(crop.toLowerCase())));
      matched = filtered.length > 0 ? filtered[Math.floor(Math.random() * filtered.length)] : this.catalog[0];
    } else {
      matched = this.catalog[Math.floor(Math.random() * (this.catalog.length - 1))];
    }

    const imageUri = typeof image === 'string' ? image : URL.createObjectURL(image);

    return {
      ...matched,
      imageUrl: imageUri,
      timestamp: new Date().toISOString(),
    };
  }

  getPestCatalog(): PestIdentificationResult[] {
    return this.catalog;
  }

  getEtlThreshold(pestId: string, _cropName: string) {
    const pest = this.catalog.find((p) => p.id === pestId) || this.catalog[0];
    return {
      etl: pest.densityEstimate.economicThresholdLevel,
      unit: pest.densityEstimate.unit,
      recommendation: pest.densityEstimate.statusSummary,
    };
  }

  getModelMetadata() {
    return {
      name: 'YOLOv8-Agri Pest & Insect Object Detector',
      version: 'v8.2-agri-demo',
      isDemo: true,
      supportedPestsCount: 28,
      backbone: 'CSPDarknet53 + PANet Feature Pyramids (Demo Simulation)',
    };
  }

  setMode(_mode: 'demo' | 'live', _endpointUrl?: string): void {
    // Demo adapter operates in simulated mode
  }
}

// ==========================================
// REAL PEST ADAPTER (Production API Client)
// ==========================================

export class RealPestAdapter implements IPestService {
  private endpoint: string;

  constructor(endpoint = 'http://localhost:8000/api/v1/detect-pest') {
    this.endpoint = endpoint;
  }

  async identifyPest(image: string | File, crop?: string): Promise<PestIdentificationResult> {
    try {
      const formData = new FormData();
      if (typeof image === 'string') {
        const res = await fetch(image);
        const blob = await res.blob();
        formData.append('file', blob, 'pest_scan.jpg');
      } else {
        formData.append('file', image);
      }

      if (crop) formData.append('crop', crop);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const response = await fetch(this.endpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Pest Detection Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      return {
        ...data,
        imageUrl: typeof image === 'string' ? image : URL.createObjectURL(image),
        isDemo: false,
        engine: `Production YOLOv8 (${this.endpoint})`,
        disclaimer: 'Live pest object detection executed on production cluster.',
        timestamp: new Date().toISOString(),
      };
    } catch (err: any) {
      console.warn(`[RealPestAdapter] Live endpoint unavailable (${err.message}). Falling back to Demo Pest Adapter.`);
      const fallback = new DemoPestAdapter();
      const res = await fallback.identifyPest(image, crop);
      return {
        ...res,
        disclaimer: `[DEMO FALLBACK: Production API (${this.endpoint}) offline]. Showing local entomological prototype result.`,
      };
    }
  }

  getPestCatalog(): PestIdentificationResult[] {
    return DEMO_PEST_PROFILES;
  }

  getEtlThreshold(pestId: string, cropName: string) {
    const fallback = new DemoPestAdapter();
    return fallback.getEtlThreshold(pestId, cropName);
  }

  getModelMetadata() {
    return {
      name: 'YOLOv8-Agri Pest Detector (Production)',
      version: 'v8.2-live',
      isDemo: false,
      supportedPestsCount: 45,
      backbone: 'YOLOv8x-Custom-Agri',
      connectedEndpoint: this.endpoint,
    };
  }

  setMode(_mode: 'demo' | 'live', endpointUrl?: string): void {
    if (endpointUrl) this.endpoint = endpointUrl;
  }
}

// ==========================================
// PEST SERVICE CONTROLLER (Singleton)
// ==========================================

class PestServiceController implements IPestService {
  private currentAdapter: IPestService;

  constructor() {
    this.currentAdapter = new DemoPestAdapter();
  }

  setMode(mode: 'demo' | 'live', endpointUrl?: string) {
    if (mode === 'live') {
      this.currentAdapter = new RealPestAdapter(endpointUrl);
    } else {
      this.currentAdapter = new DemoPestAdapter();
    }
  }

  async identifyPest(image: string | File, crop?: string): Promise<PestIdentificationResult> {
    return this.currentAdapter.identifyPest(image, crop);
  }

  getPestCatalog(): PestIdentificationResult[] {
    return this.currentAdapter.getPestCatalog();
  }

  getEtlThreshold(pestId: string, cropName: string) {
    return this.currentAdapter.getEtlThreshold(pestId, cropName);
  }

  getModelMetadata() {
    return this.currentAdapter.getModelMetadata();
  }
}

export const pestService = new PestServiceController();
