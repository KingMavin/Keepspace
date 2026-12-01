import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, RotateCw, Timer } from 'lucide-react';
import { THEMES } from '../core/demoData';
import { haptics } from '../core/haptics';
import { useDemoStore } from '../core/useDemoStore';

export const HomeScreen: React.FC = () => {
  const activePersona = useDemoStore((s) => s.activePersona);
  const profiles = useDemoStore((s) => s.profiles);
  const themesByPersona = useDemoStore((s) => s.themesByPersona);
  const spaceName = useDemoStore((s) => s.spaceName);
  const spaceStatus = useDemoStore((s) => s.spaceStatus);
  const memories = useDemoStore((s) => s.memories);
  const countdowns = useDemoStore((s) => s.countdowns);
  const thinkingPulseAt = useDemoStore((s) => s.thinkingPulseAt);

  const setActiveTab = useDemoStore((s) => s.setActiveTab);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const openMemoryDetail = useDemoStore((s) => s.openMemoryDetail);
  const triggerThinkingPing = useDemoStore((s) => s.triggerThinkingPing);

  const activeThemeId = themesByPersona[activePersona] ?? 'classic-paper';
  const themeMeta = THEMES.find((t) => t.id === activeThemeId) ?? THEMES[0];

  const visibleMemories = memories.filter(
    (m) => !m.isDeletedForAll && !m.hiddenForUsers.includes(activePersona)
  );
  const latestMemory = visibleMemories[0];
  const onThisDay = visibleMemories.find((m) => m.isOnThisDay);
  const topCountdown = countdowns[0];
  const partnerId = activePersona === 'julian' ? 'elena' : 'julian';
  const partnerName =
    profiles[activePersona]?.partnerPetName || profiles[partnerId]?.firstName || (activePersona === 'julian' ? 'Elena' : 'Julian');
  const pulseRecent = thinkingPulseAt && Date.now() - thinkingPulseAt < 2500;

  return (
    <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 pt-3 pb-8">
      {/* Silent Exit Notice */}
      {spaceStatus === 'partner_left' && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[var(--border-token)] bg-[var(--bg-elevated)] p-4 text-xs"
        >
          <p className="font-semibold text-[var(--text-primary)]">{partnerName} has left this space.</p>
          <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
            This space is now read-only. You can save or export your memories anytime in Settings.
          </p>
        </motion.div>
      )}

      {/* Calm Minimal Top Header */}
      <header className="flex items-center justify-between gap-2 pb-1">
        <button
          type="button"
          onClick={() => setActiveOverlay('profile-names')}
          className="text-left"
          title="Edit names"
        >
          <h1 className="keepsake-heading text-3xl leading-none">{spaceName}</h1>
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.light();
            triggerThinkingPing();
          }}
          className="relative inline-flex shrink-0 items-center gap-1.5 overflow-visible rounded-full border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent-primary)]"
        >
          {pulseRecent && (
            <motion.span
              initial={{ scale: 0.9, opacity: 0.65 }}
              animate={{ scale: 2.1, opacity: 0 }}
              transition={{ duration: 0.85 }}
              className="pointer-events-none absolute inset-0 rounded-full border border-[var(--accent-primary)]"
            />
          )}
          <Heart className="h-3 w-3 fill-current" />
          {themeMeta.pulseLabel}
        </button>
      </header>

      {/* Breathing Hero Photo Card */}
      {latestMemory && (
        <section aria-label={latestMemory.title}>
          <div
            onClick={() => openMemoryDetail(latestMemory.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && openMemoryDetail(latestMemory.id)}
            className="polaroid-frame cursor-pointer rounded-3xl p-3 pb-4 transition-transform duration-200 active:scale-[0.985]"
          >
            {latestMemory.photoUrl && (
              <div className="overflow-hidden rounded-2xl border border-black/5">
                <img
                  src={latestMemory.photoUrl}
                  alt={latestMemory.title}
                  className="h-64 w-full object-cover"
                />
              </div>
            )}

            <div className="mt-3.5 flex items-end justify-between gap-2 px-1">
              <div className="min-w-0">
                <p className="text-[10px] font-medium tracking-wider uppercase text-[var(--text-secondary)]">
                  {latestMemory.authorName} &bull; {latestMemory.memoryDate}
                </p>
                <h2 className="keepsake-heading mt-0.5 truncate text-xl">{latestMemory.title}</h2>
                <p className="font-hand mt-0.5 line-clamp-1 text-xl text-[var(--text-secondary)]">
                  &ldquo;{latestMemory.backNote || latestMemory.body}&rdquo;
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-primary)]">
                <RotateCw className="h-3 w-3" strokeWidth={1.6} /> Flip
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Single Quiet Bottom Strip (Either On This Day OR Next Countdown) */}
      {onThisDay ? (
        <div
          onClick={() => openMemoryDetail(onThisDay.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && openMemoryDetail(onThisDay.id)}
          className="keepsake-card flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5"
        >
          <div className="flex min-w-0 items-center gap-3">
            {onThisDay.photoUrl && (
              <img
                src={onThisDay.photoUrl}
                alt={onThisDay.title}
                className="h-12 w-12 shrink-0 rounded-xl border border-[var(--border-token)] object-cover"
              />
            )}
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                On This Day &bull; 1 Year Ago
              </span>
              <h3 className="keepsake-heading truncate text-sm">{onThisDay.title}</h3>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
        </div>
      ) : topCountdown ? (
        <button
          type="button"
          onClick={() => setActiveTab('play')}
          className="keepsake-card flex w-full items-center justify-between rounded-2xl p-3.5 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
              <Timer className="h-4 w-4" />
            </div>
            <div>
              <p className="keepsake-heading text-sm">
                {topCountdown.isMystery && !topCountdown.isRevealed && topCountdown.authorId !== activePersona
                  ? 'A surprise awaits\u2026'
                  : topCountdown.title}
              </p>
              <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                {(() => {
                  const target = new Date(`${topCountdown.targetDate}T00:00:00`).getTime();
                  const today = new Date().setHours(0, 0, 0, 0);
                  const diff = Math.max(0, Math.ceil((target - today) / 86400000));
                  return diff === 0 ? 'Today!' : `${diff} ${diff === 1 ? 'day' : 'days'} left`;
                })()}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
        </button>
      ) : null}
    </div>
  );
};
