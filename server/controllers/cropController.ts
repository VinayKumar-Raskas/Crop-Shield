import { Response } from 'express';
import { prisma } from '../db';
import { AuthenticatedRequest } from '../middleware/auth';

export async function getCrops(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { farmId } = req.query;

    const crops = await prisma.crop.findMany({
      where: {
        farm: {
          userId: req.user.id,
          ...(farmId ? { id: farmId as string } : {}),
        },
      },
      include: {
        farm: {
          select: { id: true, name: true, location: true },
        },
        _count: {
          select: { scans: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, crops });
  } catch (error) {
    console.error('Get crops error:', error);
    res.status(500).json({ success: false, error: 'Error fetching crops' });
  }
}

export async function addCrop(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const {
      farmId,
      name,
      variety = 'Hybrid F1',
      stage = 'VEGETATIVE',
      healthStatus = 'HEALTHY',
      acreage = 2.0,
      plantingDate,
      notes,
    } = req.body;

    if (!name) {
      res.status(400).json({ success: false, error: 'Crop name is required' });
      return;
    }

    // Find valid farm or use user's first farm
    let targetFarmId = farmId;
    if (!targetFarmId) {
      const firstFarm = await prisma.farm.findFirst({
        where: { userId: req.user.id },
      });
      if (!firstFarm) {
        // Auto create primary farm
        const newFarm = await prisma.farm.create({
          data: {
            userId: req.user.id,
            name: `${req.user.name}'s Farm`,
            location: 'Default Farm Cluster',
          },
        });
        targetFarmId = newFarm.id;
      } else {
        targetFarmId = firstFarm.id;
      }
    } else {
      const farm = await prisma.farm.findFirst({
        where: { id: targetFarmId, userId: req.user.id },
      });
      if (!farm) {
        res.status(403).json({ success: false, error: 'Farm does not belong to this user' });
        return;
      }
    }

    const crop = await prisma.crop.create({
      data: {
        farmId: targetFarmId,
        name,
        variety,
        stage: stage.toUpperCase() as any,
        healthStatus: healthStatus.toUpperCase() as any,
        acreage: parseFloat(acreage.toString()),
        plantingDate: plantingDate ? new Date(plantingDate) : new Date(),
        notes,
      },
      include: {
        farm: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Crop added successfully',
      crop,
    });
  } catch (error) {
    console.error('Add crop error:', error);
    res.status(500).json({ success: false, error: 'Error adding crop', details: (error as Error).message });
  }
}

export async function updateCrop(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { name, variety, stage, healthStatus, acreage, notes } = req.body;

    // Verify ownership
    const cropCheck = await prisma.crop.findFirst({
      where: {
        id,
        farm: { userId: req.user.id },
      },
    });

    if (!cropCheck) {
      res.status(404).json({ success: false, error: 'Crop not found or unauthorized' });
      return;
    }

    const updated = await prisma.crop.update({
      where: { id },
      data: {
        name: name !== undefined ? name : undefined,
        variety: variety !== undefined ? variety : undefined,
        stage: stage !== undefined ? (stage.toUpperCase() as any) : undefined,
        healthStatus: healthStatus !== undefined ? (healthStatus.toUpperCase() as any) : undefined,
        acreage: acreage !== undefined ? parseFloat(acreage.toString()) : undefined,
        notes: notes !== undefined ? notes : undefined,
      },
      include: {
        farm: true,
      },
    });

    res.json({ success: true, message: 'Crop updated successfully', crop: updated });
  } catch (error) {
    console.error('Update crop error:', error);
    res.status(500).json({ success: false, error: 'Error updating crop' });
  }
}

export async function deleteCrop(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    const cropCheck = await prisma.crop.findFirst({
      where: {
        id,
        farm: { userId: req.user.id },
      },
    });

    if (!cropCheck) {
      res.status(404).json({ success: false, error: 'Crop not found or unauthorized' });
      return;
    }

    await prisma.crop.delete({ where: { id } });

    res.json({ success: true, message: 'Crop deleted successfully' });
  } catch (error) {
    console.error('Delete crop error:', error);
    res.status(500).json({ success: false, error: 'Error deleting crop' });
  }
}
