import { Response } from 'express';
import { prisma } from '../db';
import { AuthenticatedRequest } from '../middleware/auth';

export async function getScanHistory(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { cropId, pathogenType, limit = 20 } = req.query;

    const scans = await prisma.scanHistory.findMany({
      where: {
        userId: req.user.id,
        ...(cropId ? { cropId: cropId as string } : {}),
        ...(pathogenType ? { pathogenType: (pathogenType as string).toUpperCase() as any } : {}),
      },
      include: {
        crop: {
          select: { id: true, name: true, stage: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit.toString()),
    });

    res.json({
      success: true,
      count: scans.length,
      scans: scans.map((s) => ({
        ...s,
        symptoms: s.symptomsJson ? JSON.parse(s.symptomsJson) : [],
        organicRemedies: s.organicRemediesJson ? JSON.parse(s.organicRemediesJson) : [],
        chemicalTreatments: s.chemicalTreatmentsJson ? JSON.parse(s.chemicalTreatmentsJson) : [],
        shapFeatures: s.shapFeaturesJson ? JSON.parse(s.shapFeaturesJson) : [],
      })),
    });
  } catch (error) {
    console.error('Get scan history error:', error);
    res.status(500).json({ success: false, error: 'Error fetching scan history' });
  }
}

export async function recordScan(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const {
      cropId,
      imageUrl,
      leafBoundingBox,
      diseaseName,
      diseaseScientificName,
      pathogenType = 'FUNGAL',
      confidence = 94.5,
      severityPercent = 40.0,
      gradCamOverlayUrl,
      gradCamHeatmapData,
      shapFeatures,
      symptoms = [],
      organicRemedies = [],
      chemicalTreatments = [],
      isDemo = false,
    } = req.body;

    if (!imageUrl || !diseaseName) {
      res.status(400).json({ success: false, error: 'Image URL and disease diagnosis name are required' });
      return;
    }

    const scan = await prisma.scanHistory.create({
      data: {
        userId: req.user.id,
        cropId: cropId || null,
        imageUrl,
        leafBoundingBox,
        diseaseName,
        diseaseScientificName,
        pathogenType: pathogenType.toUpperCase() as any,
        confidence: parseFloat(confidence.toString()),
        severityPercent: parseFloat(severityPercent.toString()),
        gradCamOverlayUrl,
        gradCamHeatmapData: typeof gradCamHeatmapData === 'object' ? JSON.stringify(gradCamHeatmapData) : gradCamHeatmapData,
        shapFeaturesJson: Array.isArray(shapFeatures) ? JSON.stringify(shapFeatures) : undefined,
        symptomsJson: JSON.stringify(symptoms),
        organicRemediesJson: JSON.stringify(organicRemedies),
        chemicalTreatmentsJson: JSON.stringify(chemicalTreatments),
        isDemo: Boolean(isDemo),
      },
      include: {
        crop: true,
      },
    });

    // Auto-create notification if severity is high
    if (parseFloat(severityPercent.toString()) >= 50) {
      await prisma.notification.create({
        data: {
          userId: req.user.id,
          title: `Critical Alert: ${diseaseName} Detected`,
          message: `Scan confirmed ${diseaseName} with ${severityPercent}% severity. Immediate bio-spray recommended.`,
          type: 'DISEASE_DETECTION',
          priority: 'HIGH',
        },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Scan recorded successfully',
      scan,
    });
  } catch (error) {
    console.error('Record scan error:', error);
    res.status(500).json({ success: false, error: 'Error recording scan', details: (error as Error).message });
  }
}

export async function getScanById(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    const scan = await prisma.scanHistory.findFirst({
      where: { id, userId: req.user.id },
      include: { crop: true },
    });

    if (!scan) {
      res.status(404).json({ success: false, error: 'Scan record not found' });
      return;
    }

    res.json({
      success: true,
      scan: {
        ...scan,
        symptoms: scan.symptomsJson ? JSON.parse(scan.symptomsJson) : [],
        organicRemedies: scan.organicRemediesJson ? JSON.parse(scan.organicRemediesJson) : [],
        chemicalTreatments: scan.chemicalTreatmentsJson ? JSON.parse(scan.chemicalTreatmentsJson) : [],
        shapFeatures: scan.shapFeaturesJson ? JSON.parse(scan.shapFeaturesJson) : [],
      },
    });
  } catch (error) {
    console.error('Get scan by id error:', error);
    res.status(500).json({ success: false, error: 'Error fetching scan' });
  }
}
