import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import {
  Sprout,
  Scan,
  ShieldAlert,
  MapPin,
  Bot,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Tractor,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useI18n } from '../../services/i18n';
import { LanguageSelector } from '../common/LanguageSelector';
import { FarmerModeToggle } from '../common/FarmerModeToggle';
import { ThemeToggle } from '../common/ThemeToggle';
import { Button } from '../common/Button';

export type ActiveTab = 'landing' | 'dashboard' | 'scanner' | 'risk' | 'map' | 'assistant' | 'community' | 'farm';

export interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onNavigateLogin?: () => void;
  onNavigateRegister?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onNavigateLogin,
  onNavigateRegister,
}) => {
  const { t, language } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Horizontal navigation refs and state
  const outerNavRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow & edge gradient visibility states
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const canScrollLeftRef = useRef(false);
  const canScrollRightRef = useRef(true);

  // Measured width for showing exactly 3 complete items initially
  const [viewportWidth, setViewportWidth] = useState<number | null>(null);

  // Floating edge auto-scroll state & refs (pure refs for 0-jitter, single continuous RAF loop)
  const rafIdRef = useRef<number | null>(null);
  const targetSpeedRef = useRef<number>(0);
  const currentSpeedRef = useRef<number>(0);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const activeEdgeRef = useRef<'left' | 'right' | null>(null);

  // Sticky header background on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Exact 6 items in requested order
  const navLinks: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'landing',   label: t('nav_home'),       icon: <Sprout size={15} /> },
    { id: 'dashboard', label: t('nav_dashboard'),  icon: <LayoutDashboard size={15} /> },
    { id: 'scanner',   label: t('nav_scanner'),    icon: <Scan size={15} /> },
    { id: 'risk',      label: t('nav_risk'),       icon: <ShieldAlert size={15} /> },
    { id: 'map',       label: t('nav_map'),        icon: <MapPin size={15} /> },
    { id: 'assistant', label: t('nav_assistant'),  icon: <Bot size={15} /> },
  ];

  // Efficient scroll state sync that ONLY triggers React re-render when boolean actually flips
  const syncScrollState = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);

    const nextLeft = scrollLeft > 6;
    const nextRight = scrollLeft < maxScroll - 6;

    if (nextLeft !== canScrollLeftRef.current) {
      canScrollLeftRef.current = nextLeft;
      setCanScrollLeft(nextLeft);
    }
    if (nextRight !== canScrollRightRef.current) {
      canScrollRightRef.current = nextRight;
      setCanScrollRight(nextRight);
    }
  }, []);

  // Measure first 3 items to lock initial visible viewport width so Risk Engine is 100% outside
  const measureInitialViewport = useCallback(() => {
    const items = itemRefs.current;
    if (!items[0] || !items[1] || !items[2]) return;

    const item0 = items[0];
    const item2 = items[2];

    // Distance spanning items 0, 1, and 2
    const threeItemsWidth = (item2.offsetLeft + item2.offsetWidth) - item0.offsetLeft;

    // Viewport width accommodates exactly the first 3 items plus padding (4px left + 32px right for arrow)
    if (threeItemsWidth > 0) {
      setViewportWidth(Math.ceil(threeItemsWidth + 36));
    }
  }, []);

  // Re-measure when language changes or layout changes
  useLayoutEffect(() => {
    measureInitialViewport();
    syncScrollState();
  }, [language, measureInitialViewport, syncScrollState]);

  useEffect(() => {
    const handleResize = () => {
      measureInitialViewport();
      syncScrollState();
    };

    window.addEventListener('resize', handleResize);
    const timer = setTimeout(() => {
      measureInitialViewport();
      syncScrollState();
    }, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
    };
  }, [measureInitialViewport, syncScrollState, language]);

  // Bring activeTab item into view smoothly if selected outside visible range
  useEffect(() => {
    const activeIndex = navLinks.findIndex((l) => l.id === activeTab);
    if (activeIndex !== -1 && itemRefs.current[activeIndex] && scrollRef.current) {
      const el = itemRefs.current[activeIndex];
      const container = scrollRef.current;
      const elLeft = el.offsetLeft;
      const elRight = elLeft + el.offsetWidth;
      const viewLeft = container.scrollLeft;
      const viewRight = viewLeft + container.clientWidth;

      if (elLeft < viewLeft || elRight > viewRight) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
    const timer = setTimeout(syncScrollState, 350);
    return () => clearTimeout(timer);
  }, [activeTab, syncScrollState]);

  // Stop edge auto-scrolling cleanly
  const stopAutoScroll = useCallback(() => {
    targetSpeedRef.current = 0;
    currentSpeedRef.current = 0;
    activeEdgeRef.current = null;
    setIsAutoScrolling(false);

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    syncScrollState();
  }, [syncScrollState]);

  // Start smooth continuous RAF floating carousel loop
  const startAutoScrollLoop = useCallback(() => {
    if (rafIdRef.current !== null) return; // Loop is already running

    setIsAutoScrolling(true);

    const tick = () => {
      const container = scrollRef.current;
      if (!container) {
        stopAutoScroll();
        return;
      }

      const target = targetSpeedRef.current;
      // Exponential damping for liquid-smooth ease-in/out acceleration
      currentSpeedRef.current += (target - currentSpeedRef.current) * 0.24;
      const speed = currentSpeedRef.current;

      // Terminate cleanly when target is 0 and speed has decayed
      if (Math.abs(speed) < 0.05 && target === 0) {
        stopAutoScroll();
        return;
      }

      const { scrollLeft, scrollWidth, clientWidth } = container;
      const maxScroll = Math.max(0, scrollWidth - clientWidth);

      // Floating left toward beginning (earlier features)
      if (speed < 0) {
        if (scrollLeft <= 0) {
          container.scrollLeft = 0;
          stopAutoScroll();
          return;
        }
        container.scrollLeft = Math.max(0, scrollLeft + speed);
      }
      // Floating right toward end (later features)
      else if (speed > 0) {
        if (scrollLeft >= maxScroll - 0.5) {
          container.scrollLeft = maxScroll;
          stopAutoScroll();
          return;
        }
        container.scrollLeft = Math.min(maxScroll, scrollLeft + speed);
      }

      syncScrollState();
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [stopAutoScroll, syncScrollState]);

  // Floating Carousel Edge Detection (Left & Right Edge Zones: 25–40px wide)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return; // Mobile touch devices use native swipe

    const outer = outerNavRef.current;
    const scrollEl = scrollRef.current;
    if (!outer || !scrollEl) return;

    const rect = outer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const maxScroll = Math.max(0, scrollEl.scrollWidth - scrollEl.clientWidth);

    if (maxScroll <= 0) {
      if (rafIdRef.current !== null) stopAutoScroll();
      return;
    }

    // Edge-detection zone: 34px wide on both edges (within 25–40px requirement)
    // Hysteresis exit zone: 46px to prevent fluttering near the threshold
    const EDGE_ZONE = 34;
    const EXIT_ZONE = 46;
    const MIN_SPEED = 1.6;
    const MAX_SPEED = 6.2;

    const currentEdge = activeEdgeRef.current;

    // ── LEFT EDGE AUTO-SCROLL (Slides to reveal earlier features) ──
    const inLeftZone = currentEdge === 'left' ? x <= EXIT_ZONE : x <= EDGE_ZONE;
    if (inLeftZone && x >= 0) {
      if (scrollEl.scrollLeft <= 0) {
        // Already at beginning
        if (currentEdge === 'left') stopAutoScroll();
        return;
      }
      activeEdgeRef.current = 'left';
      // Proximity ratio: 0 at boundary to 1 at extreme left edge
      const ratio = Math.min(1, Math.max(0, (EDGE_ZONE - x) / EDGE_ZONE));
      targetSpeedRef.current = -(MIN_SPEED + ratio * (MAX_SPEED - MIN_SPEED));
      startAutoScrollLoop();
      return;
    }

    // ── RIGHT EDGE AUTO-SCROLL (Slides to reveal later features) ──
    const inRightZone = currentEdge === 'right' ? x >= rect.width - EXIT_ZONE : x >= rect.width - EDGE_ZONE;
    if (inRightZone && x <= rect.width) {
      if (scrollEl.scrollLeft >= maxScroll - 0.5) {
        // Already at end
        if (currentEdge === 'right') stopAutoScroll();
        return;
      }
      activeEdgeRef.current = 'right';
      // Proximity ratio: 0 at boundary to 1 at extreme right edge
      const ratio = Math.min(1, Math.max(0, (x - (rect.width - EDGE_ZONE)) / EDGE_ZONE));
      targetSpeedRef.current = +(MIN_SPEED + ratio * (MAX_SPEED - MIN_SPEED));
      startAutoScrollLoop();
      return;
    }

    // ── NEUTRAL CENTER ZONE ──
    if (activeEdgeRef.current !== null) {
      activeEdgeRef.current = null;
      targetSpeedRef.current = 0; // Smooth deceleration to a stop
    }
  };

  // Pointer leaves navigation strip -> stop scrolling cleanly
  const handlePointerLeave = () => {
    stopAutoScroll();
  };

  // Clean up RAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // Right arrow button manual scrolling with item-aligned precision
  const handleScrollRight = () => {
    const container = scrollRef.current;
    if (!container) return;
    const currentScroll = container.scrollLeft;

    const nextItem = itemRefs.current.find((el) => el && el.offsetLeft > currentScroll + 35);
    if (nextItem) {
      container.scrollTo({ left: Math.max(0, nextItem.offsetLeft - 4), behavior: 'smooth' });
    } else {
      container.scrollBy({ left: 160, behavior: 'smooth' });
    }
    setTimeout(syncScrollState, 350);
  };

  // Wheel handling: allow mouse-wheel horizontal navigation over the nav strip without hijacking vertical page scrolling
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = scrollRef.current;
    if (!container) return;

    // Native horizontal scroll (trackpad or shift+wheel)
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      return;
    }

    const canScroll = container.scrollWidth > container.clientWidth;
    if (canScroll) {
      const prev = container.scrollLeft;
      container.scrollLeft += e.deltaY;
      if (container.scrollLeft !== prev) {
        e.preventDefault();
        syncScrollState();
      }
    }
  };

  return (
    <>
      {/* ─── Sticky Header ─── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 500,
          background: isScrolled ? 'var(--bg-glass-heavy)' : 'var(--bg-glass)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${isScrolled ? 'var(--border-card)' : 'var(--border-subtle)'}`,
          transition: 'background 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
          boxShadow: isScrolled ? 'var(--shadow-md)' : 'none',
          /* Lock height strictly to 68px across all languages */
          height: '68px',
          minHeight: '68px',
          overflow: 'visible',
        }}
      >
        {/* ─── Header Container: 3 Distinct Regions ─── */}
        <div
          className="container navbar-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            gap: '12px',
          }}
        >
          {/* ── Region 1: Brand Logo (completely stationary) ── */}
          <div
            onClick={() => setActiveTab('landing')}
            className="navbar-logo"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              userSelect: 'none',
              flexShrink: 0,
              flexGrow: 0,
              minWidth: 0,
            }}
          >
            {/* Logo Icon */}
            <div
              style={{
                width: 38,
                height: 38,
                flexShrink: 0,
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #22c55e 0%, #0c3826 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: '0 4px 14px rgba(22, 163, 74, 0.4)',
              }}
            >
              <Sprout size={22} />
            </div>

            {/* Brand Title & Tagline */}
            <div style={{ minWidth: 0, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.2rem',
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Crop<span style={{ color: 'var(--primary)' }}>Shield</span>
                </span>
                <span
                  style={{
                    fontSize: '0.5625rem',
                    fontWeight: 800,
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    padding: '2px 5px',
                    borderRadius: 'var(--radius-full)',
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  AI 2026
                </span>
              </div>
              <p
                className="brand-tagline"
                style={{
                  fontSize: '0.625rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.2,
                  fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif",
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '200px',
                }}
              >
                {t('brand_tagline')}
              </p>
            </div>
          </div>

          {/* ── Region 2: Modern Horizontal Navigation Strip with Floating Edge Auto-Scroll ── */}
          <div
            ref={outerNavRef}
            className={`desktop-nav-outer ${isAutoScrolling ? 'is-auto-scrolling' : ''}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              display: 'none', // Shown on desktop/tablet via CSS
              alignItems: 'center',
              position: 'relative',
              background: 'var(--bg-surface-elevated)',
              padding: '3px 4px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.05)',
              flexShrink: 0,
              maxWidth: '100%',
              userSelect: 'none',
              overflow: 'hidden', // Ensures edge gradients & buttons are cleanly contained
            }}
          >
            {/* Subtle Left Edge Gradient (indicates items to the left when scrolled) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 28,
                background: 'linear-gradient(to right, var(--bg-surface-elevated) 70%, transparent)',
                pointerEvents: 'none',
                opacity: canScrollLeft ? 1 : 0,
                transition: 'opacity 0.2s ease',
                zIndex: 5,
                borderRadius: 'var(--radius-full) 0 0 var(--radius-full)',
              }}
            />

            {/* Scrollable Viewport: Floating carousel with zero dead space on left */}
            <div
              ref={scrollRef}
              onScroll={syncScrollState}
              onWheel={handleWheel}
              className="desktop-nav-scroll"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                overflowX: 'auto',
                overflowY: 'hidden',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                // Disable snap during programmatic auto-scroll to avoid direction conflicts
                scrollSnapType: isAutoScrolling ? 'none' : 'x proximity',
                width: viewportWidth ? `${viewportWidth}px` : 'auto',
                maxWidth: '100%',
                WebkitOverflowScrolling: 'touch',
                padding: '2px 32px 2px 4px', // 4px left eliminates dead space, 32px right protects right arrow
              }}
            >
              {navLinks.map((link, idx) => {
                const isActive = activeTab === link.id;
                return (
                  <button
                    key={link.id}
                    ref={(el) => { itemRefs.current[idx] = el; }}
                    onClick={() => setActiveTab(link.id)}
                    onFocus={(e) => {
                      e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
                      syncScrollState();
                    }}
                    className={`nav-item-btn ${isActive ? 'nav-item-btn-active' : ''}`}
                    style={{
                      fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif",
                    }}
                  >
                    <span className="nav-item-icon" style={{ display: 'inline-flex', flexShrink: 0 }}>
                      {link.icon}
                    </span>
                    <span>{link.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Subtle Right Edge Gradient Fade */}
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: 38,
                background: 'linear-gradient(to left, var(--bg-surface-elevated) 60%, transparent)',
                pointerEvents: 'none',
                opacity: canScrollRight ? 1 : 0,
                transition: 'opacity 0.2s ease',
                zIndex: 5,
                borderRadius: '0 var(--radius-full) var(--radius-full) 0',
              }}
            />

            {/* Right Scroll Arrow (Absolute: never shifts the container or mouse coordinates) */}
            <button
              type="button"
              onClick={handleScrollRight}
              disabled={!canScrollRight}
              aria-label="Scroll navigation right"
              className="nav-scroll-arrow"
              style={{
                position: 'absolute',
                right: 4,
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: 'var(--bg-surface-elevated)',
                color: 'var(--primary)',
                border: '1px solid var(--border-card)',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
                cursor: canScrollRight ? 'pointer' : 'default',
                opacity: canScrollRight ? 1 : 0,
                pointerEvents: canScrollRight ? 'auto' : 'none',
                transition: 'opacity 0.2s ease, transform 0.15s ease',
                padding: 0,
                zIndex: 10,
              }}
            >
              <ChevronRight size={15} strokeWidth={2.5} />
            </button>
          </div>

          {/* ── Spacer: pushes right controls to the far right without moving logo ── */}
          <div style={{ flex: 1, minWidth: '8px' }} />

          {/* ── Region 3: Right Controls (Farmer Mode, Language, Theme, Auth) ── */}
          <div
            className="navbar-right"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexShrink: 0,
            }}
          >
            <FarmerModeToggle />
            <LanguageSelector />
            <ThemeToggle />

            {onNavigateLogin && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateLogin}
                className="desktop-auth-btn"
                style={{ display: 'none' }}
              >
                Sign In
              </Button>
            )}

            {onNavigateRegister ? (
              <Button
                variant="primary"
                size="sm"
                icon={<Sparkles size={14} />}
                onClick={onNavigateRegister}
                className="desktop-auth-btn"
                style={{ display: 'none' }}
              >
                Get Started
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={<Scan size={14} />}
                onClick={() => setActiveTab('scanner')}
                className="desktop-scan-btn"
                style={{ display: 'none' }}
              >
                {t('scan_crop_btn')}
              </Button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-btn"
              aria-label="Toggle navigation menu"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-card)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* ─── Mobile Dropdown Menu (Touch & Small Screen fallback) ─── */}
        {mobileMenuOpen && (
          <div
            style={{
              padding: '12px 16px 16px',
              background: 'var(--bg-surface-elevated)',
              borderTop: '1px solid var(--border-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            {onNavigateLogin && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                <Button variant="outline" size="sm" onClick={() => { onNavigateLogin(); setMobileMenuOpen(false); }}>
                  Sign In
                </Button>
                {onNavigateRegister && (
                  <Button variant="primary" size="sm" onClick={() => { onNavigateRegister(); setMobileMenuOpen(false); }}>
                    Register
                  </Button>
                )}
              </div>
            )}
            {[
              ...navLinks,
              { id: 'community' as ActiveTab, label: t('nav_community'), icon: <Users size={16} /> },
              { id: 'farm' as ActiveTab, label: t('nav_farm'), icon: <Tractor size={16} /> },
            ].map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => { setActiveTab(link.id); setMobileMenuOpen(false); }}
                  className={`mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    textAlign: 'left',
                    fontFamily: "'Plus Jakarta Sans', 'Noto Sans Telugu', 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif",
                    transition: 'all 0.18s ease',
                  }}
                >
                  <span style={{ display: 'inline-flex' }}>{link.icon}</span>
                  <span>{link.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <style>{`
        /* ── Indic Script Typography Fallbacks ─────────────── */
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&display=swap');

        /* ── Scrollbar Hiding on Viewport ─────────────────── */
        .desktop-nav-scroll::-webkit-scrollbar {
          display: none;
        }
        .desktop-nav-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        /* ── Base Navigation Button ───────────────────────── */
        .nav-item-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border-radius: var(--radius-full);
          border: 1px solid transparent; /* Preserves exact dimensions across all states */
          background: transparent;
          color: var(--text-secondary);
          font-size: 0.75rem;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          line-height: 1;
          flex-shrink: 0;
          scroll-snap-align: start;
          user-select: none;
          transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
        }

        /* ── Subtle, Premium Hover Effect on Inactive Items ── */
        .nav-item-btn:not(.nav-item-btn-active):hover {
          background: rgba(34, 197, 94, 0.12) !important;
          color: var(--text-primary) !important;
          border-color: rgba(34, 197, 94, 0.28) !important;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(34, 197, 94, 0.12);
        }

        .nav-item-btn:not(.nav-item-btn-active):hover .nav-item-icon {
          color: var(--primary) !important;
          filter: drop-shadow(0 0 4px rgba(34, 197, 94, 0.5));
          transform: scale(1.06);
          transition: color 0.18s ease, filter 0.18s ease, transform 0.18s ease;
        }

        /* When auto-scrolling is active, keep buttons stable without hover transforms */
        .is-auto-scrolling .nav-item-btn {
          transform: none !important;
        }

        /* ── Active Item: Preserved Green Highlight ───────── */
        .nav-item-btn-active {
          background: var(--primary) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          border-color: var(--primary) !important;
          box-shadow: 0 2px 10px rgba(34, 197, 94, 0.38) !important;
        }

        .nav-item-btn-active:hover {
          background: var(--primary-hover, #16a34a) !important;
          color: #ffffff !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(34, 197, 94, 0.45) !important;
        }

        .nav-item-btn-active .nav-item-icon {
          color: #ffffff !important;
        }

        /* ── Mobile menu items hover ──────────────────────── */
        .mobile-nav-item {
          background: transparent;
          color: var(--text-primary);
          font-weight: 500;
        }
        .mobile-nav-item:not(.mobile-nav-item-active):hover {
          background: rgba(34, 197, 94, 0.12) !important;
          color: var(--primary) !important;
          padding-left: 18px !important;
        }
        .mobile-nav-item-active {
          background: var(--primary-light) !important;
          color: var(--primary) !important;
          font-weight: 700 !important;
        }

        /* ── Scroll arrow hover feedback ──────────────────── */
        .nav-scroll-arrow:hover:not(:disabled) {
          transform: translateY(-50%) scale(1.1) !important;
          background: var(--primary) !important;
          color: #ffffff !important;
          border-color: var(--primary) !important;
        }

        /* ── Keyboard Focus Indicator ─────────────────────── */
        .desktop-nav-scroll button:focus-visible {
          outline: 2px solid var(--primary);
          outline-offset: 1px;
        }

        /* ── Breakpoints ──────────────────────────────────── */
        /* Desktop & Tablet: Display modern horizontal scroll strip */
        @media (min-width: 768px) {
          .desktop-nav-outer { display: flex !important; }
          .mobile-menu-btn   { display: none !important; }
        }

        @media (min-width: 1024px) {
          .desktop-scan-btn { display: inline-flex !important; }
          .desktop-auth-btn { display: inline-flex !important; }
        }

        /* Mobile (<768px): Hide horizontal strip, show hamburger */
        @media (max-width: 767px) {
          .desktop-nav-outer { display: none !important; }
          .desktop-scan-btn  { display: none !important; }
          .desktop-auth-btn  { display: none !important; }
          .mobile-menu-btn   { display: inline-flex !important; }
        }

        /* ── Tagline hiding on narrower desktop ───────────── */
        @media (min-width: 768px) and (max-width: 1200px) {
          .navbar-logo .brand-tagline {
            display: none;
          }
        }

        /* ── Farmer Mode label collapse below 1100px ──────── */
        @media (max-width: 1099px) {
          .farmer-mode-label { display: none !important; }
        }

        /* ── Reduced motion preference ────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .desktop-nav-scroll {
            scroll-behavior: auto !important;
          }
          .nav-scroll-arrow, .nav-item-btn {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </>
  );
};
