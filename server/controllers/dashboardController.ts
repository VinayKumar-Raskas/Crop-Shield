import { Response } from 'express';
import { prisma } from '../db';
import { AuthenticatedRequest } from '../middleware/auth';

export async function getDashboardData(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const userId = req.user.id;

    // Fetch user with farms, crops, recent scans, risk assessments, and notifications
    const [user, farms, recentScans, notifications, recentRisk] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      }),
      prisma.farm.findMany({
        where: { userId },
        include: {
          crops: true,
          weatherRecords: {
            take: 1,
            orderBy: { recordedAt: 'desc' },
          },
        },
      }),
      prisma.scanHistory.findMany({
        where: { userId },
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { crop: true },
      }),
      prisma.notification.findMany({
        where: { userId, isRead: false },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pestRiskAssessment.findFirst({
        where: { farm: { userId } },
        orderBy: { calculatedAt: 'desc' },
      }),
    ]);

    const totalFarms = farms.length;
    const totalAcreage = farms.reduce((acc, f) => acc + f.totalAcreage, 0);
    const allCrops = farms.flatMap((f) => f.crops);
    const totalCrops = allCrops.length;
    const healthyCrops = allCrops.filter((c) => c.healthStatus === 'HEALTHY').length;
    const atRiskCrops = allCrops.filter((c) => c.healthStatus === 'AT_RISK').length;
    const infectedCrops = allCrops.filter((c) => c.healthStatus === 'INFECTED').length;

    // Latest weather from primary farm or defaults
    const primaryWeather = farms[0]?.weatherRecords[0] || {
      temperature: 32.4,
      humidity: 78,
      rainfallMm: 0.0,
      windSpeedKmh: 14.2,
      pressureHpa: 1012,
      uvIndex: 7.5,
      leafWetnessHours: 6.2,
      recordedAt: new Date(),
    };

    // Overall Farm Health Index (0 - 100)
    const farmHealthScore =
      totalCrops > 0
        ? Math.round(((healthyCrops * 1.0 + atRiskCrops * 0.5) / totalCrops) * 100)
        : 92;

    res.json({
      success: true,
      stats: {
        totalFarms,
        totalAcreage,
        totalCrops,
        healthyCrops,
        atRiskCrops,
        infectedCrops,
        farmHealthScore,
        totalScansRecorded: await prisma.scanHistory.count({ where: { userId } }),
        unreadAlertsCount: notifications.length,
      },
      currentWeather: primaryWeather,
      todayRisk: recentRisk || {
        cropName: allCrops[0]?.name || 'Tomato',
        pestName: 'Whitefly & Early Blight Spore Surge',
        riskScore: 68,
        riskLevel: 'ATTENTION',
        primaryDrivers: ['High leaf wetness (>6 hrs)', 'Night humidity 88%', 'Dry spells'],
        safeSprayWindow: '06:00 AM - 09:30 AM (Low Wind)',
      },
      recentScans,
      unreadNotifications: notifications,
      farmsSummary: farms.map((f) => ({
        id: f.id,
        name: f.name,
        location: f.location,
        acreage: f.totalAcreage,
        cropsCount: f.crops.length,
        soil: f.soilType,
      })),
      user: {
        id: user?.id,
        name: user?.name,
        role: user?.role,
        farmerMode: user?.farmerModeEnabled,
        language: user?.preferredLanguage,
      },
    });
  } catch (error) {
    console.error('Get dashboard data error:', error);
    res.status(500).json({ success: false, error: 'Error fetching dashboard data', details: (error as Error).message });
  }
}
