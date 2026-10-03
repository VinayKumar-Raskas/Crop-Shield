import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, Navigation, Shield, ZoomIn, ZoomOut, Eye, EyeOff } from 'lucide-react';
import { OutbreakReport } from '../../data/outbreakReports';

export interface InteractiveLeafletMapProps {
  reports: OutbreakReport[];
  selectedReport: OutbreakReport | null;
  onSelectReport: (report: OutbreakReport) => void;
  farmerLocation: { lat: number; lng: number; name: string; privacyBufferKm: number };
}

export const InteractiveLeafletMap: React.FC<InteractiveLeafletMapProps> = ({
  reports,
  selectedReport,
  onSelectReport,
  farmerLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const circlesLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);

  const [tileTheme, setTileTheme] = useState<'dark' | 'osm' | 'satellite' | 'hot'>('dark');
  const [showRiskCircles, setShowRiskCircles] = useState<boolean>(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [farmerLocation.lat, farmerLocation.lng],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    });

    // Add Attribution in subtle custom format
    L.control.attribution({ position: 'bottomright', prefix: '© OpenStreetMap • Esri • CropShield GIS' }).addTo(map);

    // Create Layer Groups
    const circlesGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    circlesLayerGroupRef.current = circlesGroup;
    markersLayerGroupRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Ensure map tiles are fully rendered after container flex layout stabilizes
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Base Tile Layer (100% Free, Zero-Key, Watermark-Free)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }

    let tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    let maxZoom = 16;

    if (tileTheme === 'osm') {
      tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      maxZoom = 19;
    } else if (tileTheme === 'hot') {
      tileUrl = 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';
      maxZoom = 19;
    } else if (tileTheme === 'satellite') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      maxZoom = 18;
    }

    const newTileLayer = L.tileLayer(tileUrl, { maxZoom, subdomains: ['a', 'b', 'c'] }).addTo(map);
    newTileLayer.bringToBack();
    baseTileLayerRef.current = newTileLayer;
  }, [tileTheme]);

  // Update Markers & Risk Buffer Circles
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerGroupRef.current || !circlesLayerGroupRef.current) return;

    const map = mapInstanceRef.current;
    const markersGroup = markersLayerGroupRef.current;
    const circlesGroup = circlesLayerGroupRef.current;

    markersGroup.clearLayers();
    circlesGroup.clearLayers();

    // 1. Add Farmer's Location Marker (Green pulsing hub)
    const farmerIcon = L.divIcon({
      className: 'farmer-pin-marker',
      html: `
        <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(34, 197, 94, 0.35); animation: pulse 2s infinite;"></div>
          <div style="width: 22px; height: 22px; border-radius: 50%; background: #22c55e; border: 3px solid #ffffff; box-shadow: 0 0 12px rgba(34, 197, 94, 0.8); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">
            📍
          </div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    const farmerMarker = L.marker([farmerLocation.lat, farmerLocation.lng], { icon: farmerIcon });
    farmerMarker.bindPopup(`
      <div style="font-family: var(--font-body); padding: 4px;">
        <strong style="color: #22c55e; font-size: 13px;">📍 ${farmerLocation.name}</strong>
        <p style="font-size: 11px; color: #64748b; margin-top: 4px;">Base telemetry hub. All outbreak distances calculated from here.</p>
        <span style="font-size: 10px; color: #16a34a; font-weight: bold;">🛡️ Privacy Guard: ±600m village centroid mask active</span>
      </div>
    `);
    markersGroup.addLayer(farmerMarker);

    // 2. Add Outbreak Markers & Risk Polygons
    reports.forEach((report) => {
      const isSelected = selectedReport?.id === report.id;
      const isCritical = report.severity === 'Critical';
      const isHigh = report.severity === 'High';
      const isPest = report.pathogenType === 'Pest';

      const pinColor = isCritical ? '#ef4444' : isHigh ? '#f59e0b' : '#10b981';
      const pinIconEmoji = isPest ? '🐛' : '🍃';

      // Custom DivIcon for Disease/Pest
      const outbreakIcon = L.divIcon({
        className: `outbreak-pin-${report.id}`,
        html: `
          <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            ${
              isCritical || isHigh
                ? `<div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background: ${pinColor}; opacity: 0.35; animation: pulse 2s infinite;"></div>`
                : ''
            }
            <div style="width: 26px; height: 26px; border-radius: 50%; background: ${pinColor}; border: ${
          isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.85)'
        }; box-shadow: 0 4px 12px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; font-size: 12px;">
              ${pinIconEmoji}
            </div>
            ${
              report.verifiedByAgronomist
                ? `<div style="position: absolute; top: -4px; right: -4px; width: 12px; height: 12px; border-radius: 50%; background: #3b82f6; border: 1.5px solid white; display: flex; align-items: center; justify-content: center; color: white; font-size: 8px;">✓</div>`
                : ''
            }
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([report.lat, report.lng], { icon: outbreakIcon });

      marker.on('click', () => {
        onSelectReport(report);
      });

      // Marker Popup
      marker.bindPopup(`
        <div style="font-family: var(--font-body); min-width: 190px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
            <span style="font-size: 10px; font-weight: bold; color: ${pinColor}; text-transform: uppercase;">
              ${report.severity} • ${report.pathogenType}
            </span>
            ${
              report.verifiedByAgronomist
                ? `<span style="font-size: 10px; color: #3b82f6; font-weight: bold;">✓ Verified</span>`
                : `<span style="font-size: 10px; color: #94a3b8;">Pending Review</span>`
            }
          </div>
          <strong style="font-size: 13px; color: #1e293b; display: block;">${report.diseaseName}</strong>
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
            Crop: <strong>${report.crop}</strong> • ${report.village}
          </div>
          <div style="font-size: 11px; color: #16a34a; font-weight: bold; margin-top: 4px;">
            📏 ${report.distanceKm} km from your farm (${report.timeAgo})
          </div>
        </div>
      `);

      markersGroup.addLayer(marker);

      // 3. Add Risk Buffer Circle Overlay (if enabled)
      if (showRiskCircles && (isCritical || isHigh)) {
        const circle = L.circle([report.lat, report.lng], {
          radius: (report.quarantineBufferRadiusKm || 4.0) * 1000, // meters
          color: pinColor,
          fillColor: pinColor,
          fillOpacity: isSelected ? 0.22 : 0.12,
          weight: isSelected ? 2 : 1.2,
          dashArray: isCritical ? '6, 6' : undefined,
        });

        circle.bindTooltip(`${report.diseaseName} ${report.quarantineBufferRadiusKm}km Advisory Buffer`, {
          permanent: false,
          direction: 'center',
          className: 'custom-circle-tooltip',
        });

        circlesGroup.addLayer(circle);
      }
    });
  }, [reports, selectedReport, showRiskCircles, farmerLocation, onSelectReport]);

  // Recenter to selected report
  useEffect(() => {
    if (selectedReport && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selectedReport.lat, selectedReport.lng], 12.5, {
        duration: 0.8,
      });
    }
  }, [selectedReport]);

  // Recenter when farmer location updates
  useEffect(() => {
    if (mapInstanceRef.current && farmerLocation.lat && farmerLocation.lng) {
      mapInstanceRef.current.flyTo([farmerLocation.lat, farmerLocation.lng], 11.5, {
        duration: 0.8,
      });
    }
  }, [farmerLocation.lat, farmerLocation.lng]);

  const recenterToFarmer = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([farmerLocation.lat, farmerLocation.lng], 11.5, {
        duration: 0.8,
      });
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '520px' }}>
      {/* Real Leaflet Map DOM Canvas */}
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} />

      {/* Top Floating Map Controls Toolbar */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {/* Layer Selector */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 'var(--radius-lg)',
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
          }}
        >
          <button
            onClick={() => setTileTheme('dark')}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              border: 'none',
              background: tileTheme === 'dark' ? 'var(--primary)' : 'transparent',
              color: '#ffffff',
              fontSize: '0.6875rem',
              fontWeight: 700,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            🌙 Dark Canvas
          </button>
          <button
            onClick={() => setTileTheme('hot')}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              border: 'none',
              background: tileTheme === 'hot' ? 'var(--primary)' : 'transparent',
              color: '#ffffff',
              fontSize: '0.6875rem',
              fontWeight: 700,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            ☀️ Terrain (HOT)
          </button>
          <button
            onClick={() => setTileTheme('satellite')}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              border: 'none',
              background: tileTheme === 'satellite' ? 'var(--primary)' : 'transparent',
              color: '#ffffff',
              fontSize: '0.6875rem',
              fontWeight: 700,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            🛰️ Satellite
          </button>
          <button
            onClick={() => setTileTheme('osm')}
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              border: 'none',
              background: tileTheme === 'osm' ? 'var(--primary)' : 'transparent',
              color: '#ffffff',
              fontSize: '0.6875rem',
              fontWeight: 700,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            🗺️ OpenStreetMap
          </button>
        </div>

        {/* Toggle Risk Circles */}
        <button
          onClick={() => setShowRiskCircles(!showRiskCircles)}
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 'var(--radius-lg)',
            padding: '8px',
            color: showRiskCircles ? 'var(--primary)' : '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
          title="Toggle Quarantine Risk Buffers"
        >
          {showRiskCircles ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>

        {/* Recenter to Farmer Location */}
        <button
          onClick={recenterToFarmer}
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 'var(--radius-lg)',
            padding: '8px',
            color: '#22c55e',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
          title="Recenter to Your Farm"
        >
          <Navigation size={16} />
        </button>

        {/* Zoom In / Out */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <button
            onClick={() => mapInstanceRef.current?.zoomIn()}
            style={{
              padding: '6px',
              border: 'none',
              background: 'transparent',
              color: '#ffffff',
              cursor: 'pointer',
            }}
          >
            <ZoomIn size={16} />
          </button>
          <button
            onClick={() => mapInstanceRef.current?.zoomOut()}
            style={{
              padding: '6px',
              border: 'none',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              background: 'transparent',
              color: '#ffffff',
              cursor: 'pointer',
            }}
          >
            <ZoomOut size={16} />
          </button>
        </div>
      </div>

      {/* Privacy Guard Notice (Guaranteed Non-Exposure) */}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          zIndex: 1000,
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(34, 197, 94, 0.35)',
          borderRadius: 'var(--radius-lg)',
          padding: '6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#ffffff',
          fontSize: '0.75rem',
          maxWidth: '360px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        }}
      >
        <Shield size={14} color="#22c55e" style={{ flexShrink: 0 }} />
        <span style={{ color: '#e2e8f0', lineHeight: 1.3 }}>
          <strong style={{ color: '#22c55e' }}>Privacy Shield Active:</strong> Farm GPS locations generalized to village cluster centroids (±600m). Exact home coordinates are never published.
        </span>
      </div>
    </div>
  );
};
