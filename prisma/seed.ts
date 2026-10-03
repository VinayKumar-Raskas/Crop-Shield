import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting CropShield AI Database Seeding...');

  // 1. Create Demo Farmer Vinay Kumar
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('CropShield@2026', salt);

  const demoUser = await prisma.user.upsert({
    where: { email: 'vinay.farmer@agri.in' },
    update: {},
    create: {
      id: 'demo-usr-vinay-01',
      name: 'Vinay Kumar (Demo Farmer)',
      email: 'vinay.farmer@agri.in',
      phone: '+91 98765 43210',
      passwordHash,
      role: 'FARMER',
      avatarUrl: '/dummy-avatar.svg',
      preferredLanguage: 'en',
      farmerModeEnabled: false,
      isOnboarded: true,
      profile: {
        create: {
          kisanCreditCard: 'KCC-TN-99281-2026',
          experienceYears: 12,
          education: 'Diploma in Agricultural Sciences',
          emergencyPhone: '+91 94432 10987',
          alertChannel: 'whatsapp',
          voiceLanguage: 'en',
        },
      },
    },
  });

  console.log(`✅ Demo User ready: ${demoUser.email} (ID: ${demoUser.id})`);

  // 2. Create Demo Farm "Vinay Green Fields [DEMO]"
  const demoFarm = await prisma.farm.upsert({
    where: { id: 'demo-farm-01' },
    update: {},
    create: {
      id: 'demo-farm-01',
      userId: demoUser.id,
      name: 'Vinay Green Fields [DEMO]',
      location: 'Kovilpatti, Tamil Nadu',
      latitude: 9.1726,
      longitude: 77.8687,
      totalAcreage: 10.0,
      soilType: 'Black Cotton & Red Loam',
      irrigationType: 'Drip & Borewell',
      elevationMeters: 118.0,
      notes: '[DEMO SEED] Primary agro-ecological testing field for tomato, cotton and paddy.',
    },
  });

  console.log(`✅ Demo Farm ready: ${demoFarm.name}`);

  // 3. Create Demo Crops
  const demoCrops = [
    {
      id: 'demo-crop-tomato-01',
      farmId: demoFarm.id,
      name: 'Tomato',
      scientificName: 'Solanum lycopersicum',
      variety: 'Shivam Hybrid F1',
      stage: 'FLOWERING' as const,
      healthStatus: 'AT_RISK' as const,
      acreage: 4.5,
      notes: '[DEMO] High humidity monitoring active.',
    },
    {
      id: 'demo-crop-cotton-01',
      farmId: demoFarm.id,
      name: 'Cotton',
      scientificName: 'Gossypium hirsutum',
      variety: 'Bt RCH-659',
      stage: 'VEGETATIVE' as const,
      healthStatus: 'HEALTHY' as const,
      acreage: 3.5,
      notes: '[DEMO] Soil moisture optimal.',
    },
    {
      id: 'demo-crop-rice-01',
      farmId: demoFarm.id,
      name: 'Paddy Rice',
      scientificName: 'Oryza sativa',
      variety: 'BPT-5204 Samba Mahsuri',
      stage: 'SEEDLING' as const,
      healthStatus: 'HEALTHY' as const,
      acreage: 2.0,
      notes: '[DEMO] Standing water depth at 3cm.',
    },
  ];

  for (const c of demoCrops) {
    await prisma.crop.upsert({
      where: { id: c.id },
      update: {},
      create: c,
    });
  }
  console.log(`✅ Created ${demoCrops.length} Demo Crops`);

  // 4. Create Weather Record
  await prisma.weatherRecord.create({
    data: {
      farmId: demoFarm.id,
      temperature: 32.4,
      humidity: 78.0,
      rainfallMm: 0.0,
      windSpeedKmh: 14.2,
      pressureHpa: 1012.0,
      uvIndex: 7.5,
      leafWetnessHours: 6.2,
    },
  });

  // 5. Create Demo Pest Risk Assessment
  await prisma.pestRiskAssessment.create({
    data: {
      farmId: demoFarm.id,
      cropName: 'Tomato',
      pestName: 'Whitefly & Early Blight Spore Surge',
      riskScore: 68.0,
      riskLevel: 'ATTENTION',
      primaryDriversJson: JSON.stringify([
        'Extended leaf wetness > 6 hours',
        'Night relative humidity spike to 88%',
        'Warm day-night temperature fluctuation',
      ]),
      safeSprayWindowStart: new Date(Date.now() + 1000 * 60 * 60 * 6), // 6 hrs from now
      safeSprayWindowEnd: new Date(Date.now() + 1000 * 60 * 60 * 10),
    },
  });

  // 6. Create Demo Scan History (Clearly marked as Demo)
  const demoScan = await prisma.scanHistory.upsert({
    where: { id: 'demo-scan-01' },
    update: {},
    create: {
      id: 'demo-scan-01',
      userId: demoUser.id,
      cropId: 'demo-crop-tomato-01',
      imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
      leafBoundingBox: '0.15,0.18,0.85,0.88',
      diseaseName: 'Tomato Late Blight [DEMO DATA]',
      diseaseScientificName: 'Phytophthora infestans',
      pathogenType: 'FUNGAL',
      confidence: 98.4,
      severityPercent: 42.0,
      gradCamOverlayUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
      shapFeaturesJson: JSON.stringify([
        { feature: 'Necrotic lesion border curvature', weight: 0.38, impact: 'positive' },
        { feature: 'Water-soaked translucent halo', weight: 0.29, impact: 'positive' },
        { feature: 'Abaxial white sporangial growth', weight: 0.21, impact: 'positive' },
      ]),
      symptomsJson: JSON.stringify([
        'Dark, water-soaked lesions expanding rapidly on leaf tips',
        'Pale green halos surrounding necrotic central zones',
        'White fungal sporulation on leaf underside in high humidity',
      ]),
      organicRemediesJson: JSON.stringify([
        'Trichoderma viride bio-fungicide foliar spray @ 5g/liter',
        'Neem seed kernel extract (NSKE 5%) spray early morning',
        'Prune and destroy infected lower foliage immediately',
      ]),
      chemicalTreatmentsJson: JSON.stringify([
        'Mancozeb 75% WP @ 2g/liter of water as protective spray',
        'Metalaxyl + Mancozeb (Ridomil MZ) @ 2.5g/liter for systemic suppression',
      ]),
      isDemo: true,
    },
  });
  console.log(`✅ Demo Scan record ready: ${demoScan.diseaseName}`);

  // 7. Create Demo Notifications
  const demoNotifications = [
    {
      userId: demoUser.id,
      title: 'Pest Outbreak Alert in Neighboring Village',
      message: 'Fall Armyworm infestation confirmed in Kuruvikulam (8 km away). Inspect your field borders.',
      type: 'PEST_RISK' as const,
      priority: 'HIGH' as const,
      isRead: false,
    },
    {
      userId: demoUser.id,
      title: 'Optimal Spray Window Tomorrow Morning',
      message: 'Wind speed under 7 km/h expected between 06:00 AM - 09:30 AM. Ideal for bio-pesticide spray.',
      type: 'SPRAY_TIMING' as const,
      priority: 'MEDIUM' as const,
      isRead: false,
    },
    {
      userId: demoUser.id,
      title: 'High Humidity Forecast',
      message: 'Monsoon drizzle and humidity >85% predicted over the next 48 hours. Monitor tomato crop.',
      type: 'WEATHER_ALERT' as const,
      priority: 'MEDIUM' as const,
      isRead: true,
    },
  ];

  for (const n of demoNotifications) {
    await prisma.notification.create({ data: n });
  }

  console.log(`✅ Seeded ${demoNotifications.length} Demo Notifications`);
  console.log('🎉 CropShield AI Database Seeding Completed Successfully!\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
