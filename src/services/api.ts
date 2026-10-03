// CropShield AI - Typed Frontend API Client

const API_BASE = (
  import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ''
    ? import.meta.env.VITE_API_URL
    : (import.meta.env.DEV ? 'http://localhost:5000' : '')
) + '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('cropshield_jwt_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMsg = `HTTP ${res.status} ${res.statusText}`;
    try {
      const json = await res.json();
      if (json.error) errorMsg = json.error;
    } catch (_) {
      // ignore
    }
    throw new Error(errorMsg);
  }
  return res.json() as Promise<T>;
}

export interface ApiUser {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: 'FARMER' | 'AGRONOMIST' | 'FPO_MANAGER' | 'RESEARCHER';
  preferredLanguage?: string;
  farmerModeEnabled?: boolean;
  isOnboarded?: boolean;
  avatarUrl?: string;
  profile?: {
    id: string;
    kisanCreditCard?: string;
    experienceYears?: number;
    education?: string;
    emergencyPhone?: string;
    alertChannel?: string;
    voiceLanguage?: string;
  };
  farms?: ApiFarm[];
  unreadNotificationsCount?: number;
  totalScansCount?: number;
}

export interface ApiFarm {
  id: string;
  userId: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  totalAcreage: number;
  soilType: string;
  irrigationType: string;
  notes?: string;
  crops: ApiCrop[];
  weatherRecords?: any[];
  pestAssessments?: any[];
}

export interface ApiCrop {
  id: string;
  farmId: string;
  name: string;
  scientificName?: string;
  variety?: string;
  stage: 'SEEDLING' | 'VEGETATIVE' | 'FLOWERING' | 'FRUITING' | 'MATURITY' | 'HARVESTED';
  healthStatus: 'HEALTHY' | 'AT_RISK' | 'INFECTED';
  acreage: number;
  plantingDate?: string;
  expectedHarvest?: string;
  notes?: string;
}

export interface ApiScan {
  id: string;
  userId: string;
  cropId?: string;
  imageUrl: string;
  leafBoundingBox?: string;
  diseaseName: string;
  diseaseScientificName?: string;
  pathogenType: 'FUNGAL' | 'BACTERIAL' | 'VIRAL' | 'PEST' | 'NUTRITIONAL' | 'HEALTHY';
  confidence: number;
  severityPercent: number;
  gradCamOverlayUrl?: string;
  gradCamHeatmapData?: string;
  shapFeatures?: { feature: string; weight: number; impact: 'positive' | 'negative' }[];
  symptoms?: string[];
  organicRemedies?: string[];
  chemicalTreatments?: string[];
  isDemo?: boolean;
  createdAt: string;
  crop?: ApiCrop;
}

export interface ApiNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'WEATHER_ALERT' | 'PEST_RISK' | 'SPRAY_TIMING' | 'DISEASE_DETECTION' | 'COMMUNITY_UPDATE' | 'SYSTEM';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface DashboardDataResponse {
  success: boolean;
  stats: {
    totalFarms: number;
    totalAcreage: number;
    totalCrops: number;
    healthyCrops: number;
    atRiskCrops: number;
    infectedCrops: number;
    farmHealthScore: number;
    totalScansRecorded: number;
    unreadAlertsCount: number;
  };
  currentWeather: {
    temperature: number;
    humidity: number;
    rainfallMm: number;
    windSpeedKmh: number;
    pressureHpa: number;
    uvIndex: number;
    leafWetnessHours: number;
  };
  todayRisk: {
    cropName: string;
    pestName: string;
    riskScore: number;
    riskLevel: 'SAFE' | 'ATTENTION' | 'CRITICAL';
    primaryDrivers: string[];
    safeSprayWindow: string;
  };
  recentScans: ApiScan[];
  unreadNotifications: ApiNotification[];
  farmsSummary: {
    id: string;
    name: string;
    location: string;
    acreage: number;
    cropsCount: number;
    soil: string;
  }[];
}

export const api = {
  auth: {
    async register(data: { name: string; email?: string; phone?: string; password: string; role?: string; location?: string }) {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; token: string; user: ApiUser }>(res);
    },

    async login(identifier: string, password: string) {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      return handleResponse<{ success: boolean; token: string; user: ApiUser }>(res);
    },

    async loginOtp(phone: string, otp: string) {
      const res = await fetch(`${API_BASE}/auth/login-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      return handleResponse<{ success: boolean; token: string; user: ApiUser }>(res);
    },

    async getMe() {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; user: ApiUser }>(res);
    },

    async updateProfile(data: Partial<ApiUser['profile']> & { name?: string; preferredLanguage?: string; farmerModeEnabled?: boolean; isOnboarded?: boolean }) {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; user: ApiUser }>(res);
    },
  },

  dashboard: {
    async getStats() {
      const res = await fetch(`${API_BASE}/dashboard`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<DashboardDataResponse>(res);
    },
  },

  farms: {
    async list() {
      const res = await fetch(`${API_BASE}/farms`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; farms: ApiFarm[]; totalAcreage: number }>(res);
    },

    async create(data: Partial<ApiFarm>) {
      const res = await fetch(`${API_BASE}/farms`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; farm: ApiFarm }>(res);
    },

    async get(id: string) {
      const res = await fetch(`${API_BASE}/farms/${id}`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; farm: ApiFarm }>(res);
    },

    async update(id: string, data: Partial<ApiFarm>) {
      const res = await fetch(`${API_BASE}/farms/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; farm: ApiFarm }>(res);
    },

    async delete(id: string) {
      const res = await fetch(`${API_BASE}/farms/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; message: string }>(res);
    },
  },

  crops: {
    async list(farmId?: string) {
      const url = farmId ? `${API_BASE}/crops?farmId=${farmId}` : `${API_BASE}/crops`;
      const res = await fetch(url, { headers: getAuthHeaders() });
      return handleResponse<{ success: boolean; crops: ApiCrop[] }>(res);
    },

    async add(data: Partial<ApiCrop> & { name: string; farmId?: string }) {
      const res = await fetch(`${API_BASE}/crops`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; crop: ApiCrop }>(res);
    },

    async update(id: string, data: Partial<ApiCrop>) {
      const res = await fetch(`${API_BASE}/crops/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; crop: ApiCrop }>(res);
    },

    async delete(id: string) {
      const res = await fetch(`${API_BASE}/crops/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; message: string }>(res);
    },
  },

  scans: {
    async list(params?: { cropId?: string; pathogenType?: string; limit?: number }) {
      const query = new URLSearchParams();
      if (params?.cropId) query.set('cropId', params.cropId);
      if (params?.pathogenType) query.set('pathogenType', params.pathogenType);
      if (params?.limit) query.set('limit', params.limit.toString());

      const res = await fetch(`${API_BASE}/scans?${query.toString()}`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; count: number; scans: ApiScan[] }>(res);
    },

    async record(data: Partial<ApiScan> & { imageUrl: string; diseaseName: string }) {
      const res = await fetch(`${API_BASE}/scans`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; scan: ApiScan }>(res);
    },

    async get(id: string) {
      const res = await fetch(`${API_BASE}/scans/${id}`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; scan: ApiScan }>(res);
    },
  },

  notifications: {
    async list() {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; unreadCount: number; notifications: ApiNotification[] }>(res);
    },

    async markRead(id: string) {
      const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; message: string }>(res);
    },

    async markAllRead() {
      const res = await fetch(`${API_BASE}/notifications/read-all`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      return handleResponse<{ success: boolean; message: string }>(res);
    },

    async create(data: { title: string; message: string; type?: string; priority?: string }) {
      const res = await fetch(`${API_BASE}/notifications`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse<{ success: boolean; notification: ApiNotification }>(res);
    },
  },

  assistant: {
    async chat(payload: {
      query: string;
      language?: string;
      farmerMode?: boolean;
      context?: any;
      history?: Array<{ sender: string; text: string }>;
    }) {
      const res = await fetch(`${API_BASE}/assistant/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      return handleResponse<{
        success: boolean;
        id: string;
        text: string;
        richCard?: any;
        suggestedNextQuestions?: string[];
        timestamp: string;
        isDemo?: boolean;
      }>(res);
    },
  },

  vision: {
    async predictDisease(payload: { image: string; cropHint?: string }) {
      const res = await fetch(`${API_BASE}/ml/predict-disease`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      return handleResponse<{
        success: boolean;
        scan_id: string;
        image_id: string;
        crop: string;
        crop_scientific_name?: string | null;
        predicted_condition: string;
        pathogen_scientific_name?: string | null;
        pathogen_type: 'FUNGAL' | 'BACTERIAL' | 'VIRAL' | 'PEST' | 'NUTRITIONAL' | 'HEALTHY' | 'UNKNOWN';
        confidence: number | null;
        severity: 'Safe' | 'Mild' | 'Moderate' | 'High' | 'Critical' | 'unknown';
        severity_percent: number | null;
        visible_symptoms: string[];
        possible_causes: string[];
        recommended_next_steps: string[];
        prevention: string[];
        organic_remedies: string[];
        chemical_guidance: string[];
        authoritative_sources: string[];
        model_name: string;
        is_demo: boolean;
        status: 'success' | 'uncertain' | 'unsupported_image' | 'error';
        has_grad_cam: boolean;
        grad_cam_notice: string;
        error?: string;
      }>(res);
    },
  },
};
