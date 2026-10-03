export interface OutbreakReport {
  id: string;
  farmerName: string;
  village: string;
  crop: string;
  diseaseName: string;
  pathogenType: 'Pest' | 'Fungal' | 'Bacterial' | 'Viral';
  severity: 'High' | 'Moderate' | 'Safe' | 'Critical';
  distanceKm: number;
  timeAgo: string;
  lat: number;
  lng: number;
  verifiedByAgronomist: boolean;
  agronomistName?: string;
  upvotes: number;
  imageUrl: string;
  description: string;
  quarantineBufferRadiusKm: number;
  recommendedAction: string;
}

export const COMMUNITY_OUTBREAKS: OutbreakReport[] = [
  {
    id: 'rep-01',
    farmerName: 'Muthuvel K.',
    village: 'Illuppaiyurani, Kovilpatti',
    crop: 'Cotton',
    diseaseName: 'Cotton Whitefly Surge',
    pathogenType: 'Pest',
    severity: 'High',
    distanceKm: 4.2,
    timeAgo: '2 hours ago',
    lat: 9.1824,
    lng: 77.8921,
    verifiedByAgronomist: true,
    agronomistName: 'Dr. S. Ramasamy (District Agronomy Dept.)',
    upvotes: 24,
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    description: 'Heavy whitefly nymph colonies noticed on underside of 60-day Bt cotton leaves with honeydew secretion.',
    quarantineBufferRadiusKm: 6.0,
    recommendedAction: 'Install yellow sticky traps immediately and spray Diafenthiuron 50% WP in 6km buffer zone.',
  },
  {
    id: 'rep-02',
    farmerName: 'Ramesh Sundaram',
    village: 'Nalattinputhur',
    crop: 'Tomato',
    diseaseName: 'Tomato Late Blight Spotting',
    pathogenType: 'Fungal',
    severity: 'High',
    distanceKm: 6.8,
    timeAgo: '4 hours ago',
    lat: 9.1450,
    lng: 77.8340,
    verifiedByAgronomist: true,
    agronomistName: 'KVK Agronomist Team',
    upvotes: 18,
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    description: 'Water-soaked brown patches spreading on early flowering tomato crop following morning heavy fog.',
    quarantineBufferRadiusKm: 5.0,
    recommendedAction: 'Spray Cymoxanil + Mancozeb @ 2g/L. Stop furrow flooding.',
  },
  {
    id: 'rep-03',
    farmerName: 'Balaji Natarajan',
    village: 'Ettayapuram Road',
    crop: 'Maize (Corn)',
    diseaseName: 'Fall Armyworm Early Whorl Damage',
    pathogenType: 'Pest',
    severity: 'Moderate',
    distanceKm: 9.5,
    timeAgo: '7 hours ago',
    lat: 9.1580,
    lng: 77.9400,
    verifiedByAgronomist: false,
    upvotes: 11,
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    description: 'Noticed small caterpillar holes and sawdust frass in central whorls of knee-high maize.',
    quarantineBufferRadiusKm: 3.5,
    recommendedAction: 'Apply neem cake powder mixed with dry sand into central whorls.',
  },
  {
    id: 'rep-04',
    farmerName: 'Arumugam P.',
    village: 'Kayathar North',
    crop: 'Paddy Rice',
    diseaseName: 'Bacterial Leaf Blight Tip Burn',
    pathogenType: 'Bacterial',
    severity: 'Moderate',
    distanceKm: 14.1,
    timeAgo: '1 day ago',
    lat: 9.0820,
    lng: 77.7850,
    verifiedByAgronomist: true,
    agronomistName: 'TNAU Rice Extension Specialist',
    upvotes: 31,
    imageUrl: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=800&q=80',
    description: 'Yellow wavy margin drying observed on late tillering stage paddy field after rain.',
    quarantineBufferRadiusKm: 8.0,
    recommendedAction: 'Drain standing water for 48 hours and spray Streptocycline with Copper Oxychloride.',
  },
  {
    id: 'rep-05',
    farmerName: 'Kandasamy S.',
    village: 'Vembar Coastal Belt',
    crop: 'Cotton',
    diseaseName: 'Field Treated & Clean (Resolved)',
    pathogenType: 'Pest',
    severity: 'Safe',
    distanceKm: 21.0,
    timeAgo: '2 days ago',
    lat: 9.1100,
    lng: 78.1000,
    verifiedByAgronomist: true,
    agronomistName: 'Block Agriculture Officer',
    upvotes: 45,
    imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    description: 'Previous whitefly infestation successfully treated with bio-pesticide and sticky traps. Crop healthy now.',
    quarantineBufferRadiusKm: 0,
    recommendedAction: 'Maintain regular scouting twice weekly.',
  },
];
