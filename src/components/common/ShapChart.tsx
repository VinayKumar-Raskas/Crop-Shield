import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShapFactor } from '../../data/riskData';
import { useI18n } from '../../services/i18n';
import { Info, HelpCircle, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';

export interface ShapChartProps {
  factors: ShapFactor[];
  baseValue?: number;
  finalScore?: number;
}

export const ShapChart: React.FC<ShapChartProps> = ({
  factors,
  baseValue = 35,
  finalScore = 73,
}) => {
  const { t, farmerMode } = useI18n();
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const maxAbsScore = Math.max(...factors.map((f) => Math.abs(f.impactScore)), 20);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--primary)" />
            <h4 style={{ fontSize: '1.0625rem', fontWeight: 700 }}>
              {farmerMode ? 'Why is Risk High Today?' : 'SHAP Feature Contribution (Explainable AI)'}
            </h4>
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            {farmerMode
              ? 'Here is how today’s heat, moisture, and wind change your crop danger.'
              : `Baseline regional risk of ${baseValue}% adjusted by local microclimate sensors to reach ${finalScore}%.`}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--risk-high)' }}>
            <TrendingUp size={14} /> + Increases Pest Risk
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--risk-safe)' }}>
            <TrendingDown size={14} /> - Reduces Risk
          </span>
        </div>
      </div>

      {/* Factor Bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {factors.map((factor, idx) => {
          const isPositive = factor.impactType === 'positive';
          const barWidthPercent = (Math.abs(factor.impactScore) / maxAbsScore) * 100;
          const barColor = isPositive ? 'var(--risk-high)' : 'var(--risk-safe)';
          const isSelected = activeTooltip === factor.id;

          return (
            <div
              key={factor.id}
              onClick={() => setActiveTooltip(isSelected ? null : factor.id)}
              style={{
                background: 'var(--bg-surface-elevated)',
                border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-card)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                cursor: 'pointer',
                transition: 'all var(--transition-normal)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                    {factor.name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      color: 'var(--text-muted)',
                      background: 'var(--bg-surface-subtle)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {factor.value}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9375rem',
                      fontFamily: 'var(--font-mono)',
                      color: barColor,
                    }}
                  >
                    {isPositive ? `+${factor.impactScore}%` : `${factor.impactScore}%`}
                  </span>
                  <HelpCircle size={15} color="var(--text-muted)" />
                </div>
              </div>

              {/* Progress Bar */}
              <div
                style={{
                  height: '8px',
                  width: '100%',
                  background: 'var(--bg-surface-subtle)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidthPercent}%` }}
                  transition={{ duration: 0.8, delay: idx * 0.1, ease: 'easeOut' }}
                  style={{
                    height: '100%',
                    background: isPositive
                      ? 'linear-gradient(90deg, #f59e0b 0%, #ef4444 100%)'
                      : 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                    borderRadius: '999px',
                  }}
                />
              </div>

              {/* Explanation (Expanded or Farmer Mode) */}
              <div
                style={{
                  marginTop: '8px',
                  fontSize: '0.8125rem',
                  color: isPositive ? 'var(--text-secondary)' : 'var(--risk-safe-text)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '6px',
                }}
              >
                <Info size={14} style={{ marginTop: 2, flexShrink: 0, color: 'var(--primary)' }} />
                <span>
                  {farmerMode ? factor.farmerExplanation : factor.technicalDetails}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
