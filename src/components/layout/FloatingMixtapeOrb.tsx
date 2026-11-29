import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Disc3, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { haptics } from '../../core/haptics';
import { useDemoStore } from '../../core/useDemoStore';

/**
 * Floating draggable circular Mixtape disc that appears ONLY while music is playing.
 * Untapped: compact spinning orb at screen edge.
 * Tapped: expands to show Song Title + Prev / Play-Pause / Next, and closes on tap outside.
 */
export const FloatingMixtapeOrb: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  const showSplash = useDemoStore((s) => s.showSplash);
  const spaceStatus = useDemoStore((s) => s.spaceStatus);
  const activeOverlay = useDemoStore((s) => s.activeOverlay);
  const isAppLocked = useDemoStore((s) => s.isAppLocked);
  const mixtape = useDemoStore((s) => s.mixtape);
  const activeSongId = useDemoStore((s) => s.activeSongId);
  const isPlayingSong = useDemoStore((s) => s.isPlayingSong);
  const togglePlaySong = useDemoStore((s) => s.togglePlaySong);
  const setActiveTab = useDemoStore((s) => s.setActiveTab);

  if (!isPlayingSong || showSplash || isAppLocked || spaceStatus !== 'active' || activeOverlay === 'year-wrapped') {
    return null;
  }

  const activeIdx = Math.max(0, mixtape.findIndex((s) => s.id === activeSongId));
  const currentSong = mixtape[activeIdx] ?? mixtape[0];
  if (!currentSong) return null;

  const stepTrack = (delta: number) => {
    if (!mixtape.length) return;
    const nextIdx = (activeIdx + delta + mixtape.length) % mixtape.length;
    haptics.light();
    useDemoStore.setState({ activeSongId: mixtape[nextIdx].id, isPlayingSong: true });
  };

  return (
    <>
      {/* Transparent tap-away layer when expanded */}
      {expanded && (
        <div
          aria-hidden="true"
          onClick={() => setExpanded(false)}
          className="absolute inset-0 z-30"
        />
      )}

      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.12}
        dragConstraints={{ left: -280, right: 0, top: -540, bottom: 20 }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.7 }}
        className="absolute right-4 bottom-20 z-40"
      >
        <AnimatePresence mode="wait">
          {!expanded ? (
            <motion.button
              key="orb-disc"
              type="button"
              aria-label={`Open Mixtape controls (${currentSong.title})`}
              onTap={() => {
                haptics.light();
                setExpanded(true);
              }}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="relative flex h-11 w-11 cursor-grab items-center justify-center rounded-full border-2 border-white/75 shadow-xl active:cursor-grabbing"
              style={{ background: currentSong.coverGradient }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                className="flex items-center justify-center text-white"
              >
                <Disc3 className="h-5 w-5" />
              </motion.div>
            </motion.button>
          ) : (
            <motion.div
              key="orb-pill"
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="keepsake-card flex items-center gap-2 rounded-full py-1.5 pr-2 pl-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  setActiveTab('play');
                }}
                className="max-w-[125px] truncate text-left text-xs font-bold text-[var(--text-primary)]"
              >
                {currentSong.title}
              </button>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Previous song"
                  onClick={() => stepTrack(-1)}
                  className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Pause Mixtape"
                  onClick={() => {
                    haptics.light();
                    togglePlaySong(currentSong.id);
                    setExpanded(false);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                >
                  {isPlayingSong ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label="Next song"
                  onClick={() => stepTrack(1)}
                  className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
};
