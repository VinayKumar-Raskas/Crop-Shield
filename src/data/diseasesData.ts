export interface DiseaseProfile {
  id: string;
  cropId: string;
  cropName: string;
  name: string;
  scientificName: string;
  pathogenType: 'Fungal' | 'Bacterial' | 'Viral' | 'Pest' | 'Healthy';
  severity: 'Safe' | 'Moderate' | 'High' | 'Critical';
  confidence: number;
  imageUrl: string;
  gradCamUrl: string;
  gradCamExplanation: string;
  symptoms: string[];
  whyDetected: string;
  immediateAction: string;
  organicRemedy: string;
  chemicalRemedy: string;
  chemicalDosage: string;
  safeSprayWindow: string;
  prevention: string[];
  weatherCorrelation: string;
  voiceScript: string;
  modelDetails: {
    backbone: string;
    attentionHead: string;
    featureMapResolution: string;
    topActivations: string[];
  };
}

export const SAMPLE_DIAGNOSES: DiseaseProfile[] = [
  {
    id: 'tomato-late-blight',
    cropId: 'tomato',
    cropName: 'Tomato',
    name: 'Tomato Late Blight',
    scientificName: 'Phytophthora infestans',
    pathogenType: 'Fungal',
    severity: 'High',
    confidence: 94.6,
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    gradCamUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    gradCamExplanation: 'High activation (red/amber zones) concentrated on water-soaked margins and expanding brown necrotic lesions along the leaf blade perimeter.',
    symptoms: [
      'Dark, water-soaked irregular spots on leaves rapidly enlarging into brown blotches',
      'White fungal cottony downy growth on the underside of leaves during morning dew',
      'Stem lesion dark brown with brittle tissue decay',
      'Rapid foliage collapse within 48 to 72 hours under high humidity',
    ],
    whyDetected: 'The convolutional feature extractor identified irregular necrotic borders with typical pale-green halo zones along the outer leaf veins.',
    immediateAction: 'Prune severely infected lower leaves immediately and dispose of them away from the field. Avoid overhead sprinkler irrigation.',
    organicRemedy: 'Foliar spray of Trichoderma harzianum @ 5g/L or Bordeaux Mixture (1%) with neem oil spreader (3ml/L).',
    chemicalRemedy: 'Cymoxanil 8% + Mancozeb 64% WP (Curzate) or Metalaxyl-M 4% + Mancozeb 64% WP.',
    chemicalDosage: '2.0 g per liter of water (400g in 200L water per acre).',
    safeSprayWindow: 'Tomorrow morning 06:00 AM – 08:30 AM (Wind < 9 km/h, no rain forecasted for 14 hours).',
    prevention: [
      'Ensure 60cm plant-to-plant row spacing for maximum airflow',
      'Apply preventative copper oxychloride spray before overcast monsoon rain spells',
      'Destroy volunteer solanaceous weed hosts (Solanum nigrum) along farm bunds',
    ],
    weatherCorrelation: 'Current 78% relative humidity combined with night temperatures of 19°C–22°C accelerates Phytophthora sporangia germination by 4.2x.',
    voiceScript: 'Diagnosis: Tomato Late Blight detected with 94.6% confidence. High severity. Water-soaked lesions detected on leaf margin. Immediate action: Apply Cymoxanil plus Mancozeb at 2 grams per liter tomorrow morning between 6 and 8:30 AM. Avoid overhead watering.',
    modelDetails: {
      backbone: 'EfficientNetV2-B4 + Swin-Transformer (Hybrid Ensemble)',
      attentionHead: 'Multi-Scale Spatial Attention Map (Layer 24)',
      featureMapResolution: '32 x 32 x 512 activation grid',
      topActivations: ['Marginal necrosis border', 'Halo sporulation ring', 'Vein chlorosis'],
    },
  },
  {
    id: 'cotton-whitefly',
    cropId: 'cotton',
    cropName: 'Cotton',
    name: 'Cotton Whitefly Infestation',
    scientificName: 'Bemisia tabaci (Gennadius)',
    pathogenType: 'Pest',
    severity: 'Critical',
    confidence: 91.2,
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    gradCamUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    gradCamExplanation: 'Network weights focused on tiny translucent nymph clusters and black sooty mold fungus covering the abaxial leaf surface.',
    symptoms: [
      'Chlorotic yellow speckling and cupping of upper tender leaves',
      'Sticky honeydew secretion covering lower foliage with black sooty mold',
      'Stunted vegetative growth and premature shedding of squares/bolls',
      'Vector for debilitating Cotton Leaf Curl Virus (CLCuV)',
    ],
    whyDetected: 'Vision transformer identified micro-stippling patterns and high reflectivity honeydew patches across interveinal zones.',
    immediateAction: 'Install yellow sticky traps @ 25 traps/acre at crop canopy height to monitor and trap adult whiteflies.',
    organicRemedy: 'Neem seed kernel extract (NSKE 5%) or 10,000 PPM Azadirachtin @ 2ml/L + Castor oil sticky barrier.',
    chemicalRemedy: 'Diafenthiuron 50% WP or Pyriproxyfen 10% + Clothianidin 10% EC.',
    chemicalDosage: '1.2 g per liter of water (240g per acre in 200L water).',
    safeSprayWindow: 'Today 05:00 PM – 06:45 PM or Tomorrow 06:00 AM – 08:00 AM.',
    prevention: [
      'Avoid excess nitrogenous urea fertilizer which promotes soft succulent growth preferred by whiteflies',
      'Maintain border crops with 2 rows of Maize or Pearl Millet as live trap barriers',
      'Encourage natural bio-predators like Chrysoperla carnea and ladybird beetles',
    ],
    weatherCorrelation: 'High temperature of 34°C with dry spells increases Whitefly fecundity and reduces natural predatory mite populations.',
    voiceScript: 'Alert: Cotton Whitefly Infestation detected with 91.2% confidence. Critical severity. Install 25 yellow sticky traps per acre immediately. Spray Diafenthiuron 50 WP at 1.2 grams per liter during early morning hours.',
    modelDetails: {
      backbone: 'Vision Transformer (ViT-Base/16) + ResNet50-V2',
      attentionHead: 'Cross-Attention Dense Pest Tokenizer',
      featureMapResolution: '28 x 28 x 768 tokens',
      topActivations: ['Nymph clustering', 'Sooty mold reflectance', 'Leaf margin upward curl'],
    },
  },
  {
    id: 'rice-bacterial-blight',
    cropId: 'rice',
    cropName: 'Paddy Rice',
    name: 'Bacterial Leaf Blight (BLB)',
    scientificName: 'Xanthomonas oryzae pv. oryzae',
    pathogenType: 'Bacterial',
    severity: 'High',
    confidence: 96.8,
    imageUrl: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=800&q=80',
    gradCamUrl: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=800&q=80',
    gradCamExplanation: 'High activation along wavy, linear yellow-to-straw lesions starting from leaf tips downward along margins.',
    symptoms: [
      'Water-soaked lesions starting near the leaf tip and edges, developing wavy margins',
      'Lesions enlarge turning yellowish-orange and eventually bleach to white-grey',
      'Milky bacterial ooze beads visible on young lesions during early dewy morning',
      'Severe kresek phase causing whole plant wilting and unfilled grain panicles',
    ],
    whyDetected: 'Linear margin chlorosis with scalloped wavy borders mapped with 96.8% similarity to Xanthomonas leaf pathogen database.',
    immediateAction: 'Drain excess standing water from the field for 2–3 days. Halt all top-dressing of urea nitrogen.',
    organicRemedy: 'Foliar spray of Pseudomonas fluorescens @ 10g/L or fresh cow dung supernatant solution (20%) filtered.',
    chemicalRemedy: 'Streptocycline (90% Streptomycin + 10% Tetracycline) + Copper Oxychloride 50% WP.',
    chemicalDosage: '0.1 g Streptocycline + 2.5 g Copper Oxychloride per liter of water.',
    safeSprayWindow: 'Tomorrow 06:30 AM – 09:00 AM (Ensure leaves dry from dew before spraying).',
    prevention: [
      'Use resistant seed varieties like Improved Samba Mahsuri or Pusa 1121 with BLB tolerance',
      'Apply Potash (MOP) @ 20 kg/acre in two split doses to enhance leaf cuticle thickness',
      'Sterilize sickle tools when harvesting infected border patches',
    ],
    weatherCorrelation: 'High humidity (>85%) combined with gusty rainfall and winds spreads bacterial droplets across adjoining paddy hills.',
    voiceScript: 'Diagnosis: Rice Bacterial Leaf Blight detected with 96.8% confidence. High risk. Drain standing water from the field for 3 days and stop urea application. Spray Streptocycline with Copper Oxychloride at recommended dosage.',
    modelDetails: {
      backbone: 'DenseNet-201 + Spatial Feature Pyramid',
      attentionHead: 'Grad-CAM++ Linear Edge Convolution',
      featureMapResolution: '32 x 32 x 1024',
      topActivations: ['Wavy lesion margin', 'Tip desiccation', 'Bleached vein striations'],
    },
  },
  {
    id: 'potato-early-blight',
    cropId: 'potato',
    cropName: 'Potato',
    name: 'Potato Early Blight',
    scientificName: 'Alternaria solani',
    pathogenType: 'Fungal',
    severity: 'Moderate',
    confidence: 89.4,
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    gradCamUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    gradCamExplanation: 'Attention localized on circular concentric rings (target board spots) primarily scattered on older lower canopy leaves.',
    symptoms: [
      'Small, dark brown to black spots with distinct concentric rings giving a "target board" appearance',
      'Tissue surrounding spots turns yellow (chlorotic halo)',
      'Leaves dry up, turn brown and droop while remaining attached to the stem',
      'Sunken dark lesions on tubers with leathery brown corky rot beneath skin',
    ],
    whyDetected: 'Target-board concentric radial pattern identified on secondary and tertiary leaf venation.',
    immediateAction: 'Remove severely spotted lower leaves to prevent splash dispersion of Alternaria spores during watering.',
    organicRemedy: 'Spray Bacillus subtilis @ 5g/L or 1% Neem Oil mixed with soft soap emulsion.',
    chemicalRemedy: 'Mancozeb 75% WP or Azoxystrobin 18.2% + Difenoconazole 11.4% SC (Amistar Top).',
    chemicalDosage: '1.0 ml per liter of water (200ml per acre).',
    safeSprayWindow: 'Today evening 04:30 PM – 06:30 PM.',
    prevention: [
      'Maintain 3-year crop rotation avoiding tomato, eggplant, and other solanaceous crops',
      'Apply balanced potassium fertilization to fortify plant cell walls',
      'Avoid mechanical damage to potato tubers during weeding and hilling-up',
    ],
    weatherCorrelation: 'Warm daytime temperatures (26°C–30°C) alternating with heavy nighttime dew promotes conidia sporulation.',
    voiceScript: 'Diagnosis: Potato Early Blight detected with 89.4% confidence. Moderate severity. Concentric target spots observed. Apply Azoxystrobin plus Difenoconazole at 1 ml per liter this evening.',
    modelDetails: {
      backbone: 'ResNeXt-101 (32x8d) + DeepLabV3+ Decoder',
      attentionHead: 'Target-Board Radial Morphological Filter',
      featureMapResolution: '30 x 30 x 512',
      topActivations: ['Concentric ring epicenter', 'Chlorotic halo margin', 'Lamina necrosis'],
    },
  },
  {
    id: 'maize-fall-armyworm',
    cropId: 'maize',
    cropName: 'Maize (Corn)',
    name: 'Maize Fall Armyworm',
    scientificName: 'Spodoptera frugiperda',
    pathogenType: 'Pest',
    severity: 'Critical',
    confidence: 93.1,
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    gradCamUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    gradCamExplanation: 'High activation over ragged "window-pane" perforations and sawdust-like frass pellets inside the central whorl.',
    symptoms: [
      'Large irregular ragged holes on leaves with heavy frass (caterpillar excreta) in central whorl',
      'Young larvae scraping leaf epidermal layer causing papery window-pane patches',
      'Destruction of growing tassel and apical bud resulting in stunted dead-heart plants',
      'Boring into maize ears directly destroying developing grain kernels',
    ],
    whyDetected: 'Neural token match on central whorl ragged leaf margins and frass grain texture.',
    immediateAction: 'Apply dry sand mixed with neem seed powder (9:1 ratio) directly into central whorls of affected plants.',
    organicRemedy: 'Bacillus thuringiensis kurstaki (Bt) @ 2g/L or Metarhizium anisopliae bio-fungus spray @ 5g/L.',
    chemicalRemedy: 'Chlorantraniliprole 18.5% SC (Coragen) or Emamectin Benzoate 5% SG.',
    chemicalDosage: '0.4 ml Chlorantraniliprole per liter of water (80ml per acre directed into whorl nozzle).',
    safeSprayWindow: 'Early morning 06:00 AM – 08:30 AM or late afternoon when caterpillars feed.',
    prevention: [
      'Install Fall Armyworm pheromone lure traps @ 8 traps/acre for early male moth detection',
      'Intercrop maize with cowpea or desmodium to repel ovipositing female moths (Push-Pull Strategy)',
      'Seed treatment with Cyantraniliprole 19.8% + Thiamethoxam 19.8% FS',
    ],
    weatherCorrelation: 'Hot spells (30°C–35°C) compress larval development cycle from 24 days to just 14 days, accelerating crop damage.',
    voiceScript: 'Warning: Fall Armyworm detected in Maize with 93.1% confidence. Critical pest risk. Apply Chlorantraniliprole directly into the leaf whorl at 0.4 ml per liter during early morning.',
    modelDetails: {
      backbone: 'ConvNeXt-Large + Feature Pyramidal Network',
      attentionHead: 'Whorl Defoliation Tokenizer',
      featureMapResolution: '32 x 32 x 768',
      topActivations: ['Whorl frass deposits', 'Ragged edge defoliation', 'Windowing pattern'],
    },
  },
  {
    id: 'healthy-leaf',
    cropId: 'tomato',
    cropName: 'Tomato / General Crop',
    name: 'Healthy Foliage — No Active Pathology',
    scientificName: 'Lush Chlorophyll Integrity',
    pathogenType: 'Healthy',
    severity: 'Safe',
    confidence: 98.7,
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    gradCamUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    gradCamExplanation: 'Evenly distributed green activation across cellular photosynthetic parenchyma; no necrotic spots or mycelium detected.',
    symptoms: [
      'Uniform vibrant emerald green pigmentation throughout leaf lamina',
      'Intact cuticle wax layer with zero water-soaking or lesion borders',
      'Strong vein turgidity and unobstructed xylem/phloem flow',
      'No signs of sucking pest honeydew, chlorosis, or necrotic spotting',
    ],
    whyDetected: 'Consistent NDVI spectral reflectivity index with 0.82 mean chlorophyll absorption and seamless leaf contours.',
    immediateAction: 'No curative spray needed. Continue routine organic maintenance and balanced micro-nutrient fertilization.',
    organicRemedy: 'Foliar application of fermented Jeevamrutha (5%) or seaweed kelp extract spray for enhanced vigor.',
    chemicalRemedy: 'No synthetic chemicals required. Protect beneficial pollinators and predatory insects.',
    chemicalDosage: 'N/A — Clean crop status.',
    safeSprayWindow: 'All spray windows clear. Monitor again in 5 to 7 days.',
    prevention: [
      'Maintain regular drip irrigation scheduling based on soil moisture tensiometer readings',
      'Scout crop canopy twice a week during early morning hours',
      'Keep field perimeter clean of weed hosts and standing stagnant water puddles',
    ],
    weatherCorrelation: 'Favorable ambient conditions (24°C–28°C, 65% RH) maintaining strong natural plant immune defenses.',
    voiceScript: 'Great news! Your crop leaf is diagnosed as completely healthy with 98.7% confidence. No disease or pest damage detected. Keep up the good work and maintain regular soil moisture.',
    modelDetails: {
      backbone: 'EfficientNetV2-B4 + Multi-Scale ViT',
      attentionHead: 'Healthy Parenchyma Uniformity Metric',
      featureMapResolution: '32 x 32 x 512',
      topActivations: ['Uniform chlorophyll absorption', 'Intact epidermal margin', 'Balanced stomatal distribution'],
    },
  },
];
