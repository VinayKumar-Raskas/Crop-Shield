import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ActiveTab } from './Navbar';
import { DesktopSidebar } from './DesktopSidebar';
import { DashboardHeader } from './DashboardHeader';
import { MobileNav } from './MobileNav';

export interface DashboardShellProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  activeTab,
  setActiveTab,
  onLogout,
  children,
}) => {
  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* Collapsible Left Desktop Sidebar */}
      <DesktopSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={onLogout}
      />

      {/* Main App Workspace — fixed column, never exceeds viewport */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%', overflow: 'hidden' }}>
        <DashboardHeader
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={onLogout}
        />

        <main style={activeTab === 'assistant' ? {
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            padding: 0,
            width: '100%',
            minHeight: 0,
          } : {
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '24px 24px 100px 24px',
            maxWidth: '1440px',
            width: '100%',
            margin: '0 auto',
            minHeight: 0,
          }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              style={activeTab === 'assistant' ? { flex: 1, height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 } : {}}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed Bottom Bar */}
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};
