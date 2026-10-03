import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, X, Check, Zap, ZapOff, Sparkles, SwitchCamera } from 'lucide-react';
import { Button } from '../common/Button';

export interface CameraCaptureSectionProps {
  onCaptureImage: (imageDataUrl: string) => void;
  onCancel: () => void;
}

export const CameraCaptureSection: React.FC<CameraCaptureSectionProps> = ({
  onCaptureImage,
  onCancel,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [capturedSnapshot, setCapturedSnapshot] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Initialize camera stream
  const startStream = async (mode: 'environment' | 'user') => {
    try {
      setCameraError(null);
      if (videoRef.current && videoRef.current.srcObject) {
        const currentStream = videoRef.current.srcObject as MediaStream;
        currentStream.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsStreaming(true);

        // Check for torch capability
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities ? (track.getCapabilities() as any) : {};
        if (capabilities.torch) {
          setHasTorch(true);
        }
      }
    } catch (err: any) {
      console.warn('Camera stream failed:', err);
      setCameraError('Camera access denied or device not found. You can test using sample leaf specimens or upload an image.');
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    startStream(facingMode);
    return () => {
      const videoEl = videoRef.current;
      if (videoEl && videoEl.srcObject) {
        const stream = videoEl.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  // Toggle Torch
  const toggleTorch = async () => {
    if (!videoRef.current?.srcObject) return;
    const stream = videoRef.current.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];
    try {
      await (track as any).applyConstraints({
        advanced: [{ torch: !torchOn }],
      });
      setTorchOn(!torchOn);
    } catch (e) {
      console.warn('Torch control error:', e);
    }
  };

  // Flip Camera
  const flipCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Snap photo to canvas
  const takeSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      setCapturedSnapshot(dataUrl);

      // Stop camera tracks during review
      if (video.srcObject) {
        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    }
  };

  // Confirm snapshot
  const confirmSnapshot = () => {
    if (capturedSnapshot) {
      onCaptureImage(capturedSnapshot);
    }
  };

  // Retake
  const retakeSnapshot = () => {
    setCapturedSnapshot(null);
    startStream(facingMode);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
        width: '100%',
        maxWidth: '560px',
        margin: '0 auto',
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Main Viewport Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '380px',
          borderRadius: 'var(--radius-2xl)',
          overflow: 'hidden',
          background: '#000000',
          boxShadow: 'var(--shadow-xl)',
          border: '2px solid var(--border-card)',
        }}
      >
        {capturedSnapshot ? (
          /* Snapshot Freeze Review */
          <img
            src={capturedSnapshot}
            alt="Captured Specimen"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          /* Live Stream */
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {/* Target Reticle Guidance Box */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '240px',
                height: '240px',
                border: '2px dashed rgba(255, 255, 255, 0.7)',
                borderRadius: '24px',
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.35)',
                pointerEvents: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
              }}
            >
              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.75)',
                  backdropFilter: 'blur(4px)',
                  color: '#ffffff',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                }}
              >
                🌿 Align Diseased Leaf or Pest Inside Frame
              </div>

              {/* Corner focus brackets */}
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderTop: '3px solid #22c55e',
                  borderLeft: '3px solid #22c55e',
                  position: 'absolute',
                  top: '-2px',
                  left: '-2px',
                  borderRadius: '6px 0 0 0',
                }}
              />
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderTop: '3px solid #22c55e',
                  borderRight: '3px solid #22c55e',
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  borderRadius: '0 6px 0 0',
                }}
              />
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderBottom: '3px solid #22c55e',
                  borderLeft: '3px solid #22c55e',
                  position: 'absolute',
                  bottom: '-2px',
                  left: '-2px',
                  borderRadius: '0 0 0 6px',
                }}
              />
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderBottom: '3px solid #22c55e',
                  borderRight: '3px solid #22c55e',
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  borderRadius: '0 0 6px 0',
                }}
              />

              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.75)',
                  color: '#22c55e',
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '4px',
                }}
              >
                FOCAL DISTANCE: OPTIMAL (15-25 CM)
              </div>
            </div>

            {/* Live Top Toolbar */}
            <div
              style={{
                position: 'absolute',
                top: '14px',
                left: '14px',
                right: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(8px)',
                  color: '#22c55e',
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#22c55e',
                    animation: 'pulse 1.5s infinite',
                  }}
                />
                LIVE SENSOR FEED (1080P MACRO)
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {hasTorch && (
                  <button
                    onClick={toggleTorch}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: torchOn ? '#f59e0b' : 'rgba(0,0,0,0.65)',
                      border: 'none',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    {torchOn ? <Zap size={16} /> : <ZapOff size={16} />}
                  </button>
                )}

                <button
                  onClick={flipCamera}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.65)',
                    border: 'none',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  title="Flip Camera"
                >
                  <SwitchCamera size={16} />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Error Fallback Notice */}
        {cameraError && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.85)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              textAlign: 'center',
              color: '#ffffff',
            }}
          >
            <p style={{ fontSize: '0.875rem', color: '#fca5a5', marginBottom: '16px' }}>
              {cameraError}
            </p>
            <Button variant="secondary" size="md" onClick={onCancel}>
              Close Camera
            </Button>
          </div>
        )}
      </div>

      {/* Control Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {capturedSnapshot ? (
          <>
            <Button
              variant="primary"
              size="lg"
              icon={<Sparkles size={20} />}
              onClick={confirmSnapshot}
            >
              Analyze Captured Leaf
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon={<RefreshCw size={18} />}
              onClick={retakeSnapshot}
            >
              Retake Photo
            </Button>
          </>
        ) : (
          <>
            <button
              onClick={takeSnapshot}
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#ffffff',
                border: '4px solid var(--primary)',
                boxShadow: '0 0 20px rgba(34, 197, 94, 0.5)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s',
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.92)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: 'var(--primary)',
                }}
              />
            </button>

            <Button variant="secondary" size="md" onClick={onCancel}>
              Cancel
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
