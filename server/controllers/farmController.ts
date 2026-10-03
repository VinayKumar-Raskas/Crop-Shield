import { Response } from 'express';
import { prisma } from '../db';
import { AuthenticatedRequest } from '../middleware/auth';

export async function getFarms(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const farms = await prisma.farm.findMany({
      where: { userId: req.user.id },
      include: {
        crops: {
          include: {
            _count: {
              select: { scans: true },
            },
          },
        },
        weatherRecords: {
          take: 1,
          orderBy: { recordedAt: 'desc' },
        },
        pestAssessments: {
          take: 5,
          orderBy: { calculatedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      farms,
      totalAcreage: farms.reduce((sum, f) => sum + f.totalAcreage, 0),
    });
  } catch (error) {
    console.error('Get farms error:', error);
    res.status(500).json({ success: false, error: 'Error fetching farms', details: (error as Error).message });
  }
}

export async function createFarm(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const {
      name,
      location,
      totalAcreage = 5.0,
      soilType = 'Black Cotton Soil',
      irrigationType = 'Drip Irrigation',
      latitude = 9.17,
      longitude = 77.87,
      notes,
    } = req.body;

    if (!name || !location) {
      res.status(400).json({ success: false, error: 'Farm name and location are required' });
      return;
    }

    const farm = await prisma.farm.create({
      data: {
        userId: req.user.id,
        name,
        location,
        totalAcreage: parseFloat(totalAcreage.toString()),
        soilType,
        irrigationType,
        latitude: parseFloat(latitude.toString()),
        longitude: parseFloat(longitude.toString()),
        notes,
      },
      include: {
        crops: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Farm created successfully',
      farm,
    });
  } catch (error) {
    console.error('Create farm error:', error);
    res.status(500).json({ success: false, error: 'Error creating farm', details: (error as Error).message });
  }
}

export async function getFarmById(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const farm = await prisma.farm.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      include: {
        crops: {
          include: {
            scans: {
              take: 5,
              orderBy: { createdAt: 'desc' },
            },
          },
        },
        weatherRecords: {
          take: 7,
          orderBy: { recordedAt: 'desc' },
        },
        pestAssessments: {
          orderBy: { calculatedAt: 'desc' },
        },
      },
    });

    if (!farm) {
      res.status(404).json({ success: false, error: 'Farm not found' });
      return;
    }

    res.json({ success: true, farm });
  } catch (error) {
    console.error('Get farm error:', error);
    res.status(500).json({ success: false, error: 'Error fetching farm details' });
  }
}

export async function updateFarm(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { name, location, totalAcreage, soilType, irrigationType, notes } = req.body;

    const farm = await prisma.farm.updateMany({
      where: { id, userId: req.user.id },
      data: {
        name: name !== undefined ? name : undefined,
        location: location !== undefined ? location : undefined,
        totalAcreage: totalAcreage !== undefined ? parseFloat(totalAcreage.toString()) : undefined,
        soilType: soilType !== undefined ? soilType : undefined,
        irrigationType: irrigationType !== undefined ? irrigationType : undefined,
        notes: notes !== undefined ? notes : undefined,
      },
    });

    if (farm.count === 0) {
      res.status(404).json({ success: false, error: 'Farm not found or unauthorized' });
      return;
    }

    const updated = await prisma.farm.findUnique({
      where: { id },
      include: { crops: true },
    });

    res.json({ success: true, message: 'Farm updated successfully', farm: updated });
  } catch (error) {
    console.error('Update farm error:', error);
    res.status(500).json({ success: false, error: 'Error updating farm' });
  }
}

export async function deleteFarm(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const deleted = await prisma.farm.deleteMany({
      where: { id, userId: req.user.id },
    });

    if (deleted.count === 0) {
      res.status(404).json({ success: false, error: 'Farm not found or unauthorized' });
      return;
    }

    res.json({ success: true, message: 'Farm deleted successfully' });
  } catch (error) {
    console.error('Delete farm error:', error);
    res.status(500).json({ success: false, error: 'Error deleting farm' });
  }
}
