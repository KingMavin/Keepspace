import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ShieldCheck, X } from 'lucide-react';

interface Props {
  doc: 'terms' | 'privacy';
  onClose: () => void;
}

export const LegalDocModal: React.FC<Props> = ({ doc, onClose }) => {
  const isTerms = doc === 'terms';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-token)] px-4 py-3">
        <div className="flex items-center gap-2">
          {isTerms ? (
            <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
          )}
          <h2 className="keepsake-heading text-lg">
            {isTerms ? 'Terms & Conditions' : 'Privacy Policy'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close legal document"
          className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5 text-xs leading-relaxed text-[var(--text-secondary)]">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Effective Date: December 2026 &bull; Keepsake
        </p>

        {isTerms ? (
          <>
            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">1. Eligibility (18+)</h3>
              <p>
                You must be at least 18 years old to create an account or use Keepsake. By checking the
                confirmation box during onboarding, you confirm that you meet this age requirement and
                accept these Terms. Your consent timestamp is recorded for compliance.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">2. Your Private Spaces</h3>
              <p>
                Keepsake allows you to create private spaces for couples or best friends. Invite links
                and codes are single-use and expire automatically. You are responsible for keeping your
                account credentials secure.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">3. Free &amp; Paid Plans</h3>
              <p>
                Free accounts include core journaling and limited active spaces/storage. Keepsake Plus
                (Individual or Couple) unlocks unlimited spaces, cloud backup, and hardcover book
                previews. Payments are processed securely through Paddle, Paystack, or Flutterwave and
                verified server-side before activating features.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">4. Retention &amp; 90-Day Inactivity</h3>
              <p>
                To protect storage resources, accounts and spaces that remain completely inactive for
                more than 3 months (90 days) may have hosted media files permanently deleted after
                prior notice. You can export your archive at any time.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">5. Acceptable Use &amp; Leaving</h3>
              <p>
                Do not upload illegal, abusive, or malicious content. You may switch spaces anytime,
                or permanently leave, archive, or delete your space from Settings. If a partner leaves,
                remaining members retain read-only access to export their memories.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">1. Data We Collect</h3>
              <p>
                We store only what you choose to save: your account identifier (Google, Apple, or email),
                space memberships, memories, photos, voice notes, letters, countdowns, and your 18+
                consent record. We never sell your personal data or run third-party ad trackers.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">2. Encryption &amp; Access Control</h3>
              <p>
                All data is encrypted in transit (HTTPS/TLS) and encrypted at rest on our servers and
                media storage. Database Row-Level Security ensures only verified members of a space
                can view or modify its contents.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">3. Your Rights: Export &amp; Deletion</h3>
              <p>
                You can export your complete space as a portable JSON backup or a viewable offline HTML
                keepsake in Settings &rarr; Storage &amp; Backup, import backups back into Keepsake, or
                permanently delete your space and account data at any time.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">4. Inactive Account Cleanup</h3>
              <p>
                Hosted media files belonging to accounts with zero activity for 3 consecutive months
                are automatically purged from cloud storage in accordance with our retention policy.
              </p>
            </section>
          </>
        )}
      </div>

      <div className="border-t border-[var(--border-token)] p-4">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-contrast)]"
        >
          Close
        </button>
      </div>
    </motion.div>
  );
};
