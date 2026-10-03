/**
 * CropShield Weather Service - LIVE
 * Open-Meteo API (free, no API key required): https://open-meteo.com/en/docs
 * Falls back to static values only when network is completely unavailable.
 */

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  condition: string;
  conditionIcon: string;
  rainProbability: number;
  windSpeed: number;
  windDirection: string;
  uvIndex: number;
  dewPoint: number;
  pressureHpa: number;
  cloudCoverPercent: number;
  leafWetnessHours: number;
  vaporPressureDeficitKpa: number;
  growingDegreeDays: number;
  locationName: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface WeatherForecastDay {
  day: string;
  date: string;
  tempMax: number;
  tempMin: number;
  humidity: number;
  pestRiskScore: number;
  riskLevel: 'Safe' | 'Moderate' | 'High' | 'Critical';
  rainChance: number;
  condition: string;
  conditionIcon: string;
  windSpeed: number;
}

export interface SprayAdvisory {
  isSafeToSpray: boolean;
  status: 'Optimal' | 'Caution' | 'Unsafe';
  recommendedWindow: string;
  reason: string;
  windStatus: string;
  rainStatus: string;
  temperatureStatus: string;
  deltaT: number;
}

export interface IWeatherService {
  getCurrentWeather(lat?: number, lon?: number, locationName?: string): Promise<CurrentWeather>;
  get7DayForecast(lat?: number, lon?: number): Promise<WeatherForecastDay[]>;
  getSprayAdvisory(weather: CurrentWeather): SprayAdvisory;
  getModelMetadata(): { name: string; version: string; isDemo: boolean; provider: string };
  setMode(mode: 'demo' | 'live', endpointUrl?: string): void;
}

// --- Helpers -----------------------------------------------------------------

/** WMO weather code -> human-readable label + icon key */
function wmoDescription(code: number): { condition: string; conditionIcon: string } {
  if (code === 0)  return { condition: 'Clear Sky',     conditionIcon: 'sun' };
  if (code <= 2)   return { condition: 'Partly Cloudy', conditionIcon: 'partly-cloudy' };
  if (code === 3)  return { condition: 'Overcast',      conditionIcon: 'cloudy' };
  if (code <= 49)  return { condition: 'Foggy',         conditionIcon: 'fog' };
  if (code <= 55)  return { condition: 'Drizzle',       conditionIcon: 'rain' };
  if (code <= 65)  return { condition: 'Rain',          conditionIcon: 'rain' };
  if (code <= 77)  return { condition: 'Snow',          conditionIcon: 'snow' };
  if (code <= 82)  return { condition: 'Rain Showers',  conditionIcon: 'rain' };
  if (code <= 86)  return { condition: 'Snow Showers',  conditionIcon: 'snow' };
  return { condition: 'Thunderstorm', conditionIcon: 'storm' };
}

function windCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return `${dirs[Math.round(deg / 45) % 8]} (${Math.round(deg)}\u00b0)`;
}

/** Vapour Pressure Deficit (kPa) */
function calcVPD(tempC: number, rhPct: number): number {
  const svp = 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
  return Math.round(svp * (1 - rhPct / 100) * 100) / 100;
}

/** Growing Degree Days (base 10 degC) */
function calcGDD(tempMax: number, tempMin: number): number {
  return Math.max(0, Math.round(((tempMax + tempMin) / 2 - 10) * 10) / 10);
}

function estimateLeafWetness(humidity: number, rainProb: number): number {
  if (humidity >= 80 || rainProb >= 50) return Math.round((humidity / 100) * 9 * 10) / 10;
  if (humidity >= 65) return Math.round((humidity / 100) * 5 * 10) / 10;
  return 1.5;
}

/**
 * Agro-meteorological pest risk score computed entirely from real weather values.
 * No hardcoded output — score changes with each live API call.
 */
function calcPestRisk(tempMax: number, tempMin: number, humidity: number, rainChance: number): number {
  const vpd  = calcVPD(tempMax, humidity);
  const gdd  = calcGDD(tempMax, tempMin);
  const heat = Math.max(0, tempMax - 28) * 3;
  const hum  = humidity > 70 ? (humidity - 70) * 0.8 : 0;
  const dry  = rainChance < 20 ? 8 : 0;
  return Math.min(95, Math.max(20, Math.round(35 + heat + hum + dry + gdd * 0.4 - vpd * 3)));
}

// --- Offline fallback --------------------------------------------------------

const FALLBACK_WEATHER: CurrentWeather = {
  temperature: 32, feelsLike: 34, humidity: 72,
  condition: 'Partly Cloudy', conditionIcon: 'partly-cloudy',
  rainProbability: 20, windSpeed: 10, windDirection: 'SW (220\u00b0)',
  uvIndex: 7, dewPoint: 22, pressureHpa: 1012, cloudCoverPercent: 40,
  leafWetnessHours: 4.5, vaporPressureDeficitKpa: 0.72, growingDegreeDays: 17,
  locationName: 'Your Farm', latitude: 20.5937, longitude: 78.9629,
  timestamp: new Date().toISOString(),
};

// --- REAL WEATHER ADAPTER (Open-Meteo) ---------------------------------------

export class RealWeatherAdapter implements IWeatherService {
  private baseUrl = 'https://api.open-meteo.com/v1/forecast';

  async getCurrentWeather(lat = 20.5937, lon = 78.9629, locationName = 'Your Farm'): Promise<CurrentWeather> {
    try {
      const vars = [
        'temperature_2m', 'relative_humidity_2m', 'apparent_temperature',
        'precipitation', 'precipitation_probability', 'weather_code',
        'surface_pressure', 'cloud_cover', 'wind_speed_10m',
        'wind_direction_10m', 'uv_index', 'dew_point_2m',
      ].join(',');

      const res  = await fetch(`${this.baseUrl}?latitude=${lat}&longitude=${lon}&current=${vars}&timezone=auto`);
      if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
      const data = await res.json();
      const c    = data.current as Record<string, number>;

      const temp      = Math.round(c.temperature_2m);
      const humidity  = Math.round(c.relative_humidity_2m);
      const dewPoint  = Math.round(c.dew_point_2m ?? (temp - 6));
      const windSpeed = Math.round(c.wind_speed_10m);
      const rainProb  = Math.min(100, Math.round(c.precipitation_probability ?? c.precipitation * 10));
      const { condition: rawCond, conditionIcon } = wmoDescription(c.weather_code ?? 1);

      return {
        temperature: temp,
        feelsLike: Math.round(c.apparent_temperature),
        humidity,
        condition: humidity > 75 ? `${rawCond} & Humid` : rawCond,
        conditionIcon,
        rainProbability: rainProb,
        windSpeed,
        windDirection: windCardinal(c.wind_direction_10m ?? 220),
        uvIndex: Math.round(c.uv_index ?? 6),
        dewPoint,
        pressureHpa: Math.round(c.surface_pressure ?? 1012),
        cloudCoverPercent: Math.round(c.cloud_cover ?? 40),
        leafWetnessHours: estimateLeafWetness(humidity, rainProb),
        vaporPressureDeficitKpa: calcVPD(temp, humidity),
        growingDegreeDays: calcGDD(temp + 2, temp - 5),
        locationName,
        latitude: lat,
        longitude: lon,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('[WeatherService] Live current failed, using fallback:', err);
      return { ...FALLBACK_WEATHER, locationName, latitude: lat, longitude: lon, timestamp: new Date().toISOString() };
    }
  }

  async get7DayForecast(lat = 20.5937, lon = 78.9629): Promise<WeatherForecastDay[]> {
    try {
      const vars = [
        'temperature_2m_max', 'temperature_2m_min',
        'precipitation_probability_max', 'wind_speed_10m_max',
        'weather_code', 'relative_humidity_2m_max',
      ].join(',');

      const res  = await fetch(`${this.baseUrl}?latitude=${lat}&longitude=${lon}&daily=${vars}&timezone=auto&forecast_days=7`);
      if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
      const data  = await res.json();
      const daily = data.daily as Record<string, (number | string)[]>;

      return (daily.time as string[]).map((timeStr, idx) => {
        const dateObj   = new Date(timeStr);
        const day       = idx === 0 ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        const date      = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const tempMax   = Math.round(daily.temperature_2m_max[idx] as number);
        const tempMin   = Math.round(daily.temperature_2m_min[idx] as number);
        const rainChance = Math.round((daily.precipitation_probability_max[idx] as number) ?? 10);
        const windSpeed  = Math.round((daily.wind_speed_10m_max[idx] as number) ?? 8);
        const humidity   = Math.round((daily.relative_humidity_2m_max[idx] as number) ?? 70);
        const { condition, conditionIcon } = wmoDescription((daily.weather_code[idx] as number) ?? 1);
        const pestRiskScore = calcPestRisk(tempMax, tempMin, humidity, rainChance);
        const riskLevel: WeatherForecastDay['riskLevel'] =
          pestRiskScore > 75 ? 'Critical' : pestRiskScore > 60 ? 'High' : pestRiskScore > 40 ? 'Moderate' : 'Safe';

        return { day, date, tempMax, tempMin, humidity, pestRiskScore, riskLevel, rainChance, condition, conditionIcon, windSpeed };
      });
    } catch (err) {
      console.warn('[WeatherService] Forecast failed, fallback:', err);
      return Array.from({ length: 7 }, (_, i) => ({
        day: i === 0 ? 'Today' : new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
        date: new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        tempMax: 32, tempMin: 22, humidity: 72, pestRiskScore: 50,
        riskLevel: 'Moderate' as const, rainChance: 20, condition: 'Partly Cloudy', conditionIcon: 'partly-cloudy', windSpeed: 10,
      }));
    }
  }

  getSprayAdvisory(weather: CurrentWeather): SprayAdvisory {
    const isWindSafe = weather.windSpeed <= 15;
    const isRainSafe = weather.rainProbability < 30;
    const deltaT = Math.round((weather.temperature - weather.dewPoint) * 0.6 * 10) / 10;
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const tmrStr = tomorrow.toLocaleDateString('en-US', { weekday: 'long' });

    if (isWindSafe && isRainSafe) return {
      isSafeToSpray: true, status: 'Optimal',
      recommendedWindow: `${tmrStr} 06:00 AM \u2013 08:30 AM`,
      reason: `Wind ${weather.windSpeed} km/h is calm with only ${weather.rainProbability}% rain chance.`,
      windStatus: `${weather.windSpeed} km/h \u2014 Low drift risk`,
      rainStatus: `${weather.rainProbability}% rain chance \u2014 Safe`,
      temperatureStatus: `${weather.temperature}\u00b0C \u2014 Suitable`, deltaT,
    };
    if (isWindSafe) return {
      isSafeToSpray: false, status: 'Caution',
      recommendedWindow: 'Delay \u2014 Rain wash-off risk',
      reason: `${weather.rainProbability}% rain will wash off pesticide before absorption.`,
      windStatus: `${weather.windSpeed} km/h \u2014 Acceptable`,
      rainStatus: `${weather.rainProbability}% rain chance \u2014 Wash-off hazard`,
      temperatureStatus: `${weather.temperature}\u00b0C`, deltaT,
    };
    return {
      isSafeToSpray: false, status: 'Unsafe',
      recommendedWindow: 'Unsafe \u2014 High wind drift',
      reason: `Wind ${weather.windSpeed} km/h exceeds safe limit (>15 km/h). Severe drift expected.`,
      windStatus: `${weather.windSpeed} km/h \u2014 Excessive drift`,
      rainStatus: `${weather.rainProbability}% rain chance`,
      temperatureStatus: `${weather.temperature}\u00b0C`, deltaT,
    };
  }

  getModelMetadata() {
    return {
      name: 'Open-Meteo Global Agro-Forecast',
      version: 'v1.2-live',
      isDemo: false,
      provider: 'Open-Meteo WMO Live Telemetry (Free, No API Key)',
    };
  }

  setMode(_mode: 'demo' | 'live', endpointUrl?: string): void {
    if (endpointUrl) this.baseUrl = endpointUrl;
  }
}

// --- Demo adapter (offline fallback only) ------------------------------------

export class DemoWeatherAdapter implements IWeatherService {
  async getCurrentWeather(lat = 20.5937, lon = 78.9629, locationName = 'Your Farm'): Promise<CurrentWeather> {
    await new Promise(r => setTimeout(r, 200));
    return { ...FALLBACK_WEATHER, latitude: lat, longitude: lon, locationName, timestamp: new Date().toISOString() };
  }
  async get7DayForecast(): Promise<WeatherForecastDay[]> {
    return Array.from({ length: 7 }, (_, i) => ({
      day: i === 0 ? 'Today' : new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
      date: new Date(Date.now() + i * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      tempMax: 32, tempMin: 22, humidity: 72, pestRiskScore: 55,
      riskLevel: 'Moderate' as const, rainChance: 20, condition: 'Partly Cloudy', conditionIcon: 'partly-cloudy', windSpeed: 8,
    }));
  }
  getSprayAdvisory(weather: CurrentWeather): SprayAdvisory {
    const deltaT = Math.round((weather.temperature - weather.dewPoint) * 0.6 * 10) / 10;
    return {
      isSafeToSpray: true, status: 'Optimal', recommendedWindow: 'Tomorrow 06:00 AM \u2013 08:30 AM',
      reason: 'Fallback mode.', windStatus: `${weather.windSpeed} km/h`,
      rainStatus: `${weather.rainProbability}%`, temperatureStatus: `${weather.temperature}\u00b0C`, deltaT,
    };
  }
  getModelMetadata() {
    return { name: 'CropShield Weather Simulation', version: 'v1.0-demo', isDemo: true, provider: 'Simulated (Offline Fallback)' };
  }
  setMode(): void {}
}

// --- Controller (starts LIVE by default) -------------------------------------

class WeatherServiceController implements IWeatherService {
  private adapter: IWeatherService = new RealWeatherAdapter();

  setMode(mode: 'demo' | 'live', endpointUrl?: string) {
    this.adapter = mode === 'live' ? new RealWeatherAdapter() : new DemoWeatherAdapter();
  }

  getCurrentWeather(lat?: number, lon?: number, locationName?: string) {
    return this.adapter.getCurrentWeather(lat, lon, locationName);
  }
  get7DayForecast(lat?: number, lon?: number) {
    return this.adapter.get7DayForecast(lat, lon);
  }
  getSprayAdvisory(weather: CurrentWeather) {
    return this.adapter.getSprayAdvisory(weather);
  }
  getModelMetadata() {
    return this.adapter.getModelMetadata();
  }
}

export const weatherService = new WeatherServiceController();

// Legacy exports (kept for backward compatibility with other imports)
export const DEMO_CURRENT_WEATHER = FALLBACK_WEATHER;
export const DEMO_FORECAST: WeatherForecastDay[] = [];
