import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useDemoStore } from '../core/useDemoStore';

export const SamplePreviewNotice: React.FC = () => {
  const acceptPreviewNotice = useDemoStore((s) => s.acceptPreviewNotice);

  return (
    <div
      className="flex flex-1 flex-col items-center justify-center bg-[var(--bg-primary)] px-6 py-10 text-center"
      style={{
        backgroundImage: 'radial-gradient(circle at 50% 35%, var(--bg-elevated) 0%, var(--bg-primary) 75%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="keepsake-card w-full max-w-[320px] rounded-3xl p-6 text-center shadow-xl"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]">
          <Sparkles className="h-5 w-5" />
        </div>

        <p className="mt-4 text-[10px] font-bold tracking-[0.18em] uppercase text-[var(--accent-primary)]">
          Preview Mode
        </p>
        <h1 className="keepsake-heading mt-1.5 text-2xl font-semibold text-[var(--text-primary)]">
          Sample Couple Inside
        </h1>

        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          What you&rsquo;re about to see uses sample photos, letters, and notes from a fictional couple (
          <span className="font-semibold text-[var(--text-primary)]">Elena &amp; Julian</span>) so you can explore
          how Keepsake feels.
        </p>

        <button
          type="button"
          onClick={acceptPreviewNotice}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md transition-transform active:scale-[0.99]"
        >
          I Understand, Continue <ArrowRight className="h-4 w-4" />
        </button>
      </motion.div>
    </div>
  );
};
