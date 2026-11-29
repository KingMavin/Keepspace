import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, MessageSquareHeart, Radio, RotateCcw, UserCheck } from 'lucide-react';
import { useDemoStore } from '../../core/useDemoStore';

export const DemoController: React.FC = () => {
  const [open, setOpen] = useState(false);
  const activePersona = useDemoStore((s) => s.activePersona);
  const spaceStatus = useDemoStore((s) => s.spaceStatus);
  const switchPersona = useDemoStore((s) => s.switchPersona);
  const setShowSplash = useDemoStore((s) => s.setShowSplash);
  const setActiveTab = useDemoStore((s) => s.setActiveTab);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const setOnboardingStep = useDemoStore((s) => s.setOnboardingStep);
  const triggerRelayIncoming = useDemoStore((s) => s.triggerRelayIncoming);
  const resetScreenGuides = useDemoStore((s) => s.resetScreenGuides);
  const resetDemo = useDemoStore((s) => s.resetDemo);

  return (
    <div className="z-40 border-b border-white/10 bg-[#1F1B18] px-3 py-1.5 text-[11px] text-[#FAF7F2]">
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          <span className="shrink-0 whitespace-nowrap font-semibold tracking-wide text-amber-200">Preview</span>
          <button
            type="button"
            title="Switch between partners"
            onClick={() => switchPersona(activePersona === 'julian' ? 'elena' : 'julian')}
            className="ml-0.5 inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white/10 px-2 py-0.5 font-semibold text-white hover:bg-white/20"
          >
            <UserCheck className="h-3 w-3 shrink-0 text-amber-300" />
            {activePersona === 'julian' ? 'Julian \u21c4' : 'Elena \u21c4'}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ showSplash: false, showInstallPrompt: false });
              setActiveOverlay('feedback-survey');
            }}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-400/30"
          >
            <MessageSquareHeart className="h-3 w-3 shrink-0" /> Feedback
          </button>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium hover:bg-white/20"
          >
            Try Screens
            {open ? <ChevronUp className="h-3 w-3 shrink-0" /> : <ChevronDown className="h-3 w-3 shrink-0" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2 pb-1">
          <button
            type="button"
            onClick={() => {
              setShowSplash(true);
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            Replay Splash Screen
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'onboarding', onboardingStep: 1, showSplash: false });
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            New User Setup (Onboarding)
          </button>
          <button
            type="button"
            onClick={() => {
              switchPersona('elena');
              useDemoStore.setState({ spaceStatus: 'onboarding', onboardingStep: 5, showSplash: false });
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            Open Gift Invite (Trumpets!)
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              triggerRelayIncoming();
              setOpen(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-1.5 text-left text-amber-200 hover:bg-amber-500/30"
          >
            <Radio className="h-3 w-3 shrink-0" />
            New Photo From Partner
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              setActiveOverlay('theme-studio');
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            Themes (6)
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              setActiveOverlay('year-wrapped');
              setOpen(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            <Calendar className="h-3 w-3 shrink-0" />
            2025 Year in Review
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              setActiveOverlay('little-things');
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            Notes (Private)
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              setActiveOverlay('book-studio');
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            Book Studio (3 Layouts)
          </button>
          <button
            type="button"
            onClick={() => {
              useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              setActiveOverlay('app-lock');
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            App Lock (PIN / Face ID)
          </button>
          <button
            type="button"
            onClick={() => {
              if (spaceStatus !== 'active') {
                useDemoStore.setState({ spaceStatus: 'active', showSplash: false });
              }
              resetScreenGuides();
              setActiveTab('home');
              setOpen(false);
            }}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-left hover:bg-white/20"
          >
            Reset Screen Tips (Guides)
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              setOnboardingStep(1);
              setOpen(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1.5 text-left font-semibold text-white hover:bg-white/25"
          >
            <RotateCcw className="h-3 w-3 shrink-0" />
            Reset All Sample Data
          </button>
        </div>
      )}
    </div>
  );
};
