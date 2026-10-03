/**
 * CropShield Location Service
 *
 * Centralises all location state and geocoding for the application.
 * - Stores the active location in localStorage
 * - Geocodes text addresses to lat/lon via Open-Meteo Geocoding API (free, no key)
 * - Provides a singleton `locationService` used by weather, risk, and map services
 */

export interface ResolvedLocation {
  name: string;
  lat: number;
  lon: number;
}

const STORAGE_KEY = 'cropshield_location';

// Generic geographic centre of India — used only when no user location exists at all
const DEFAULT_LOCATION: ResolvedLocation = {
  name: 'Your Farm',
  lat: 20.5937,
  lon: 78.9629,
};

async function geocodeAddress(query: string): Promise<ResolvedLocation | null> {
  try {
    const url =
      'https://geocoding-api.open-meteo.com/v1/search?name=' +
      encodeURIComponent(query) +
      '&count=1&language=en&format=json';
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const r = data.results?.[0];
    if (!r) return null;
    const parts = [r.name, r.admin1, r.country].filter(Boolean);
    return { name: parts.join(', '), lat: r.latitude, lon: r.longitude };
  } catch {
    return null;
  }
}

class LocationService {
  private _location: ResolvedLocation;
  private _listeners: Array<(loc: ResolvedLocation) => void> = [];

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this._location = JSON.parse(saved);
        return;
      } catch {
        /* ignore */
      }
    }
    this._location = { ...DEFAULT_LOCATION };
  }

  get current(): ResolvedLocation {
    return this._location;
  }
  get name(): string {
    return this._location.name;
  }
  get lat(): number {
    return this._location.lat;
  }
  get lon(): number {
    return this._location.lon;
  }

  /**
   * Called when user.location changes in AuthContext.
   * Geocodes asynchronously in the background.
   */
  setFromUserProfile(locationString: string | undefined): void {
    if (!locationString) return;
    // Skip if we already have this location name resolved
    if (locationString === this._location.name) return;
    // Update name immediately so UI reflects selection
    this._persist({ ...this._location, name: locationString });
    // Resolve coordinates in background
    geocodeAddress(locationString).then((resolved) => {
      if (resolved) this._persist(resolved);
    });
  }

  /**
   * Used by LocationPicker: geocodes and saves, returns resolved location.
   */
  async setLocation(nameOrQuery: string): Promise<ResolvedLocation> {
    const resolved = await geocodeAddress(nameOrQuery);
    const loc = resolved ?? { ...this._location, name: nameOrQuery };
    this._persist(loc);
    return loc;
  }

  /** Set exact GPS coordinates */
  setCoordinates(lat: number, lon: number, name?: string): void {
    this._persist({ name: name ?? this._location.name, lat, lon });
  }

  subscribe(listener: (loc: ResolvedLocation) => void): () => void {
    this._listeners.push(listener);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== listener);
    };
  }

  private _persist(loc: ResolvedLocation): void {
    this._location = loc;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
    } catch {
      /* ignore quota errors */
    }
    this._listeners.forEach((l) => l(loc));
  }
}

export const locationService = new LocationService();
