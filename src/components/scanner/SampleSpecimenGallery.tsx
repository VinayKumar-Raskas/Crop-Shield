import React from 'react';
import { VisionPredictionResult } from '../../services/visionService';
import { PestIdentificationResult } from '../../services/pestService';

export interface SampleSpecimenGalleryProps {
  scanMode: 'disease' | 'pest';
  diseaseList: VisionPredictionResult[];
  pestList: PestIdentificationResult[];
  activeDiseaseId?: string;
  activePestId?: string;
  onSelectDisease: (disease: VisionPredictionResult) => void;
  onSelectPest: (pest: PestIdentificationResult) => void;
}

export const SampleSpecimenGallery: React.FC<SampleSpecimenGalleryProps> = ({
  scanMode,
  diseaseList,
  pestList,
  activeDiseaseId,
  activePestId,
  onSelectDisease,
  onSelectPest,
}) => {
  return (
    <div
      style={{
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: '20px',
        marginTop: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}
      >
        <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)' }}>
          {scanMode === 'disease'
            ? '🔬 1-Click High-Res Leaf Pathology Library'
            : '🐛 1-Click Agricultural Pest Specimen Library'}
        </span>
        <span style={{ fontSize: '0.6875rem', color: 'var(--primary)', fontWeight: 600 }}>
          Click any specimen to run instant diagnostic inference
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
          gap: '10px',
        }}
      >
        {scanMode === 'disease'
          ? diseaseList.map((item) => {
              const isSelected = activeDiseaseId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectDisease(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-lg)',
                    background: isSelected
                      ? 'var(--primary-light)'
                      : 'var(--bg-surface-elevated)',
                    border: `1px solid ${
                      isSelected ? 'var(--primary)' : 'var(--border-subtle)'
                    }`,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.diseaseName}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 'var(--radius-sm)',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ overflow: 'hidden' }}>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        overflow: 'hidden',
                      }}
                    >
                      {item.diseaseName}
                    </div>
                    <div
                      style={{
                        fontSize: '0.6875rem',
                        color:
                          item.severity === 'Safe'
                            ? 'var(--risk-safe)'
                            : item.severity === 'Moderate'
                            ? 'var(--risk-medium)'
                            : 'var(--risk-high)',
                        fontWeight: 600,
                      }}
                    >
                      {item.cropName} • {item.confidence}% Acc
                    </div>
                  </div>
                </button>
              );
            })
          : pestList.map((item) => {
              const isSelected = activePestId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectPest(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-lg)',
                    background: isSelected
                      ? 'var(--primary-light)'
                      : 'var(--bg-surface-elevated)',
                    border: `1px solid ${
                      isSelected ? 'var(--primary)' : 'var(--border-subtle)'
                    }`,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.pestName}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 'var(--radius-sm)',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ overflow: 'hidden' }}>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        overflow: 'hidden',
                      }}
                    >
                      {item.pestName}
                    </div>
                    <div
                      style={{
                        fontSize: '0.6875rem',
                        color:
                          item.severity === 'Safe'
                            ? 'var(--risk-safe)'
                            : item.severity === 'Moderate'
                            ? 'var(--risk-medium)'
                            : 'var(--risk-high)',
                        fontWeight: 600,
                      }}
                    >
                      {item.category} • {item.confidence}% Acc
                    </div>
                  </div>
                </button>
              );
            })}
      </div>
    </div>
  );
};
