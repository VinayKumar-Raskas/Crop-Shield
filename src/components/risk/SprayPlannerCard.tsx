import React from 'react';
import { CloudSun, Wind, Droplets, Thermometer, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { SprayAdvisory } from '../../services/weatherService';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';

export interface SprayPlannerCardProps {
  advisory: SprayAdvisory;
}

export const SprayPlannerCard: React.FC<SprayPlannerCardProps> = ({ advisory }) => {
  const isOptimal = advisory.status === 'Optimal';

  return (
    <Card
      variant="solid"
      padding="lg"
      style={{
        border: '1px solid var(--border-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CloudSun size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0 }}>
            Agronomic Spray Window Planner
          </h3>
        </div>
        <Badge variant={isOptimal ? 'safe' : 'high'} size="sm" dot>
          {isOptimal ? 'Optimal Window' : 'Caution / Delay'}
        </Badge>
      </div>

      {/* Main Recommendation Box */}
      <div
        style={{
          background: isOptimal ? 'var(--risk-safe-bg)' : 'var(--risk-high-bg)',
          border: `1px solid ${isOptimal ? 'var(--risk-safe-border)' : 'var(--risk-high-border)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: '16px',
        }}
      >
        <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: isOptimal ? 'var(--risk-safe-text)' : 'var(--risk-high-text)' }}>
          RECOMMENDED APPLICATION WINDOW
        </div>
        <div
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            color: isOptimal ? 'var(--risk-safe-text)' : 'var(--risk-high-text)',
            marginTop: '4px',
          }}
        >
          {advisory.recommendedWindow}
        </div>
        <p
          style={{
            fontSize: '0.8125rem',
            color: isOptimal ? 'var(--risk-safe-text)' : 'var(--risk-high-text)',
            marginTop: '6px',
            opacity: 0.9,
            lineHeight: 1.4,
          }}
        >
          {advisory.reason}
        </p>
      </div>

      {/* Meteorological Conditions Breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {/* Wind Drift Status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
            <Wind size={16} color="#16a34a" /> Wind Drift Risk
          </span>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--risk-safe)' }}>
            {advisory.windStatus}
          </span>
        </div>

        {/* Rain Wash-Off Status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
            <Droplets size={16} color="#0284c7" /> Rain Wash-Off Risk
          </span>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--risk-safe)' }}>
            {advisory.rainStatus}
          </span>
        </div>

        {/* Delta T Evaporation Index */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
            <Thermometer size={16} color="#f59e0b" /> Delta T Evaporation
          </span>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary)' }}>
            ΔT = {advisory.deltaT}°C (Ideal 2–8°C)
          </span>
        </div>
      </div>
    </Card>
  );
};
