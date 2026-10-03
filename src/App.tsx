import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { I18nProvider, useI18n } from './services/i18n';
import { AuthProvider, useAuth } from './services/authContext';
import { Navbar, ActiveTab } from './components/layout/Navbar';
import { DashboardShell } from './components/layout/DashboardShell';
import { LandingView } from './views/LandingView';
import { LoginView } from './views/auth/LoginView';
import { RegisterView } from './views/auth/RegisterView';
import { ForgotPasswordView } from './views/auth/ForgotPasswordView';
import { OnboardingView } from './views/onboarding/OnboardingView';
import { DashboardView } from './views/DashboardView';
import { ScannerView } from './views/ScannerView';
import { RiskEngineView } from './views/RiskEngineView';
import { RiskMapView } from './views/RiskMapView';
import { AssistantView } from './views/AssistantView';
import { CommunityView } from './views/CommunityView';
import { FarmProfileView } from './views/FarmProfileView';
import { Sprout, Radio } from 'lucide-react';

export type AppRoute = 'landing' | 'login' | 'register' | 'forgot-password' | 'onboarding' | 'app';

const MainAppRouter: React.FC = () => {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [route, setRoute] = useState<AppRoute>('landing');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<string | null>('tomato-late-blight');

  const handleSelectDisease = (id: string) => {
    setSelectedDiseaseId(id);
    setActiveTab('scanner');
    setRoute('app');
  };

  const handleTabChange = (tab: ActiveTab) => {
    if (tab === 'landing') {
      setRoute('landing');
    } else {
      setActiveTab(tab);
      setRoute('app');
    }
  };

  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -10 },
  };

  const pageTransition = {
    duration: 0.22,
    ease: 'easeInOut' as const,
  };

  // Auth & Onboarding Views
  if (route === 'login') {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
        <LoginView
          onNavigateRegister={() => setRoute('register')}
          onNavigateForgotPassword={() => setRoute('forgot-password')}
          onLoginSuccess={() => {
            if (user && !user.isOnboarded) {
              setRoute('onboarding');
            } else {
              setRoute('app');
              setActiveTab('dashboard');
            }
          }}
        />
      </div>
    );
  }

  if (route === 'register') {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
        <RegisterView
          onNavigateLogin={() => setRoute('login')}
          onRegisterSuccess={() => setRoute('onboarding')}
        />
      </div>
    );
  }

  if (route === 'forgot-password') {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
        <ForgotPasswordView onNavigateLogin={() => setRoute('login')} />
      </div>
    );
  }

  if (route === 'onboarding') {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
        <OnboardingView
          onComplete={() => {
            setRoute('app');
            setActiveTab('dashboard');
          }}
        />
      </div>
    );
  }

  // Dashboard / App Views (Rendered within responsive DashboardShell)
  if (route === 'app') {
    return (
      <DashboardShell
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onLogout={() => {
          logout();
          setRoute('landing');
        }}
      >
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <DashboardView
                setActiveTab={handleTabChange}
                onSelectDisease={handleSelectDisease}
              />
            </motion.div>
          )}

          {activeTab === 'scanner' && (
            <motion.div
              key="scanner"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <ScannerView
                selectedDiseaseId={selectedDiseaseId}
                onSelectDisease={handleSelectDisease}
                setActiveTab={handleTabChange}
              />
            </motion.div>
          )}

          {activeTab === 'risk' && (
            <motion.div
              key="risk"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <RiskEngineView
                setActiveTab={handleTabChange}
                onSelectDisease={handleSelectDisease}
              />
            </motion.div>
          )}

          {activeTab === 'map' && (
            <motion.div
              key="map"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <RiskMapView
                setActiveTab={handleTabChange}
                onSelectDisease={handleSelectDisease}
              />
            </motion.div>
          )}

          {activeTab === 'assistant' && (
            <motion.div
              key="assistant"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}
            >
              <AssistantView setActiveTab={handleTabChange} />
            </motion.div>
          )}

          {activeTab === 'community' && (
            <motion.div
              key="community"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <CommunityView />
            </motion.div>
          )}

          {activeTab === 'farm' && (
            <motion.div
              key="farm"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <FarmProfileView
                setActiveTab={handleTabChange}
                onSelectDisease={handleSelectDisease}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </DashboardShell>
    );
  }

  // Default: Landing Page with Sticky Navbar & Global Footer
  return (
    <div className="app-container">
      <Navbar
        activeTab="landing"
        setActiveTab={handleTabChange}
        onNavigateLogin={() => setRoute('login')}
        onNavigateRegister={() => setRoute('register')}
      />

      <main style={{ flex: 1, paddingTop: '16px', width: '100%', minWidth: 0 }}>
        <LandingView
          setActiveTab={handleTabChange}
          onNavigateLogin={() => setRoute('login')}
          onNavigateRegister={() => setRoute('register')}
        />
      </main>

      {/* Global Landing Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-card)',
          background: 'var(--bg-glass-heavy)',
          backdropFilter: 'blur(16px)',
          paddingTop: '32px',
          paddingBottom: '80px',
          marginTop: '40px',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            fontSize: '0.8125rem',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '6px',
                background: 'linear-gradient(135deg, #22c55e 0%, #0c3826 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              <Sprout size={16} />
            </div>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
              CropShield AI © 2026
            </span>
            <span>• Built for resilient agriculture</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Radio size={14} color="var(--primary)" className="pulse-radar-high" />
              <span>Sentinel-2 Satellite Telemetry Online</span>
            </span>
            <button
              onClick={() => setRoute('login')}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              Sign In
            </button>
            <button
              onClick={() => setRoute('register')}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              Register Farm
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <MainAppRouter />
      </AuthProvider>
    </I18nProvider>
  );
}

export default App;

