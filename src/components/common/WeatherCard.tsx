import React from 'react';
import { CloudSun, Droplets, Wind, Thermometer, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Card } from './Card';
import { Badge } from './Badge';
import { WeatherData } from '../../data/riskData';
import { useI18n } from '../../services/i18n';
import { useLocation } from '../../hooks/useLocation';

export interface WeatherCardProps {
  weather: WeatherData;
  isSafeToSpray?: boolean;
  sprayWindow?: string;
  locationName?: string;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  weather,
  isSafeToSpray = true,
  sprayWindow = 'Tomorrow 06:00 AM – 08:30 AM',
  locationName,
}) => {
  const { t, farmerMode } = useI18n();
  const { location } = useLocation();
  const displayLocation = locationName || weather.locationName || location.name || 'Your Farm';

  return (
    <Card variant="glass" padding="md" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CloudSun size={20} color="#0284c7" />
          <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>
            {t('weather_label')}
          </h4>
        </div>
        <Badge variant={isSafeToSpray ? 'safe' : 'high'} size="sm" dot>
          {isSafeToSpray ? 'Spray Safe' : 'Spray Caution'}
        </Badge>
      </div>

      {/* Main Temperature & Condition */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div>
          <div
            style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              fontFamily: 'var(--font-heading)',
              lineHeight: 1,
              color: 'var(--text-primary)',
            }}
          >
            {weather.temp}°C
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Feels like {weather.tempFeelsLike}°C • {weather.condition}
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location</span>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            📍 {displayLocation}
          </div>
        </div>
      </div>

      {/* Weather Telemetry Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          background: 'var(--bg-surface-elevated)',
          padding: '12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-card)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
            <Droplets size={12} color="#0284c7" /> Humidity
          </span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {weather.humidity}%
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
            <Wind size={12} color="#16a34a" /> Wind
          </span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {weather.windSpeed} km/h
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
            <Thermometer size={12} color="#f59e0b" /> Rain Chance
          </span>
          <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {weather.rainProbability}%
          </span>
        </div>
      </div>

      {/* Spray Window Advisory */}
      <div
        style={{
          background: isSafeToSpray ? 'var(--risk-safe-bg)' : 'var(--risk-high-bg)',
          border: `1px solid ${isSafeToSpray ? 'var(--risk-safe-border)' : 'var(--risk-high-border)'}`,
          borderRadius: 'var(--radius-md)',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        {isSafeToSpray ? (
          <ShieldCheck size={18} color="var(--risk-safe)" style={{ flexShrink: 0 }} />
        ) : (
          <AlertTriangle size={18} color="var(--risk-high)" style={{ flexShrink: 0 }} />
        )}
        <div>
          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: isSafeToSpray ? 'var(--risk-safe-text)' : 'var(--risk-high-text)' }}>
            {t('spray_window')}:
          </div>
          <div style={{ fontSize: '0.75rem', color: isSafeToSpray ? 'var(--risk-safe-text)' : 'var(--risk-high-text)', opacity: 0.9 }}>
            {sprayWindow}
          </div>
        </div>
      </div>
    </Card>
  );
};
