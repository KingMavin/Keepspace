import React from 'react';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Crown,
  FileText,
  HardDrive,
  HeartCrack,
  Layers,
  Lock,
  MessageSquareHeart,
  Mic,
  Palette,
  Smartphone,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import { useDemoStore } from '../core/useDemoStore';

export const SettingsScreen: React.FC = () => {
  const activePersona = useDemoStore((s) => s.activePersona);
  const profiles = useDemoStore((s) => s.profiles);
  const spaceName = useDemoStore((s) => s.spaceName);
  const spaceType = useDemoStore((s) => s.spaceType);
  const subscriptionTier = useDemoStore((s) => s.subscriptionTier);
  const archivedSpaces = useDemoStore((s) => s.archivedSpaces);
  const spaces = useDemoStore((s) => s.spaces);
  const activeSpaceId = useDemoStore((s) => s.activeSpaceId);
  const lastBackupAt = useDemoStore((s) => s.lastBackupAt);
  const smartHintsEnabled = useDemoStore((s) => s.smartHintsEnabled);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const toggleSmartHints = useDemoStore((s) => s.toggleSmartHints);
  const openInstallPrompt = useDemoStore((s) => s.openInstallPrompt);

  const curProfile = profiles[activePersona];

  const totalSpacesCount = 1 + spaces.filter((sp) => sp.id !== activeSpaceId).length;

  const planLabel =
    subscriptionTier === 'couple_plus'
      ? 'Couple Plus'
      : subscriptionTier === 'individual_plus'
        ? 'Individual Plus'
        : 'Free Plan';

  const row = (
    title: string,
    subtitle: string,
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>,
    onClick: () => void,
    danger = false
  ) => (
    <button
      type="button"
      onClick={onClick}
      className="keepsake-card flex w-full items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-colors hover:bg-[var(--bg-elevated)]/40"
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            danger ? 'bg-rose-500/12 text-rose-500' : 'bg-[var(--bg-elevated)] text-[var(--accent-primary)]'
          }`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.6} />
        </div>
        <div>
          <p className={`text-sm font-semibold ${danger ? 'text-rose-500' : 'text-[var(--text-primary)]'}`}>{title}</p>
          <p className="text-[11px] text-[var(--text-secondary)]">{subtitle}</p>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" strokeWidth={1.6} />
    </button>
  );

  return (
    <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 pt-3 pb-8">
      <div className="border-b border-[var(--border-token)] pb-3">
        <h1 className="keepsake-heading text-2xl">Settings</h1>
      </div>

      {/* Profile & General Info Card */}
      <section className="space-y-2">
        <h2 className="px-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
          Profile
        </h2>
        <button
          type="button"
          onClick={() => setActiveOverlay('profile-names')}
          className="keepsake-card flex w-full items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-colors hover:bg-[var(--bg-elevated)]/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-sm font-bold text-[var(--accent-contrast)]">
              {[...(curProfile?.nickname || curProfile?.firstName || 'J')].slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                {curProfile?.firstName} ({curProfile?.nickname})
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                {spaceName} &bull; {spaceType === 'duo_friends' ? 'Best Friends' : 'Couple'}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)]">
            Edit <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
        </button>
      </section>

      {/* Feedback */}
      <section>
        <button
          type="button"
          onClick={() => setActiveOverlay('feedback-survey')}
          className="keepsake-card flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[var(--accent-primary)]/40 p-3.5 text-left transition-colors hover:bg-[var(--bg-elevated)]/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)]">
              <MessageSquareHeart className="h-4 w-4" strokeWidth={1.7} />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Feedback &amp; Survey</p>
              <p className="text-[11px] text-[var(--text-secondary)]">Opens our quick Google Forms survey</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" strokeWidth={1.8} />
        </button>
      </section>

      {/* Keepsakes & Themes */}
      <section className="space-y-2">
        <h2 className="px-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
          Personalize &amp; Keepsakes
        </h2>
        <div className="space-y-2">
          {row('Themes', '6 distinct styles & animations', Palette, () => setActiveOverlay('theme-studio'))}
          {row('Hardcover Book', '3 layouts & cover preview', BookOpen, () => setActiveOverlay('book-studio'))}
          {row('Year in Review', 'Story recap & share card', Calendar, () => setActiveOverlay('year-wrapped'))}
          {row('Voice Notes', 'Record or replay audio', Mic, () => setActiveOverlay('audio-scrapbook'))}
        </div>
      </section>

      {/* Private Notes, Security & App Preferences */}
      <section className="space-y-2">
        <h2 className="px-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
          Notes, Privacy &amp; Storage
        </h2>
        <div className="space-y-2">
          {row('Notes', 'Private notepad just for you', StickyNote, () => setActiveOverlay('little-things'))}

          {/* Smart Hints Setting Toggle (Moved out of Notes) */}
          <div className="keepsake-card flex items-center justify-between gap-3 rounded-2xl p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Smart Letter Hints</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Suggest saving favorites locally</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleSmartHints}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                smartHintsEnabled
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-token)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {smartHintsEnabled ? 'On' : 'Off'}
            </button>
          </div>

          {row('Storage & Backup', `Last backed up: ${lastBackupAt}`, HardDrive, () => setActiveOverlay('storage-backup'))}
          {row('Keepsake Plus', planLabel, Crown, () => setActiveOverlay('paywall'))}
          {row('Add to Home Screen', 'Install as a phone app', Smartphone, () => openInstallPrompt())}
          {row('Terms & Conditions', 'Age 18+, billing & retention policy', FileText, () => setActiveOverlay('legal-terms'))}
          {row('Privacy Policy', 'Encryption, export & deletion rights', Lock, () => setActiveOverlay('legal-privacy'))}
        </div>
      </section>

      {/* Space Lifecycle */}
      <section className="space-y-2">
        <h2 className="px-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--text-secondary)]">
          Space
        </h2>
        <div className="space-y-2">
          {row(
            'My Spaces & Switch Space',
            `${totalSpacesCount} ${totalSpacesCount === 1 ? 'space' : 'spaces'} • Switch or create new`,
            Layers,
            () => setActiveOverlay('spaces-hub')
          )}
          {row('Past Vault', `${archivedSpaces.length} archived`, Lock, () => setActiveOverlay('past-vault'))}
          {row(
            'Permanently Leave Space',
            'Archive to Past Vault or delete permanently',
            HeartCrack,
            () => setActiveOverlay('turn-the-page'),
            true
          )}
        </div>
      </section>
    </div>
  );
};
