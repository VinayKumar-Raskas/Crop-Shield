import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Upload,
  Sparkles,
  RefreshCw,
  Volume2,
  VolumeX,
  Share2,
  BookmarkCheck,
  MapPin,
  Bot,
  AlertTriangle,
  ShieldCheck,
  Sliders,
  CheckCircle2,
  X,
  Layers,
  ChevronDown,
  RotateCw,
  Bug,
  Leaf,
  Settings2,
  Activity,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { useI18n } from '../services/i18n';
import { speechService } from '../services/speech';
import { ActiveTab } from '../components/layout/Navbar';
import {
  visionService,
  VisionPredictionResult,
  DEMO_DISEASE_PROFILES,
} from '../services/visionService';
import {
  pestService,
  PestIdentificationResult,
  DEMO_PEST_PROFILES,
} from '../services/pestService';
import { DiseaseResultCard } from '../components/scanner/DiseaseResultCard';
import { PestResultCard } from '../components/scanner/PestResultCard';
import { ScanningOverlay } from '../components/scanner/ScanningOverlay';
import { CameraCaptureSection } from '../components/scanner/CameraCaptureSection';
import { SampleSpecimenGallery } from '../components/scanner/SampleSpecimenGallery';
import { api } from '../services/api';

export interface ScannerViewProps {
  selectedDiseaseId: string | null;
  onSelectDisease: (id: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  onReportOutbreak?: (disease: any) => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  selectedDiseaseId,
  onSelectDisease,
  setActiveTab,
  onReportOutbreak,
}) => {
  const { t, language } = useI18n();

  // Mode: Leaf Pathogen Vision vs Insect Pest Identifier
  const [scanMode, setScanMode] = useState<'disease' | 'pest'>('disease');

  // Active Diagnosis Results (null initially unless selectedDiseaseId provided)
  const [activeDiseaseResult, setActiveDiseaseResult] = useState<VisionPredictionResult | null>(
    () => {
      if (selectedDiseaseId) {
        return DEMO_DISEASE_PROFILES.find((d) => d.id === selectedDiseaseId) || null;
      }
      return null;
    }
  );
  const [activePestResult, setActivePestResult] = useState<PestIdentificationResult | null>(null);

  // Progressive Scanning State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<number>(1);
  const [currentScanningImage, setCurrentScanningImage] = useState<string>('');
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);

  // Live Camera State
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  // Drag-and-drop & Upload preview state
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [customImagePreview, setCustomImagePreview] = useState<string | null>(null);
  const [imageRotation, setImageRotation] = useState<number>(0);

  // Model Metadata & Architecture Settings Modal
  const [showModelConfig, setShowModelConfig] = useState<boolean>(false);
  const [apiEndpoint, setApiEndpoint] = useState<string>(
    import.meta.env?.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api/ml/predict-disease`
      : '/api/ml/predict-disease'
  );
  const [isLiveMode, setIsLiveMode] = useState<boolean>(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize when selectedDiseaseId prop changes
  useEffect(() => {
    if (selectedDiseaseId) {
      const found = DEMO_DISEASE_PROFILES.find((d) => d.id === selectedDiseaseId);
      if (found) {
        setScanMode('disease');
        setActiveDiseaseResult(found);
      }
    }
  }, [selectedDiseaseId]);

  // Run Progressive AI Analysis Pipeline
  const runDiagnosticInference = async (
    imageSource: string | File,
    presetResult?: VisionPredictionResult | PestIdentificationResult
  ) => {
    setIsAnalyzing(true);
    setDiagnosisError(null);
    setAnalysisStep(1);
    speechService.stopSpeaking();

    // If this is a personal upload/capture, clear previous result immediately so the old card is not shown
    if (!presetResult) {
      setActiveDiseaseResult(null);
      setActivePestResult(null);
    }

    const imagePreviewUrl =
      typeof imageSource === 'string' ? imageSource : URL.createObjectURL(imageSource);
    setCurrentScanningImage(imagePreviewUrl);

    // Progressive step transitions (4 stages of neural analysis)
    const t1 = setTimeout(() => setAnalysisStep(2), 400);
    const t2 = setTimeout(() => setAnalysisStep(3), 800);
    const t3 = setTimeout(() => setAnalysisStep(4), 1200);

    try {
      if (scanMode === 'disease') {
        let result: VisionPredictionResult;
        if (presetResult && 'diseaseName' in presetResult) {
          result = presetResult as VisionPredictionResult;
          await new Promise((r) => setTimeout(r, 1000));
        } else {
          result = await visionService.analyzeLeaf(imageSource);

          // Auto record real scan to database history
          if (result.status === 'success' || result.status === 'uncertain') {
            api.scans
              .record({
                cropId: result.cropId,
                diseaseName: result.diseaseName,
                diseaseScientificName: result.scientificName,
                imageUrl: result.imageUrl,
                confidence: result.confidence,
                severityPercent: result.severityPercent,
                pathogenType: (result.pathogenType || 'UNKNOWN').toUpperCase() as any,
                symptoms: result.symptoms,
                organicRemedies:
                  result.organicRemedies && result.organicRemedies.length > 0
                    ? result.organicRemedies
                    : result.organicRemedy
                    ? [result.organicRemedy]
                    : [],
                chemicalTreatments:
                  result.chemicalGuidance && result.chemicalGuidance.length > 0
                    ? result.chemicalGuidance
                    : result.chemicalRemedy
                    ? [result.chemicalRemedy]
                    : [],
                isDemo: false,
              })
              .catch((e) => console.warn('[ScannerView] Auto-record scan notice:', e));
          }
        }

        setIsAnalyzing(false);
        setActiveDiseaseResult(result);
        onSelectDisease(result.id);

        if (result.severity === 'Safe' && result.status !== 'unsupported_image') {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#22c55e', '#86efac', '#10b981'],
          });
        }
      } else {
        let result: PestIdentificationResult;
        if (presetResult && 'pestName' in presetResult) {
          result = presetResult as PestIdentificationResult;
          await new Promise((r) => setTimeout(r, 1000));
        } else {
          result = await pestService.identifyPest(imageSource);
        }

        setIsAnalyzing(false);
        setActivePestResult(result);

        if (result.severity === 'Safe') {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#22c55e', '#86efac', '#10b981'],
          });
        }
      }
    } catch (err: any) {
      console.error('Diagnosis inference error:', err);
      setIsAnalyzing(false);
      setDiagnosisError(
        err?.message || 'Vision diagnosis failed on the uploaded image. Please check your network or try another photo.'
      );
      setActiveDiseaseResult(null);
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    }
  };

  // Handle Camera Capture
  const handleCameraCapture = (imageDataUrl: string) => {
    setIsCameraActive(false);
    setCustomImagePreview(imageDataUrl);
    runDiagnosticInference(imageDataUrl);
  };

  // Handle File Input Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setCustomImagePreview(dataUrl);
        runDiagnosticInference(file);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setCustomImagePreview(dataUrl);
        runDiagnosticInference(file);
      };
      reader.readAsDataURL(file);
    }
  };

  // Rotate custom image preview
  const handleRotateImage = () => {
    setImageRotation((r) => (r + 90) % 360);
  };

  // Apply Live Mode Adapter Toggle
  const toggleModelMode = (live: boolean) => {
    setIsLiveMode(live);
    if (live) {
      visionService.setMode('live', apiEndpoint);
      pestService.setMode('live', apiEndpoint);
    } else {
      visionService.setMode('demo');
      pestService.setMode('demo');
    }
  };

  const visionMeta = visionService.getModelMetadata();
  const pestMeta = pestService.getModelMetadata();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', paddingBottom: '80px' }}>
      {/* Top Header & Model Status Bar */}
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
            <Badge variant="neural" size="md" icon={<Sparkles size={14} />}>
              CropShield AI Vision Gateway 2026
            </Badge>
            <Badge
              variant={isLiveMode ? 'safe' : 'medium'}
              size="sm"
              icon={<Activity size={12} />}
            >
              {isLiveMode ? 'LIVE CNN ENDPOINT' : 'DEMO MODE (SIMULATION)'}
            </Badge>
          </div>

          <h1 style={{ fontSize: '2.125rem', fontWeight: 900, marginTop: '8px' }}>
            {scanMode === 'disease' ? 'Neural Crop Pathogen Scanner' : 'Agricultural Pest & Insect Identifier'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '640px' }}>
            {scanMode === 'disease'
              ? 'Multi-scale deep learning foliage diagnosis with Grad-CAM++ saliency maps, top-3 differential classification, and certified spray windows.'
              : 'YOLOv8-Agri object detection identifying insect pests, instar life stages, economic thresholds (ETL), and beneficial bio-predators.'}
          </p>
        </div>

        {/* Model Architecture Settings Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="glass"
            size="md"
            icon={<Settings2 size={16} />}
            onClick={() => setShowModelConfig(true)}
          >
            Model Architecture
          </Button>
        </div>
      </div>

      {/* DUAL INSPECTION MODE TABS (Leaf Disease vs Pest Identification) */}
      <div
        style={{
          display: 'inline-flex',
          background: 'var(--bg-surface-elevated)',
          padding: '4px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)',
          width: 'fit-content',
        }}
      >
        <button
          onClick={() => {
            setScanMode('disease');
            if (activeDiseaseResult) setCurrentScanningImage(activeDiseaseResult.imageUrl);
          }}
          style={{
            padding: '8px 20px',
            fontSize: '0.875rem',
            fontWeight: 700,
            borderRadius: 'var(--radius-lg)',
            background: scanMode === 'disease' ? 'var(--primary)' : 'transparent',
            color: scanMode === 'disease' ? '#ffffff' : 'var(--text-secondary)',
            border: 'none',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
        >
          <Leaf size={16} /> Leaf Pathology Vision
        </button>

        <button
          onClick={() => {
            setScanMode('pest');
            if (activePestResult) setCurrentScanningImage(activePestResult.imageUrl);
          }}
          style={{
            padding: '8px 20px',
            fontSize: '0.875rem',
            fontWeight: 700,
            borderRadius: 'var(--radius-lg)',
            background: scanMode === 'pest' ? 'var(--primary)' : 'transparent',
            color: scanMode === 'pest' ? '#ffffff' : 'var(--text-secondary)',
            border: 'none',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
        >
          <Bug size={16} /> Pest & Insect Identifier
        </button>
      </div>

      {/* MAIN UPLOAD, LIVE CAMERA & SCANNING CARD */}
      <Card
        variant="glass"
        padding="lg"
        style={{
          border: isDraggingOver
            ? '2px dashed var(--primary)'
            : '2px dashed var(--border-highlight)',
          borderRadius: 'var(--radius-2xl)',
          position: 'relative',
          overflow: 'hidden',
          background: isDraggingOver ? 'var(--primary-light)' : 'var(--bg-glass-heavy)',
          transition: 'all 0.25s',
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileUpload}
        />

        {isCameraActive ? (
          /* Live Camera Stream Interface */
          <CameraCaptureSection
            onCaptureImage={handleCameraCapture}
            onCancel={() => setIsCameraActive(false)}
          />
        ) : isAnalyzing ? (
          /* 4-Step Progressive AI Scanning Animation */
          <ScanningOverlay
            imagePreview={currentScanningImage}
            step={analysisStep}
            scanMode={scanMode}
          />
        ) : (
          /* Default Upload & Camera Trigger Zone */
          <div
            style={{
              padding: '40px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '18px',
            }}
          >
            {/* Camera Icon */}
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: '50%',
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px -4px rgba(22, 163, 74, 0.35)',
              }}
            >
              {scanMode === 'disease' ? <Camera size={34} /> : <Bug size={34} />}
            </div>

            <div>
              <h3 style={{ fontSize: '1.375rem', fontWeight: 800 }}>
                {scanMode === 'disease'
                  ? 'Scan or Upload Diseased Crop Leaf'
                  : 'Capture or Upload Pest Specimen'}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '4px', maxWidth: '480px' }}>
                Take a close-up photo under natural lighting or drop any photo from your device (PNG, JPG, WEBP, HEIC).
              </p>
            </div>

            {/* Upload & Camera Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Button
                variant="primary"
                size="lg"
                icon={<Camera size={20} />}
                onClick={() => setIsCameraActive(true)}
              >
                {t('open_camera') || 'Open Live Camera'}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                icon={<Upload size={20} />}
                onClick={() => fileInputRef.current?.click()}
              >
                {t('upload_image') || 'Upload Image File'}
              </Button>
            </div>

            {/* Custom Image Preview with Rotation if uploaded */}
            {customImagePreview && (
              <div
                style={{
                  marginTop: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  background: 'var(--bg-surface-elevated)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <img
                  src={customImagePreview}
                  alt="Custom Leaf Preview"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 'var(--radius-sm)',
                    objectFit: 'cover',
                    transform: `rotate(${imageRotation}deg)`,
                    transition: 'transform 0.2s',
                  }}
                />
                <div style={{ textAlign: 'left', fontSize: '0.8125rem' }}>
                  <strong>Uploaded Custom Photo</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Ready for neural diagnostic extraction
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<RotateCw size={14} />}
                  onClick={handleRotateImage}
                >
                  Rotate 90°
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Sparkles size={14} />}
                  onClick={() => runDiagnosticInference(customImagePreview)}
                >
                  Re-Scan
                </Button>
              </div>
            )}
          </div>
        )}

        {/* 1-CLICK SAMPLE SPECIMEN LIBRARY */}
        <SampleSpecimenGallery
          scanMode={scanMode}
          diseaseList={DEMO_DISEASE_PROFILES}
          pestList={DEMO_PEST_PROFILES}
          activeDiseaseId={activeDiseaseResult?.id}
          activePestId={activePestResult?.id}
          onSelectDisease={(d) => {
            setActiveDiseaseResult(d);
            runDiagnosticInference(d.imageUrl, d);
          }}
          onSelectPest={(p) => {
            setActivePestResult(p);
            runDiagnosticInference(p.imageUrl, p);
          }}
        />
      </Card>

      {/* DIAGNOSTIC ERROR ALERT BANNER */}
      {diagnosisError && (
        <Card variant="solid" padding="md" style={{ border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={24} color="#ef4444" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#ef4444' }}>
                Vision Diagnostic Error
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {diagnosisError}
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setDiagnosisError(null)}>
              Dismiss
            </Button>
          </div>
        </Card>
      )}

      {/* DIAGNOSTIC RESULT SECTION */}
      {!isAnalyzing && (
        <AnimatePresence mode="wait">
          {scanMode === 'disease' && activeDiseaseResult && (
            <DiseaseResultCard
              key={activeDiseaseResult.id}
              result={activeDiseaseResult}
              onReportOutbreak={onReportOutbreak}
              setActiveTab={setActiveTab}
            />
          )}

          {scanMode === 'pest' && activePestResult && (
            <PestResultCard
              key={activePestResult.id}
              result={activePestResult}
              onReportOutbreak={onReportOutbreak}
              setActiveTab={setActiveTab}
            />
          )}
        </AnimatePresence>
      )}

      {/* MODEL ARCHITECTURE & SERVICE ADAPTER MODAL */}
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
            {/* Modal Header */}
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
                  Neural Vision & Pest Adapter Settings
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

            {/* Modal Body */}
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Active Service Adapter Mode
                </span>
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                  <button
                    onClick={() => toggleModelMode(false)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${!isLiveMode ? 'var(--primary)' : 'var(--border-subtle)'}`,
                      background: !isLiveMode ? 'var(--primary-light)' : 'transparent',
                      color: !isLiveMode ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.8125rem',
                      cursor: 'pointer',
                    }}
                  >
                    Demo Vision Adapter (Simulated)
                  </button>
                  <button
                    onClick={() => toggleModelMode(true)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${isLiveMode ? 'var(--primary)' : 'var(--border-subtle)'}`,
                      background: isLiveMode ? 'var(--primary-light)' : 'transparent',
                      color: isLiveMode ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.8125rem',
                      cursor: 'pointer',
                    }}
                  >
                    Real Model API Adapter (Live CNN)
                  </button>
                </div>
              </div>

              {isLiveMode && (
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Production Model REST Endpoint:
                  </label>
                  <input
                    type="text"
                    value={apiEndpoint}
                    onChange={(e) => setApiEndpoint(e.target.value)}
                    placeholder="http://localhost:8000/api/v1/predict"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface-subtle)',
                      color: 'var(--text-primary)',
                      marginTop: '6px',
                      fontSize: '0.875rem',
                    }}
                  />
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    Accepts multipart/form-data images and returns JSON diagnostics with Grad-CAM heatmaps.
                  </span>
                </div>
              )}

              {/* Architecture Specifications */}
              <div
                style={{
                  background: 'var(--bg-surface-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '14px',
                  fontSize: '0.8125rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  color: 'var(--text-secondary)',
                }}
              >
                <div>
                  <strong>Leaf Disease Backbone:</strong> {visionMeta.name} ({visionMeta.version})
                </div>
                <div>
                  <strong>Supported Crop Classes:</strong> {visionMeta.supportedDiseasesCount} Botanical Pathology Vectors
                </div>
                <div>
                  <strong>Insect Pest Backbone:</strong> {pestMeta.name} ({pestMeta.backbone})
                </div>
                <div>
                  <strong>Explainability Technique:</strong> Grad-CAM++ (Gradient Weighted Class Activation Mapping)
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <Button variant="primary" size="md" onClick={() => setShowModelConfig(false)}>
                  Done
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
