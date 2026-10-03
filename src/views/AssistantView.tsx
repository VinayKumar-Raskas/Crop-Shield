import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  User,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Sprout,
  ShieldAlert,
  Droplets,
  Wind,
  Sun,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Layers,
  MapPin,
  LocateFixed,
  Edit3,
  Check,
  X,
  Microscope,
  ArrowLeft,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { useI18n } from '../services/i18n';
import { speechService } from '../services/speech';
import {
  assistantService,
  AssistantChatResponse,
  AssistantPrescriptionCard,
  FarmAssistantContext,
} from '../services/assistantService';
import { weatherService } from '../services/weatherService';
import { riskService } from '../services/riskService';
import { useAuth } from '../services/authContext';
import { locationService } from '../services/locationService';
import { scanContextStore, ScanContextPayload } from '../services/scanContextStore';
import { ActiveTab } from '../components/layout/Navbar';


export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  hasAudio?: boolean;
  richCard?: AssistantPrescriptionCard;
  suggestedNextQuestions?: string[];
  isDemo?: boolean;
}

export interface AssistantViewProps {
  /** Optional: allows the assistant to navigate back to scanner */
  setActiveTab?: (tab: ActiveTab) => void;
}

export const AssistantView: React.FC<AssistantViewProps> = ({ setActiveTab }) => {
  const { t, language, farmerMode } = useI18n();
  const { user } = useAuth();

  const [farmContext, setFarmContext] = useState<FarmAssistantContext>(() => {
    const defaults = assistantService.getDefaultContext();
    // Seed location from user profile or locationService
    const resolvedLoc = locationService.current;
    return {
      ...defaults,
      location: user?.location || (resolvedLoc.name !== 'Your Farm' ? resolvedLoc.name : defaults.location),
      farmName: user?.farmName || defaults.farmName,
    };
  });
  const [isSelectingLocation, setIsSelectingLocation] = useState<boolean>(false);
  const [customLocInput, setCustomLocInput] = useState<string>('');
  const [isLocatingGPS, setIsLocatingGPS] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [activeSpeakingId, setActiveSpeakingId] = useState<string | null>(null);

  // Diagnosis context handed off from Scanner
  const [scanContext, setScanContext] = useState<ScanContextPayload | null>(null);
  // Guard: only auto-submit once per mount even if re-renders happen
  const autoSubmittedRef = useRef<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch live weather and risk telemetry whenever location changes or on mount
  useEffect(() => {
    let isMounted = true;
    const fetchLiveTelemetry = async () => {
      try {
        const resolved = locationService.current;
        const weather = await weatherService.getCurrentWeather(
          resolved.lat,
          resolved.lon,
          farmContext.location
        );
        const risk = await riskService.getTodayRisk(
          farmContext.crop.toLowerCase().includes('cotton') ? 'cotton' : 'general',
          farmContext.location,
          weather
        );
        if (!isMounted) return;

        const resolvedLevel: 'Low' | 'Moderate' | 'High' | 'Critical' =
          risk.riskLevel === 'Safe' ? 'Low' : risk.riskLevel;

        setFarmContext((prev) => ({
          ...prev,
          weather: {
            temp: weather.temperature,
            humidity: weather.humidity,
            windSpeed: weather.windSpeed,
            rainProb: weather.rainProbability,
            vpd: weather.vaporPressureDeficitKpa,
            condition: weather.condition,
          },
          outbreakRisk: {
            score: risk.compositeRiskScore,
            level: resolvedLevel,
            topThreat: risk.likelyPests[0]?.pestName || 'General Pest Pressure',
            primaryFactors: risk.shapExplanation.topDrivers
              .slice(0, 3)
              .map((d) => `${d.featureName} (${d.featureValue})`),
          },
          sprayWindow: {
            isOptimalNow: risk.sprayWindowRecommendation.isOptimal,
            recommendedSlot: risk.sprayWindowRecommendation.window,
            windCondition: `${weather.windSpeed} km/h`,
            rainCondition: `${weather.rainProbability}% rain chance`,
          },
        }));
      } catch (err) {
        console.warn('Could not update live farm telemetry:', err);
      }
    };

    fetchLiveTelemetry();
    return () => {
      isMounted = false;
    };
  }, [farmContext.location]);

  // Initialize initial greeting in selected language
  useEffect(() => {
    const greetingText = getInitialGreeting(language, farmerMode, farmContext);
    const riskLevelUpper = farmContext.outbreakRisk.level?.toUpperCase() || 'MODERATE';
    const badgeVariant =
      farmContext.outbreakRisk.level === 'Critical' || farmContext.outbreakRisk.level === 'High'
        ? ('high' as const)
        : farmContext.outbreakRisk.level === 'Moderate'
        ? ('medium' as const)
        : ('safe' as const);

    const newRichCard = {
      title: t('context_connected') || 'Farm Telemetry Connected',
      badge: `${farmContext.outbreakRisk.score}% RISK (${riskLevelUpper})`,
      badgeVariant,
      details: `${farmContext.location} • ${farmContext.crop} • Temp: ${farmContext.weather.temp}°C • Humidity: ${farmContext.weather.humidity}%`,
      sprayTiming: farmContext.sprayWindow.recommendedSlot,
      preventiveMeasures: [
        `Primary threat: ${farmContext.outbreakRisk.topThreat}`,
        `Optimal spray window: ${farmContext.sprayWindow.recommendedSlot}`,
      ],
    };
    const nextQ = [
      t('prompt_1'),
      t('prompt_2'),
      t('prompt_3'),
      t('prompt_4'),
    ];

    setMessages((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: 'msg-init',
            sender: 'assistant',
            text: greetingText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            hasAudio: true,
            richCard: newRichCard,
            suggestedNextQuestions: nextQ,
          },
        ];
      }
      if (prev.length === 1 && prev[0].id === 'msg-init') {
        return [
          {
            ...prev[0],
            text: greetingText,
            richCard: newRichCard,
            suggestedNextQuestions: nextQ,
          },
        ];
      }
      // If we have history, don't wipe it
      return prev;
    });
  }, [language, farmerMode, farmContext, t]);

  // ─── Diagnosis Context Auto-Handoff ───────────────────────────────────────
  // When the user clicks "Ask AI Advisor" from the Scanner, the scan result is
  // written into scanContextStore. On mount (or when switching to this tab)
  // we consume that context, show a banner, and auto-submit the question.
  useEffect(() => {
    if (autoSubmittedRef.current) return; // Prevent duplicate sends
    const ctx = scanContextStore.consume();
    if (!ctx) return;

    autoSubmittedRef.current = true;
    setScanContext(ctx);

    // Build the contextual question
    let question = '';
    if (ctx.mode === 'disease') {
      question = scanContextStore.buildDiseaseQuestion(ctx.result);
    } else {
      const r = ctx.result as any;
      question = `Please explain the ${r.pestName ?? 'pest'} identification result from my latest crop scan on ${r.hostCrop ?? 'my crop'}. What damage does this pest cause, what are effective organic and chemical controls, how do I prevent re-infestation, and are there ICAR or extension service recommendations available?`;
    }

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: question.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Immediatley show the user's auto-generated question in the chat
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // Call the backend service directly
    assistantService
      .generateResponse({
        query: question.trim(),
        language,
        farmerMode,
        context: farmContext,
        history: [], // For the first contextual prompt, we don't strictly need history
      })
      .then((response) => {
        const botMsg: ChatMessage = {
          id: response.id,
          sender: 'assistant',
          text: response.text,
          timestamp: response.timestamp,
          hasAudio: true,
          richCard: response.richCard,
          suggestedNextQuestions: response.suggestedNextQuestions,
          isDemo: response.isDemo,
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
        if (farmerMode) {
          handleSpeakMessage(botMsg.id, botMsg.text);
        }
      })
      .catch((err) => {
        console.error('Assistant auto-handoff error:', err);
        setIsTyping(false);
      });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount only

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputQuery;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    try {
      const history = messages.slice(-4).map((m) => ({ sender: m.sender, text: m.text }));
      const response: AssistantChatResponse = await assistantService.generateResponse({
        query: text.trim(),
        language,
        farmerMode,
        context: farmContext,
        history,
      });

      const botMsg: ChatMessage = {
        id: response.id,
        sender: 'assistant',
        text: response.text,
        timestamp: response.timestamp,
        hasAudio: true,
        richCard: response.richCard,
        suggestedNextQuestions: response.suggestedNextQuestions,
        isDemo: response.isDemo,
      };

      setIsTyping(false);
      setMessages((prev) => [...prev, botMsg]);

      // If in Farmer Mode, optionally auto-speak brief summary
      if (farmerMode) {
        handleSpeakMessage(botMsg.id, botMsg.text);
      }
    } catch (err) {
      console.error('Assistant error:', err);
      setIsTyping(false);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      speechService.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      speechService.startListening(
        language,
        (transcript) => {
          setIsListening(false);
          setInputQuery(transcript);
          handleSendMessage(transcript);
        },
        (err) => {
          setIsListening(false);
          console.warn('Voice input notice:', err);
        },
        () => setIsListening(false)
      );
    }
  };

  const handleSpeakMessage = (msgId: string, text: string) => {
    if (activeSpeakingId === msgId) {
      speechService.stopSpeaking();
      setActiveSpeakingId(null);
    } else {
      setActiveSpeakingId(msgId);
      speechService.speak(text, language, () => {
        setActiveSpeakingId(null);
      });
    }
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setIsLocatingGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (res.ok) {
            const data = await res.json();
            const district = data.address?.county || data.address?.district || data.address?.state_district || data.address?.city || data.address?.town || 'My Farm';
            const state = data.address?.state || 'India';
            const newLoc = `${district}, ${state}`;
            locationService.setCoordinates(latitude, longitude, newLoc);
            setFarmContext((prev) => ({ ...prev, location: newLoc }));
            setIsSelectingLocation(false);
          } else {
            locationService.setCoordinates(latitude, longitude);
            setFarmContext((prev) => ({ ...prev, location: `Lat ${latitude.toFixed(2)}°, Lng ${longitude.toFixed(2)}°` }));
            setIsSelectingLocation(false);
          }
        } catch (_) {
          locationService.setCoordinates(latitude, longitude);
          setFarmContext((prev) => ({ ...prev, location: `Lat ${latitude.toFixed(2)}°, Lng ${longitude.toFixed(2)}°` }));
          setIsSelectingLocation(false);
        } finally {
          setIsLocatingGPS(false);
        }
      },
      (err) => {
        console.warn('GPS location error:', err);
        setIsLocatingGPS(false);
        alert('Could not access GPS location. You can select or type your district below.');
      },
      { timeout: 10000 }
    );
  };

  const handleSelectPreset = (locName: string, cropName: string) => {
    setFarmContext((prev) => ({
      ...prev,
      location: locName,
      crop: cropName,
    }));
    locationService.setFromUserProfile(locName);
    setIsSelectingLocation(false);
  };

  const handleApplyCustomLoc = () => {
    if (customLocInput.trim()) {
      setFarmContext((prev) => ({
        ...prev,
        location: customLocInput.trim(),
      }));
      locationService.setFromUserProfile(customLocInput.trim());
      setCustomLocInput('');
      setIsSelectingLocation(false);
    }
  };

  const handleClearChat = () => {
    speechService.stopSpeaking();
    setActiveSpeakingId(null);
    const greetingText = getInitialGreeting(language, farmerMode, farmContext);
    setMessages([
      {
        id: `msg-reset-${Date.now()}`,
        sender: 'assistant',
        text: greetingText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hasAudio: true,
      },
    ]);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      height: '100%',
      overflow: 'hidden',
      maxWidth: '920px',
      width: '100%',
      margin: '0 auto',
      padding: '20px 24px 16px',
      boxSizing: 'border-box',
    }}>
      {/* Header with Title & Status */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #16a34a 0%, #064e3b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 16px rgba(22, 163, 74, 0.4)',
            }}
          >
            <Bot size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                {t('ai_assistant_title')}
              </h1>
              <Badge variant="neural" size="sm">
                Gemini 2.5 Live
              </Badge>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              {t('ai_assistant_sub')}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setIsSelectingLocation(!isSelectingLocation)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-surface-elevated)',
              border: '1.5px solid var(--primary)',
              color: 'var(--primary)',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
            title="Click to update farm location"
          >
            <MapPin size={14} />
            <span>📍 {farmContext.location}</span>
            <Edit3 size={12} style={{ opacity: 0.7 }} />
          </button>

          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw size={14} />}
            onClick={handleClearChat}
            title={t('clear_conversation')}
          >
            {t('clear_conversation')}
          </Button>
          <Badge variant="safe" size="md" dot pulse>
            Online 24/7
          </Badge>
        </div>
      </div>

      {/* gap between header and rest */}
      <div style={{ marginBottom: '12px' }} />

      {/* Context Banner: Shown if arrived from a scan result */}
      {scanContext && (
        <div
          style={{
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--primary)',
            borderRadius: 'var(--radius-lg)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '4px',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Microscope size={18} color="var(--primary)" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2px' }}>
              ACTIVE SCAN CONTEXT
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 600 }}>
              {scanContextStore.buildContextBanner(scanContext)}
            </div>
          </div>
          {setActiveTab && (
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowLeft size={16} />}
              onClick={() => setActiveTab('scanner')}
            >
              Back to Scan
            </Button>
          )}
        </div>
      )}

      {/* Location Selector Popup */}
      <AnimatePresence>
        {isSelectingLocation && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              padding: '16px',
              background: 'var(--bg-surface-elevated)',
              border: '1.5px solid var(--primary)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.9375rem' }}>
                <MapPin size={16} color="var(--primary)" />
                <span>Update Your Farm Location for Real-Time Soil & Crop Advice</span>
              </div>
              <button
                onClick={() => setIsSelectingLocation(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* GPS Auto-Detect Button */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                onClick={handleDetectGPS}
                disabled={isLocatingGPS}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  background: 'var(--primary)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  cursor: isLocatingGPS ? 'wait' : 'pointer',
                }}
              >
                <LocateFixed size={15} />
                <span>{isLocatingGPS ? 'Detecting via GPS...' : '📍 Auto-Detect My Current GPS Location'}</span>
              </button>
            </div>

            {/* Quick Regional Presets */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                Or select prominent agricultural districts:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[
                  { name: 'Guntur, Andhra Pradesh', crop: 'Chilli, Cotton & Tobacco' },
                  { name: 'Warangal, Telangana', crop: 'Cotton, Paddy & Red Gram' },
                  { name: 'Kovilpatti, Tamil Nadu', crop: 'Cotton & Tomato' },
                  { name: 'Pune, Maharashtra', crop: 'Sugarcane & Onion' },
                  { name: 'Ludhiana, Punjab', crop: 'Wheat & Mustard' },
                  { name: 'Kolar, Karnataka', crop: 'Tomato & Vegetables' },
                  { name: 'Varanasi, Uttar Pradesh', crop: 'Wheat, Mustard & Vegetables' },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectPreset(item.name, item.crop)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: farmContext.location === item.name ? 'var(--primary-light)' : 'var(--bg-surface-subtle)',
                      border: farmContext.location === item.name ? '1.5px solid var(--primary)' : '1px solid var(--border-card)',
                      color: farmContext.location === item.name ? 'var(--primary)' : 'var(--text-secondary)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Location Input */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <input
                type="text"
                placeholder="Or type custom city/district (e.g., Nizamabad, Telangana)"
                value={customLocInput}
                onChange={(e) => setCustomLocInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleApplyCustomLoc();
                }}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-card)',
                  color: 'var(--text-primary)',
                  fontSize: '0.8125rem',
                  outline: 'none',
                }}
              />
              <Button size="sm" variant="primary" onClick={handleApplyCustomLoc} disabled={!customLocInput.trim()}>
                Apply
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* gap after location selector */}
      {/* Live Farm Context Banner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
          gap: '10px',
          padding: '12px 16px',
          background: 'var(--bg-glass)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-lg)',
          backdropFilter: 'blur(12px)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sprout size={18} color="var(--primary)" />
          <div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600 }}>CROP & FIELD</div>
            <div style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{farmContext.crop}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sun size={18} color="var(--risk-medium)" />
          <div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600 }}>MICROCLIMATE</div>
            <div style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{farmContext.weather.temp}°C • {farmContext.weather.humidity}% RH</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert
            size={18}
            color={
              farmContext.outbreakRisk.level === 'Critical' || farmContext.outbreakRisk.level === 'High'
                ? 'var(--risk-high)'
                : farmContext.outbreakRisk.level === 'Moderate'
                ? 'var(--risk-medium)'
                : 'var(--risk-safe)'
            }
          />
          <div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600 }}>OUTBREAK RISK</div>
            <div
              style={{
                fontSize: '0.8125rem',
                fontWeight: 700,
                color:
                  farmContext.outbreakRisk.level === 'Critical' || farmContext.outbreakRisk.level === 'High'
                    ? 'var(--risk-high)'
                    : farmContext.outbreakRisk.level === 'Moderate'
                    ? 'var(--risk-medium)'
                    : 'var(--risk-safe)',
              }}
            >
              {farmContext.outbreakRisk.score}% ({farmContext.outbreakRisk.level})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} color="var(--risk-safe)" />
          <div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600 }}>SPRAY WINDOW</div>
            <div
              style={{
                fontSize: '0.8125rem',
                fontWeight: 700,
                color: 'var(--risk-safe-text)',
                maxWidth: '150px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={farmContext.sprayWindow.recommendedSlot}
            >
              {farmContext.sprayWindow.recommendedSlot}
            </div>
          </div>
        </div>
      </div>

      {/* gap between telemetry and chat */}
      <div style={{ marginBottom: '12px' }} />

      {/* Chat Messages Card — fills all remaining vertical space */}
      <Card
        variant="glass"
        padding="md"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          background: 'var(--bg-glass-heavy)',
        }}
      >
        <AnimatePresence>
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isSpeaking = activeSpeakingId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isUser ? 'flex-end' : 'flex-start',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    maxWidth: '88%',
                    flexDirection: isUser ? 'row-reverse' : 'row',
                  }}
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: isUser ? 'var(--color-charcoal-700)' : 'var(--primary-gradient)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      flexShrink: 0,
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    {isUser ? <User size={16} /> : <Bot size={18} />}
                  </div>

                  {/* Bubble Container */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '100%' }}>
                    <div
                      style={{
                        background: isUser ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                        color: isUser ? '#ffffff' : 'var(--text-primary)',
                        padding: '14px 18px',
                        borderRadius: isUser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                        boxShadow: 'var(--shadow-sm)',
                        border: isUser ? 'none' : '1px solid var(--border-card)',
                        fontSize: farmerMode ? '1.125rem' : '0.9375rem',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      <p style={{ color: isUser ? '#ffffff' : 'inherit' }}>{msg.text}</p>
                    </div>

                    {/* Rich Prescription Card */}
                    {msg.richCard && (
                      <div
                        style={{
                          padding: '14px 16px',
                          borderRadius: 'var(--radius-lg)',
                          background: 'var(--bg-surface-elevated)',
                          border: '1.5px solid var(--border-highlight)',
                          boxShadow: 'var(--shadow-md)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                            🌱 {msg.richCard.title}
                          </span>
                          <Badge variant={msg.richCard.badgeVariant || 'safe'} size="sm">
                            {msg.richCard.badge}
                          </Badge>
                        </div>

                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                          {msg.richCard.details}
                        </p>

                        {msg.richCard.dosage && (
                          <div
                            style={{
                              padding: '6px 10px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--primary-light)',
                              color: 'var(--primary)',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              marginBottom: '6px',
                            }}
                          >
                            🧪 Formulation & Dosage: {msg.richCard.dosage}
                          </div>
                        )}

                        {msg.richCard.organicAlternative && (
                          <div
                            style={{
                              padding: '6px 10px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--risk-safe-bg)',
                              color: 'var(--risk-safe-text)',
                              fontSize: '0.8125rem',
                              fontWeight: 600,
                              marginBottom: '6px',
                            }}
                          >
                            🌿 Organic Alternative: {msg.richCard.organicAlternative}
                          </div>
                        )}

                        {msg.richCard.sprayTiming && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={13} />
                            <span>Safe Window: {msg.richCard.sprayTiming}</span>
                          </div>
                        )}

                        {msg.richCard.preventiveMeasures && msg.richCard.preventiveMeasures.length > 0 && (
                          <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                              Recommended Checklist:
                            </div>
                            {msg.richCard.preventiveMeasures.map((step, idx) => (
                              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                <CheckCircle2 size={13} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                                <span>{step}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Suggested Follow-up Prompts */}
                    {msg.suggestedNextQuestions && msg.suggestedNextQuestions.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
                        {msg.suggestedNextQuestions.map((q, qIdx) => (
                          <button
                            key={qIdx}
                            onClick={() => handleSendMessage(q)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-full)',
                              background: 'var(--bg-surface-subtle)',
                              border: '1px solid var(--border-card)',
                              color: 'var(--text-secondary)',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.15s',
                            }}
                          >
                            💬 {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Audio Listen Pill for Assistant Messages */}
                {!isUser && msg.hasAudio && (
                  <button
                    onClick={() => handleSpeakMessage(msg.id, msg.text)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginLeft: '44px',
                      background: isSpeaking ? 'var(--primary-light)' : 'none',
                      border: 'none',
                      borderRadius: 'var(--radius-full)',
                      padding: '2px 8px',
                      color: 'var(--primary)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{isSpeaking ? (t('stop_audio') || 'Stop Audio') : (t('listen_audio') || 'Listen')}</span>
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {isTyping && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '44px', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            <Bot size={16} color="var(--primary)" />
            <span>AI agronomist is synthesizing prescription...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </Card>

      {/* gap between chat and input */}
      <div style={{ marginBottom: '8px' }} />

      {/* Voice & Text Input Box — pinned at bottom */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'var(--bg-surface-elevated)',
          padding: '8px 14px',
          borderRadius: 'var(--radius-full)',
          border: '1.5px solid var(--border-card)',
          boxShadow: 'var(--shadow-lg)',
          flexShrink: 0,
          marginBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <button
          onClick={handleToggleMic}
          title="Voice Speech Input (Multi-Lingual)"
          style={{
            background: isListening ? 'var(--risk-high)' : 'var(--bg-surface-subtle)',
            color: isListening ? '#ffffff' : 'var(--primary)',
            border: 'none',
            borderRadius: '50%',
            width: 44,
            height: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            flexShrink: 0,
          }}
          className={isListening ? 'pulse-radar-high' : ''}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        <input
          type="text"
          placeholder={isListening ? (t('listening_active') || 'Listening...') : t('type_message')}
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSendMessage();
          }}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: farmerMode ? '1.125rem' : '0.9375rem',
          }}
        />

        <Button
          variant="primary"
          size="md"
          icon={<Send size={16} />}
          onClick={() => handleSendMessage()}
          disabled={!inputQuery.trim()}
        >
          Send
        </Button>
      </div>
    </div>
  );
};

function getInitialGreeting(lang: string, isFarmer: boolean, ctx: FarmAssistantContext): string {
  switch (lang) {
    case 'te':
      return isFarmer
        ? `నమస్తే! నేను మీ క్రాప్‌షీల్డ్ వ్యవసాయ సహాయకుడిని. నేడు మీ కోవిల్‌పట్టి పొలంలో ఉష్ణోగ్రత 34°C మరియు తేమ 78% ఉంది. మీరు మందుల మోతాదు, వాతావరణం లేదా పంట తెగుళ్ల గురించి అడగవచ్చు.`
        : `నమస్కారం! క్రాప్‌షీల్డ్ AI వ్యవసాయ వేదికకు స్వాగతం. మీ కోవిల్‌పట్టి మైక్రోక్లైమేట్ మరియు ప్రస్తుత పంటల సమాచారం అనుసంధానించబడింది. నేటి తెల్లదోమ ముప్పు మరియు స్ప్రేయింగ్ సమయంపై ఎలాంటి ప్రశ్నలైనా అడగవచ్చు.`;
    case 'hi':
      return isFarmer
        ? `नमस्ते! मैं आपका क्रॉपशील्ड कृषि साथी हूं। आपके कोविलपट्टी खेत में आज 34°C तापमान और 78% नमी है। आप मुझसे दवा, छिड़काव समय या किसी भी बीमारी के बारे में पूछ सकते हैं।`
        : `नमस्ते! क्रॉपशील्ड AI फार्मिंग कम्पेनियन में आपका स्वागत है। आपके कोविलपट्टी खेत का लाइव मौसम और कीट जोखिम डेटा लोड हो चुका है। आज की फसल सुरक्षा के लिए मैं आपकी क्या मदद कर सकता हूँ?`;
    case 'ta':
      return isFarmer
        ? `வணக்கம்! நான் உங்கள் கிராప్‌ஷீல்ட் விவசாய தோழன். கோவில்பட்டி பண்ணையில் இன்று 34°C வெப்பமும் 78% ஈரப்பதமும் உள்ளது. என்ன மருந்து தெளிக்க வேண்டும் அல்லது வானிலை பற்றி கேட்கலாம்.`
        : `வணக்கம்! பயிர் பாதுகாப்பு தளத்திற்கு நல்வரவு. கோவில்பட்டி தட்பவெப்பநிலை மற்றும் பருத்தி/தக்காளி பூச்சி அபாய தகவல்கள் இணைக்கப்பட்டுள்ளன. இன்றைய விவசாய ஆலோசனைகளை கேட்கலாம்.`;
    case 'kn':
      return isFarmer
        ? `ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕ್ರಾಪ್‌ಶೀಲ್ಡ್ ಕೃಷಿ ಮಿತ್ರ. ಇಂದು ನಿಮ್ಮ ಕೋವಿಲ್ಪಟ್ಟಿ ಜಮೀನಿನಲ್ಲಿ 34°C ತಾಪಮಾನವಿದೆ. ಯಾವ ಔಷಧಿ ಸಿಂಪಡಿಸಬೇಕು ಎಂದು ಕೇಳಬಹುದು.`
        : `ನಮಸ್ಕಾರ! ಕ್ರಾಪ್‌ಶೀಲ್ಡ್ AI ಕೃಷಿ ಸಹಾಯಕ್ಕೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಜಮೀನಿನ ಹವಾಮಾನ ದತ್ತಾಂಶ ಮತ್ತು ಕೀಟ ಅಪಾಯದ ಮಾಹಿತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ. ಸಲಹೆಗಾಗಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ.`;
    case 'ml':
      return isFarmer
        ? `നമസ്കാരം! ഞാൻ നിങ്ങളുടെ ക്രോപ്ഷീൽഡ് കാർഷിക സഹായിയാണ്. ഇന്ന് 34°C ചൂടും 78% ഈർപ്പവുമുണ്ട്. എന്ത് മരുന്ന് പ്രയോഗിക്കണം അല്ലെങ്കിൽ കാലാവസ്ഥയെക്കുറിച്ച് ചോദിക്കാം.`
        : `നമസ്കാരം! ക്രോപ്ഷീൽഡ് AI പ്ലാറ്റ്‌ഫോമിലേക്ക് സ്വാഗതം. നിങ്ങളുടെ കൃഷിയിട വിവരങ്ങളും രോഗസാധ്യതയും കണക്കാക്കിയിട്ടുണ്ട്. സംശയങ്ങൾ ചോദിക്കാവുന്നതാണ്.`;
    case 'mr':
      return isFarmer
        ? `नमस्कार! मी तुमचा क्रॉपशील्ड शेती मित्र आहे. आज तुमच्या शेतात ३४°C तापमान आणि ७८% आर्द्रता आहे. औषध फवारणी किंवा किडींबद्दल काहीही विचारा.`
        : `नमस्कार! क्रॉपशील्ड AI शेती मदतनीस मध्ये आपले स्वागत आहे. कोविलपट्टी हवामान आणि पीक स्थिती जोडली गेली आहे. आपण किडींच्या नियंत्रणाविषयी विचारू शकता.`;
    default:
      return isFarmer
        ? `Namaste! I am your CropShield farming helper. Today in your field (${ctx.location}), it is ${ctx.weather.temp}°C and ${ctx.weather.humidity}% humidity. Ask me what medicine to spray, safe timings, or how to treat any sick leaf.`
        : `Hello! Welcome to CropShield AI Farming Companion. I am connected to your local microclimate telemetry for ${ctx.location}, recent disease scans, and district pest bulletins. How can I assist your farm today?`;
  }
}
