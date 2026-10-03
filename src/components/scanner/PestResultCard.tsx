import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Flame,
  Info,
  Layers,
  MapPin,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Bot,
} from 'lucide-react';
import { PestIdentificationResult, PestBoundingBox } from '../../services/pestService';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { speechService } from '../../services/speech';
import { useI18n } from '../../services/i18n';
import { ActiveTab } from '../layout/Navbar';
import { scanContextStore } from '../../services/scanContextStore';

export interface PestResultCardProps {
  result: PestIdentificationResult;
  onReportOutbreak?: (pest: PestIdentificationResult) => void;
  setActiveTab: (tab: ActiveTab) => void;
  /** Called after storing context — parent can do extra work (e.g. set a flag) */
  onAskAssistant?: () => void;
}

export const PestResultCard: React.FC<PestResultCardProps> = ({
  result,
  onReportOutbreak,
  setActiveTab,
  onAskAssistant,
}) => {
  const { language } = useI18n();
  const [activeSectionTab, setActiveSectionTab] = useState<'ipm' | 'biological' | 'chemical' | 'organic'>('ipm');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showTechDetails, setShowTechDetails] = useState(false);

  const toggleAudio = () => {
    if (isPlayingAudio) {
      speechService.stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speechService.speak(result.voiceScript, language, () => {
        setIsPlayingAudio(false);
      });
    }
  };

  const getEtlColor = (status: string) => {
    switch (status) {
      case 'ETL_EXCEEDED':
        return { bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.4)', text: '#ef4444', label: 'CRITICAL: ETL EXCEEDED' };
      case 'APPROACHING_ETL':
        return { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.4)', text: '#f59e0b', label: 'WARNING: APPROACHING ETL' };
      default:
        return { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.4)', text: '#10b981', label: 'SAFE / BELOW ETL' };
    }
  };

  const etlStyle = getEtlColor(result.densityEstimate.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
        gap: '24px',
        alignItems: 'start',
      }}
    >
      {/* LEFT COLUMN: Visual Inspection with YOLO Bounding Boxes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Card variant="solid" padding="md" style={{ border: '1px solid var(--border-card)' }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bug size={18} color="var(--primary)" />
              <h4 style={{ fontSize: '1.0625rem', fontWeight: 700, margin: 0 }}>
                YOLOv8-Agri Specimen Detection
              </h4>
            </div>

            <button
              onClick={() => setShowBoxes(!showBoxes)}
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-subtle)',
                background: showBoxes ? 'var(--primary-light)' : 'transparent',
                color: showBoxes ? 'var(--primary)' : 'var(--text-muted)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Bounding Boxes: {showBoxes ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Image Container with YOLO Bounding Boxes */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '360px',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              background: '#09090b',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <img
              src={result.imageUrl}
              alt={result.pestName}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {/* Simulated Bounding Boxes */}
            {showBoxes &&
              result.detectedBoundingBoxes.map((box: PestBoundingBox) => (
                <div
                  key={box.id}
                  style={{
                    position: 'absolute',
                    top: `${box.y}%`,
                    left: `${box.x}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`,
                    border: '2px solid #ef4444',
                    background: 'rgba(239, 68, 68, 0.15)',
                    borderRadius: '6px',
                    boxShadow: '0 0 16px rgba(239, 68, 68, 0.6)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '-24px',
                      left: '0',
                      background: '#ef4444',
                      color: '#ffffff',
                      fontSize: '0.6875rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                    }}
                  >
                    <span>{box.label}</span>
                    <span style={{ opacity: 0.85 }}>({box.confidence}%)</span>
                  </div>
                </div>
              ))}

            {/* Bottom Status Overlay */}
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                right: '12px',
                background: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(8px)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#ffffff',
                fontSize: '0.75rem',
              }}
            >
              <span>
                <strong>Stage:</strong> {result.lifeStage}
              </span>
              <span style={{ color: etlStyle.text, fontWeight: 700 }}>
                {result.densityEstimate.countPerLeaf} {result.densityEstimate.unit}
              </span>
            </div>
          </div>

          {/* Damage Pattern Note */}
          <div
            style={{
              marginTop: '14px',
              padding: '12px 14px',
              background: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.8125rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>Damage Signature: </strong>
            {result.damagePattern}
          </div>
        </Card>

        {/* Entomological Architecture Accordion */}
        <Card variant="glass" padding="md">
          <button
            onClick={() => setShowTechDetails(!showTechDetails)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-primary)',
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={16} color="var(--primary)" />
              Entomological Detection Specs
            </span>
            <ChevronDown
              size={16}
              style={{
                transform: showTechDetails ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s',
              }}
            />
          </button>

          {showTechDetails && (
            <div
              style={{
                marginTop: '14px',
                paddingTop: '12px',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '0.8125rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                <strong>Inference Backbone:</strong> YOLOv8x-Agri Custom Insect Head (512 anchors)
              </div>
              <div>
                <strong>NMS Intersection-over-Union (IoU):</strong> 0.45 threshold
              </div>
              <div>
                <strong>Target Crops:</strong> {result.targetCrops.join(', ')}
              </div>
              <div>
                <strong>Alternative Common Names:</strong> {result.commonNames.join(', ')}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* RIGHT COLUMN: Diagnostic Analysis, Economic Threshold & IPM Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Card
          variant="elevated"
          padding="lg"
          style={{
            borderTop: `4px solid ${
              result.severity === 'Safe'
                ? 'var(--risk-safe)'
                : result.severity === 'Moderate'
                ? 'var(--risk-medium)'
                : 'var(--risk-high)'
            }`,
          }}
        >
          {/* DEMO MODE BADGE (Explicit Requirement) */}
          <div
            style={{
              background: 'rgba(139, 92, 246, 0.12)',
              border: '1px solid rgba(139, 92, 246, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <Sparkles size={16} color="#8b5cf6" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '0.75rem', color: '#a78bfa', lineHeight: 1.4 }}>
              <strong>[DEMO MODE: YOLOv8-Agri Simulation]</strong> {result.disclaimer}
            </div>
          </div>

          {/* Header Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              ENTOMOLOGICAL IDENTIFICATION
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Badge variant="medium" size="md">
                {result.category}
              </Badge>
              <Badge
                variant={
                  result.severity === 'Safe'
                    ? 'safe'
                    : result.severity === 'Moderate'
                    ? 'medium'
                    : 'high'
                }
                size="md"
                dot
              >
                {result.severity.toUpperCase()}
              </Badge>
            </div>
          </div>

          {/* Pest Name & Scientific Nomenclature */}
          <h2 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.pestName}
          </h2>
          <div
            style={{
              fontSize: '0.875rem',
              fontStyle: 'italic',
              color: 'var(--text-muted)',
              marginBottom: '16px',
            }}
          >
            Scientific Name: {result.scientificName} • Active Stage: {result.lifeStage}
          </div>

          {/* Economic Threshold Level (ETL) Alert Box */}
          <div
            style={{
              background: etlStyle.bg,
              border: `1px solid ${etlStyle.border}`,
              borderRadius: 'var(--radius-lg)',
              padding: '14px 16px',
              marginBottom: '20px',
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
                <ShieldAlert size={18} color={etlStyle.text} />
                <strong style={{ fontSize: '0.875rem', color: etlStyle.text }}>
                  {etlStyle.label}
                </strong>
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                ETL: {result.densityEstimate.economicThresholdLevel} {result.densityEstimate.unit}
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
              {result.densityEstimate.statusSummary}
            </p>
          </div>

          {/* Confidence Meter */}
          <div style={{ marginBottom: '20px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
              }}
            >
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Neural Confidence
              </span>
              <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--primary)' }}>
                {result.confidence}%
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '999px',
                background: 'var(--bg-surface-subtle)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${result.confidence}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #10b981 0%, #16a34a 100%)',
                  borderRadius: '999px',
                }}
              />
            </div>
          </div>

          {/* Control Action Tabs */}
          <div
            style={{
              display: 'flex',
              gap: '6px',
              borderBottom: '1px solid var(--border-subtle)',
              paddingBottom: '8px',
              marginBottom: '16px',
              overflowX: 'auto',
            }}
          >
            <button
              onClick={() => setActiveSectionTab('ipm')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                background: activeSectionTab === 'ipm' ? 'var(--primary)' : 'transparent',
                color: activeSectionTab === 'ipm' ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              📅 7-Day IPM Plan
            </button>
            <button
              onClick={() => setActiveSectionTab('biological')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                background: activeSectionTab === 'biological' ? 'var(--primary)' : 'transparent',
                color: activeSectionTab === 'biological' ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              🐞 Bio-Predators ({result.biologicalPredators.length})
            </button>
            <button
              onClick={() => setActiveSectionTab('chemical')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                background: activeSectionTab === 'chemical' ? 'var(--primary)' : 'transparent',
                color: activeSectionTab === 'chemical' ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              ⚡ Targeted Sprays
            </button>
            <button
              onClick={() => setActiveSectionTab('organic')}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                background: activeSectionTab === 'organic' ? 'var(--primary)' : 'transparent',
                color: activeSectionTab === 'organic' ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              🌿 Organic Controls
            </button>
          </div>

          {/* TAB CONTENT */}
          <div style={{ minHeight: '180px' }}>
            {/* IPM Timeline Tab */}
            {activeSectionTab === 'ipm' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {result.ipmTimeline.map((step, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '10px 12px',
                      background: 'var(--bg-surface-subtle)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span style={{ fontSize: '1.25rem' }}>{step.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '2px',
                        }}
                      >
                        <strong style={{ fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                          {step.dayRange} — {step.phase}
                        </strong>
                      </div>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0 }}>
                        {step.action}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bio-Predators Tab */}
            {activeSectionTab === 'biological' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {result.biologicalPredators.length > 0 ? (
                  result.biologicalPredators.map((predator, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px 14px',
                        background: 'rgba(16, 185, 129, 0.08)',
                        border: '1px solid rgba(16, 185, 129, 0.25)',
                        borderRadius: 'var(--radius-lg)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '4px',
                        }}
                      >
                        <strong style={{ fontSize: '0.9375rem', color: 'var(--primary)' }}>
                          🐞 {predator.name}
                        </strong>
                        <span style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                          {predator.scientificName}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        <strong>Target Stage:</strong> {predator.targetStages}
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        <strong>Recommended Release Rate:</strong> {predator.releaseRate}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, fontStyle: 'italic' }}>
                        {predator.notes}
                      </p>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', padding: '20px', textAlign: 'center' }}>
                    This is a beneficial predator itself. No further bio-predator release needed.
                  </div>
                )}
              </div>
            )}

            {/* Chemical Controls Tab */}
            {activeSectionTab === 'chemical' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {result.chemicalControls.map((chem, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 14px',
                      background: 'var(--bg-surface-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '4px',
                      }}
                    >
                      <strong style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                        {chem.activeIngredient}
                      </strong>
                      <span
                        style={{
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          color: '#f59e0b',
                          background: 'rgba(245, 158, 11, 0.1)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                        }}
                      >
                        PHI: {chem.phiDays} Days
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '4px' }}>
                      Brand: {chem.brandExample} • Dosage: {chem.dosage}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <strong>Mode of Action:</strong> {chem.modeOfAction}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Organic Controls Tab */}
            {activeSectionTab === 'organic' && (
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {result.organicControls.map((org, idx) => (
                  <li key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {org}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bottom Action Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              paddingTop: '20px',
              marginTop: '16px',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <Button
              variant="voice"
              size="md"
              icon={isPlayingAudio ? <VolumeX size={18} /> : <Volume2 size={18} />}
              onClick={toggleAudio}
            >
              {isPlayingAudio ? 'Stop Narration' : 'Listen Pest Advice'}
            </Button>

            <Button
              variant="secondary"
              size="md"
              icon={<MapPin size={18} />}
              onClick={() => {
                if (onReportOutbreak) onReportOutbreak(result);
                setActiveTab('map');
              }}
            >
              Report Infestation Outbreak
            </Button>

            <Button
              variant="glass"
              size="md"
              icon={<Bot size={18} />}
              onClick={() => {
                // Write the current diagnosis into the cross-view context store
                scanContextStore.set({ mode: 'pest', result });
                // Invoke optional parent callback before navigating
                if (onAskAssistant) onAskAssistant();
                // Navigate to the AI Assistant tab
                setActiveTab('assistant');
              }}
            >
              Ask AI Advisor
            </Button>
          </div>
        </Card>
      </div>
    </motion.div>
  );
};
