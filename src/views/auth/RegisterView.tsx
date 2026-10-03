import React, { useState } from 'react';
import {
  Sprout,
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth, UserProfile } from '../../services/authContext';

export interface RegisterViewProps {
  onNavigateLogin: () => void;
  onRegisterSuccess: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({
  onNavigateLogin,
  onRegisterSuccess,
}) => {
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [role, setRole] = useState<UserProfile['role']>('Farmer');
  const [location, setLocation] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { level: 0, text: 'None', color: 'var(--text-muted)' };
    if (password.length < 6) return { level: 1, text: 'Weak', color: 'var(--risk-high)' };
    if (password.length < 9) return { level: 2, text: 'Medium', color: 'var(--risk-medium)' };
    return { level: 3, text: 'Strong', color: 'var(--risk-safe)' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) {
      alert('Please agree to the terms to proceed.');
      return;
    }
    setIsLoading(true);
    await register(name || 'Farmer', emailOrPhone, role, location);
    setIsLoading(false);
    onRegisterSuccess();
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
        {/* Left Side Visual */}
        <div
          style={{
            position: 'relative',
            background: 'linear-gradient(135deg, #062417 0%, #0c3826 100%)',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: '#ffffff',
            minHeight: '480px',
            overflow: 'hidden',
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=1000&q=80"
            alt="Cotton Fields Monitoring"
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
              <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                CropShield <span style={{ color: '#86efac' }}>AI</span>
              </span>
            </div>

            <div style={{ marginTop: '36px' }}>
              <Badge variant="safe" size="sm" icon={<Sparkles size={12} />}>
                Join the Agro-Intelligence Network
              </Badge>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 800, marginTop: '12px', lineHeight: 1.2, color: '#ffffff' }}>
                Start Protecting Your Farm With Artificial Intelligence
              </h2>
              <p style={{ color: '#c0d8cc', fontSize: '0.9375rem', marginTop: '10px', lineHeight: 1.6 }}>
                Set up your plots in under 2 minutes to unlock personalized disease predictions, weather risk windows, and satellite telemetry.
              </p>
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#ecfdf5' }}>
              <CheckCircle2 size={16} color="#86efac" />
              <span>Instant AI Camera Diagnosis on 35+ Crops</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#ecfdf5' }}>
              <CheckCircle2 size={16} color="#86efac" />
              <span>Community Outbreak Radar & Verification Alerts</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: '#ecfdf5' }}>
              <CheckCircle2 size={16} color="#86efac" />
              <span>Free for Individual Farmers & Smallholders</span>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Create Your Account
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Join CropShield to start monitoring your field risks.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Role Selection */}
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                I am registering as:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {(['Farmer', 'Agronomist', 'FPO Manager', 'Agricultural Researcher'] as UserProfile['role'][]).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setRole(r)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-md)',
                      background: role === r ? 'var(--primary-light)' : 'var(--bg-surface-subtle)',
                      border: `1.5px solid ${role === r ? 'var(--primary)' : 'var(--border-card)'}`,
                      color: role === r ? 'var(--primary)' : 'var(--text-primary)',
                      fontSize: '0.8125rem',
                      fontWeight: role === r ? 700 : 500,
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.15s',
                    }}
                  >
                    {r === 'Farmer' ? '🧑🌾 ' : r === 'Agronomist' ? '🔬 ' : r === 'FPO Manager' ? '🏢 ' : '📊 '}
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vinay Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 38px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                />
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                  <User size={16} />
                </span>
              </div>
            </div>

            {/* Email or Phone */}
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Mobile Number or Email
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9876543210 or vinay@farm.in"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 38px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                />
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                  <Mail size={16} />
                </span>
              </div>
            </div>

            {/* Farm Region / Location */}
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Farm District / Region
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kovilpatti, Tamil Nadu"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 38px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                />
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                  <MapPin size={16} />
                </span>
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 38px 10px 38px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-subtle)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                />
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                  <Lock size={16} />
                </span>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password strength bar */}
              {password && (
                <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ flex: 1, height: '4px', background: 'var(--bg-surface-subtle)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(strength.level / 3) * 100}%`,
                        height: '100%',
                        background: strength.color,
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: strength.color }}>
                    {strength.text}
                  </span>
                </div>
              )}
            </div>

            {/* Terms checkbox */}
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
              />
              <span>I agree to CropShield Open Agricultural Terms & Privacy</span>
            </label>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
              icon={<ArrowRight size={18} />}
              iconPosition="right"
              style={{ marginTop: '4px' }}
            >
              Continue to Farm Setup →
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <button
              onClick={onNavigateLogin}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' }}
            >
              Sign In →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
