import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sprout,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../services/authContext';
import { useI18n } from '../../services/i18n';

export interface LoginViewProps {
  onNavigateRegister: () => void;
  onNavigateForgotPassword: () => void;
  onLoginSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onNavigateRegister,
  onNavigateForgotPassword,
  onLoginSuccess,
}) => {
  const { login, loginWithOtp } = useAuth();
  const { t, farmerMode } = useI18n();

  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [identifier, setIdentifier] = useState('vinay.farmer@agri.in');
  const [password, setPassword] = useState('CropShield@2026');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (authMode === 'password') {
      await login(identifier, password);
    } else {
      if (!otpSent) {
        setOtpSent(true);
        setIsLoading(false);
        return;
      }
      await loginWithOtp(identifier, otpCode);
    }

    setIsLoading(false);
    onLoginSuccess();
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    await login('vinay.farmer@agri.in', 'demo');
    setIsLoading(false);
    onLoginSuccess();
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1080px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          background: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-2xl)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--border-card)',
        }}
      >
        {/* Left Agriculture Visual Banner */}
        <div
          style={{
            position: 'relative',
            background: 'linear-gradient(135deg, #062417 0%, #0c3826 100%)',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#ffffff',
            minHeight: '440px',
            overflow: 'hidden',
          }}
        >
          {/* Background image texture */}
          <img
            src="https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=1000&q=80"
            alt="Agriculture Field"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.35,
              mixBlendMode: 'luminosity',
            }}
          />

          <div style={{ position: 'relative', zIndex: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--primary-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sprout size={22} color="#ffffff" />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                CropShield <span style={{ color: '#86efac' }}>AI</span>
              </span>
            </div>

            <div style={{ marginTop: '36px' }}>
              <Badge variant="safe" size="sm" icon={<Sparkles size={12} />}>
                2026 AI Agriculture Platform
              </Badge>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, marginTop: '12px', lineHeight: 1.2, color: '#ffffff' }}>
                Predictive Crop Defense for Modern Farming
              </h2>
              <p style={{ color: '#c0d8cc', fontSize: '0.9375rem', marginTop: '10px', lineHeight: 1.6 }}>
                Join over 50,000 farmers and agronomists using deep learning vision and microclimate telemetry to protect yields.
              </p>
            </div>
          </div>

          {/* Floating Trust Points */}
          <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '30px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#ecfdf5' }}>
              <CheckCircle2 size={16} color="#86efac" />
              <span>98.4% Neural Diagnostic Accuracy</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#ecfdf5' }}>
              <CheckCircle2 size={16} color="#86efac" />
              <span>SHAP Explainability & Grad-CAM Heatmaps</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#ecfdf5' }}>
              <CheckCircle2 size={16} color="#86efac" />
              <span>Multilingual Voice Support in 8 Languages</span>
            </div>
          </div>
        </div>

        {/* Right Auth Form */}
        <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Welcome Back
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Access your field health telemetry and disease diagnostics.
            </p>
          </div>

          {/* Login Mode Toggle: Password vs OTP */}
          <div
            style={{
              display: 'flex',
              background: 'var(--bg-surface-subtle)',
              padding: '4px',
              borderRadius: 'var(--radius-full)',
              marginBottom: '20px',
              border: '1px solid var(--border-card)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setAuthMode('password');
                setOtpSent(false);
              }}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 'var(--radius-full)',
                background: authMode === 'password' ? 'var(--primary)' : 'transparent',
                color: authMode === 'password' ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Email / Password
            </button>

            <button
              type="button"
              onClick={() => setAuthMode('otp')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 'var(--radius-full)',
                background: authMode === 'otp' ? 'var(--primary)' : 'transparent',
                color: authMode === 'otp' ? '#ffffff' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Mobile OTP Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Input Identifier */}
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                {authMode === 'password' ? 'Email Address or Phone' : 'Mobile Phone Number (+91)'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={authMode === 'password' ? 'text' : 'tel'}
                  required
                  placeholder={authMode === 'password' ? 'farmer@cropshield.in' : '9876543210'}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9375rem',
                    outline: 'none',
                  }}
                />
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                  {authMode === 'password' ? <Mail size={18} /> : <Phone size={18} />}
                </span>
              </div>
            </div>

            {/* Password Input or OTP Input */}
            {authMode === 'password' ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={onNavigateForgotPassword}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 42px 12px 42px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-card)',
                      color: 'var(--text-primary)',
                      fontSize: '0.9375rem',
                      outline: 'none',
                    }}
                  />
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                    <Lock size={18} />
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            ) : (
              otpSent && (
                <div>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Enter 6-Digit SMS Verification OTP
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      placeholder="654321"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 14px 12px 42px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-subtle)',
                        border: '1px solid var(--border-card)',
                        color: 'var(--text-primary)',
                        fontSize: '1.125rem',
                        letterSpacing: '4px',
                        fontWeight: 700,
                        outline: 'none',
                      }}
                    />
                    <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                      <Smartphone size={18} />
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>OTP sent to {identifier}</span>
                    <button type="button" onClick={() => alert('New OTP sent!')} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>
                      Resend OTP
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Remember Me */}
            {authMode === 'password' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
                />
                <span>Remember me on this device</span>
              </label>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
              icon={<ArrowRight size={18} />}
              iconPosition="right"
              style={{ marginTop: '8px' }}
            >
              {authMode === 'password' ? 'Sign In to CropShield' : otpSent ? 'Verify OTP & Log In' : 'Send SMS OTP'}
            </Button>
          </form>

          {/* Instant 1-Click Demo Login */}
          <div style={{ marginTop: '16px' }}>
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleDemoLogin}
              icon={<Sparkles size={16} color="var(--primary)" />}
            >
              Instant Demo Access (Vinay Farmer Profile)
            </Button>
          </div>

          {/* Footer Register Link */}
          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Don't have a farm account yet?{' '}
            <button
              onClick={onNavigateRegister}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' }}
            >
              Register your Farm →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
