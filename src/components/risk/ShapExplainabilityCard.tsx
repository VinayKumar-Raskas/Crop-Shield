import React, { useState } from 'react';
import { Sparkles, TrendingUp, TrendingDown, Info, HelpCircle, Layers, CheckCircle2 } from 'lucide-react';
import { ShapExplanationResult, ShapDriverImpact } from '../../services/shapService';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';

export interface ShapExplainabilityCardProps {
  explanation: ShapExplanationResult;
  farmerMode?: boolean;
}

export const ShapExplainabilityCard: React.FC<ShapExplainabilityCardProps> = ({
  explanation,
  farmerMode = true,
}) => {
  const [selectedDriver, setSelectedDriver] = useState<ShapDriverImpact | null>(
    explanation.topDrivers[0]
  );
  const [viewTab, setViewTab] = useState<'farmer' | 'technical'>(farmerMode ? 'farmer' : 'technical');

  return (
    <Card variant="glass" padding="lg" style={{ border: '1px solid var(--border-card)' }}>
      {/* Header & Mode Switcher */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
            }}
          >
            <Sparkles size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1875rem', fontWeight: 800, margin: 0 }}>
              TreeSHAP Feature Attribution: Why is Risk High?
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Additive Feature Attribution • XGBoost Tree Explainer
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--bg-surface-subtle)',
            padding: '3px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            onClick={() => setViewTab('farmer')}
            style={{
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: viewTab === 'farmer' ? 'var(--primary)' : 'transparent',
              color: viewTab === 'farmer' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            👨‍🌾 Farmer Explanation
          </button>
          <button
            onClick={() => setViewTab('technical')}
            style={{
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: viewTab === 'technical' ? 'var(--primary)' : 'transparent',
              color: viewTab === 'technical' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            🔬 Agronomist (SHAP φ)
          </button>
        </div>
      </div>

      {/* Baseline to Final Score Pathway Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, var(--bg-surface-elevated) 0%, var(--bg-surface-subtle) 100%)',
          borderRadius: 'var(--radius-xl)',
          padding: '16px 20px',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            REGIONAL BASELINE RISK E[f(x)]
          </div>
          <div style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
            {explanation.baseValue}%
          </div>
        </div>

        <div style={{ fontSize: '1.25rem', color: 'var(--text-muted)', fontWeight: 300 }}>+</div>

        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--risk-high)' }}>
            LOCAL MICROCLIMATE SHAP SUM (Σ φ_i)
          </div>
          <div style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--risk-high)' }}>
            +{explanation.sumOfShapValues}% Risk Added
          </div>
        </div>

        <div style={{ fontSize: '1.25rem', color: 'var(--text-muted)', fontWeight: 300 }}>=</div>

        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
            TODAY'S FINAL OUTBREAK PROBABILITY
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 900, color: 'var(--primary)' }}>
            {explanation.finalScore}% (High Threat)
          </div>
        </div>
      </div>

      {/* Summary Paragraph */}
      <div
        style={{
          padding: '14px 16px',
          borderRadius: 'var(--radius-lg)',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          fontSize: '0.875rem',
          color: 'var(--text-primary)',
          lineHeight: 1.5,
          marginBottom: '20px',
        }}
      >
        <strong>{viewTab === 'farmer' ? '🌾 Key Takeaway for Farmers:' : '📊 Agro-Climatology Synthesis:'} </strong>
        {viewTab === 'farmer' ? explanation.farmerSummary : explanation.agronomicSummary}
      </div>

      {/* Main Feature Divergence Bar Chart */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Individual Feature Contributions to Risk Surge:
        </div>

        {explanation.topDrivers.map((driver) => {
          const isSelected = selectedDriver?.featureId === driver.featureId;
          const isPositive = driver.impactPolarity === 'positive';
          const barWidth = Math.min(Math.abs(driver.shapValue) * 4.5, 95);

          return (
            <div
              key={driver.featureId}
              onClick={() => setSelectedDriver(driver)}
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-lg)',
                background: isSelected ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {/* Row Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {isPositive ? (
                    <TrendingUp size={16} color="#ef4444" />
                  ) : (
                    <TrendingDown size={16} color="#10b981" />
                  )}
                  <strong style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                    {driver.featureName}
                  </strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    ({driver.featureValue})
                  </span>
                </div>

                <div
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: 800,
                    color: isPositive ? '#ef4444' : '#10b981',
                  }}
                >
                  {isPositive ? `+${driver.shapValue}% Risk` : `${driver.shapValue}% Mitigation`}
                </div>
              </div>

              {/* Divergence Bar */}
              <div
                style={{
                  width: '100%',
                  height: '7px',
                  borderRadius: '999px',
                  background: 'var(--bg-surface-subtle)',
                  overflow: 'hidden',
                  position: 'relative',
                  marginBottom: '8px',
                }}
              >
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: '100%',
                    background: isPositive
                      ? 'linear-gradient(90deg, #f59e0b 0%, #ef4444 100%)'
                      : 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                    borderRadius: '999px',
                  }}
                />
              </div>

              {/* Natural Language Explanation Text */}
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {viewTab === 'farmer' ? driver.farmerExplanation : driver.agronomicDetails}
              </div>

              {/* Recommended Intervention */}
              {driver.recommendedIntervention && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(0,0,0,0.03)',
                    fontSize: '0.75rem',
                    color: 'var(--primary)',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <CheckCircle2 size={13} color="var(--primary)" />
                  <span><strong>Action:</strong> {driver.recommendedIntervention}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};
