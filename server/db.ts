import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Global singleton for PrismaClient
declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

export const rawPrisma =
  global.prismaGlobal ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  global.prismaGlobal = rawPrisma;
}

// In-Memory Resilient Store (Used if PostgreSQL daemon is not active locally)
class InMemoryAgriStore {
  users: any[] = [];
  profiles: any[] = [];
  farms: any[] = [];
  crops: any[] = [];
  scans: any[] = [];
  notifications: any[] = [];
  weatherRecords: any[] = [];
  pestAssessments: any[] = [];
  initialized = false;

  async initDemoData() {
    if (this.initialized) return;
    const passwordHash = await bcrypt.hash('CropShield@2026', 10);

    const demoUser = {
      id: 'demo-usr-vinay-01',
      name: 'Vinay Kumar',
      email: 'vinay.farmer@agri.in',
      phone: '+91 98765 43210',
      passwordHash,
      role: 'FARMER',
      avatarUrl: '/dummy-avatar.svg',
      preferredLanguage: 'en',
      farmerModeEnabled: false,
      isOnboarded: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const demoProfile = {
      id: 'demo-prof-01',
      userId: demoUser.id,
      kisanCreditCard: 'KCC-TN-99281-2026',
      experienceYears: 12,
      education: 'Diploma in Agricultural Sciences',
      emergencyPhone: '+91 94432 10987',
      alertChannel: 'whatsapp',
      voiceLanguage: 'en',
    };

    const demoFarm = {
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
      notes: '[DEMO SEED] Primary agro-ecological field.',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const demoCrops = [
      {
        id: 'demo-crop-tomato-01',
        farmId: demoFarm.id,
        name: 'Tomato',
        scientificName: 'Solanum lycopersicum',
        variety: 'Shivam Hybrid F1',
        stage: 'FLOWERING',
        healthStatus: 'AT_RISK',
        acreage: 4.5,
        plantingDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        expectedHarvest: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        notes: '[DEMO] High humidity monitoring active.',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'demo-crop-cotton-01',
        farmId: demoFarm.id,
        name: 'Cotton',
        scientificName: 'Gossypium hirsutum',
        variety: 'Bt RCH-659',
        stage: 'VEGETATIVE',
        healthStatus: 'HEALTHY',
        acreage: 3.5,
        plantingDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        expectedHarvest: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        notes: '[DEMO] Soil moisture optimal.',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'demo-crop-rice-01',
        farmId: demoFarm.id,
        name: 'Paddy Rice',
        scientificName: 'Oryza sativa',
        variety: 'BPT-5204 Samba Mahsuri',
        stage: 'SEEDLING',
        healthStatus: 'HEALTHY',
        acreage: 2.0,
        plantingDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        expectedHarvest: new Date(Date.now() + 110 * 24 * 60 * 60 * 1000),
        notes: '[DEMO] Standing water depth at 3cm.',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const demoScan = {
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
      createdAt: new Date(),
    };

    const demoNotifications = [
      {
        id: 'demo-notif-01',
        userId: demoUser.id,
        title: 'Pest Outbreak Alert in Neighboring Village',
        message: 'Fall Armyworm infestation confirmed in Kuruvikulam (8 km away). Inspect your field borders.',
        type: 'PEST_RISK',
        priority: 'HIGH',
        isRead: false,
        actionUrl: '/risk',
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        id: 'demo-notif-02',
        userId: demoUser.id,
        title: 'Optimal Spray Window Tomorrow Morning',
        message: 'Wind speed under 7 km/h expected between 06:00 AM - 09:30 AM. Ideal for bio-pesticide spray.',
        type: 'SPRAY_TIMING',
        priority: 'MEDIUM',
        isRead: false,
        actionUrl: '/dashboard',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        id: 'demo-notif-03',
        userId: demoUser.id,
        title: 'High Humidity Forecast',
        message: 'Monsoon drizzle and humidity >85% predicted over the next 48 hours. Monitor tomato crop.',
        type: 'WEATHER_ALERT',
        priority: 'MEDIUM',
        isRead: true,
        actionUrl: '/dashboard',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      },
    ];

    const demoWeather = {
      id: 'demo-weather-01',
      farmId: demoFarm.id,
      temperature: 32.4,
      humidity: 78.0,
      rainfallMm: 0.0,
      windSpeedKmh: 14.2,
      pressureHpa: 1012.0,
      uvIndex: 7.5,
      leafWetnessHours: 6.2,
      recordedAt: new Date(),
    };

    const demoRisk = {
      id: 'demo-risk-01',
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
      safeSprayWindowStart: new Date(Date.now() + 1000 * 60 * 60 * 6),
      safeSprayWindowEnd: new Date(Date.now() + 1000 * 60 * 60 * 10),
      calculatedAt: new Date(),
    };

    this.users.push(demoUser);
    this.profiles.push(demoProfile);
    this.farms.push(demoFarm);
    this.crops.push(...demoCrops);
    this.scans.push(demoScan);
    this.notifications.push(...demoNotifications);
    this.weatherRecords.push(demoWeather);
    this.pestAssessments.push(demoRisk);
    this.initialized = true;
  }
}

export const inMemoryStore = new InMemoryAgriStore();

// Is PostgreSQL connected
let isPostgresLive = false;

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await rawPrisma.$queryRaw`SELECT 1`;
    isPostgresLive = true;
    console.log('✅ Connected to PostgreSQL database via Prisma');
    return true;
  } catch (error) {
    isPostgresLive = false;
    await inMemoryStore.initDemoData();
    console.log('ℹ️  PostgreSQL not active locally; running with resilient Prisma-compatible memory store (with demo seed data initialized)');
    return false;
  }
}

// Proxied Prisma Interface that routes to live PostgreSQL if available or local store if offline
export const prisma: any = new Proxy(rawPrisma, {
  get(target, prop: string) {
    if (isPostgresLive) {
      return (target as any)[prop];
    }

    // Dynamic model handlers
    if (prop === 'user') {
      return {
        async findFirst(args: any) {
          await inMemoryStore.initDemoData();
          let list = [...inMemoryStore.users];
          if (args?.where?.OR) {
            list = list.filter((u) =>
              args.where.OR.some((cond: any) =>
                (cond.email && u.email?.toLowerCase() === cond.email?.toLowerCase()) ||
                (cond.phone && u.phone === cond.phone)
              )
            );
          }
          if (args?.where?.phone) {
            list = list.filter((u) => u.phone === args.where.phone);
          }
          if (args?.where?.email) {
            list = list.filter((u) => u.email?.toLowerCase() === args.where.email?.toLowerCase());
          }
          const user = list[0] || null;
          if (!user) return null;
          return attachUserRelations(user, args?.include);
        },
        async findUnique(args: any) {
          await inMemoryStore.initDemoData();
          const user = inMemoryStore.users.find((u) => u.id === args?.where?.id || u.email === args?.where?.email);
          if (!user) return null;
          return attachUserRelations(user, args?.include);
        },
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const id = `usr-${Date.now()}`;
          const newUser = {
            id,
            ...args.data,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          delete newUser.profile;
          delete newUser.farms;
          inMemoryStore.users.push(newUser);

          if (args.data.profile?.create) {
            inMemoryStore.profiles.push({
              id: `prof-${Date.now()}`,
              userId: id,
              ...args.data.profile.create,
            });
          }

          if (args.data.farms?.create) {
            inMemoryStore.farms.push({
              id: `farm-${Date.now()}`,
              userId: id,
              ...args.data.farms.create,
              totalAcreage: args.data.farms.create.totalAcreage || 5.0,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }

          return attachUserRelations(newUser, args?.include);
        },
        async update(args: any) {
          const idx = inMemoryStore.users.findIndex((u) => u.id === args?.where?.id);
          if (idx !== -1) {
            inMemoryStore.users[idx] = { ...inMemoryStore.users[idx], ...args.data, updatedAt: new Date() };
            return attachUserRelations(inMemoryStore.users[idx], args?.include);
          }
          return null;
        },
        async upsert(args: any) {
          const existing = inMemoryStore.users.find((u) => u.email === args?.where?.email);
          if (existing) return attachUserRelations(existing, args?.include);
          return this.create({ data: args.create, include: args?.include });
        },
      };
    }

    if (prop === 'farm') {
      return {
        async findMany(args: any) {
          await inMemoryStore.initDemoData();
          let list = inMemoryStore.farms.filter((f) => f.userId === args?.where?.userId);
          return list.map((f) => attachFarmRelations(f, args?.include));
        },
        async findFirst(args: any) {
          await inMemoryStore.initDemoData();
          let list = inMemoryStore.farms;
          if (args?.where?.id) list = list.filter((f) => f.id === args.where.id);
          if (args?.where?.userId) list = list.filter((f) => f.userId === args.where.userId);
          const farm = list[0] || null;
          return farm ? attachFarmRelations(farm, args?.include) : null;
        },
        async findUnique(args: any) {
          await inMemoryStore.initDemoData();
          const farm = inMemoryStore.farms.find((f) => f.id === args?.where?.id);
          return farm ? attachFarmRelations(farm, args?.include) : null;
        },
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const newFarm = {
            id: args.data.id || `farm-${Date.now()}`,
            ...args.data,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          inMemoryStore.farms.push(newFarm);
          return attachFarmRelations(newFarm, args?.include);
        },
        async updateMany(args: any) {
          const farms = inMemoryStore.farms.filter((f) => f.id === args?.where?.id && f.userId === args?.where?.userId);
          farms.forEach((f) => Object.assign(f, args.data, { updatedAt: new Date() }));
          return { count: farms.length };
        },
        async deleteMany(args: any) {
          const initial = inMemoryStore.farms.length;
          inMemoryStore.farms = inMemoryStore.farms.filter((f) => !(f.id === args?.where?.id && f.userId === args?.where?.userId));
          return { count: initial - inMemoryStore.farms.length };
        },
        async upsert(args: any) {
          const existing = inMemoryStore.farms.find((f) => f.id === args?.where?.id);
          if (existing) return attachFarmRelations(existing, args?.include);
          return this.create({ data: args.create, include: args?.include });
        },
      };
    }

    if (prop === 'crop') {
      return {
        async findMany(args: any) {
          await inMemoryStore.initDemoData();
          let list = inMemoryStore.crops;
          if (args?.where?.farm?.userId) {
            const userFarmIds = inMemoryStore.farms.filter((f) => f.userId === args.where.farm.userId).map((f) => f.id);
            list = list.filter((c) => userFarmIds.includes(c.farmId));
          }
          if (args?.where?.farm?.id) {
            list = list.filter((c) => c.farmId === args.where.farm.id);
          }
          return list.map((c) => attachCropRelations(c, args?.include));
        },
        async findFirst(args: any) {
          await inMemoryStore.initDemoData();
          let list = inMemoryStore.crops;
          if (args?.where?.id) list = list.filter((c) => c.id === args.where.id);
          const crop = list[0] || null;
          return crop ? attachCropRelations(crop, args?.include) : null;
        },
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const newCrop = {
            id: args.data.id || `crop-${Date.now()}`,
            ...args.data,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          inMemoryStore.crops.push(newCrop);
          return attachCropRelations(newCrop, args?.include);
        },
        async update(args: any) {
          const idx = inMemoryStore.crops.findIndex((c) => c.id === args?.where?.id);
          if (idx !== -1) {
            inMemoryStore.crops[idx] = { ...inMemoryStore.crops[idx], ...args.data, updatedAt: new Date() };
            return attachCropRelations(inMemoryStore.crops[idx], args?.include);
          }
          return null;
        },
        async delete(args: any) {
          inMemoryStore.crops = inMemoryStore.crops.filter((c) => c.id !== args?.where?.id);
          return { success: true };
        },
        async upsert(args: any) {
          const existing = inMemoryStore.crops.find((c) => c.id === args?.where?.id);
          if (existing) return attachCropRelations(existing, args?.include);
          return this.create({ data: args.create, include: args?.include });
        },
      };
    }

    if (prop === 'scanHistory') {
      return {
        async findMany(args: any) {
          await inMemoryStore.initDemoData();
          let list = inMemoryStore.scans.filter((s) => s.userId === args?.where?.userId);
          if (args?.where?.cropId) list = list.filter((s) => s.cropId === args.where.cropId);
          if (args?.where?.pathogenType) list = list.filter((s) => s.pathogenType === args.where.pathogenType);
          return list.slice(0, args?.take || 50).map((s) => {
            const crop = inMemoryStore.crops.find((c) => c.id === s.cropId);
            return { ...s, crop };
          });
        },
        async findFirst(args: any) {
          await inMemoryStore.initDemoData();
          const scan = inMemoryStore.scans.find((s) => s.id === args?.where?.id && s.userId === args?.where?.userId);
          if (!scan) return null;
          const crop = inMemoryStore.crops.find((c) => c.id === scan.cropId);
          return { ...scan, crop };
        },
        async count(args: any) {
          await inMemoryStore.initDemoData();
          return inMemoryStore.scans.filter((s) => s.userId === args?.where?.userId).length;
        },
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const newScan = {
            id: args.data.id || `scan-${Date.now()}`,
            ...args.data,
            createdAt: new Date(),
          };
          inMemoryStore.scans.unshift(newScan);
          const crop = inMemoryStore.crops.find((c) => c.id === newScan.cropId);
          return { ...newScan, crop };
        },
        async upsert(args: any) {
          const existing = inMemoryStore.scans.find((s) => s.id === args?.where?.id);
          if (existing) return existing;
          return this.create({ data: args.create });
        },
      };
    }

    if (prop === 'notification') {
      return {
        async findMany(args: any) {
          await inMemoryStore.initDemoData();
          let list = inMemoryStore.notifications.filter((n) => n.userId === args?.where?.userId);
          if (args?.where?.isRead !== undefined) list = list.filter((n) => n.isRead === args.where.isRead);
          return list.slice(0, args?.take || 50);
        },
        async updateMany(args: any) {
          let target = inMemoryStore.notifications.filter((n) => n.userId === args?.where?.userId);
          if (args?.where?.id) target = target.filter((n) => n.id === args.where.id);
          if (args?.where?.isRead !== undefined) target = target.filter((n) => n.isRead === args.where.isRead);
          target.forEach((n) => Object.assign(n, args.data));
          return { count: target.length };
        },
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const newNotif = {
            id: `notif-${Date.now()}`,
            ...args.data,
            isRead: false,
            createdAt: new Date(),
          };
          inMemoryStore.notifications.unshift(newNotif);
          return newNotif;
        },
      };
    }

    if (prop === 'weatherRecord') {
      return {
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const w = { id: `weather-${Date.now()}`, ...args.data, recordedAt: new Date() };
          inMemoryStore.weatherRecords.unshift(w);
          return w;
        },
      };
    }

    if (prop === 'pestRiskAssessment') {
      return {
        async findFirst(args: any) {
          await inMemoryStore.initDemoData();
          const list = inMemoryStore.pestAssessments.filter((p) => {
            const farm = inMemoryStore.farms.find((f) => f.id === p.farmId);
            return farm?.userId === args?.where?.farm?.userId;
          });
          return list[0] || null;
        },
        async create(args: any) {
          await inMemoryStore.initDemoData();
          const p = { id: `risk-${Date.now()}`, ...args.data, calculatedAt: new Date() };
          inMemoryStore.pestAssessments.unshift(p);
          return p;
        },
      };
    }

    return (target as any)[prop];
  },
});

function attachUserRelations(user: any, include: any) {
  const res = { ...user };
  if (include?.profile) {
    res.profile = inMemoryStore.profiles.find((p) => p.userId === user.id) || null;
  }
  if (include?.farms) {
    res.farms = inMemoryStore.farms
      .filter((f) => f.userId === user.id)
      .map((f) => attachFarmRelations(f, include.farms.include));
  }
  if (include?._count) {
    res._count = {
      scans: inMemoryStore.scans.filter((s) => s.userId === user.id).length,
      notifications: inMemoryStore.notifications.filter((n) => n.userId === user.id && !n.isRead).length,
    };
  }
  return res;
}

function attachFarmRelations(farm: any, include: any) {
  const res = { ...farm };
  if (include?.crops) {
    res.crops = inMemoryStore.crops
      .filter((c) => c.farmId === farm.id)
      .map((c) => attachCropRelations(c, include.crops.include));
  }
  if (include?.weatherRecords) {
    res.weatherRecords = inMemoryStore.weatherRecords.filter((w) => w.farmId === farm.id).slice(0, 5);
  }
  if (include?.pestAssessments) {
    res.pestAssessments = inMemoryStore.pestAssessments.filter((p) => p.farmId === farm.id).slice(0, 5);
  }
  return res;
}

function attachCropRelations(crop: any, include: any) {
  const res = { ...crop };
  if (include?.farm) {
    res.farm = inMemoryStore.farms.find((f) => f.id === crop.farmId) || null;
  }
  if (include?._count?.select?.scans) {
    res._count = {
      scans: inMemoryStore.scans.filter((s) => s.cropId === crop.id).length,
    };
  }
  return res;
}
