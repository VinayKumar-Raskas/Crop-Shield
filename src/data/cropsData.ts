export interface CropInfo {
  id: string;
  name: string;
  scientificName: string;
  category: 'Vegetables' | 'Cash Crops' | 'Cereals' | 'Fruits';
  imageUrl: string;
  idealTemp: string;
  idealHumidity: string;
  growthStage: string;
  vulnerableDiseases: string[];
  description: string;
}

export const CROPS_DATA: CropInfo[] = [
  {
    id: 'tomato',
    name: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    category: 'Vegetables',
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    idealTemp: '21°C – 29°C',
    idealHumidity: '65% – 85%',
    growthStage: 'Flowering & Early Fruiting (Day 48)',
    vulnerableDiseases: ['Tomato Late Blight', 'Early Blight', 'Leaf Mold', 'Tomato Yellow Leaf Curl Virus'],
    description: 'High moisture-sensitive vegetable crop requiring regular leaf canopy aeration and fungal vigilance.',
  },
  {
    id: 'cotton',
    name: 'Cotton',
    scientificName: 'Gossypium hirsutum',
    category: 'Cash Crops',
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    idealTemp: '25°C – 35°C',
    idealHumidity: '55% – 75%',
    growthStage: 'Square Formation & Boll Development (Day 62)',
    vulnerableDiseases: ['Cotton Whitefly', 'Bollworm', 'Bacterial Blight', 'Leaf Curl Virus'],
    description: 'Primary cash crop prone to sucking pests like Whiteflies and Jassids during warm dry spells.',
  },
  {
    id: 'rice',
    name: 'Paddy Rice',
    scientificName: 'Oryza sativa',
    category: 'Cereals',
    imageUrl: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=800&q=80',
    idealTemp: '22°C – 32°C',
    idealHumidity: '80% – 95%',
    growthStage: 'Tillering to Panicle Initiation (Day 40)',
    vulnerableDiseases: ['Bacterial Leaf Blight', 'Rice Blast', 'Sheath Blight', 'Brown Planthopper'],
    description: 'Paddy requires precise nitrogen management and standing water regulation to prevent bacterial streaks.',
  },
  {
    id: 'potato',
    name: 'Potato',
    scientificName: 'Solanum tuberosum',
    category: 'Vegetables',
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    idealTemp: '16°C – 24°C',
    idealHumidity: '70% – 90%',
    growthStage: 'Tuber Bulking (Day 55)',
    vulnerableDiseases: ['Potato Early Blight', 'Late Blight', 'Black Scurf', 'Potato Scab'],
    description: 'Tubers require well-drained soil and early preventive bio-fungicide sprays before canopy closure.',
  },
  {
    id: 'maize',
    name: 'Maize (Corn)',
    scientificName: 'Zea mays',
    category: 'Cereals',
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    idealTemp: '20°C – 30°C',
    idealHumidity: '60% – 80%',
    growthStage: 'Knee-High Whorl Stage (Day 32)',
    vulnerableDiseases: ['Fall Armyworm', 'Maize Rust', 'Turcicum Leaf Blight'],
    description: 'Whorl stage is highly vulnerable to voracious Fall Armyworm larvae feeding on central tender leaves.',
  },
  {
    id: 'wheat',
    name: 'Wheat',
    scientificName: 'Triticum aestivum',
    category: 'Cereals',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
    idealTemp: '15°C – 25°C',
    idealHumidity: '50% – 70%',
    growthStage: 'Grain Filling Stage (Day 75)',
    vulnerableDiseases: ['Yellow Rust', 'Powdery Mildew', 'Karnal Bunt', 'Aphids'],
    description: 'Winter cereal needing dry clear skies during grain hardening to prevent stripe rust proliferation.',
  },
];
