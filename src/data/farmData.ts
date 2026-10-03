export interface FarmPlot {
  id: string;
  name: string;
  crop: string;
  cropScientific: string;
  acreage: number;
  sowingDate: string;
  stage: string;
  ndviScore: number; // 0 to 1
  soilMoisture: number; // percentage
  soilPh: number;
  canopyTemp: number; // °C
  healthStatus: 'Optimal' | 'Vulnerable' | 'Action Needed';
  riskScore: number;
  lastScanned: string;
  imageUrl: string;
}

export const FARM_PLOTS: FarmPlot[] = [
  {
    id: 'plot-1',
    name: 'North Plot (Block A)',
    crop: 'Tomato (F1 Hybrid)',
    cropScientific: 'Solanum lycopersicum',
    acreage: 2.5,
    sowingDate: '15 Aug 2026',
    stage: 'Flowering & Early Fruit Set (Day 48)',
    ndviScore: 0.82,
    soilMoisture: 42,
    soilPh: 6.6,
    canopyTemp: 28.4,
    healthStatus: 'Action Needed',
    riskScore: 73,
    lastScanned: '2 hours ago',
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'plot-2',
    name: 'East Wetland Plot (Block B)',
    crop: 'Paddy Rice (CR-1009)',
    cropScientific: 'Oryza sativa',
    acreage: 4.0,
    sowingDate: '01 Aug 2026',
    stage: 'Tillering Stage (Day 60)',
    ndviScore: 0.88,
    soilMoisture: 85,
    soilPh: 7.1,
    canopyTemp: 26.2,
    healthStatus: 'Optimal',
    riskScore: 28,
    lastScanned: 'Yesterday',
    imageUrl: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'plot-3',
    name: 'South Black Soil Plot (Block C)',
    crop: 'Bt Cotton',
    cropScientific: 'Gossypium hirsutum',
    acreage: 3.5,
    sowingDate: '20 Jul 2026',
    stage: 'Square Formation & Boll Initiation (Day 72)',
    ndviScore: 0.76,
    soilMoisture: 34,
    soilPh: 7.8,
    canopyTemp: 31.0,
    healthStatus: 'Vulnerable',
    riskScore: 68,
    lastScanned: '3 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
  },
];
