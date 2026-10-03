import React, { useState, useEffect } from 'react';
import {
  Sprout,
  ShieldAlert,
  CloudSun,
  MapPin,
  Scan,
  Bot,
  Volume2,
  Sparkles,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { RiskGauge } from '../components/common/RiskGauge';
import { WeatherCard } from '../components/common/WeatherCard';
import { ShapChart } from '../components/common/ShapChart';
import { TODAYS_RISK_DATA, WEATHER_FORECAST } from '../data/riskData';
import { SAMPLE_DIAGNOSES } from '../data/diseasesData';
import { COMMUNITY_OUTBREAKS } from '../data/outbreakReports';
import { useI18n } from '../services/i18n';
import { useAuth } from '../services/authContext';
import { speechService } from '../services/speech';
import { api, DashboardDataResponse } from '../services/api';
import { ActiveTab } from '../components/layout/Navbar';
import { useLocation } from '../hooks/useLocation';

export interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectDisease: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  setActiveTab,
  onSelectDisease,
}) => {
  const { t, language, farmerMode } = useI18n();
  const { user } = useAuth();
  const { lat, lon, locationName } = useLocation();

  const [dashboardData, setDashboardData] = useState<DashboardDataResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.dashboard.getStats();
      if (res.success) {
        setDashboardData(res);
      }
    } catch (_) {
      // offline fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('good_morning');
    if (hour < 17) return t('good_afternoon');
    return t('good_evening');
  };

  const farmerName = user?.name?.split(' ')[0] || 'Vinay';
  const farmHealth = dashboardData?.stats.farmHealthScore ?? 94;
  const pestRiskScore = dashboardData?.todayRisk.riskScore ?? TODAYS_RISK_DATA.pestRiskScore;
  const temperature = dashboardData?.currentWeather.temperature ?? TODAYS_RISK_DATA.temperature;
  const humidity = dashboardData?.currentWeather.humidity ?? TODAYS_RISK_DATA.humidity;

  const handleSpeakOverview = () => {
    const text = farmerMode
      ? `Good morning ${farmerName}. Your overall crop health is ${farmHealth} percent healthy. Today's insect pest risk is calculated at ${pestRiskScore} percent. Best time to spray medicine is tomorrow morning 6 to 9:30 AM.`
      : `CropShield Command Center update for ${user?.location || 'your farm'}. Overall crop health index is ${farmHealth}%. Today's pest outbreak risk is ${pestRiskScore}%, with ${dashboardData?.stats.totalCrops || 3} monitored crops across ${dashboardData?.stats.totalAcreage || 10} acres.`;

    speechService.speak(text, language);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '80px' }}>
      {/* Top Greeting & Location Header */}
      <section
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1
              style={{
                fontSize: farmerMode ? '2rem' : '1.75rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
              }}
            >
              {getGreeting()} 👋 <span style={{ color: 'var(--primary)' }}>{farmerName}</span>
            </h1>
            <button
              onClick={handleSpeakOverview}
              title="Listen to Today's Farm Summary"
              style={{
                background: 'var(--primary-light)',
                border: 'none',
                borderRadius: '50%',
                width: 36,
                height: 36,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--primary)',
              }}
            >
              <Volume2 size={18} />
            </button>
            <button
              onClick={fetchDashboard}
              title="Refresh Telemetry"
              style={{
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-card)',
                borderRadius: '50%',
                width: 36,
                height: 36,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-muted)',
              }}
            >
              <RefreshCw size={16} className={loading ? 'pulse-radar-high' : ''} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
              marginTop: '4px',
            }}
          >
            <MapPin size={15} color="var(--primary)" />
            <span>{locationName || user?.location || t('location_label')} • Live telemetry</span>
          </div>
        </div>

        {/* Quick Action Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Button
            variant="primary"
            size="md"
            icon={<Scan size={18} />}
            onClick={() => setActiveTab('scanner')}
          >
            {t('scan_crop_btn')}
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={<Bot size={18} />}
            onClick={() => setActiveTab('assistant')}
          >
            {t('nav_assistant')}
          </Button>
        </div>
      </section>

      {/* TODAY'S OVERVIEW: 4 Metric Cards */}
      <section>
        <div
          style={{
            fontSize: '0.8125rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '14px',
          }}
        >
          {t('todays_overview')}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
            gap: '18px',
          }}
        >
          {/* Card 1: Crop Health */}
          <Card
            variant="glass"
            padding="md"
            interactive
            onClick={() => setActiveTab('farm')}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {t('crop_health_card')}
              </span>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--risk-safe-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--risk-safe)',
                }}
              >
                <Sprout size={18} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                {farmHealth}%
              </span>
              <Badge variant="safe" size="sm" dot>
                🟢 {farmHealth >= 80 ? t('good_standing') : 'At Risk'}
              </Badge>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              {dashboardData?.stats.totalCrops || 3} crops across {dashboardData?.stats.totalAcreage || 10} acres monitored.
            </p>
          </Card>

          {/* Card 2: Pest Risk */}
          <Card
            variant="glass"
            padding="md"
            interactive
            onClick={() => setActiveTab('risk')}
            style={{ cursor: 'pointer', border: '1px solid var(--risk-high-border)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {t('pest_risk_today')}
              </span>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--risk-high-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--risk-high)',
                }}
              >
                <ShieldAlert size={18} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: pestRiskScore >= 60 ? 'var(--risk-high)' : 'var(--risk-safe)', lineHeight: 1 }}>
                {pestRiskScore}%
              </span>
              <Badge variant={pestRiskScore >= 60 ? 'high' : 'safe'} size="sm" dot pulse>
                {pestRiskScore >= 60 ? `🔴 ${t('high_risk')}` : `🟢 Safe`}
              </Badge>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--risk-high-text)', marginTop: '8px', fontWeight: 600 }}>
              {dashboardData?.todayRisk.pestName || 'Whitefly & Blight risk elevated by high humidity.'}
            </p>
          </Card>

          {/* Card 3: Weather */}
          <Card
            variant="glass"
            padding="md"
            interactive
            onClick={() => setActiveTab('risk')}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Weather & Moisture
              </span>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--risk-info-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--risk-info)',
                }}
              >
                <CloudSun size={18} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                {temperature}°C
              </span>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--risk-info)' }}>
                💧 {humidity}% RH
              </span>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              Wind {dashboardData?.currentWeather.windSpeedKmh || 14.2} km/h • {dashboardData?.todayRisk.safeSprayWindow || 'Safe spray window early morning.'}
            </p>
          </Card>

          {/* Card 4: Threat Alerts */}
          <Card
            variant="glass"
            padding="md"
            interactive
            onClick={() => setActiveTab('map')}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {t('nearby_reports_label')}
              </span>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--risk-medium-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--risk-medium)',
                }}
              >
                <MapPin size={18} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--risk-high)', lineHeight: 1 }}>
                {dashboardData?.stats.unreadAlertsCount ?? TODAYS_RISK_DATA.nearbyOutbreaksCount}
              </span>
              <Badge variant="medium" size="sm">
                Active Alerts
              </Badge>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              Pest alert & safe spray telemetry synchronized.
            </p>
          </Card>
        </div>
      </section>

      {/* Main Grid: Risk Engine + Weather Telemetry + SHAP Analysis */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '24px',
        }}
      >
        {/* Left Card: Animated Risk Dial & Top Factors */}
        <Card variant="glass" padding="lg" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={20} color="var(--risk-high)" />
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                {t('pest_risk_today')}
              </h3>
            </div>
            <Badge variant="high" size="sm" dot pulse>
              Live Model
            </Badge>
          </div>

          <RiskGauge score={TODAYS_RISK_DATA.pestRiskScore} size={220} riskLevel={TODAYS_RISK_DATA.pestRiskLevel} />

          {/* Quick Factor Summary */}
          <div
            style={{
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-lg)',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              {t('risk_factors')}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                🌡️ {t('temperature')} (34°C)
              </span>
              <span style={{ fontWeight: 700, color: 'var(--risk-high)' }}>+18.4% (High)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                💧 {t('humidity')} (78%)
              </span>
              <span style={{ fontWeight: 700, color: 'var(--risk-medium)' }}>+14.2% (Medium)</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                ☀️ {t('dry_days')} (4 Days)
              </span>
              <span style={{ fontWeight: 700, color: 'var(--risk-high)' }}>+9.1% (High)</span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={<Sparkles size={15} color="var(--primary)" />}
              onClick={() => setActiveTab('risk')}
              style={{ marginTop: '4px' }}
            >
              {t('view_explanation')}
            </Button>
          </div>
        </Card>

        {/* Right Card: Weather & Spray Advisory */}
        <WeatherCard
          weather={WEATHER_FORECAST}
          isSafeToSpray={TODAYS_RISK_DATA.sprayAdvisory.isSafeToSpray}
          sprayWindow={TODAYS_RISK_DATA.sprayAdvisory.recommendedWindow}
        />
      </section>

      {/* SHAP Explainability Breakdown Section */}
      <section>
        <Card variant="solid" padding="lg" style={{ border: '1px solid var(--border-card)' }}>
          <ShapChart factors={TODAYS_RISK_DATA.shapFactors} baseValue={35} finalScore={TODAYS_RISK_DATA.pestRiskScore} />
        </Card>
      </section>

      {/* Recent Disease Scans & Community Radar Ticker */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '24px',
        }}
      >
        {/* Recent Scans */}
        <Card variant="glass" padding="lg">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
              Recent AI Diagnostics
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setActiveTab('scanner')}>
              Open Scanner →
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(dashboardData?.recentScans && dashboardData.recentScans.length > 0
              ? dashboardData.recentScans.slice(0, 3)
              : SAMPLE_DIAGNOSES.slice(0, 3)
            ).map((item: any) => {
              const isDbScan = Boolean(item.diseaseName);
              const name = isDbScan ? item.diseaseName : item.name;
              const cropName = item.crop?.name || item.cropName || 'Tomato';
              const confidence = item.confidence || 95;
              const isDemo = item.isDemo || false;
              const sev = isDbScan
                ? item.severityPercent < 25
                  ? 'safe'
                  : item.severityPercent < 50
                  ? 'medium'
                  : 'high'
                : item.severity === 'Safe'
                ? 'safe'
                : item.severity === 'Moderate'
                ? 'medium'
                : 'high';

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectDisease('tomato-late-blight');
                    setActiveTab('scanner');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    transition: 'transform 0.15s',
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={name}
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 'var(--radius-sm)',
                      objectFit: 'cover',
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>{name}</span>
                      {isDemo && (
                        <span style={{ fontSize: '0.625rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                          DEMO
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {cropName} • {confidence}% AI Confidence
                    </div>
                  </div>
                  <Badge variant={sev as any} size="sm">
                    {sev === 'safe' ? 'Safe' : sev === 'medium' ? 'Moderate' : 'High'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Live Community Threat Feed */}
        <Card variant="glass" padding="lg">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
              {t('community_title')}
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setActiveTab('map')}>
              Explore Map →
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {COMMUNITY_OUTBREAKS.slice(0, 3).map((rep) => (
              <div
                key={rep.id}
                onClick={() => setActiveTab('map')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    background: rep.severity === 'High' ? 'var(--risk-high-bg)' : 'var(--risk-medium-bg)',
                    color: rep.severity === 'High' ? 'var(--risk-high)' : 'var(--risk-medium)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.875rem',
                  }}
                >
                  <MapPin size={20} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {rep.diseaseName}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    📍 {rep.village} • <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{rep.distanceKm} km away</span>
                  </div>
                </div>

                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};
