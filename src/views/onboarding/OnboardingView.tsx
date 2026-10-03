import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Tractor,
  Droplets,
  Bell,
  Sparkles,
  Volume2,
  Layers,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../services/authContext';
import { useI18n, SUPPORTED_LANGUAGES, LanguageCode } from '../../services/i18n';
import { CROPS_DATA } from '../../data/cropsData';

export interface OnboardingViewProps {
  onComplete: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const { user, completeOnboarding } = useAuth();
  const { language, setLanguage, farmerMode, setFarmerMode } = useI18n();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 4;

  // Form State
  const [farmName, setFarmName] = useState(user?.farmName || `${user?.name || 'Farmer'}'s Field`);
  const [location, setLocation] = useState(user?.location || '');
  const [selectedCrops, setSelectedCrops] = useState<string[]>(['Tomato', 'Cotton']);
  const [acreage, setAcreage] = useState<number>(5.0);
  const [irrigation, setIrrigation] = useState<string>('Drip Irrigation');
  const [soilType, setSoilType] = useState<string>('Black Cotton Soil');
  const [alertChannel, setAlertChannel] = useState<'whatsapp' | 'sms' | 'push'>('whatsapp');
  const [enableVoiceByDefault, setEnableVoiceByDefault] = useState(true);

  const toggleCrop = (cropName: string) => {
    if (selectedCrops.includes(cropName)) {
      if (selectedCrops.length > 1) {
        setSelectedCrops(selectedCrops.filter((c) => c !== cropName));
      }
    } else {
      setSelectedCrops([...selectedCrops, cropName]);
    }
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete Onboarding
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#86efac', '#10b981', '#fbbf24'],
      });

      completeOnboarding({
        farmName,
        location,
        crops: selectedCrops,
        acreage,
        irrigationType: irrigation,
        soilType,
        alertChannel,
        isOnboarded: true,
      });

      setTimeout(() => {
        onComplete();
      }, 1200);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '840px',
          background: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-2xl)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--border-card)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Progress Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #062417 0%, #0c3826 100%)',
            padding: '24px 32px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-md)',
                background: 'var(--primary-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sprout size={20} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#86efac', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Farm Intelligence Setup
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                Step {currentStep} of {totalSteps}
              </h3>
            </div>
          </div>

          {/* Stepper Dots */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {[1, 2, 3, 4].map((stepNum) => (
              <div
                key={stepNum}
                style={{
                  width: stepNum === currentStep ? 28 : 10,
                  height: 10,
                  borderRadius: '999px',
                  background: stepNum <= currentStep ? '#22c55e' : 'rgba(255, 255, 255, 0.25)',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>
        </div>

        {/* Wizard Content Body */}
        <div style={{ padding: '36px', minHeight: '380px' }}>
          <AnimatePresence mode="wait">
            {/* STEP 1: Farm Profile & Location */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Name Your Farm & Region
                  </h2>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    This connects your dashboard to the closest meteorological weather radar and agronomist cluster.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                      Farm or Field Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Vinay Green Farms"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        border: '1px solid var(--border-card)',
                        color: 'var(--text-primary)',
                        fontSize: '0.9375rem',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                      District / Agricultural Hub Location
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        placeholder="e.g. Kovilpatti, Tamil Nadu"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '12px 16px 12px 42px',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--bg-surface-subtle)',
                          border: '1px solid var(--border-card)',
                          color: 'var(--text-primary)',
                          fontSize: '0.9375rem',
                        }}
                      />
                      <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                        <MapPin size={18} />
                      </span>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                      Preferred Voice & UI Language
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 120px), 1fr))', gap: '8px' }}>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => setLanguage(lang.code)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-md)',
                            background: language === lang.code ? 'var(--primary-light)' : 'var(--bg-surface-subtle)',
                            border: `1.5px solid ${language === lang.code ? 'var(--primary)' : 'var(--border-card)'}`,
                            color: language === lang.code ? 'var(--primary)' : 'var(--text-primary)',
                            fontSize: '0.8125rem',
                            fontWeight: language === lang.code ? 700 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <span>{lang.flag}</span>
                          <span>{lang.nativeLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Select Primary Crops */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    What Crops Do You Grow?
                  </h2>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Select one or more crops to calibrate personalized disease scanners and risk alerts.
                  </p>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
                    gap: '12px',
                    maxHeight: '320px',
                    overflowY: 'auto',
                  }}
                >
                  {CROPS_DATA.map((crop) => {
                    const isSelected = selectedCrops.includes(crop.name);
                    return (
                      <div
                        key={crop.id}
                        onClick={() => toggleCrop(crop.name)}
                        style={{
                          position: 'relative',
                          borderRadius: 'var(--radius-lg)',
                          overflow: 'hidden',
                          border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-card)'}`,
                          cursor: 'pointer',
                          boxShadow: isSelected ? 'var(--shadow-md)' : 'none',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ height: '90px', width: '100%', overflow: 'hidden' }}>
                          <img
                            src={crop.imageUrl}
                            alt={crop.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              transform: isSelected ? 'scale(1.05)' : 'none',
                              transition: 'transform 0.3s',
                            }}
                          />
                        </div>

                        <div style={{ padding: '8px 10px', background: 'var(--bg-surface-elevated)' }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {crop.name}
                          </div>
                          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                            {crop.category}
                          </div>
                        </div>

                        {isSelected && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '6px',
                              right: '6px',
                              background: 'var(--primary)',
                              color: '#ffffff',
                              borderRadius: '50%',
                              width: 22,
                              height: 22,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <CheckCircle2 size={14} strokeWidth={3} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 3: Farm Size, Irrigation & Soil */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Farm Size & Field Setup
                  </h2>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Configure acreage and water management for dosage calculations.
                  </p>
                </div>

                {/* Acreage Slider */}
                <div
                  style={{
                    background: 'var(--bg-surface-subtle)',
                    padding: '20px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      Total Cultivated Land
                    </span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                      {acreage} Acres
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0.5"
                    max="50"
                    step="0.5"
                    value={acreage}
                    onChange={(e) => setAcreage(parseFloat(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    <span>0.5 Acre (Smallholder)</span>
                    <span>25 Acres</span>
                    <span>50+ Acres (Commercial)</span>
                  </div>
                </div>

                {/* Irrigation System */}
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Primary Irrigation Source
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '8px' }}>
                    {['Drip Irrigation', 'Borewell / Tube', 'Canal Water', 'Rainfed / Natural'].map((irrig) => (
                      <button
                        key={irrig}
                        type="button"
                        onClick={() => setIrrigation(irrig)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-md)',
                          background: irrigation === irrig ? 'var(--primary-light)' : 'var(--bg-surface-subtle)',
                          border: `1.5px solid ${irrigation === irrig ? 'var(--primary)' : 'var(--border-card)'}`,
                          color: irrigation === irrig ? 'var(--primary)' : 'var(--text-primary)',
                          fontWeight: irrigation === irrig ? 700 : 500,
                          fontSize: '0.8125rem',
                          cursor: 'pointer',
                        }}
                      >
                        💧 {irrig}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Soil Type */}
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Soil Type
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '8px' }}>
                    {['Black Cotton Soil', 'Red Loamy Soil', 'Clayey Soil', 'Alluvial Soil'].map((soil) => (
                      <button
                        key={soil}
                        type="button"
                        onClick={() => setSoilType(soil)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-md)',
                          background: soilType === soil ? 'var(--primary-light)' : 'var(--bg-surface-subtle)',
                          border: `1.5px solid ${soilType === soil ? 'var(--primary)' : 'var(--border-card)'}`,
                          color: soilType === soil ? 'var(--primary)' : 'var(--text-primary)',
                          fontWeight: soilType === soil ? 700 : 500,
                          fontSize: '0.8125rem',
                          cursor: 'pointer',
                        }}
                      >
                        🌱 {soil}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: Preferences & Launch */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <div>
                  <Badge variant="safe" size="md" icon={<Sparkles size={14} />}>
                    Setup Almost Done!
                  </Badge>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px' }}>
                    Alert Preferences & Accessibility
                  </h2>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Choose how you want to receive disease alerts and manage interface modes.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {/* Farmer Mode Selection */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'var(--bg-surface-subtle)',
                      padding: '16px',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-card)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 700 }}>
                        Enable Farmer Mode by Default
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        Larger touch buttons, simplified plain wording, and auto-audio narration.
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={farmerMode}
                      onChange={(e) => setFarmerMode(e.target.checked)}
                      style={{ accentColor: 'var(--primary)', width: 20, height: 20, cursor: 'pointer' }}
                    />
                  </div>

                  {/* Alert Channel */}
                  <div>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                      Preferred Outbreak Alert Channel
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                      {[
                        { id: 'whatsapp', label: 'WhatsApp', icon: '💬' },
                        { id: 'sms', label: 'SMS Text', icon: '📱' },
                        { id: 'push', label: 'App Push', icon: '🔔' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setAlertChannel(item.id as any)}
                          style={{
                            padding: '10px',
                            borderRadius: 'var(--radius-md)',
                            background: alertChannel === item.id ? 'var(--primary-light)' : 'var(--bg-surface-subtle)',
                            border: `1.5px solid ${alertChannel === item.id ? 'var(--primary)' : 'var(--border-card)'}`,
                            color: alertChannel === item.id ? 'var(--primary)' : 'var(--text-primary)',
                            fontWeight: alertChannel === item.id ? 700 : 500,
                            fontSize: '0.8125rem',
                            cursor: 'pointer',
                          }}
                        >
                          {item.icon} {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Final Summary Card */}
                <div
                  style={{
                    background: 'var(--primary-light)',
                    border: '1px solid var(--border-highlight)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--primary)' }}>
                      🌱 {farmName} Ready
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {acreage} Acres • {selectedCrops.join(', ')} • {location}
                    </div>
                  </div>
                  <Badge variant="safe" size="sm">
                    Verified
                  </Badge>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Wizard Footer Navigation */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            padding: '20px 36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-surface)',
          }}
        >
          {currentStep > 1 ? (
            <Button
              variant="secondary"
              size="md"
              icon={<ArrowLeft size={16} />}
              onClick={handleBack}
            >
              Back
            </Button>
          ) : (
            <div />
          )}

          <Button
            variant="primary"
            size="lg"
            icon={<ArrowRight size={18} />}
            iconPosition="right"
            onClick={handleNext}
          >
            {currentStep === totalSteps ? 'Launch CropShield Intelligence Center 🚀' : 'Next Step →'}
          </Button>
        </div>
      </div>
    </div>
  );
};
