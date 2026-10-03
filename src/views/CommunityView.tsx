import React, { useState } from 'react';
import {
  Users,
  MapPin,
  ShieldCheck,
  ThumbsUp,
  PlusCircle,
  Clock,
  Filter,
  AlertTriangle,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { COMMUNITY_OUTBREAKS, OutbreakReport } from '../data/outbreakReports';
import { useI18n } from '../services/i18n';
import { locationService } from '../services/locationService';

export interface CommunityViewProps {
  onOpenReportModal?: () => void;
}

export const CommunityView: React.FC<CommunityViewProps> = () => {
  const { t, farmerMode } = useI18n();

  const [reports, setReports] = useState<OutbreakReport[]>(COMMUNITY_OUTBREAKS);
  const [filterCrop, setFilterCrop] = useState<string>('All');
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Form state
  const [farmerName, setFarmerName] = useState('');
  const [crop, setCrop] = useState('Cotton');
  const [diseaseName, setDiseaseName] = useState('Cotton Whitefly');
  const [severity, setSeverity] = useState<'High' | 'Moderate' | 'Safe'>('High');
  const [description, setDescription] = useState('');

  const handleUpvote = (id: string) => {
    const updated = new Set(upvotedIds);
    if (updated.has(id)) {
      updated.delete(id);
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes - 1 } : r))
      );
    } else {
      updated.add(id);
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r))
      );
    }
    setUpvotedIds(updated);
  };

  const filtered = reports.filter((r) => {
    if (filterCrop !== 'All' && !r.crop.toLowerCase().includes(filterCrop.toLowerCase())) return false;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRep: OutbreakReport = {
      id: `rep-${Date.now()}`,
      farmerName: farmerName || 'Local Farmer',
      village: locationService.name || farmerName || 'Local Area',
      crop,
      diseaseName,
      pathogenType: 'Pest',
      severity,
      distanceKm: 1.2,
      timeAgo: 'Just now',
      lat: 9.17,
      lng: 77.86,
      verifiedByAgronomist: false,
      upvotes: 1,
      imageUrl: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
      description: description || 'Noticed leaf spotting and pest activity in cluster.',
      quarantineBufferRadiusKm: 4.0,
      recommendedAction: 'Install sticky traps and spray recommended bio-pesticide.',
    };

    setReports([newRep, ...reports]);
    setIsModalOpen(false);
    setFarmerName('');
    setDescription('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <Badge variant="safe" size="md" icon={<Users size={14} />}>
            Farmer Peer Intelligence Network
          </Badge>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '8px' }}>
            {t('community_title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            {t('community_sub')}
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<PlusCircle size={18} />}
          onClick={() => setIsModalOpen(true)}
        >
          {t('report_problem_btn')}
        </Button>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}
      >
        {['All', 'Cotton', 'Tomato', 'Paddy Rice', 'Potato', 'Maize'].map((item) => (
          <button
            key={item}
            onClick={() => setFilterCrop(item)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              background: filterCrop === item ? 'var(--primary)' : 'var(--bg-surface-elevated)',
              color: filterCrop === item ? '#ffffff' : 'var(--text-secondary)',
              border: `1px solid ${filterCrop === item ? 'var(--primary)' : 'var(--border-card)'}`,
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s',
            }}
          >
            {item === 'All' ? '🌱 All Crops' : item}
          </button>
        ))}
      </div>

      {/* Reports Feed Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '20px',
        }}
      >
        {filtered.map((report) => {
          const isUpvoted = upvotedIds.has(report.id);
          const badgeVariant =
            report.severity === 'High' ? 'high' : report.severity === 'Moderate' ? 'medium' : 'safe';

          return (
            <Card
              key={report.id}
              variant="glass"
              padding="lg"
              interactive
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                {/* Farmer Info Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {report.farmerName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      📍 {report.village} • <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{report.distanceKm} km {t('distance_away')}</span>
                    </div>
                  </div>

                  <Badge variant={badgeVariant} size="sm" dot>
                    {report.severity.toUpperCase()}
                  </Badge>
                </div>

                {/* Photo Thumbnail */}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '180px',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    marginBottom: '14px',
                  }}
                >
                  <img
                    src={report.imageUrl}
                    alt={report.diseaseName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      background: 'rgba(0,0,0,0.65)',
                      backdropFilter: 'blur(6px)',
                      color: '#ffffff',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    🌾 {report.crop}
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      right: '8px',
                      background: 'rgba(0,0,0,0.65)',
                      color: '#ffffff',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.6875rem',
                    }}
                  >
                    🕒 {report.timeAgo}
                  </div>
                </div>

                {/* Disease Name & Description */}
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 700, marginBottom: '6px' }}>
                  {report.diseaseName}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {report.description}
                </p>

                {/* Agronomist Verification Tag */}
                {report.verifiedByAgronomist && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginTop: '12px',
                      fontSize: '0.75rem',
                      color: 'var(--risk-safe-text)',
                      background: 'var(--risk-safe-bg)',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--risk-safe-border)',
                    }}
                  >
                    <ShieldCheck size={14} />
                    <span>✓ {t('expert_verified')} ({report.agronomistName})</span>
                  </div>
                )}
              </div>

              {/* Bottom Actions & Upvotes */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '12px',
                }}
              >
                <button
                  onClick={() => handleUpvote(report.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    background: isUpvoted ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                    color: isUpvoted ? 'var(--primary)' : 'var(--text-secondary)',
                    border: '1px solid var(--border-card)',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  <ThumbsUp size={15} />
                  <span>{report.upvotes} Confirmed</span>
                </button>

                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Buffer: {report.quarantineBufferRadiusKm} km
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* REPORT SUBMISSION MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit New Threat Report to Community"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Farmer Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Vinay K."
              value={farmerName}
              onChange={(e) => setFarmerName(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-subtle)',
                border: '1px solid var(--border-card)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Crop
              </label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-card)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="Cotton">Cotton</option>
                <option value="Tomato">Tomato</option>
                <option value="Paddy Rice">Paddy Rice</option>
                <option value="Potato">Potato</option>
                <option value="Maize">Maize (Corn)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-card)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="High">🔴 High</option>
                <option value="Moderate">🟡 Moderate</option>
                <option value="Safe">🟢 Safe</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Observations & Advice
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe leaf damage, nymph infestation, or fungal white down..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-subtle)',
                border: '1px solid var(--border-card)',
                color: 'var(--text-primary)',
                resize: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit">
              Publish Report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
