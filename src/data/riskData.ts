export interface WeatherData {
  temp: number;
  tempFeelsLike: number;
  humidity: number;
  condition: string;
  rainProbability: number;
  windSpeed: number;
  windDirection: string;
  uvIndex: number;
  dewPoint: number;
  forecastDay: {
    day: string;
    tempMax: number;
    tempMin: number;
    humidity: number;
    pestRiskScore: number;
    riskLevel: 'Safe' | 'Moderate' | 'High' | 'Critical';
    rainChance: number;
    condition: string;
  }[];
  locationName?: string;
}

export interface ShapFactor {
  id: string;
  name: string;
  value: string;
  impactScore: number; // percentage points added or reduced
  impactType: 'positive' | 'negative';
  category: 'High' | 'Medium' | 'Low';
  farmerExplanation: string;
  technicalDetails: string;
}

export interface FarmOverviewMetrics {
  cropHealthScore: number;
  cropHealthStatus: string;
  pestRiskScore: number;
  pestRiskLevel: 'Safe' | 'Moderate' | 'High' | 'Critical';
  temperature: number;
  humidity: number;
  nearbyOutbreaksCount: number;
  locationName: string;
  lastUpdated: string;
  shapFactors: ShapFactor[];
  sprayAdvisory: {
    isSafeToSpray: boolean;
    status: 'Optimal' | 'Caution' | 'Unsafe';
    recommendedWindow: string;
    reason: string;
    windStatus: string;
    rainStatus: string;
  };
}

export const TODAYS_RISK_DATA: FarmOverviewMetrics = {
  cropHealthScore: 94,
  cropHealthStatus: 'Healthy',
  pestRiskScore: 73,
  pestRiskLevel: 'High',
  temperature: 34,
  humidity: 78,
  nearbyOutbreaksCount: 3,
  locationName: 'Your Farm',
  lastUpdated: '10 minutes ago (Live Satellite + Weather Telemetry)',
  shapFactors: [
    {
      id: 'temp',
      name: 'Ambient Temperature',
      value: '34°C (Above seasonal average)',
      impactScore: 18.4,
      impactType: 'positive',
      category: 'High',
      farmerExplanation: 'Hot weather accelerates pest egg hatching and breeding cycle.',
      technicalDetails: 'Thermal unit accumulation of 28.5 GDD/day accelerates Bemisia tabaci lifecycle by 35%.',
    },
    {
      id: 'humidity',
      name: 'Relative Humidity',
      value: '78% (High morning moisture)',
      impactScore: 14.2,
      impactType: 'positive',
      category: 'Medium',
      farmerExplanation: 'Damp air creates ideal breeding ground for fungus and whiteflies.',
      technicalDetails: 'Vapor pressure deficit (VPD) below 0.8 kPa triggers fungal spore germination.',
    },
    {
      id: 'leaf_wetness',
      name: 'Leaf Wetness Duration',
      value: '6.8 Hours (Heavy dew)',
      impactScore: 12.3,
      impactType: 'positive',
      category: 'High',
      farmerExplanation: 'Wet leaves allow fungal spores to penetrate into leaf skin.',
      technicalDetails: 'Extended free moisture period exceeding 6h threshold for Phytophthora and Xanthomonas.',
    },
    {
      id: 'dry_days',
      name: 'Consecutive Dry Days',
      value: '4 Days (No rain wash-off)',
      impactScore: 9.1,
      impactType: 'positive',
      category: 'High',
      farmerExplanation: 'Lack of rain means pests are not naturally washed off the leaves.',
      technicalDetails: 'Absence of physical droplet impact allows uninterrupted nymph colony expansion.',
    },
    {
      id: 'wind_speed',
      name: 'Wind Dispersion Speed',
      value: '14 km/h (Moderate breeze)',
      impactScore: -4.0,
      impactType: 'negative',
      category: 'Low',
      farmerExplanation: 'Steady breeze helps aerate crop canopy and reduces spore settling.',
      technicalDetails: 'Turbulent boundary layer dispersion reduces localized spore concentration density.',
    },
  ],
  sprayAdvisory: {
    isSafeToSpray: true,
    status: 'Optimal',
    recommendedWindow: 'Tomorrow 06:00 AM – 08:30 AM',
    reason: 'Wind speed remains calm below 8 km/h and zero rain forecasted for next 16 hours.',
    windStatus: 'Wind < 8 km/h (Calm — Minimal drift)',
    rainStatus: '0% Rain probability in next 16 hours',
  },
};

export const WEATHER_FORECAST: WeatherData = {
  temp: 34,
  tempFeelsLike: 37,
  humidity: 78,
  condition: 'Partly Cloudy & Humid',
  rainProbability: 15,
  windSpeed: 14,
  windDirection: 'SW (220°)',
  uvIndex: 8,
  dewPoint: 24,
  forecastDay: [
    { day: 'Today (Thu)', tempMax: 34, tempMin: 23, humidity: 78, pestRiskScore: 73, riskLevel: 'High', rainChance: 15, condition: 'Partly Cloudy' },
    { day: 'Fri', tempMax: 35, tempMin: 24, humidity: 75, pestRiskScore: 78, riskLevel: 'High', rainChance: 10, condition: 'Hot & Sunny' },
    { day: 'Sat', tempMax: 33, tempMin: 23, humidity: 82, pestRiskScore: 82, riskLevel: 'Critical', rainChance: 40, condition: 'Isolated Showers' },
    { day: 'Sun', tempMax: 31, tempMin: 22, humidity: 85, pestRiskScore: 68, riskLevel: 'Moderate', rainChance: 65, condition: 'Rain & Thunder' },
    { day: 'Mon', tempMax: 30, tempMin: 21, humidity: 79, pestRiskScore: 52, riskLevel: 'Moderate', rainChance: 30, condition: 'Scattered Clouds' },
    { day: 'Tue', tempMax: 32, tempMin: 22, humidity: 70, pestRiskScore: 42, riskLevel: 'Safe', rainChance: 10, condition: 'Clear Sky' },
    { day: 'Wed', tempMax: 33, tempMin: 23, humidity: 68, pestRiskScore: 38, riskLevel: 'Safe', rainChance: 5, condition: 'Sunny' },
  ],
};
