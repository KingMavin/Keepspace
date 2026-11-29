import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Feather,
  Home,
  Plus,
  Settings,
  Sparkles,
} from 'lucide-react';
import { haptics } from '../../core/haptics';
import { useDemoStore } from '../../core/useDemoStore';

type ScreenGuideKey = 'home' | 'timeline' | 'play' | 'settings' | 'create';

interface GuideCardContent {
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  intro?: string;
  items: Array<{ label: string; text: string }>;
}

const SCREEN_GUIDES: Record<ScreenGuideKey, GuideCardContent> = {
  home: {
    badge: 'Home',
    icon: Home,
    title: 'Welcome to Keepsake',
    intro: 'A calm, private scrapbook for couples or best friends—away from social media.',
    items: [
      { label: 'Photo Cards', text: 'Tap the photo to flip it over and read the note on the back.' },
      { label: 'Thinking of You', text: 'Tap the heart button at top right to send a quiet ping.' },
      { label: 'Preview Bar', text: 'Switch Julian/Elena, jump to Try Screens, or send Feedback.' },
    ],
  },
  timeline: {
    badge: 'Timeline',
    icon: BookOpen,
    title: 'Your Story',
    items: [
      { label: 'By Month', text: 'All photos, voice notes, and saved letters in one clean scroll.' },
      { label: 'Search & Filter', text: 'Filter by Photos, Voice, or Music, or search any city or word.' },
    ],
  },
  play: {
    badge: 'Together',
    icon: Feather,
    title: 'Letters, Plans, Quizzes & Music',
    items: [
      { label: 'Letters & Plans', text: 'Write a letter, lock a Time Capsule, or check off Bucket List plans.' },
      { label: 'Custom Quizzes', text: 'Write your own questions and scratch off answers.' },
      { label: 'Music', text: 'Play your mixtape—a floating disc follows you only while playing.' },
    ],
  },
  settings: {
    badge: 'Settings',
    icon: Settings,
    title: 'Themes, Book, Notes & Lock',
    items: [
      { label: 'Feedback (Top)', text: 'Share your thoughts on our quick Google Forms survey.' },
      { label: 'Themes & Book', text: 'Try 6 distinct themes or preview 3 hardcover book layouts.' },
      { label: 'Notes & Lock', text: 'Open your private Notes or lock the app with PIN / Face ID.' },
    ],
  },
  create: {
    badge: 'Add Memory',
    icon: Plus,
    title: 'Save a Moment',
    items: [
      { label: 'Photo & Camera', text: 'Take a live photo, pick from your phone, or attach a playlist song.' },
      { label: 'Voice Notes', text: 'Record, listen back, name it, then attach it to Timeline.' },
    ],
  },
};

export const ReviewerIntroModal: React.FC = () => {
  const activeTab = useDemoStore((s) => s.activeTab);
  const activeOverlay = useDemoStore((s) => s.activeOverlay);
  const showSplash = useDemoStore((s) => s.showSplash);
  const showInstallPrompt = useDemoStore((s) => s.showInstallPrompt);
  const spaceStatus = useDemoStore((s) => s.spaceStatus);
  const seenScreenGuides = useDemoStore((s) => s.seenScreenGuides);
  const dismissScreenGuide = useDemoStore((s) => s.dismissScreenGuide);

  if (showSplash || showInstallPrompt || spaceStatus !== 'active') return null;

  let screenKey: ScreenGuideKey | null = null;
  if (activeOverlay === 'create-memory') {
    screenKey = 'create';
  } else if (activeOverlay === 'none') {
    screenKey = activeTab;
  }

  if (!screenKey || seenScreenGuides[screenKey]) return null;

  const current = SCREEN_GUIDES[screenKey];
  const Icon = current.icon ?? Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-5 backdrop-blur-md"
    >
      <motion.div
        key={screenKey}
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="keepsake-card lined-note-bg relative flex w-full max-w-[350px] flex-col rounded-3xl p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--accent-primary)]">
            <Icon className="h-3 w-3" /> {current.badge}
          </span>
        </div>

        <h2 className="keepsake-heading mt-3 text-2xl leading-snug">{current.title}</h2>
        {current.intro && (
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{current.intro}</p>
        )}

        <div className="mt-3 space-y-2">
          {current.items.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--border-token)]/70 bg-[var(--bg-primary)]/80 px-3 py-2 text-[11px] leading-snug"
            >
              <span className="font-bold text-[var(--accent-primary)]">{item.label}: </span>
              <span className="text-[var(--text-secondary)]">{item.text}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            haptics.light();
            dismissScreenGuide(screenKey);
          }}
          className="mt-5 w-full rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-bold text-[var(--accent-contrast)] shadow-md"
        >
          Got it, let me try!
        </button>
      </motion.div>
    </motion.div>
  );
};
