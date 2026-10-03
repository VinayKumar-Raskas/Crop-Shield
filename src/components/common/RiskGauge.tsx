import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export interface RiskGaugeProps {
  score: number; // 0 to 100
  size?: number;
  showLabels?: boolean;
  label?: string;
  riskLevel?: 'Safe' | 'Moderate' | 'High' | 'Critical';
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({
  score = 73,
  size = 240,
  showLabels = true,
  label = "TODAY'S PEST RISK",
  riskLevel = 'High',
}) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 150);
    return () => clearTimeout(timer);
  }, [score]);

  // ─── Gauge geometry ──────────────────────────────────────────────────────────
  // The SVG coordinate system used by polarToCartesian has 0° at the top (12 o'clock),
  // with positive angles going clockwise (standard SVG math with -90° offset baked in).
  //
  // Arc spans from startAngle=-135° (lower-left, ~7 o'clock)
  //            to   endAngle=+135° (lower-right, ~5 o'clock)
  // with totalAngle = 270°.  The opening gap is at the bottom.
  //
  // At 0%   → angle = -135° → lower-left
  // At 50%  → angle =    0° → top (12 o'clock)
  // At 100% → angle = +135° → lower-right

  const radius = size * 0.38;
  const strokeWidth = size * 0.08;
  const center = size / 2;
  // Arc center Y is shifted up slightly so there's room for the text below
  const pivotY = center * 0.9;

  const startAngle = -135;
  const endAngle = 135;
  const totalAngle = endAngle - startAngle; // 270°

  // ─── SVG helper: angle in the arc's coordinate system → cartesian point ─────
  // angle=0 → 12 o'clock, angle=90 → 3 o'clock (standard clock convention)
  const polarToCartesian = (
    cx: number,
    cy: number,
    r: number,
    angleInDegrees: number,
  ) => {
    // Subtract 90° so that 0° maps to the top of the circle, not the right.
    const rad = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeArc = (
    x: number,
    y: number,
    r: number,
    start: number,
    end: number,
  ) => {
    const s = polarToCartesian(x, y, r, end);
    const e = polarToCartesian(x, y, r, start);
    const largeArcFlag = end - start <= 180 ? '0' : '1';
    return ['M', s.x, s.y, 'A', r, r, 0, largeArcFlag, 0, e.x, e.y].join(' ');
  };

  // ─── Colours ──────────────────────────────────────────────────────────────────
  const getRiskColor = (val: number) => {
    if (val < 35) return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' };
    if (val < 65) return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' };
    return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' };
  };

  const riskInfo = getRiskColor(score);

  // ─── Needle: spring-animated angle → computed (x,y) tip ─────────────────────
  //
  // ROOT CAUSE of the previous bug:
  //   <motion.g animate={{ rotate: arcAngle }} style={{ originX, originY }}>
  //   silently rotated around (0,0) instead of the pivot in SVG space, AND
  //   stroke="url(#needleLinearGrad)" inside a transformed <g> failed silently.
  //
  // FIX:
  //   Animate a single spring (the arc angle in degrees). Derive the needle tip
  //   (x, y) coordinates with useTransform. Pass them as MotionValues directly
  //   to motion.line x2/y2 and motion.circle cx/cy — zero rotation required.

  const needleLength = radius * 0.82;
  const tailLength   = size * 0.04;
  const targetAngle  = startAngle + (animatedScore / 100) * totalAngle;

  const angleSpring = useSpring(startAngle, { stiffness: 60, damping: 15 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { angleSpring.set(targetAngle); }, [targetAngle]);

  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const tipX  = useTransform(angleSpring, (a) => center     + needleLength * Math.cos(toRad(a)));
  const tipY  = useTransform(angleSpring, (a) => pivotY     + needleLength * Math.sin(toRad(a)));
  const tailX = useTransform(angleSpring, (a) => center     + tailLength   * Math.cos(toRad(a + 180)));
  const tailY = useTransform(angleSpring, (a) => pivotY     + tailLength   * Math.sin(toRad(a + 180)));

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
      }}
    >
      {label && (
        <div
          style={{
            fontSize: '0.8125rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: 8,
          }}
        >
          {label}
        </div>
      )}

      <div style={{ position: 'relative', width: size, height: size * 0.85 }}>
        <svg
          width={size}
          height={size * 0.85}
          viewBox={`0 0 ${size} ${size * 0.85}`}
          style={{ overflow: 'visible' }}
        >
          <defs>
            <linearGradient
              id="gaugeGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="85%" stopColor="#ef4444" />
            </linearGradient>

            {/* Glow for pivot & needle tip */}
            <filter id="pivotGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4"
                floodColor={riskInfo.color}
                floodOpacity="0.7"
              />
            </filter>
            <filter
              id="needleGlow"
              x="-20%"
              y="-200%"
              width="140%"
              height="500%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="3"
                floodColor={riskInfo.color}
                floodOpacity="0.6"
              />
            </filter>
          </defs>

          {/* ── Background Track ─────────────────────────────────────────── */}
          <path
            d={describeArc(center, pivotY, radius, startAngle, endAngle)}
            fill="none"
            stroke="var(--bg-surface-subtle)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* ── Coloured Progress Track ──────────────────────────────────── */}
          {animatedScore > 0.5 && (
            <path
              d={describeArc(
                center, pivotY, radius,
                startAngle,
                startAngle + (animatedScore / 100) * totalAngle,
              )}
              fill="none"
              stroke="url(#gaugeGradient)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              style={{ transition: 'all 0.8s ease-out' }}
            />
          )}

          {/* ── Needle tail (short stub behind pivot) ────────────────────── */}
          <motion.line
            x1={center} y1={pivotY}
            x2={tailX}  y2={tailY}
            stroke="rgba(255,255,255,0.3)"
            strokeWidth={size * 0.010}
            strokeLinecap="round"
          />

          {/* ── Needle body: pivot → tip (MotionValue x2/y2, no SVG rotate) */}
          <motion.line
            x1={center} y1={pivotY}
            x2={tipX}   y2={tipY}
            stroke="white"
            strokeWidth={size * 0.020}
            strokeLinecap="round"
            filter="url(#needleGlow)"
          />

          {/* ── Glowing tip dot (replaces the stray orange dot) ──────────── */}
          <motion.circle
            cx={tipX} cy={tipY}
            r={size * 0.024}
            fill={riskInfo.color}
            filter="url(#pivotGlow)"
          />

          {/* ── Center Pivot (drawn on top of needle base) ─────────────── */}
          <circle
            cx={center}
            cy={pivotY}
            r={size * 0.045}
            fill="var(--text-primary)"
            filter="url(#pivotGlow)"
          />
          <circle
            cx={center}
            cy={pivotY}
            r={size * 0.02}
            fill="#ffffff"
          />
        </svg>

        {/* ── Center Digital Display ─────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              lineHeight: 1,
              fontFamily: 'var(--font-heading)',
              color: riskInfo.color,
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              gap: '2px',
            }}
          >
            <span>{animatedScore}</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>%</span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: riskInfo.bg,
              color: riskInfo.color,
              fontSize: '0.8125rem',
              fontWeight: 700,
              marginTop: '6px',
              border: `1px solid ${riskInfo.color}30`,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: riskInfo.color,
              }}
              className="pulse-radar-high"
            />
            {riskLevel.toUpperCase()}
          </div>
        </div>
      </div>

      {showLabels && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '80%',
            marginTop: 4,
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            fontWeight: 600,
          }}
        >
          <span>🟢 Safe (0-35%)</span>
          <span>🟡 Med (36-65%)</span>
          <span>🔴 High (66-100%)</span>
        </div>
      )}
    </div>
  );
};
