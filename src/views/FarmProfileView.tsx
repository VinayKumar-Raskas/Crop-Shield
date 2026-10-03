import React, { useState, useEffect } from 'react';
import {
  Tractor,
  Sprout,
  Droplets,
  Thermometer,
  Layers,
  PlusCircle,
  Scan,
  ShieldCheck,
  AlertTriangle,
  History,
  FileText,
  TrendingUp,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { FARM_PLOTS, FarmPlot } from '../data/farmData';
import { useI18n } from '../services/i18n';
import { useAuth } from '../services/authContext';
import { api, ApiCrop, ApiFarm } from '../services/api';
import { ActiveTab } from '../components/layout/Navbar';

export interface FarmProfileViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectDisease: (id: string) => void;
}

export const FarmProfileView: React.FC<FarmProfileViewProps> = ({
  setActiveTab,
  onSelectDisease,
}) => {
  const { t, farmerMode } = useI18n();
  const { user } = useAuth();

  const [plots, setPlots] = useState<FarmPlot[]>(FARM_PLOTS);
  const [selectedPlot, setSelectedPlot] = useState<FarmPlot>(FARM_PLOTS[0]);
  const [isAddPlotOpen, setIsAddPlotOpen] = useState(false);
  const [farmsList, setFarmsList] = useState<ApiFarm[]>([]);

  // New plot state
  const [plotName, setPlotName] = useState('');
  const [cropName, setCropName] = useState('Tomato');
  const [acreage, setAcreage] = useState('2.0');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadBackendData = async () => {
    try {
      const farmRes = await api.farms.list();
      if (farmRes.success && farmRes.farms.length > 0) {
        setFarmsList(farmRes.farms);
        const primary = farmRes.farms[0];
        if (primary.crops && primary.crops.length > 0) {
          const mappedPlots: FarmPlot[] = primary.crops.map((c, i) => ({
            id: c.id,
            name: `${primary.name} - Plot ${i + 1}`,
            crop: c.name,
            cropScientific: c.scientificName || 'Plantae',
            acreage: c.acreage,
            sowingDate: c.plantingDate ? new Date(c.plantingDate).toLocaleDateString() : 'Active Season',
            stage: c.stage || 'Vegetative Stage',
            ndviScore: 0.78 + (i * 0.05),
            soilMoisture: 48 + i * 2,
            soilPh: 6.8,
            canopyTemp: 29.5,
            healthStatus: c.healthStatus === 'HEALTHY' ? 'Optimal' : c.healthStatus === 'AT_RISK' ? 'Vulnerable' : 'Action Needed',
            riskScore: c.healthStatus === 'HEALTHY' ? 25 : 68,
            lastScanned: 'Recent',
            imageUrl: i === 0
              ? 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80'
              : 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
          }));
          setPlots(mappedPlots);
          setSelectedPlot(mappedPlots[0]);
        }
      }
    } catch (_) {
      // offline fallback
    }
  };

  useEffect(() => {
    loadBackendData();
  }, []);

  const handleAddPlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const acreageNum = parseFloat(acreage) || 2.0;

    try {
      await api.crops.add({
        name: cropName,
        variety: 'Hybrid F1',
        acreage: acreageNum,
        stage: 'VEGETATIVE',
        healthStatus: 'HEALTHY',
      });
    } catch (err) {
      console.warn('Backend add crop fallback:', err);
    }

    const newP: FarmPlot = {
      id: `plot-${Date.now()}`,
      name: plotName || `${cropName} Block`,
      crop: cropName,
      cropScientific: cropName === 'Tomato' ? 'Solanum lycopersicum' : cropName === 'Cotton' ? 'Gossypium hirsutum' : 'Plantae',
      acreage: acreageNum,
      sowingDate: 'Today',
      stage: 'Germination Stage (Day 1)',
      ndviScore: 0.75,
      soilMoisture: 45,
      soilPh: 6.8,
      canopyTemp: 29.0,
      healthStatus: 'Optimal',
      riskScore: 30,
      lastScanned: 'Never',
      imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    };
    setPlots([...plots, newP]);
    setSelectedPlot(newP);
    setPlotName('');
    setIsSubmitting(false);
    setIsAddPlotOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <Badge variant="safe" size="md" icon={<Tractor size={14} />}>
            Farm Telemetry & Field Manager
          </Badge>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '8px' }}>
            {t('nav_farm')} & Satellite NDVI
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage agricultural plots, monitor multi-spectral NDVI canopy vigor, and log diagnostic history.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Button
            variant="primary"
            size="md"
            icon={<PlusCircle size={18} />}
            onClick={() => setIsAddPlotOpen(true)}
          >
            Add New Field Plot
          </Button>
        </div>
      </div>

      {/* Farm Summary Banner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
          gap: '16px',
        }}
      >
        <Card variant="solid" padding="md" style={{ border: '1px solid var(--border-card)' }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Total Farm Land</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
            10.0 Acres
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            3 Active Production Plots
          </p>
        </Card>

        <Card variant="solid" padding="md" style={{ border: '1px solid var(--border-card)' }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Mean NDVI Canopy Score</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--risk-safe)', marginTop: '4px' }}>
            0.82 <span style={{ fontSize: '1rem' }}>(High Vigor)</span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Sentinel-2 Multispectral
          </p>
        </Card>

        <Card variant="solid" padding="md" style={{ border: '1px solid var(--border-card)' }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Soil Moisture Status</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)', marginTop: '4px' }}>
            53.6% Avg
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Adequate Field Capacity
          </p>
        </Card>

        <Card variant="solid" padding="md" style={{ border: '1px solid var(--border-card)' }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Action Required</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--risk-high)', marginTop: '4px' }}>
            1 Plot Alert
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Tomato Late Blight in Block A
          </p>
        </Card>
      </div>

      {/* Plots Selector & Detailed Sensor Dashboard */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '24px',
        }}
      >
        {/* Left: Plot Cards List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Your Active Field Plots</h3>

          {plots.map((plot) => {
            const isSelected = selectedPlot.id === plot.id;
            return (
              <Card
                key={plot.id}
                variant={isSelected ? 'elevated' : 'glass'}
                padding="md"
                interactive
                onClick={() => setSelectedPlot(plot)}
                style={{
                  cursor: 'pointer',
                  border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-card)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <img
                  src={plot.imageUrl}
                  alt={plot.name}
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 'var(--radius-md)',
                    objectFit: 'cover',
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{plot.name}</h4>
                    <Badge
                      variant={plot.healthStatus === 'Optimal' ? 'safe' : plot.healthStatus === 'Vulnerable' ? 'medium' : 'high'}
                      size="sm"
                    >
                      {plot.healthStatus}
                    </Badge>
                  </div>

                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    🌾 {plot.crop} • {plot.acreage} Acres
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Stage: {plot.stage}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right: Selected Plot Live Telemetry */}
        <Card variant="elevated" padding="lg" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Field Plot Intelligence
              </span>
              <h3 style={{ fontSize: '1.375rem', fontWeight: 800 }}>{selectedPlot.name}</h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                {selectedPlot.crop} ({selectedPlot.cropScientific}) • {selectedPlot.acreage} Acres
              </p>
            </div>

            <Badge
              variant={selectedPlot.healthStatus === 'Optimal' ? 'safe' : selectedPlot.healthStatus === 'Vulnerable' ? 'medium' : 'high'}
              size="md"
              dot
            >
              {selectedPlot.healthStatus}
            </Badge>
          </div>

          {/* 4 Sensor Gauges */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
            }}
          >
            <div
              style={{
                background: 'var(--bg-surface-subtle)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Layers size={14} color="#16a34a" /> NDVI Canopy Index
              </span>
              <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--risk-safe)' }}>
                {selectedPlot.ndviScore}
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Dense photosynthetic foliage</span>
            </div>

            <div
              style={{
                background: 'var(--bg-surface-subtle)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Droplets size={14} color="#0284c7" /> Soil Moisture
              </span>
              <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--primary)' }}>
                {selectedPlot.soilMoisture}%
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Volumetric water content</span>
            </div>

            <div
              style={{
                background: 'var(--bg-surface-subtle)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Thermometer size={14} color="#f59e0b" /> Canopy Temperature
              </span>
              <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {selectedPlot.canopyTemp}°C
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Thermal infrared reading</span>
            </div>

            <div
              style={{
                background: 'var(--bg-surface-subtle)',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sprout size={14} color="#8b5cf6" /> Soil pH Level
              </span>
              <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {selectedPlot.soilPh}
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Optimal slightly acidic</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
            <Button
              variant="primary"
              size="md"
              icon={<Scan size={18} />}
              onClick={() => setActiveTab('scanner')}
              fullWidth
            >
              Scan Leaves on this Plot
            </Button>
          </div>
        </Card>
      </div>

      {/* ADD PLOT MODAL */}
      <Modal isOpen={isAddPlotOpen} onClose={() => setIsAddPlotOpen(false)} title="Register New Agricultural Plot">
        <form onSubmit={handleAddPlot} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Plot / Block Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. West Canal Plot"
              value={plotName}
              onChange={(e) => setPlotName(e.target.value)}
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
                Crop Sown
              </label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-card)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="Tomato">Tomato</option>
                <option value="Cotton">Bt Cotton</option>
                <option value="Paddy Rice">Paddy Rice</option>
                <option value="Potato">Potato</option>
                <option value="Maize">Maize (Corn)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Acreage
              </label>
              <input
                type="number"
                step="0.5"
                value={acreage}
                onChange={(e) => setAcreage(e.target.value)}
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
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="secondary" size="md" onClick={() => setIsAddPlotOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit">
              Save Plot
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
