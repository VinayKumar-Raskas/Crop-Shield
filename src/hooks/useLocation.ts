/**
 * useLocation — React hook for the CropShield location service.
 *
 * Usage:
 *   const { location, setLocation, isGeocoding } = useLocation();
 *
 * On mount it seeds the service from the authenticated user's profile string.
 * All updates are written to localStorage and trigger re-renders application-wide.
 */

import { useState, useEffect, useCallback } from 'react';
import { locationService, ResolvedLocation } from '../services/locationService';
import { useAuth } from '../services/authContext';

export function useLocation() {
  const { user } = useAuth();
  const [location, setLocationState] = useState<ResolvedLocation>(
    () => locationService.current
  );
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Seed from user profile on mount / user change
  useEffect(() => {
    if (user?.location) {
      locationService.setFromUserProfile(user.location);
    }
  }, [user?.location]);

  // Subscribe to service changes
  useEffect(() => {
    const unsubscribe = locationService.subscribe((loc) => {
      setLocationState({ ...loc });
    });
    return unsubscribe;
  }, []);

  /** Update location by text query — triggers geocoding */
  const setLocation = useCallback(async (query: string): Promise<ResolvedLocation> => {
    setIsGeocoding(true);
    try {
      const resolved = await locationService.setLocation(query);
      return resolved;
    } finally {
      setIsGeocoding(false);
    }
  }, []);

  /** Update location by GPS coordinates */
  const setCoordinates = useCallback((lat: number, lon: number, name?: string) => {
    locationService.setCoordinates(lat, lon, name);
  }, []);

  return {
    location,
    setLocation,
    setCoordinates,
    isGeocoding,
    lat: location.lat,
    lon: location.lon,
    locationName: location.name,
  };
}
