import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  CloudSun,
  Wind,
  Droplets,
  Calendar,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Volume2,
  VolumeX,
  Info,
  Activity,
  Settings2,
  X,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { RiskGauge } from '../components/common/RiskGauge';
import { useI18n } from '../services/i18n';
import { speechService } from '../services/speech';
import { riskService, XGBoostRiskResult } from '../services/riskService';
import { weatherService, CurrentWeather, WeatherForecastDay } from '../services/weatherService';
import { shapService } from '../services/shapService';
import { WeatherTelemetryCard } from '../components/risk/WeatherTelemetryCard';
import { ShapExplainabilityCard } from '../components/risk/ShapExplainabilityCard';
import { LikelyPestsCard } from '../components/risk/LikelyPestsCard';
import { SprayPlannerCard } from '../components/risk/SprayPlannerCard';
import { ActiveTab } from '../components/layout/Navbar';
import { useLocation } from '../hooks/useLocation';


export interface RiskEngineViewProps {
  setActiveTab?: (tab: ActiveTab) => void;
  onSelectDisease?: (diseaseId: string) => void;
}

export const RiskEngineView: React.FC<RiskEngineViewProps> = ({
  setActiveTab = () => {},
  onSelectDisease = () => {},
}) => {
  const { t, language, farmerMode } = useI18n();
  const { lat, lon, locationName } = useLocation();

  const [riskData, setRiskData] = useState<XGBoostRiskResult | null>(null);
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecastDays, setForecastDays] = useState<WeatherForecastDay[]>([]);
  const [selectedForecastDayIdx, setSelectedForecastDayIdx] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [showModelConfig, setShowModelConfig] = useState<boolean>(false);

  // Load telemetry data from services
  const loadRiskTelemetry = async () => {
    setIsLoading(true);
    try {
      const [weather, forecast] = await Promise.all([
        weatherService.getCurrentWeather(lat, lon, locationName),
        weatherService.get7DayForecast(lat, lon),
      ]);
      const risk = await riskService.getTodayRisk('cotton', locationName, weather, forecast);
      setRiskData(risk);
      setCurrentWeather(weather);
      setForecastDays(forecast);
    } catch (err) {
      console.error('Error loading risk data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRiskTelemetry();
  }, [lat, lon, locationName]);

  const toggleAudio = () => {
    if (isPlayingAudio) {
      speechService.stopSpeaking();
      setIsPlayingAudio(false);
    } else if (riskData) {
      setIsPlayingAudio(true);
      const textToSpeak = farmerMode ? riskData.farmerAdviceText : riskData.agronomistReportText;
      speechService.speak(textToSpeak, language, () => {
        setIsPlayingAudio(false);
      });
    }
  };

  const riskMeta = riskService.getModelMetadata();
  const shapMeta = shapService.getModelMetadata();
  const weatherMeta = weatherService.getModelMetadata();

  if (isLoading || !riskData || !currentWeather) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          gap: '16px',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            border: '4px solid var(--border-subtle)',
            borderTopColor: 'var(--primary)',
            animation: 'spin 1s linear infinite',
          }}
        />
        <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Aggregating XGBoost microclimate risk vectors...
        </div>
      </div>
    );
  }

  const sprayAdvisory = weatherService.getSprayAdvisory(currentWeather);
  const activeForecast = forecastDays[selectedForecastDayIdx] || forecastDays[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', paddingBottom: '80px' }}>
      {/* Header & Status Bar */}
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
            <Badge variant="high" size="md" dot pulse>
              Predictive Pest & Disease Intelligence
            </Badge>
            <Badge variant="medium" size="sm" icon={<Activity size={12} />}>
              DEMO MODE (SIMULATED XGBOOST)
            </Badge>
          </div>

          <h1 style={{ fontSize: '2.125rem', fontWeight: 900, marginTop: '8px' }}>
            Today's Outbreak Risk & SHAP Explainability
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '680px' }}>
            Multi-spectral gradient boosted decision trees cross-referencing microclimate telemetry, Growing Degree Days (GDD), and historical infestation vectors.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="voice"
            size="md"
            icon={isPlayingAudio ? <VolumeX size={18} /> : <Volume2 size={18} />}
            onClick={toggleAudio}
          >
            {isPlayingAudio ? 'Stop Audio' : t('listen_audio') || 'Listen Risk Advice'}
          </Button>

          <Button
            variant="glass"
            size="md"
            icon={<Settings2 size={16} />}
            onClick={() => setShowModelConfig(true)}
          >
            ML Specs
          </Button>
        </div>
      </div>

      {/* DEMO MODE DISCLAIMER BANNER */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(109, 40, 217, 0.05) 100%)',
          border: '1px solid rgba(139, 92, 246, 0.25)',
          borderLeft: '3px solid #8b5cf6',
          borderRadius: 'var(--radius-lg)',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          {/* Pill Badge */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'rgba(139, 92, 246, 0.18)',
              border: '1px solid rgba(139, 92, 246, 0.35)',
              color: '#a78bfa',
              fontSize: '0.6875rem',
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              flexShrink: 0,
            }}
          >
            <Sparkles size={11} />
            Demo
          </span>

          {/* Clean disclaimer — strip leading [DEMO MODE: ...] prefix from the string */}
          <p style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            lineHeight: 1.4,
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            XGBoost + TreeSHAP simulation &mdash;{' '}
            {(riskData.disclaimer || '')
              .replace(/^\[DEMO MODE:[^\]]+\]\s*/i, '')
              .replace(/^\[DEMO MODE:[^\]]+\]\s*/i, '')}
          </p>
        </div>

        {/* Refresh button — icon only, minimal */}
        <button
          onClick={loadRiskTelemetry}
          title="Re-Calculate Telemetry"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(139, 92, 246, 0.12)',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            color: '#a78bfa',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(139, 92, 246, 0.22)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(139, 92, 246, 0.12)';
          }}
        >
          <RefreshCw size={13} />
          Recalculate
        </button>
      </div>

      {/* TOP ROW: Animated Risk Gauge & Agronomic Spray Planner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '24px',
        }}
      >
        {/* Left: Animated Risk Gauge */}
        <Card
          variant="glass"
          padding="lg"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            borderTop: '4px solid var(--risk-high)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={20} color="var(--risk-high)" />
              <h3 style={{ fontSize: '1.1875rem', fontWeight: 800, margin: 0 }}>
                Today's Cumulative Pest Risk
              </h3>
            </div>
            <Badge variant="high" size="md" dot>
              {riskData.riskLevel.toUpperCase()} RISK
            </Badge>
          </div>

          <RiskGauge
            score={riskData.compositeRiskScore}
            size={240}
            riskLevel={riskData.riskLevel}
            label="TODAY'S OUTBREAK DANGER INDEX"
          />

          {/* Simple Farmer Summary Callout */}
          <div
            style={{
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-lg)',
              padding: '14px 16px',
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>
              {farmerMode ? '🌾 Plain Language Summary: ' : '🤖 Model Inference: '}
            </strong>
            {riskData.farmerAdviceText}
          </div>
        </Card>

        {/* Right: Certified Spray Window Planner */}
        <SprayPlannerCard advisory={sprayAdvisory} />
      </div>

      {/* SECOND ROW: Microclimate Telemetry Card */}
      <WeatherTelemetryCard weather={currentWeather} />

      {/* THIRD ROW: TreeSHAP Feature Attribution (Explainable AI) */}
      <ShapExplainabilityCard
        explanation={riskData.shapExplanation}
        farmerMode={farmerMode}
      />

      {/* FOURTH ROW: Likely Pests Active Today (XGBoost Output) */}
      <LikelyPestsCard
        pests={riskData.likelyPests}
        setActiveTab={setActiveTab}
        onSelectPestForInspection={(pestId) => {
          onSelectDisease(pestId);
        }}
      />

      {/* FIFTH ROW: 7-Day Risk & Weather Trajectory Forecast Ribbon */}
      <Card variant="solid" padding="lg" style={{ border: '1px solid var(--border-card)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
              7-Day Pest Outbreak Risk & Weather Trajectory
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Multi-day forecasting helping farmers schedule preventative bio-sprays before critical risk spikes.
            </p>
          </div>

          <Badge variant="neutral" size="sm">
            Updated Hourly (Open-Meteo)
          </Badge>
        </div>

        {/* Forecast Days Ribbon */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          {forecastDays.map((item, idx) => {
            const isSelected = selectedForecastDayIdx === idx;
            const isCrit = item.riskLevel === 'Critical';
            const isHigh = item.riskLevel === 'High';
            const isMod = item.riskLevel === 'Moderate';

            return (
              <div
                key={idx}
                onClick={() => setSelectedForecastDayIdx(idx)}
                style={{
                  padding: '14px 12px',
                  borderRadius: 'var(--radius-xl)',
                  background: isSelected ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                  border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  cursor: 'pointer',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  transition: 'all 0.2s',
                  boxShadow: isSelected ? 'var(--shadow-md)' : 'none',
                }}
              >
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.day}
                </span>

                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)' }}>
                  {item.tempMax}° / {item.tempMin}°
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {item.condition}
                </div>

                <div
                  style={{
                    padding: '3px 8px',
                    borderRadius: '999px',
                    background: isCrit
                      ? 'rgba(239, 68, 68, 0.15)'
                      : isHigh
                      ? 'rgba(245, 158, 11, 0.15)'
                      : isMod
                      ? 'rgba(59, 130, 246, 0.15)'
                      : 'rgba(16, 185, 129, 0.15)',
                    color: isCrit
                      ? '#ef4444'
                      : isHigh
                      ? '#f59e0b'
                      : isMod
                      ? '#3b82f6'
                      : '#10b981',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    marginTop: '4px',
                  }}
                >
                  {item.pestRiskScore}% Risk
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Day Telemetry Deep-Dive */}
        <div
          style={{
            background: 'var(--bg-surface-subtle)',
            borderRadius: 'var(--radius-xl)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
              DETAILED TELEMETRY FOR {activeForecast.day.toUpperCase()} ({activeForecast.date})
            </div>
            <div style={{ fontSize: '1.1875rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
              {activeForecast.condition} • Peak Wind: {activeForecast.windSpeed} km/h
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Humidity</span>
              <div style={{ fontSize: '1.0625rem', fontWeight: 800 }}>{activeForecast.humidity}%</div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rain Chance</span>
              <div style={{ fontSize: '1.0625rem', fontWeight: 800 }}>{activeForecast.rainChance}%</div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Outbreak Alert</span>
              <div
                style={{
                  fontSize: '1.0625rem',
                  fontWeight: 800,
                  color:
                    activeForecast.pestRiskScore > 75
                      ? 'var(--risk-high)'
                      : activeForecast.pestRiskScore > 50
                      ? 'var(--risk-medium)'
                      : 'var(--risk-safe)',
                }}
              >
                {activeForecast.riskLevel.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* MACHINE LEARNING SPECS MODAL */}
      {showModelConfig && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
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
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Settings2 size={18} color="var(--primary)" />
                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800 }}>
                  XGBoost & TreeSHAP ML Pipeline Specs
                </h3>
              </div>
              <button
                onClick={() => setShowModelConfig(false)}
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

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <div>
                <strong>Model Architecture:</strong> {riskMeta.name} ({riskMeta.algorithm})
              </div>
              <div>
                <strong>Feature Dimensions:</strong> {riskMeta.featuresCount} Environmental & Phenological Variables
              </div>
              <div>
                <strong>Validation Metric:</strong> {riskMeta.aucRocScore}
              </div>
              <div>
                <strong>Explainability Algorithm:</strong> {shapMeta.explainerAlgorithm} ({shapMeta.treeCount} Trees)
              </div>
              <div>
                <strong>Meteorological Engine:</strong> {weatherMeta.provider}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <Button variant="primary" size="md" onClick={() => setShowModelConfig(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
