-- PostgreSQL Schema Migration for CropShield AI 2026
-- Phase 2: Complete User Roles, Farms, Crops, Scans, and Notifications

-- Create Enums
CREATE TYPE "Role" AS ENUM ('FARMER', 'AGRONOMIST', 'FPO_MANAGER', 'RESEARCHER');
CREATE TYPE "CropStage" AS ENUM ('SEEDLING', 'VEGETATIVE', 'FLOWERING', 'FRUITING', 'MATURITY', 'HARVESTED');
CREATE TYPE "CropHealth" AS ENUM ('HEALTHY', 'AT_RISK', 'INFECTED');
CREATE TYPE "PathogenType" AS ENUM ('FUNGAL', 'BACTERIAL', 'VIRAL', 'PEST', 'NUTRITIONAL', 'HEALTHY');
CREATE TYPE "NotificationType" AS ENUM ('WEATHER_ALERT', 'PEST_RISK', 'SPRAY_TIMING', 'DISEASE_DETECTION', 'COMMUNITY_UPDATE', 'SYSTEM');
CREATE TYPE "NotificationPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "RiskLevel" AS ENUM ('SAFE', 'ATTENTION', 'CRITICAL');

-- Create User Table
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT UNIQUE,
    "phone" TEXT UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'FARMER',
    "avatarUrl" TEXT,
    "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
    "farmerModeEnabled" BOOLEAN NOT NULL DEFAULT false,
    "isOnboarded" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create FarmerProfile Table
CREATE TABLE "FarmerProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL UNIQUE,
    "kisanCreditCard" TEXT,
    "experienceYears" INTEGER NOT NULL DEFAULT 5,
    "education" TEXT,
    "emergencyPhone" TEXT,
    "alertChannel" TEXT NOT NULL DEFAULT 'whatsapp',
    "voiceLanguage" TEXT NOT NULL DEFAULT 'en',
    CONSTRAINT "FarmerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Farm Table
CREATE TABLE "Farm" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL DEFAULT 9.17,
    "longitude" DOUBLE PRECISION NOT NULL DEFAULT 77.87,
    "totalAcreage" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "soilType" TEXT NOT NULL DEFAULT 'Black Cotton Soil',
    "irrigationType" TEXT NOT NULL DEFAULT 'Drip Irrigation',
    "elevationMeters" DOUBLE PRECISION NOT NULL DEFAULT 120.0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Farm_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Crop Table
CREATE TABLE "Crop" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "scientificName" TEXT,
    "variety" TEXT DEFAULT 'Hybrid F1',
    "stage" "CropStage" NOT NULL DEFAULT 'VEGETATIVE',
    "healthStatus" "CropHealth" NOT NULL DEFAULT 'HEALTHY',
    "acreage" DOUBLE PRECISION NOT NULL DEFAULT 2.5,
    "plantingDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expectedHarvest" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Crop_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create ScanHistory Table
CREATE TABLE "ScanHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "cropId" TEXT,
    "imageUrl" TEXT NOT NULL,
    "leafBoundingBox" TEXT,
    "diseaseName" TEXT NOT NULL,
    "diseaseScientificName" TEXT,
    "pathogenType" "PathogenType" NOT NULL DEFAULT 'FUNGAL',
    "confidence" DOUBLE PRECISION NOT NULL,
    "severityPercent" DOUBLE PRECISION NOT NULL,
    "gradCamOverlayUrl" TEXT,
    "gradCamHeatmapData" TEXT,
    "shapFeaturesJson" TEXT,
    "symptomsJson" TEXT,
    "organicRemediesJson" TEXT,
    "chemicalTreatmentsJson" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScanHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ScanHistory_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "Crop"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Create Notification Table
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL DEFAULT 'PEST_RISK',
    "priority" "NotificationPriority" NOT NULL DEFAULT 'MEDIUM',
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "actionUrl" TEXT,
    "metadataJson" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create WeatherRecord Table
CREATE TABLE "WeatherRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "humidity" DOUBLE PRECISION NOT NULL,
    "rainfallMm" DOUBLE PRECISION NOT NULL,
    "windSpeedKmh" DOUBLE PRECISION NOT NULL,
    "pressureHpa" DOUBLE PRECISION NOT NULL,
    "uvIndex" DOUBLE PRECISION NOT NULL,
    "leafWetnessHours" DOUBLE PRECISION NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WeatherRecord_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create PestRiskAssessment Table
CREATE TABLE "PestRiskAssessment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "cropName" TEXT NOT NULL,
    "pestName" TEXT NOT NULL,
    "riskScore" DOUBLE PRECISION NOT NULL,
    "riskLevel" "RiskLevel" NOT NULL DEFAULT 'SAFE',
    "primaryDriversJson" TEXT,
    "safeSprayWindowStart" TIMESTAMP(3),
    "safeSprayWindowEnd" TIMESTAMP(3),
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PestRiskAssessment_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
