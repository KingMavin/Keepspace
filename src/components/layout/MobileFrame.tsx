import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { haptics } from '../../core/haptics';
import { useDemoStore } from '../../core/useDemoStore';
import { AtmosphereCanvas } from '../animations/AtmosphereCanvas';
import { DemoController } from './DemoController';
import { NetworkStatusBanner } from './NetworkStatusBanner';
import { UndoToast } from './UndoToast';

interface Props {
  children: React.ReactNode;
}

export const MobileFrame: React.FC<Props> = ({ children }) => {
  const activePersona = useDemoStore((s) => s.activePersona);
  const themesByPersona = useDemoStore((s) => s.themesByPersona);
  const atmosphereEnabled = useDemoStore((s) => s.atmosphereEnabled);
  const activeOverlay = useDemoStore((s) => s.activeOverlay);
  const activeTab = useDemoStore((s) => s.activeTab);
  const spaceStatus = useDemoStore((s) => s.spaceStatus);
  const onboardingStep = useDemoStore((s) => s.onboardingStep);
  const themeId = themesByPersona[activePersona] ?? 'classic-paper';

  const frameRef = useRef<HTMLDivElement | null>(null);
  const handlingPopRef = useRef(false);
  const edgePullRef = useRef(0);
  const edgeSwipeRef = useRef<{ active: boolean; startX: number; startY: number }>({
    active: false,
    startX: 0,
    startY: 0,
  });
  const [edgePull, setEdgePull] = useState(0);

  const performBackNavigation = () => {
    const state = useDemoStore.getState();
    if (state.milestoneBannerCount) {
      state.dismissMilestone();
      return true;
    }
    if (state.showInstallPrompt) {
      state.dismissInstallPrompt();
      return true;
    }
    if (state.activeOverlay !== 'none') {
      state.setActiveOverlay('none');
      return true;
    }
    if (state.spaceStatus === 'onboarding' && state.onboardingStep > 1) {
      state.setOnboardingStep((state.onboardingStep - 1) as 1 | 2 | 3 | 4 | 5);
      return true;
    }
    if (state.activeTab !== 'home') {
      state.setActiveTab('home');
      return true;
    }
    return false;
  };

  // Sync with phone OS / browser Back gesture (Android edge swipe & iOS Safari back)
  useEffect(() => {
    if (handlingPopRef.current) {
      handlingPopRef.current = false;
      return;
    }
    const hasBackTarget =
      activeOverlay !== 'none' ||
      activeTab !== 'home' ||
      (spaceStatus === 'onboarding' && onboardingStep > 1);
    const navKey = `${spaceStatus}:${onboardingStep}:${activeTab}:${activeOverlay}`;
    if (hasBackTarget) {
      try {
        if (window.history.state?.keepsakeNavKey !== navKey) {
          window.history.pushState({ keepsakeNav: true, keepsakeNavKey: navKey }, '');
        }
      } catch {
        // ignore sandboxed history restrictions
      }
    }
  }, [activeOverlay, activeTab, spaceStatus, onboardingStep]);

  useEffect(() => {
    const onPopState = () => {
      handlingPopRef.current = true;
      const handled = performBackNavigation();
      if (handled) {
        haptics.light();
      } else {
        handlingPopRef.current = false;
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const bg = getComputedStyle(el).getPropertyValue('--bg-primary').trim();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (bg && meta) meta.setAttribute('content', bg);
  }, [themeId]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    const rect = frameRef.current?.getBoundingClientRect();
    if (!touch || !rect) return;
    const relX = touch.clientX - rect.left;
    if (relX <= 28) {
      edgeSwipeRef.current = { active: true, startX: touch.clientX, startY: touch.clientY };
    } else {
      edgeSwipeRef.current.active = false;
    }
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!edgeSwipeRef.current.active) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - edgeSwipeRef.current.startX;
    const dy = Math.abs(touch.clientY - edgeSwipeRef.current.startY);
    if (dy > 55) {
      edgeSwipeRef.current.active = false;
      edgePullRef.current = 0;
      setEdgePull(0);
      return;
    }
    if (dx > 12) {
      const nextPull = Math.min(1, (dx - 12) / 72);
      edgePullRef.current = nextPull;
      setEdgePull(nextPull);
    }
  };

  const onTouchEnd = () => {
    if (edgeSwipeRef.current.active && edgePullRef.current >= 0.65) {
      if (performBackNavigation()) {
        haptics.light();
      }
    }
    edgeSwipeRef.current.active = false;
    edgePullRef.current = 0;
    setEdgePull(0);
  };

  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-[#181512] sm:py-4">
      <div
        ref={frameRef}
        data-theme={themeId}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
        className="pt-safe relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl sm:h-[870px] sm:max-h-[94dvh] sm:rounded-[40px] sm:border-[6px] sm:border-[#2C2622]"
      >
        <div aria-hidden="true" className="paper-grain pointer-events-none absolute inset-0 z-[15]" />
        <DemoController />
        <NetworkStatusBanner />
        <AtmosphereCanvas theme={themeId} enabled={atmosphereEnabled} />

        {/* Subtle Left-Edge Swipe-Back Indicator */}
        {edgePull > 0.05 && (
          <div
            aria-hidden="true"
            style={{ opacity: edgePull, transform: `translateX(${edgePull * 12}px)` }}
            className="pointer-events-none absolute top-1/2 left-1 z-[70] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-lg"
          >
            <ChevronLeft className="h-5 w-5" />
          </div>
        )}

        <div className="no-scrollbar relative z-10 flex flex-1 flex-col overflow-hidden">{children}</div>
        <UndoToast />
      </div>
    </div>
  );
};
