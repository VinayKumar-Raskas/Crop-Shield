import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Sparkles, Cpu, Target, Layers } from 'lucide-react';
import { useI18n } from '../../services/i18n';

export interface ScanningOverlayProps {
  imagePreview: string;
  step: number; // 1, 2, 3, 4
  scanMode: 'disease' | 'pest';
}

export const ScanningOverlay: React.FC<ScanningOverlayProps> = ({
  imagePreview,
  step,
  scanMode,
}) => {
  const { t } = useI18n();

  const steps = [
    {
      id: 1,
      title: 'Foliage Segmentation & Leaf Cuticle Isolation',
      desc: 'Mask R-CNN extracting region of interest from background noise',
      icon: Layers,
    },
    {
      id: 2,
      title: scanMode === 'disease' ? 'Deep Convolutional Feature Map Extraction' : 'YOLOv8-Agri Multi-Scale Spatial Anchor Grid',
      desc: scanMode === 'disease' ? 'EfficientNetV2 + Swin-B analyzing interveinal chlorosis' : 'CSPDarknet53 scanning nymph clusters & frass textures',
      icon: Cpu,
    },
    {
      id: 3,
      title: scanMode === 'disease' ? 'Pathogen Cross-Attention Softmax Classification' : 'Economic Threshold Level (ETL) Density Estimation',
      desc: scanMode === 'disease' ? 'Comparing 42 botanical disease vectors' : 'Counting active instar stages per unit leaf area',
      icon: Target,
    },
    {
      id: 4,
      title: scanMode === 'disease' ? 'Grad-CAM++ Saliency Heatmap Attribution' : 'Insect Bounding Box Confidence Synthesis',
      desc: scanMode === 'disease' ? 'Synthesizing pixel gradient activation hotspots' : 'Generating high-precision bounding box telemetry',
      icon: Sparkles,
    },
  ];

  return (
    <div
      style={{
        padding: '40px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        textAlign: 'center',
        width: '100%',
        maxWidth: '640px',
        margin: '0 auto',
      }}
    >
      {/* Visual Scanning Frame */}
      <div
        style={{
          position: 'relative',
          width: '280px',
          height: '210px',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          border: '2px solid var(--primary)',
          boxShadow: '0 0 35px rgba(34, 197, 94, 0.45)',
          background: '#09090b',
        }}
      >
        <img
          src={imagePreview}
          alt="Scanning Specimen"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />

        {/* Laser Sweep Line */}
        <div className="laser-scanner-line" />

        {/* Cyber Hologram Grid Overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(34, 197, 94, 0.25) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            pointerEvents: 'none',
          }}
        />

        {/* Target Reticle in Center */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '80px',
            height: '80px',
            border: '2px dashed rgba(34, 197, 94, 0.8)',
            borderRadius: '50%',
            pointerEvents: 'none',
            animation: 'spin 8s linear infinite',
          }}
        />

        {/* Corner Telemetry Tags */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.625rem',
            fontWeight: 800,
            color: '#22c55e',
            fontFamily: 'monospace',
          }}
        >
          TENSOR: 512x512x3
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.625rem',
            fontWeight: 800,
            color: '#8b5cf6',
            fontFamily: 'monospace',
          }}
        >
          {scanMode === 'disease' ? 'CNN INFERENCE' : 'YOLO INFERENCE'}
        </div>
      </div>

      {/* Progress & Step Telemetry */}
      <div style={{ width: '100%' }}>
        <h3
          style={{
            fontSize: '1.375rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <Sparkles size={20} color="var(--primary)" />
          {t('analyzing_title') || 'Neural Analysis in Progress...'}
        </h3>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Simulating real-time tensor inference and gradient backpropagation attribution.
        </p>

        {/* Progress Bar */}
        <div
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '999px',
            background: 'var(--bg-surface-subtle)',
            overflow: 'hidden',
            marginTop: '16px',
            marginBottom: '20px',
          }}
        >
          <motion.div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, #10b981 0%, #8b5cf6 100%)',
              borderRadius: '999px',
            }}
            initial={{ width: '15%' }}
            animate={{ width: `${Math.min(step * 25, 100)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* 4-Step Pipeline Indicator */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            textAlign: 'left',
          }}
        >
          {steps.map((s) => {
            const isDone = step > s.id;
            const isCurrent = step === s.id;
            const isPending = step < s.id;

            return (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: isCurrent
                    ? 'var(--primary-light)'
                    : isDone
                    ? 'rgba(16, 185, 129, 0.05)'
                    : 'transparent',
                  border: isCurrent
                    ? '1px solid var(--primary)'
                    : '1px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                {isDone ? (
                  <CheckCircle2 size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
                ) : isCurrent ? (
                  <Loader2 size={18} color="var(--primary)" className="spin" style={{ flexShrink: 0 }} />
                ) : (
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      border: '2px solid var(--text-muted)',
                      opacity: 0.4,
                      flexShrink: 0,
                    }}
                  />
                )}

                <div style={{ overflow: 'hidden' }}>
                  <div
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: isCurrent ? 700 : 600,
                      color: isCurrent
                        ? 'var(--text-primary)'
                        : isDone
                        ? 'var(--primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    Step {s.id}: {s.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {s.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
