import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  Brain,
  FileScan,
  FileText,
  HeartPulse,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  AI_FEATURES,
  CLINICAL_DEPARTMENTS,
  PATIENT_JOURNEY_STEPS,
  PATIENT_PLATFORM_PILLARS,
} from '../data/nexacareData';
import { SpotlightCard, TiltFrame } from './Effects';

interface SectionShowcaseSliderProps {
  onOpenLightbox: (src: string, title: string, subtitle: string) => void;
}

const SLIDE_INTERVAL_MS = 3000;

const AI_ICON_MAP: Record<string, React.ReactNode> = {
  assistant: <Bot size={22} />,
  cds: <Brain size={22} />,
  ocr: <FileScan size={22} />,
  reports: <FileText size={22} />,
  notifications: <Bell size={22} />,
  analytics: <BarChart3 size={22} />,
};

interface SlideMeta {
  id: string;
  hash: string;
  tabLabel: string;
  icon: React.ReactNode;
  theme: 'dark' | 'light';
}

const SLIDES: SlideMeta[] = [
  {
    id: 'ai-features',
    hash: '#ai-features',
    tabLabel: 'AI Smart Features',
    icon: <Sparkles size={16} />,
    theme: 'dark',
  },
  {
    id: 'journey',
    hash: '#journey',
    tabLabel: 'Patient Journey',
    icon: <Activity size={16} />,
    theme: 'light',
  },
  {
    id: 'departments',
    hash: '#departments',
    tabLabel: 'Clinical Departments',
    icon: <Stethoscope size={16} />,
    theme: 'light',
  },
  {
    id: 'patient-care',
    hash: '#patient-care',
    tabLabel: 'Patient Care Platform',
    icon: <HeartPulse size={16} />,
    theme: 'light',
  },
];

export const SectionShowcaseSlider: React.FC<SectionShowcaseSliderProps> = ({
  onOpenLightbox,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [openerKey, setOpenerKey] = useState(0);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const openerTimerRef = useRef<number | null>(null);

  const totalSlides = SLIDES.length;
  const activeSlide = SLIDES[activeIndex];
  const isDark = activeSlide.theme === 'dark';

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerOpenerTransition = useCallback(
    (fromIdx: number, toIdx: number, dir: 'next' | 'prev') => {
      if (openerTimerRef.current) {
        window.clearTimeout(openerTimerRef.current);
      }
      setSlideDir(dir);
      if (!prefersReducedMotion) {
        setOutgoingIndex(fromIdx);
        setOpenerKey((k) => k + 1);
        openerTimerRef.current = window.setTimeout(() => {
          setOutgoingIndex(null);
        }, 420);
      }
      setActiveIndex(toIdx);
    },
    [prefersReducedMotion]
  );

  useEffect(() => {
    return () => {
      if (openerTimerRef.current) window.clearTimeout(openerTimerRef.current);
    };
  }, []);

  const goToSlide = useCallback(
    (targetIdx: number, explicitDir?: 'next' | 'prev') => {
      const normalized = ((targetIdx % totalSlides) + totalSlides) % totalSlides;
      if (normalized === activeIndex) return;
      const dir =
        explicitDir ??
        (normalized > activeIndex || (activeIndex === totalSlides - 1 && normalized === 0)
          ? 'next'
          : 'prev');
      triggerOpenerTransition(activeIndex, normalized, dir);
    },
    [activeIndex, totalSlides, triggerOpenerTransition]
  );

  const handleNext = useCallback(() => {
    goToSlide(activeIndex + 1, 'next');
  }, [activeIndex, goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide(activeIndex - 1, 'prev');
  }, [activeIndex, goToSlide]);

  // Sync with navbar / footer anchor links (#ai-features, #journey, #departments, #patient-care)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      const idx = SLIDES.findIndex((s) => s.hash === hash);
      if (idx >= 0) {
        if (idx !== activeIndex) {
          triggerOpenerTransition(activeIndex, idx, idx >= activeIndex ? 'next' : 'prev');
        }
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [activeIndex, triggerOpenerTransition]);

  // Auto-advance slideshow when visible and not hovered
  useEffect(() => {
    if (prefersReducedMotion || isHovered || !isInView) return;
    const timer = window.setInterval(() => {
      triggerOpenerTransition(activeIndex, (activeIndex + 1) % totalSlides, 'next');
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isHovered, isInView, totalSlides, activeIndex, triggerOpenerTransition]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  const renderSlideContent = (slideIdx: number) => {
    if (slideIdx === 0) {
      return (
        <div className="showcase-slide-inner">
          <div className="section-header-center showcase-slide-header">
            <h2 className="section-title">
              AI-Powered <span className="gradient-text-light">Smart Features</span>
            </h2>
          </div>

          <div className="ai-layout-grid">
            <div className="showcase-stagger" style={{ '--stagger-i': 0 } as React.CSSProperties}>
              <TiltFrame maxTilt={4}>
                <div
                  className="ai-promo-frame"
                  onClick={() =>
                    onOpenLightbox(
                      '/images/promo-ai-features.jpg',
                      'NexaCare 360° AI-Powered Smart Features',
                      'AI Assistant, Clinical Decision Support, OCR, Automated Reports & Real-Time Analytics'
                    )
                  }
                >
                  <img
                    src="/images/promo-ai-features.jpg"
                    alt="NexaCare 360 AI-Powered Smart Features Overview"
                  />
                </div>
              </TiltFrame>
            </div>

            <div className="ai-cards-grid">
              {AI_FEATURES.map((feat, i) => (
                <div
                  key={feat.id}
                  className="showcase-stagger"
                  style={{ '--stagger-i': i + 1 } as React.CSSProperties}
                >
                  <SpotlightCard
                    className="ai-feature-card"
                    spotlightColor={`${feat.color}30`}
                  >
                    <div className="ai-card-top">
                      <div
                        className="ai-icon-box"
                        style={{
                          background: `${feat.color}22`,
                          color: feat.color,
                        }}
                      >
                        {AI_ICON_MAP[feat.id]}
                      </div>
                      <span className="ai-tag">{feat.tag}</span>
                    </div>
                    <h3>{feat.title}</h3>
                    <p>{feat.description}</p>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (slideIdx === 1) {
      return (
        <div className="showcase-slide-inner">
          <div className="section-header-center showcase-slide-header">
            <h2 className="section-title">
              Smart Care. <span className="gradient-text">Seamless Journey.</span>
            </h2>
          </div>

          <div className="journey-grid">
            <div className="journey-steps-list">
              {PATIENT_JOURNEY_STEPS.map((item, idx) => (
                <div
                  key={item.step}
                  className="journey-step-card showcase-stagger"
                  style={{ '--stagger-i': idx } as React.CSSProperties}
                >
                  <div className="journey-num" style={{ background: item.color }}>
                    {item.step}
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="showcase-stagger" style={{ '--stagger-i': 3 } as React.CSSProperties}>
              <TiltFrame maxTilt={4}>
                <div
                  className="promo-poster-card"
                  onClick={() =>
                    onOpenLightbox(
                      '/images/promo-patient-journey.jpg',
                      'Complete Patient Journey Management',
                      '7-Stage Connected Care from Online Booking to Digital Patient Records'
                    )
                  }
                >
                  <img
                    src="/images/promo-patient-journey.jpg"
                    alt="NexaCare AI 360 Complete Patient Journey"
                  />
                </div>
              </TiltFrame>
            </div>
          </div>
        </div>
      );
    }

    if (slideIdx === 2) {
      return (
        <div className="showcase-slide-inner">
          <div className="section-header-center showcase-slide-header">
            <h2 className="section-title">
              Specialized <span className="gradient-text">Clinical Departments</span>
            </h2>
          </div>

          <div className="departments-layout">
            <div className="showcase-stagger" style={{ '--stagger-i': 0 } as React.CSSProperties}>
              <TiltFrame maxTilt={4}>
                <div
                  className="promo-poster-card"
                  onClick={() =>
                    onOpenLightbox(
                      '/images/promo-departments.jpg',
                      'Specialized Clinical Departments',
                      'Doctor & Nursing, OT Scheduling, Lab Automation, Radiology, PACS & EMR/EHR'
                    )
                  }
                >
                  <img
                    src="/images/promo-departments.jpg"
                    alt="NexaCare 360 Specialized Clinical Departments"
                  />
                </div>
              </TiltFrame>
            </div>

            <div className="departments-cards-grid">
              {CLINICAL_DEPARTMENTS.map((dept, idx) => (
                <div
                  key={dept.num}
                  className="showcase-stagger"
                  style={{ '--stagger-i': idx + 1 } as React.CSSProperties}
                >
                  <SpotlightCard
                    className="dept-card"
                    spotlightColor={`${dept.color}1e`}
                  >
                    <span className="dept-num-badge" style={{ background: dept.color }}>
                      {dept.num}
                    </span>
                    <h3>{dept.title}</h3>
                    <p>{dept.description}</p>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="showcase-slide-inner">
        <div className="patient-care-block">
          <div className="patient-care-grid">
            <div>
              <h3
                className="section-title showcase-stagger"
                style={
                  {
                    fontSize: 'clamp(1.45rem, 2.2vw, 1.95rem)',
                    '--stagger-i': 0,
                  } as React.CSSProperties
                }
              >
                Complete Patient Care{' '}
                <span className="gradient-text">Management Platform</span>
              </h3>

              <div className="pillars-mini-grid">
                {PATIENT_PLATFORM_PILLARS.map((pillar, idx) => (
                  <div
                    key={pillar.title}
                    className="pillar-mini-card showcase-stagger"
                    style={{ '--stagger-i': idx + 1 } as React.CSSProperties}
                  >
                    <h4>{pillar.title}</h4>
                    <p>{pillar.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="showcase-stagger" style={{ '--stagger-i': 2 } as React.CSSProperties}>
              <TiltFrame maxTilt={4}>
                <div
                  className="promo-poster-card"
                  onClick={() =>
                    onOpenLightbox(
                      '/images/promo-patient-care.jpg',
                      'AI-Powered Complete Patient Care Management Platform',
                      'Patient History, Doctor Assignment, Video Counselling, Online Reports & Patient Portal'
                    )
                  }
                >
                  <img
                    src="/images/promo-patient-care.jpg"
                    alt="NexaCare 360 AI Complete Patient Care Management Platform"
                  />
                </div>
              </TiltFrame>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="ai-features"
      className={`showcase-section ${isDark ? 'is-dark' : 'is-light'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Platform Capabilities Slideshow"
    >
      {/* Anchor targets for smooth scrolling from nav/footer */}
      <span id="journey" className="showcase-anchor-proxy" aria-hidden="true" />
      <span id="departments" className="showcase-anchor-proxy" aria-hidden="true" />
      <span id="patient-care" className="showcase-anchor-proxy" aria-hidden="true" />

      {/* Ambient animated motion background */}
      <div className="showcase-motion-bg" aria-hidden="true">
        <div className="showcase-orb showcase-orb-1" />
        <div className="showcase-orb showcase-orb-2" />
        <div className="showcase-orb showcase-orb-3" />
      </div>

      <div className="container showcase-container">
        {/* Top Controls & Slide Tabs */}
        <div className="showcase-toolbar">
          <div className="showcase-tabs" role="tablist" aria-label="Platform Sections">
            {SLIDES.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`showcase-tab ${active ? 'is-active' : ''}`}
                  onClick={() => goToSlide(idx)}
                >
                  {slide.icon}
                  <span>{slide.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single-Window Dynamic Intro Opener Slideshow Stage */}
        <div className="showcase-window">
          {/* Animated Progress Bar */}
          {!prefersReducedMotion && !isHovered && isInView && (
            <div key={`progress-${activeIndex}`} className="showcase-progress-bar" />
          )}

          {/* Dynamic Geometric Accent Wipe Bars */}
          {!prefersReducedMotion && outgoingIndex !== null && (
            <div
              key={`bars-${openerKey}`}
              className={`showcase-opener-bars showcase-opener-bars-${slideDir}`}
              aria-hidden="true"
            >
              <span className="showcase-opener-bar showcase-opener-bar-1" />
              <span className="showcase-opener-bar showcase-opener-bar-2" />
            </div>
          )}

          {/* Outgoing Slide: Punchy Velocity Exit */}
          {outgoingIndex !== null && (
            <div
              key={`out-${SLIDES[outgoingIndex].id}-${openerKey}`}
              className={`showcase-slide-frame showcase-opener-out showcase-opener-out-${slideDir} ${
                SLIDES[outgoingIndex].theme === 'dark' ? 'is-dark-page' : 'is-light-page'
              }`}
              aria-hidden="true"
            >
              {renderSlideContent(outgoingIndex)}
            </div>
          )}

          {/* Incoming Slide: Kinetic Opener Snap Reveal */}
          <div
            key={`in-${activeSlide.id}-${openerKey}`}
            className={`showcase-slide-frame showcase-opener-in showcase-opener-in-${slideDir}`}
          >
            {renderSlideContent(activeIndex)}
          </div>
        </div>

        {/* Bottom Dot Indicators */}
        <div className="showcase-dots" role="tablist" aria-label="Slide pagination">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`showcase-dot ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => goToSlide(idx)}
              aria-label={`Go to ${slide.tabLabel}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
