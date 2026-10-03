import React from 'react';
import { Bug, AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import { LikelyPestThreat } from '../../services/riskService';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ActiveTab } from '../layout/Navbar';

export interface LikelyPestsCardProps {
  pests: LikelyPestThreat[];
  setActiveTab: (tab: ActiveTab) => void;
  onSelectPestForInspection?: (pestId: string) => void;
}

export const LikelyPestsCard: React.FC<LikelyPestsCardProps> = ({
  pests,
  setActiveTab,
  onSelectPestForInspection,
}) => {
  return (
    <Card variant="solid" padding="lg" style={{ border: '1px solid var(--border-card)' }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bug size={20} color="var(--primary)" />
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
              Likely Pests Active Today (XGBoost Classifier)
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Ranked by microclimate proliferation index under current 34°C & 78% RH
            </span>
          </div>
        </div>

        <Badge variant="high" size="sm" dot>
          Active Scouting Required
        </Badge>
      </div>

      {/* Grid of Likely Pests */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          gap: '16px',
        }}
      >
        {pests.map((pest) => {
          const isCritical = pest.threatLevel === 'Critical';
          const isHigh = pest.threatLevel === 'High';

          return (
            <div
              key={pest.id}
              style={{
                borderRadius: 'var(--radius-xl)',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.2s',
              }}
            >
              {/* Image & Outbreak Probability Header */}
              <div style={{ position: 'relative', height: '140px', width: '100%' }}>
                <img
                  src={pest.imageUrl}
                  alt={pest.pestName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    background: 'rgba(0, 0, 0, 0.75)',
                    backdropFilter: 'blur(6px)',
                    color: '#ffffff',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: '999px',
                  }}
                >
                  {pest.category}
                </div>

                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: isCritical ? '#ef4444' : isHigh ? '#f59e0b' : '#10b981',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  }}
                >
                  🔥 {pest.outbreakProbability}% Threat Index
                </div>
              </div>

              {/* Body Info */}
              <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                    {pest.pestName}
                  </h4>
                  <span style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                    Host Crops: {pest.hostCrops.join(', ')}
                  </span>
                </div>

                <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Why Active: </strong>
                  {pest.triggerFactor}
                </div>

                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <strong style={{ color: 'var(--primary)' }}>Action: </strong>
                  {pest.immediateAction}
                </div>

                {/* Inspect Button */}
                <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                  <Button
                    variant="glass"
                    size="sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                    icon={<ArrowRight size={14} />}
                    onClick={() => {
                      if (onSelectPestForInspection) onSelectPestForInspection(pest.id);
                      setActiveTab('scanner');
                    }}
                  >
                    Scan & Inspect in Crop Vision
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
