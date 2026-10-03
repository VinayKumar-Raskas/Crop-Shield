import React, { useState } from 'react';
import { Camera, CheckCircle2, MapPin, Send, Shield, Upload, X } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { NewOutbreakSubmission } from '../../services/mapService';
import { locationService } from '../../services/locationService';

export interface ReportSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (submission: NewOutbreakSubmission) => void;
  initialDisease?: string;
  initialCrop?: string;
}

export const ReportSubmissionModal: React.FC<ReportSubmissionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialDisease = 'Tomato Late Blight',
  initialCrop = 'Tomato',
}) => {
  const [farmerName, setFarmerName] = useState('');
  const [village, setVillage] = useState(locationService.name || '');
  const [crop, setCrop] = useState(initialCrop);
  const [diseaseName, setDiseaseName] = useState(initialDisease);
  const [pathogenType, setPathogenType] = useState<'Pest' | 'Fungal' | 'Bacterial' | 'Viral'>('Fungal');
  const [severity, setSeverity] = useState<'Safe' | 'Moderate' | 'High' | 'Critical'>('High');
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);

    onSubmit({
      farmerName: farmerName || 'Anonymous Farmer',
      village,
      crop,
      diseaseName,
      pathogenType,
      severity,
      description: description || `Observed active ${diseaseName} symptoms spreading on ${crop} crop foliage.`,
      privacyProtected: true,
    });

    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          background: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-2xl)',
          border: '1px solid var(--border-card)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-xl)',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={20} color="var(--primary)" />
            <div>
              <h3 style={{ fontSize: '1.1875rem', fontWeight: 800, margin: 0 }}>
                Broadcast Community Outbreak Report
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Alert neighboring farmers & request agronomist field visit
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          style={{
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            overflowY: 'auto',
          }}
        >
          {/* Privacy Notice Banner */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
            }}
          >
            <Shield size={16} color="#22c55e" style={{ flexShrink: 0 }} />
            <span>
              <strong style={{ color: '#22c55e' }}>Privacy Shield Active:</strong> Your exact GPS coordinates will be randomized to village cluster centroids (±600m) to protect your farm privacy.
            </span>
          </div>

          {/* Farmer & Village Name */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Your Name / Alias:
              </label>
              <input
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                placeholder="e.g. Muthuvel K."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                  marginTop: '4px',
                  fontSize: '0.875rem',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Village / Sector:
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g. Illuppaiyurani"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                  marginTop: '4px',
                  fontSize: '0.875rem',
                }}
              />
            </div>
          </div>

          {/* Crop & Outbreak Name */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Crop Affected:
              </label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                  marginTop: '4px',
                  fontSize: '0.875rem',
                }}
              >
                <option value="Cotton">Cotton</option>
                <option value="Tomato">Tomato</option>
                <option value="Paddy Rice">Paddy Rice</option>
                <option value="Maize (Corn)">Maize (Corn)</option>
                <option value="Chilli Pepper">Chilli Pepper</option>
                <option value="Potato">Potato</option>
                <option value="Wheat">Wheat</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Pathogen / Pest Type:
              </label>
              <select
                value={pathogenType}
                onChange={(e) => setPathogenType(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                  marginTop: '4px',
                  fontSize: '0.875rem',
                }}
              >
                <option value="Pest">Insect Pest</option>
                <option value="Fungal">Fungal Disease</option>
                <option value="Bacterial">Bacterial Disease</option>
                <option value="Viral">Viral Disease</option>
              </select>
            </div>
          </div>

          {/* Disease / Pest Title */}
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Disease / Pest Identification:
            </label>
            <input
              type="text"
              value={diseaseName}
              onChange={(e) => setDiseaseName(e.target.value)}
              placeholder="e.g. Cotton Whitefly Surge or Tomato Late Blight"
              required
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-subtle)',
                color: 'var(--text-primary)',
                marginTop: '4px',
                fontSize: '0.875rem',
              }}
            />
          </div>

          {/* Severity Radio Buttons */}
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Observed Canopy Severity:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {(['Safe', 'Moderate', 'High', 'Critical'] as const).map((sev) => (
                <button
                  type="button"
                  key={sev}
                  onClick={() => setSeverity(sev)}
                  style={{
                    padding: '8px 6px',
                    borderRadius: 'var(--radius-md)',
                    border: `1.5px solid ${severity === sev ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    background: severity === sev ? 'var(--primary-light)' : 'transparent',
                    color: severity === sev ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Symptoms & Field Observations:
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe what you see: water-soaked spots, nymph clusters on leaf undersides, sooty mold, etc."
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-subtle)',
                color: 'var(--text-primary)',
                marginTop: '4px',
                fontSize: '0.875rem',
                fontFamily: 'inherit',
                resize: 'none',
              }}
            />
          </div>

          {/* Footer Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <Button variant="secondary" size="md" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={isSubmitted ? <CheckCircle2 size={18} /> : <Send size={18} />}
              type="submit"
            >
              {isSubmitted ? 'Broadcasting...' : 'Submit Outbreak Alert'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
