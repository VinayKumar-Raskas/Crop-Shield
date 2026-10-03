import React, { useState, useEffect, useCallback } from 'react';
import {
  MapPin,
  Filter,
  PlusCircle,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Layers,
  Search,
  CheckCircle2,
  X,
  Send,
  Navigation,
  Sliders,
  ThumbsUp,
  Shield,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { OutbreakReport } from '../data/outbreakReports';
import { mapService, OutbreakFilterOptions, NewOutbreakSubmission } from '../services/mapService';
import { useI18n } from '../services/i18n';
import { InteractiveLeafletMap } from '../components/map/InteractiveLeafletMap';
import { MobileOutbreakBottomSheet } from '../components/map/MobileOutbreakBottomSheet';
import { ReportSubmissionModal } from '../components/map/ReportSubmissionModal';
import { ActiveTab } from '../components/layout/Navbar';
import { useLocation } from '../hooks/useLocation';

export interface RiskMapViewProps {
  setActiveTab?: (tab: ActiveTab) => void;
  onSelectDisease?: (diseaseId: string) => void;
}

export const RiskMapView: React.FC<RiskMapViewProps> = ({
  setActiveTab = () => {},
  onSelectDisease = () => {},
}) => {
  const { t, farmerMode } = useI18n();
  const { lat, lon } = useLocation();

  const farmerLocation = mapService.getFarmerLocation();

  const [reports, setReports] = useState<OutbreakReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<OutbreakReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters State
  const [filterType, setFilterType] = useState<'All' | 'Foliar Diseases' | 'Insect Pests'>('All');
  const [filterCrop, setFilterCrop] = useState<string>('All');
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [filterRadius, setFilterRadius] = useState<number>(30); // km
  const [filterVerifiedOnly, setFilterVerifiedOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Mobile Drawer State
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState<boolean>(false);

  // Fetch Reports
  const loadReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await mapService.getOutbreakReports({
        type: filterType,
        crop: filterCrop,
        severity: filterSeverity as any,
        verifiedOnly: filterVerifiedOnly,
        radiusKm: filterRadius,
        userLat: lat,
        userLng: lon,
      });

      const filtered = data.filter((r) => {
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return (
            r.diseaseName.toLowerCase().includes(q) ||
            r.crop.toLowerCase().includes(q) ||
            r.village.toLowerCase().includes(q)
          );
        }
        return true;
      });

      setReports(filtered);
      if (filtered.length > 0 && !selectedReport) {
        setSelectedReport(filtered[0]);
      }
    } catch (err) {
      console.error('Error fetching outbreak reports:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filterType, filterCrop, filterSeverity, filterRadius, filterVerifiedOnly, searchQuery, farmerLocation.lat, farmerLocation.lng, selectedReport]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Handle marker / report selection
  const handleSelectReport = (report: OutbreakReport) => {
    setSelectedReport(report);
    setIsMobileSheetOpen(true);
  };

  // Upvote Report
  const handleUpvote = async (reportId: string) => {
    const updated = await mapService.upvoteReport(reportId);
    if (updated) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      if (selectedReport?.id === reportId) {
        setSelectedReport(updated);
      }
    }
  };

  // Submit Outbreak Report
  const handleSubmitReport = async (submission: NewOutbreakSubmission) => {
    const created = await mapService.submitOutbreakReport(submission);
    setReports((prev) => [created, ...prev]);
    setSelectedReport(created);
    setIsMobileSheetOpen(true);
  };

  // Jump to Scanner with this disease
  const handleInspectInScanner = (diseaseName: string) => {
    const lower = diseaseName.toLowerCase();
    let diseaseId = 'tomato-late-blight';
    if (lower.includes('whitefly')) diseaseId = 'cotton-whitefly';
    else if (lower.includes('rice') || lower.includes('blight')) diseaseId = 'rice-bacterial-blight';
    else if (lower.includes('potato')) diseaseId = 'potato-early-blight';
    else if (lower.includes('armyworm') || lower.includes('maize')) diseaseId = 'maize-fall-armyworm';

    onSelectDisease(diseaseId);
    setActiveTab('scanner');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '80px' }}>
      {/* Header & Broadcast Action */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="info" size="md" icon={<Navigation size={14} />}>
              OpenStreetMap GIS Outbreak Radar
            </Badge>
            <Badge variant="safe" size="sm" icon={<Shield size={12} />}>
              PRIVACY GUARD ACTIVE (±600M)
            </Badge>
          </div>

          <h1 style={{ fontSize: '2.125rem', fontWeight: 900, marginTop: '8px' }}>
            Community Disease & Pest Outbreak Radar
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '680px' }}>
            Real-time geospatial surveillance tracking verified agricultural pathogens within your farming cluster.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="primary"
            size="md"
            icon={<PlusCircle size={18} />}
            onClick={() => setIsReportModalOpen(true)}
          >
            {t('report_problem_btn') || 'Broadcast Outbreak Alert'}
          </Button>
        </div>
      </div>

      {/* FILTER CONTROLS BAR */}
      <Card
        variant="glass"
        padding="md"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          border: '1px solid var(--border-card)',
        }}
      >
        {/* Row 1: Type Tabs & Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          {/* Type Toggle Tabs */}
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--bg-surface-subtle)',
              padding: '3px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {(['All', 'Foliar Diseases', 'Insect Pests'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                style={{
                  padding: '5px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  background: filterType === type ? 'var(--primary)' : 'transparent',
                  color: filterType === type ? '#ffffff' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: '220px', flex: 1, maxWidth: '340px' }}>
            <Search
              size={16}
              color="var(--text-muted)"
              style={{ position: 'absolute', top: '50%', left: '10px', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search village, disease, crop..."
              style={{
                width: '100%',
                padding: '6px 10px 6px 32px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.8125rem',
              }}
            />
          </div>
        </div>

        {/* Row 2: Crop, Severity, Verified & Radius Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.8125rem',
          }}
        >
          {/* Crop Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Crop:</span>
            <select
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}
            >
              <option value="All">All Crops</option>
              <option value="Cotton">Cotton</option>
              <option value="Tomato">Tomato</option>
              <option value="Paddy">Paddy Rice</option>
              <option value="Maize">Maize (Corn)</option>
              <option value="Chilli">Chilli Pepper</option>
              <option value="Potato">Potato</option>
            </select>
          </div>

          {/* Severity Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Severity:</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical Threat</option>
              <option value="High">High Threat</option>
              <option value="Moderate">Moderate</option>
              <option value="Safe">Safe / Controlled</option>
            </select>
          </div>

          {/* Verified by Agronomist Only Checkbox */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              color: filterVerifiedOnly ? 'var(--primary)' : 'var(--text-secondary)',
            }}
          >
            <input
              type="checkbox"
              checked={filterVerifiedOnly}
              onChange={(e) => setFilterVerifiedOnly(e.target.checked)}
              style={{ accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            <span>✓ Verified by Agronomist Only</span>
          </label>

          {/* Radius Slider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Radius:</span>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={filterRadius}
              onChange={(e) => setFilterRadius(Number(e.target.value))}
              style={{ width: '90px', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{filterRadius} km</span>
          </div>
        </div>
      </Card>

      {/* MAIN MAP & COMMUNITY FEED LAYOUT */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 380px',
          gap: '20px',
          minHeight: '580px',
        }}
        className="risk-map-layout-grid"
      >
        {/* Left Interactive Leaflet Map Surface */}
        <div
          style={{
            position: 'relative',
            borderRadius: 'var(--radius-2xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border-card)',
            minHeight: '520px',
            background: '#09090b',
          }}
        >
          <InteractiveLeafletMap
            reports={reports}
            selectedReport={selectedReport}
            onSelectReport={handleSelectReport}
            farmerLocation={farmerLocation}
          />
        </div>

        {/* Right Community Outbreak Feed / Selected Report Drawer (Desktop) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxHeight: '620px',
            overflowY: 'auto',
          }}
        >
          {/* Active Selected Report Deep Dive Card */}
          {selectedReport && (
            <MobileOutbreakBottomSheet
              report={selectedReport}
              onClose={() => setSelectedReport(null)}
              onUpvote={handleUpvote}
              onInspectInScanner={handleInspectInScanner}
            />
          )}

          {/* Outbreak Feed List Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 8px',
            }}
          >
            <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--text-secondary)' }}>
              Nearby Active Outbreaks ({reports.length})
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Within {filterRadius} km
            </span>
          </div>

          {/* List of Report Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {reports.map((report) => {
              const isSelected = selectedReport?.id === report.id;
              const isCrit = report.severity === 'Critical';
              const isHigh = report.severity === 'High';

              return (
                <div
                  key={report.id}
                  onClick={() => handleSelectReport(report)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-lg)',
                    background: isSelected ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                    border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <img
                    src={report.imageUrl}
                    alt={report.diseaseName}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 'var(--radius-md)',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />

                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span
                        style={{
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                          overflow: 'hidden',
                        }}
                      >
                        {report.diseaseName}
                      </span>
                      <span
                        style={{
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          color: isCrit ? '#ef4444' : isHigh ? '#f59e0b' : '#10b981',
                        }}
                      >
                        {report.severity}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {report.crop} • {report.village}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: '4px',
                        fontSize: '0.6875rem',
                      }}
                    >
                      <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                        📍 {report.distanceKm} km away
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>{report.timeAgo}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* REPORT SUBMISSION MODAL */}
      <ReportSubmissionModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmit={handleSubmitReport}
      />
    </div>
  );
};
