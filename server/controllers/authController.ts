import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { generateToken, AuthenticatedRequest } from '../middleware/auth';

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, phone, password, role = 'FARMER', location = 'Kovilpatti, Tamil Nadu' } = req.body;

    if (!name || (!email && !phone) || !password) {
      res.status(400).json({
        success: false,
        error: 'Name, password, and either email or phone are required.',
      });
      return;
    }

    // Check existing user
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          email ? { email } : undefined,
          phone ? { phone } : undefined,
        ].filter(Boolean) as any,
      },
    });

    if (existing) {
      res.status(409).json({
        success: false,
        error: 'An account with this email or phone already exists.',
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user with farmer profile & default farm
    const user = await prisma.user.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        passwordHash,
        role: role.toUpperCase() as any,
        isOnboarded: false,
        profile: {
          create: {
            experienceYears: 5,
            alertChannel: 'whatsapp',
            voiceLanguage: 'en',
          },
        },
        farms: {
          create: {
            name: `${name}'s Primary Farm`,
            location,
            totalAcreage: 5.0,
            soilType: 'Black Cotton Soil',
            irrigationType: 'Drip Irrigation',
          },
        },
      },
      include: {
        profile: true,
        farms: {
          include: {
            crops: true,
          },
        },
      },
    });

    const token = generateToken({
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      name: user.name,
    });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isOnboarded: user.isOnboarded,
        farms: user.farms,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error during registration',
      details: (error as Error).message,
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      res.status(400).json({
        success: false,
        error: 'Identifier (email/phone) and password are required',
      });
      return;
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
      include: {
        profile: true,
        farms: {
          include: {
            crops: true,
          },
        },
      },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials. User not found.',
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials. Password incorrect.',
      });
      return;
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      name: user.name,
    });

    res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        farmerModeEnabled: user.farmerModeEnabled,
        isOnboarded: user.isOnboarded,
        farms: user.farms,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error during login',
      details: (error as Error).message,
    });
  }
}

export async function loginWithOtp(req: Request, res: Response): Promise<void> {
  try {
    const { phone, otp } = req.body;

    if (!phone) {
      res.status(400).json({ success: false, error: 'Phone number is required' });
      return;
    }

    // For demo/dev verification, OTP '123456' or any 6-digit is valid
    if (otp && otp.length !== 6) {
      res.status(400).json({ success: false, error: 'Please enter a valid 6-digit OTP' });
      return;
    }

    let user = await prisma.user.findFirst({
      where: { phone },
      include: {
        profile: true,
        farms: {
          include: {
            crops: true,
          },
        },
      },
    });

    // If new phone user, auto-provision
    if (!user) {
      const defaultPass = await bcrypt.hash('FarmerOTP@2026', 10);
      user = await prisma.user.create({
        data: {
          name: `Farmer ${phone.slice(-4)}`,
          phone,
          passwordHash: defaultPass,
          role: 'FARMER',
          isOnboarded: true,
          profile: {
            create: {
              alertChannel: 'whatsapp',
              voiceLanguage: 'en',
            },
          },
          farms: {
            create: {
              name: `Farm ${phone.slice(-4)}`,
              location: 'Regional Ag Cluster',
              totalAcreage: 5.0,
            },
          },
        },
        include: {
          profile: true,
          farms: {
            include: {
              crops: true,
            },
          },
        },
      });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      name: user.name,
    });

    res.json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isOnboarded: user.isOnboarded,
        farms: user.farms,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('OTP login error:', error);
    res.status(500).json({
      success: false,
      error: 'Error verifying OTP',
      details: (error as Error).message,
    });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        profile: true,
        farms: {
          include: {
            crops: true,
            pestAssessments: {
              take: 5,
              orderBy: { calculatedAt: 'desc' },
            },
            weatherRecords: {
              take: 1,
              orderBy: { recordedAt: 'desc' },
            },
          },
        },
        _count: {
          select: {
            scans: true,
            notifications: {
              where: { isRead: false },
            },
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        preferredLanguage: user.preferredLanguage,
        farmerModeEnabled: user.farmerModeEnabled,
        isOnboarded: user.isOnboarded,
        profile: user.profile,
        farms: user.farms,
        unreadNotificationsCount: user._count.notifications,
        totalScansCount: user._count.scans,
      },
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, error: 'Error fetching profile' });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const {
      name,
      preferredLanguage,
      farmerModeEnabled,
      isOnboarded,
      kisanCreditCard,
      experienceYears,
      emergencyPhone,
      alertChannel,
      voiceLanguage,
    } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: name !== undefined ? name : undefined,
        preferredLanguage: preferredLanguage !== undefined ? preferredLanguage : undefined,
        farmerModeEnabled: farmerModeEnabled !== undefined ? farmerModeEnabled : undefined,
        isOnboarded: isOnboarded !== undefined ? isOnboarded : undefined,
        profile: {
          upsert: {
            create: {
              kisanCreditCard,
              experienceYears: experienceYears || 5,
              emergencyPhone,
              alertChannel: alertChannel || 'whatsapp',
              voiceLanguage: voiceLanguage || 'en',
            },
            update: {
              kisanCreditCard: kisanCreditCard !== undefined ? kisanCreditCard : undefined,
              experienceYears: experienceYears !== undefined ? experienceYears : undefined,
              emergencyPhone: emergencyPhone !== undefined ? emergencyPhone : undefined,
              alertChannel: alertChannel !== undefined ? alertChannel : undefined,
              voiceLanguage: voiceLanguage !== undefined ? voiceLanguage : undefined,
            },
          },
        },
      },
      include: {
        profile: true,
        farms: {
          include: {
            crops: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, error: 'Error updating profile' });
  }
}
