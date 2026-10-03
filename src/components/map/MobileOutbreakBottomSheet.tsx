import React from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  X,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { OutbreakReport } from '../../data/outbreakReports';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export interface MobileOutbreakBottomSheetProps {
  report: OutbreakReport | null;
  onClose: () => void;
  onUpvote: (reportId: string) => void;
  onInspectInScanner: (diseaseName: string) => void;
}

export const MobileOutbreakBottomSheet: React.FC<MobileOutbreakBottomSheetProps> = ({
  report,
  onClose,
  onUpvote,
  onInspectInScanner,
}) => {
  if (!report) return null;

  const isCritical = report.severity === 'Critical';
  const isHigh = report.severity === 'High';
  const isPest = report.pathogenType === 'Pest';

  return (
    <div
      style={{
        position: 'relative',
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-2xl)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-xl)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Mobile Swipe Bar Handle */}
      <div
        style={{
          width: '40px',
          height: '4px',
          borderRadius: '999px',
          background: 'var(--border-subtle)',
          margin: '8px auto 0 auto',
        }}
      />

      {/* Header with Photo & Close Button */}
      <div style={{ position: 'relative', width: '100%', height: '160px' }}>
        <img
          src={report.imageUrl}
          alt={report.diseaseName}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 70%)',
          }}
        />

        {/* Top Badges */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Badge
            variant={
              report.severity === 'Safe'
                ? 'safe'
                : report.severity === 'Moderate'
                ? 'medium'
                : 'high'
            }
            size="sm"
            dot
          >
            {report.severity.toUpperCase()} THREAT
          </Badge>
          <Badge variant="neural" size="sm">
            {isPest ? '🐛 Insect Pest' : '🍃 Foliar Pathogen'}
          </Badge>
        </div>

        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'rgba(0,0,0,0.6)',
            border: 'none',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        {/* Bottom Title on Image */}
        <div style={{ position: 'absolute', bottom: '12px', left: '16px', right: '16px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            {report.diseaseName}
          </h3>
          <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '2px' }}>
            Crop: <strong style={{ color: '#ffffff' }}>{report.crop}</strong> • {report.village}
          </div>
        </div>
      </div>

      {/* Body Details */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Verification Status & Distance Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            background: report.verifiedByAgronomist ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-surface-subtle)',
            border: `1px solid ${report.verifiedByAgronomist ? 'rgba(59, 130, 246, 0.25)' : 'var(--border-subtle)'}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {report.verifiedByAgronomist ? (
              <>
                <CheckCircle2 size={16} color="#3b82f6" />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3b82f6' }}>
                  Agronomist Verified
                </span>
              </>
            ) : (
              <>
                <Clock size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Community Scout Report (Pending Agronomist Visit)
                </span>
              </>
            )}
          </div>

          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)' }}>
            📍 {report.distanceKm} km away
          </span>
        </div>

        {/* Description */}
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
          "{report.description}"
        </p>

        {/* Advisory Buffer Box */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2px' }}>
            🚨 Quarantine Advisory (within {report.quarantineBufferRadiusKm} km):
          </div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
            {report.recommendedAction}
          </div>
        </div>

        {/* Agronomist Sign-off if available */}
        {report.verifiedByAgronomist && report.agronomistName && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Verified by: {report.agronomistName}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
          <Button
            variant="secondary"
            size="sm"
            icon={<ThumbsUp size={14} />}
            onClick={() => onUpvote(report.id)}
            style={{ flex: 1, justifyContent: 'center' }}
          >
            Confirm Issue ({report.upvotes})
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={<ArrowRight size={14} />}
            onClick={() => onInspectInScanner(report.diseaseName)}
            style={{ flex: 1, justifyContent: 'center' }}
          >
            Diagnose in Scanner
          </Button>
        </div>
      </div>
    </div>
  );
};
