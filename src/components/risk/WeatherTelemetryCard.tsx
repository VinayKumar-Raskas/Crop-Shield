import React from 'react';
import { CloudRain, Compass, Droplets, Gauge, Sun, Thermometer, Wind, Zap } from 'lucide-react';
import { CurrentWeather } from '../../services/weatherService';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';

export interface WeatherTelemetryCardProps {
  weather: CurrentWeather;
}

export const WeatherTelemetryCard: React.FC<WeatherTelemetryCardProps> = ({ weather }) => {
  const isFungalFavorable = weather.humidity >= 75 && weather.leafWetnessHours >= 5;
  const isInsectFavorable = weather.temperature >= 30 && weather.rainProbability < 25;

  return (
    <Card variant="solid" padding="lg" style={{ border: '1px solid var(--border-card)' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '16px',
        }}
      >
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            MICROCLIMATE TELEMETRY
          </span>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '2px 0 0 0' }}>
            {weather.locationName}
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isFungalFavorable && (
            <Badge variant="high" size="sm" dot>
              Fungal Inoculum Favorable
            </Badge>
          )}
          {isInsectFavorable && (
            <Badge variant="medium" size="sm" dot>
              Pest Breeding Spurt
            </Badge>
          )}
        </div>
      </div>

      {/* Main Temperature & Condition Display */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, var(--bg-surface-elevated) 0%, var(--bg-surface-subtle) 100%)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)',
            }}
          >
            <Sun size={28} />
          </div>

          <div>
            <div style={{ fontSize: '2.25rem', fontWeight: 900, lineHeight: 1 }}>
              {weather.temperature}°C
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Feels like {weather.feelsLike}°C • {weather.condition}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Growing Degree Days</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginTop: '2px' }}>
            +{weather.growingDegreeDays} GDD
          </div>
        </div>
      </div>

      {/* Grid of Microclimate Indices */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))',
          gap: '12px',
        }}
      >
        {/* Humidity */}
        <div
          style={{
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0284c7', fontSize: '0.75rem', fontWeight: 700 }}>
            <Droplets size={14} /> Humidity
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, marginTop: '4px' }}>
            {weather.humidity}%
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Dew Point: {weather.dewPoint}°C
          </div>
        </div>

        {/* Rain Probability */}
        <div
          style={{
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#3b82f6', fontSize: '0.75rem', fontWeight: 700 }}>
            <CloudRain size={14} /> Rain Chance
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, marginTop: '4px' }}>
            {weather.rainProbability}%
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Zero Wash-Off
          </div>
        </div>

        {/* Wind Speed & Direction */}
        <div
          style={{
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#16a34a', fontSize: '0.75rem', fontWeight: 700 }}>
            <Wind size={14} /> Wind Speed
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, marginTop: '4px' }}>
            {weather.windSpeed} km/h
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            {weather.windDirection}
          </div>
        </div>

        {/* Leaf Wetness Duration */}
        <div
          style={{
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#8b5cf6', fontSize: '0.75rem', fontWeight: 700 }}>
            <Gauge size={14} /> Leaf Wetness
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, marginTop: '4px' }}>
            {weather.leafWetnessHours} hrs
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Morning Condensation
          </div>
        </div>

        {/* Vapor Pressure Deficit (VPD) */}
        <div
          style={{
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ec4899', fontSize: '0.75rem', fontWeight: 700 }}>
            <Zap size={14} /> Vapor Deficit
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, marginTop: '4px' }}>
            {weather.vaporPressureDeficitKpa} kPa
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Low VPD Index
          </div>
        </div>
      </div>
    </Card>
  );
};
