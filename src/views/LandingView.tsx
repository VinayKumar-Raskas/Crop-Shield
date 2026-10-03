import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Scan,
  MapPin,
  ShieldAlert,
  Bot,
  Layers,
  Sparkles,
  Volume2,
  TrendingUp,
  Award,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Activity,
  Globe2,
  ChevronDown,
  HelpCircle,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { useI18n } from '../services/i18n';
import { ActiveTab } from '../components/layout/Navbar';

export interface LandingViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onNavigateLogin?: () => void;
  onNavigateRegister?: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  setActiveTab,
  onNavigateLogin,
  onNavigateRegister,
}) => {
  const { t, farmerMode } = useI18n();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const features = [
    {
      icon: <Scan size={26} color="#16a34a" />,
      title: 'AI Vision Crop Scanner',
      desc: 'Instant leaf-level pathogen diagnosis using deep convolutional neural networks with 98.4% accuracy.',
      tab: 'scanner' as ActiveTab,
      badge: 'Real-time Vision',
    },
    {
      icon: <ShieldAlert size={26} color="#ef4444" />,
      title: "Today's Pest Risk Engine",
      desc: 'Predictive micro-climate modeling correlating temperature, humidity, and dry spells with insect outbreaks.',
      tab: 'risk' as ActiveTab,
      badge: 'Weather AI',
    },
    {
      icon: <Layers size={26} color="#8b5cf6" />,
      title: 'Grad-CAM Explainability',
      desc: 'Transparent neural heatmaps showing exactly which leaf pixels influenced the AI disease classification.',
      tab: 'scanner' as ActiveTab,
      badge: 'Transparent AI',
    },
    {
      icon: <MapPin size={26} color="#0ea5e9" />,
      title: 'Regional Outbreak GIS Map',
      desc: 'Interactive live radar tracking confirmed pest infestations and quarantine buffers across neighboring farms.',
      tab: 'map' as ActiveTab,
      badge: 'GIS Telemetry',
    },
    {
      icon: <Bot size={26} color="#10b981" />,
      title: 'AI Farming Companion',
      desc: '24/7 agronomist chatbot providing customized organic remedies, chemical dosages, and safe spray timing.',
      tab: 'assistant' as ActiveTab,
      badge: 'Multilingual Chat',
    },
    {
      icon: <Volume2 size={26} color="#f59e0b" />,
      title: 'Voice & Farmer Mode',
      desc: 'Full accessibility with spoken audio guidance in 8 languages, large touch buttons, and simple phrasing.',
      tab: 'dashboard' as ActiveTab,
      badge: '8 Languages',
    },
  ];

  const faqs = [
    {
      q: 'Do I need expensive sensors or hardware to use CropShield?',
      a: 'No special hardware is required. Any smartphone camera works instantly for leaf scanning, and CropShield connects automatically with public Sentinel satellites and district microclimate weather stations.',
    },
    {
      q: 'Does CropShield work in regional Indian languages?',
      a: 'Yes! CropShield supports 8 languages including Hindi, Tamil, Telugu, Marathi, Punjabi, Kannada, Spanish, and English with full text-to-speech audio read-aloud.',
    },
    {
      q: 'How does CropShield calculate Today’s Pest Risk score?',
      a: 'Our AI model cross-references 12 microclimatic variables (hourly temperature, relative humidity, consecutive dry days, leaf wetness duration, and wind velocity) with biological life cycle curves of insect pests like Whiteflies and Fungal spores.',
    },
    {
      q: 'What is Grad-CAM explainability and why is it useful?',
      a: 'Grad-CAM displays a thermal attention heatmap over your leaf photo so you and your agronomist can see the exact infected tissue regions the neural network detected, eliminating AI black-box mystery.',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '64px', paddingBottom: '80px' }}>
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          paddingTop: '20px',
          paddingBottom: '24px',
          overflow: 'hidden',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
              gap: '40px',
              alignItems: 'center',
            }}
          >
            {/* Left Column: Headline & Action Buttons */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
              {/* Brand Tag Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    border: '1px solid rgba(22, 163, 74, 0.3)',
                  }}
                >
                  <Sparkles size={14} />
                  <span>🌱 CropShield • {t('brand_tagline')}</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1
                style={{
                  fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.03em',
                  color: 'var(--text-primary)',
                }}
              >
                {t('hero_title')}
              </h1>

              {/* Sub-text */}
              <p
                style={{
                  fontSize: 'clamp(1rem, 2vw, 1.1875rem)',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.65,
                  maxWidth: '560px',
                }}
              >
                {t('hero_sub')}
              </p>

              {/* Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px',
                  paddingTop: '8px',
                }}
              >
                <Button
                  variant="primary"
                  size="lg"
                  icon={<Scan size={20} />}
                  onClick={() => setActiveTab('scanner')}
                >
                  {t('scan_crop_btn')}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  icon={<MapPin size={20} />}
                  onClick={() => setActiveTab('map')}
                >
                  {t('explore_map_btn')}
                </Button>

                {onNavigateRegister && (
                  <Button
                    variant="glass"
                    size="lg"
                    icon={<UserPlus size={18} />}
                    onClick={onNavigateRegister}
                  >
                    Register Farm
                  </Button>
                )}
              </div>

              {/* Trust Micro-Badges */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  paddingTop: '16px',
                  fontSize: '0.8125rem',
                  color: 'var(--text-muted)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} color="var(--primary)" />
                  <span>No special hardware needed</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} color="var(--primary)" />
                  <span>Works in 8 Indian languages</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} color="var(--primary)" />
                  <span>PWA Offline Compatible</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Premium Agriculture Hero Visual + Floating Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              style={{ position: 'relative', width: '100%', minHeight: '440px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}
            >
              {/* Central Hero Image Card */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '420px',
                  borderRadius: 'var(--radius-2xl)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-xl)',
                  border: '1px solid var(--border-card)',
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=1200&q=85"
                  alt="Modern Agriculture Crop Monitoring"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />

                {/* Subtle Nature Gradient Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(180deg, rgba(6, 36, 23, 0.2) 0%, rgba(6, 36, 23, 0.75) 100%)',
                  }}
                />

                {/* Bottom telemetry overlay inside image */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '20px',
                    right: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#ffffff',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Active Telemetry Field
                    </div>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                      Kovilpatti Tomato Plot A
                    </div>
                  </div>
                  <Badge variant="safe" size="sm" dot pulse>
                    Live Sensor Link
                  </Badge>
                </div>
              </div>

              {/* Floating Card 1: Crop Health (Top Left) */}
              <motion.div
                className="float-animation"
                style={{
                  position: 'absolute',
                  top: '0px',
                  left: '0px',
                  zIndex: 20,
                  maxWidth: '220px',
                }}
              >
                <div
                  className="glass-panel"
                  style={{
                    padding: '16px 20px',
                    borderRadius: 'var(--radius-xl)',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
                    background: 'var(--bg-glass-heavy)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '1.125rem' }}>🌱</span>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      Crop Health Index
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--risk-safe)', lineHeight: 1 }}>
                      94%
                    </span>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--risk-safe)' }}>
                      Healthy
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 2: Today's Pest Risk (Bottom Right) */}
              <motion.div
                className="float-animation-delayed"
                style={{
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  zIndex: 20,
                  maxWidth: '240px',
                }}
              >
                <div
                  className="glass-panel"
                  style={{
                    padding: '16px 20px',
                    borderRadius: 'var(--radius-xl)',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.22)',
                    background: 'var(--bg-glass-heavy)',
                    border: '1px solid var(--risk-high-border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '1rem' }}>🌦️</span>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                        Today's Pest Risk
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--risk-high-bg)',
                        color: 'var(--risk-high-text)',
                        fontWeight: 800,
                        fontSize: '0.75rem',
                        border: '1px solid var(--risk-high-border)',
                      }}
                    >
                      🔴 HIGH
                    </span>
                    <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--risk-high)', lineHeight: 1 }}>
                      73%
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
            gap: '16px',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-2xl)',
            padding: '24px 32px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>140K+</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>Hectares Monitored</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>98.4%</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>Diagnostic Accuracy</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>50K+</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>Active Farmers</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>35+</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>Crop Disease Profiles</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container">
        <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 40px auto' }}>
          <Badge variant="safe" size="md">
            Next-Gen Agricultural Intelligence
          </Badge>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginTop: '12px' }}>
            Comprehensive AI Defense for Modern Farms
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            Powered by computer vision, meteorological predictive algorithms, and agronomic science to keep your crops healthy.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '24px',
          }}
        >
          {features.map((item, idx) => (
            <Card
              key={idx}
              variant="glass"
              padding="lg"
              interactive
              onClick={() => setActiveTab(item.tab)}
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 'var(--radius-lg)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-card)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    {item.icon}
                  </div>
                  <Badge variant="neutral" size="sm">
                    {item.badge}
                  </Badge>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {item.desc}
                </p>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--primary)',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  paddingTop: '8px',
                }}
              >
                <span>Launch Tool</span>
                <ArrowRight size={16} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container">
        <Card variant="solid" padding="xl" style={{ border: '1px solid var(--border-card)' }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 36px auto' }}>
            <Badge variant="neural" size="md">
              Simple 4-Step Diagnostic Cycle
            </Badge>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '10px' }}>
              How CropShield Protects Your Harvest
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: '24px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                1
              </div>
              <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Snap a Leaf Photo</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Take a quick photo of any diseased or spotty leaf using your smartphone or upload from gallery.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                2
              </div>
              <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Neural Diagnostics</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                CropShield vision AI analyzes fungal, bacterial, viral, and pest symptoms in under 2 seconds.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                3
              </div>
              <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Grad-CAM Verification</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                See exactly where the AI discovered the problem on the thermal attention map with full confidence metrics.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                4
              </div>
              <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Remedy & Spray Window</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Get organic recipes, chemical formulations, and the safest weather window to spray before rain.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* FAQ Accordion Section */}
      <section className="container">
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 36px auto' }}>
          <Badge variant="neutral" size="md">
            Frequently Asked Questions
          </Badge>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '10px' }}>
            Everything You Need to Know
          </h2>
        </div>

        <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <Card
                key={idx}
                variant="solid"
                padding="md"
                style={{ border: '1px solid var(--border-card)', cursor: 'pointer' }}
                onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <h4 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {faq.q}
                  </h4>
                  <ChevronDown
                    size={18}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s',
                      flexShrink: 0,
                      color: 'var(--primary)',
                    }}
                  />
                </div>

                {isOpen && (
                  <p style={{ marginTop: '10px', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {faq.a}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Emergency Call Center & Government Agri Help Banner */}
      <section className="container">
        <div
          style={{
            background: 'linear-gradient(135deg, #0c3826 0%, #062417 100%)',
            color: '#ffffff',
            borderRadius: 'var(--radius-2xl)',
            padding: '32px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            boxShadow: 'var(--shadow-xl)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '600px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PhoneCall size={20} color="#86efac" />
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#86efac', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Farmer Support Hotline
              </span>
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>
              Need Direct Advice from District Agronomists?
            </h3>
            <p style={{ fontSize: '0.9375rem', color: '#c0d8cc' }}>
              Connect with Kisan Call Center (1800-180-1551) or consult our verified agricultural extension network.
            </p>
          </div>

          <Button
            variant="voice"
            size="lg"
            icon={<Bot size={20} />}
            onClick={() => setActiveTab('assistant')}
          >
            Talk to AI Agronomist Now
          </Button>
        </div>
      </section>
    </div>
  );
};
