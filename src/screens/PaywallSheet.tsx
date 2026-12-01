import React, { useState } from 'react';
import { ArrowLeft, Check, Crown, Globe, Heart, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { BottomSheet } from '../components/layout/BottomSheet';
import { haptics } from '../core/haptics';
import { useDemoStore } from '../core/useDemoStore';

type PaymentRail = 'paddle' | 'paystack' | 'flutterwave';

const PAYMENT_RAILS: Array<{ id: PaymentRail; name: string; desc: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'paddle', name: 'Paddle (Global)', desc: 'Cards, Apple Pay, Google Pay & PayPal worldwide', icon: Globe },
  { id: 'paystack', name: 'Paystack', desc: 'Cards, bank transfer & USSD', icon: ShieldCheck },
  { id: 'flutterwave', name: 'Flutterwave', desc: 'Regional cards, mobile money & transfers', icon: Smartphone },
];

export const PaywallSheet: React.FC = () => {
  const [yearly, setYearly] = useState(true);
  const [confirmingPartner, setConfirmingPartner] = useState(false);
  const [selectedRail, setSelectedRail] = useState<PaymentRail>('paddle');

  const activePersona = useDemoStore((s) => s.activePersona);
  const profiles = useDemoStore((s) => s.profiles);
  const spaceName = useDemoStore((s) => s.spaceName);
  const subscriptionTier = useDemoStore((s) => s.subscriptionTier);
  const setSubscriptionTier = useDemoStore((s) => s.setSubscriptionTier);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const showToast = useDemoStore((s) => s.showToast);

  const partnerId = activePersona === 'julian' ? 'elena' : 'julian';
  const partnerName = profiles[activePersona]?.partnerPetName || profiles[partnerId]?.firstName || 'your partner';

  return (
    <BottomSheet onClose={() => setActiveOverlay('none')}>
      <div className="bg-[var(--bg-primary)] px-5 pt-2 pb-8">
        <div className="flex items-center justify-between">
          {confirmingPartner ? (
            <button
              type="button"
              onClick={() => setConfirmingPartner(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              <Crown className="h-3 w-3" /> Keepsake Plus
            </span>
          )}
          <button
            type="button"
            onClick={() => setActiveOverlay('none')}
            aria-label="Close paywall"
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmingPartner ? (
          <div className="mt-3 space-y-4">
            <div>
              <h2 className="keepsake-heading text-2xl">Confirm Space &amp; Payment</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                One Couple Plus plan covers both you and your linked partner automatically.
              </p>
            </div>

            {/* Linked Partner Confirmation Card */}
            <div className="keepsake-card rounded-2xl border-2 border-[var(--accent-primary)]/40 p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
                  <Heart className="h-4 w-4 fill-current" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    Linked Space Selected
                  </p>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{spaceName}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Activates Plus for you &amp; {partnerName} ({yearly ? 'Yearly' : 'Monthly'})
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Payment Method Choices */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Choose Payment Method (3 Options)
              </p>
              {PAYMENT_RAILS.map((rail) => {
                const Icon = rail.icon;
                const active = selectedRail === rail.id;
                return (
                  <button
                    key={rail.id}
                    type="button"
                    onClick={() => {
                      haptics.light();
                      setSelectedRail(rail.id);
                    }}
                    className={`keepsake-card flex w-full items-center justify-between gap-3 rounded-2xl p-3 text-left transition ${
                      active ? 'ring-2 ring-[var(--accent-primary)]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[var(--text-primary)]">{rail.name}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{rail.desc}</p>
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                haptics.success();
                setSubscriptionTier('couple_plus');
                setActiveOverlay('none');
                showToast(`Couple Plus activated for ${spaceName} via ${selectedRail.toUpperCase()}`);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-xs font-bold text-[var(--accent-contrast)] shadow-md"
            >
              <Crown className="h-4 w-4" /> Confirm &amp; Continue to {PAYMENT_RAILS.find((r) => r.id === selectedRail)?.name}
            </button>
          </div>
        ) : (
          <>
            <h2 className="keepsake-heading mt-3 text-2xl">Choose your plan</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Upgrade just for yourself, or cover both partners with automatic Encrypted Cloud Vault Backup.
            </p>

            {/* Billing Interval Toggle */}
            <div className="mt-4 flex rounded-2xl bg-[var(--bg-elevated)] p-1">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
                  !yearly ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`flex-1 rounded-xl py-2 text-xs font-semibold ${
                  yearly ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
                }`}
              >
                Yearly
              </button>
            </div>

            {/* Couple Plus Card */}
            <div className="keepsake-card mt-4 rounded-3xl border-2 border-[var(--accent-primary)] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="rounded-full bg-[var(--accent-primary)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-contrast)]">
                    Best Value &bull; Covers Both
                  </span>
                  <h3 className="keepsake-heading mt-1.5 text-xl">Couple Plus</h3>
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                  <Lock className="h-3 w-3 text-[var(--accent-primary)]" /> Pricing Locked
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> <strong>Unlimited</strong> HD photos, voice notes &amp; Time Capsules (Free: 15 photos, 5 voice, 1 capsule)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> All 6 themes &amp; animations for <strong>BOTH</strong> partners
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Automatic Encrypted Cloud Vault Backup &amp; Hardcover Book PDF exports
                </li>
              </ul>

              <button
                type="button"
                onClick={() => {
                  haptics.light();
                  setConfirmingPartner(true);
                }}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                <Crown className="h-4 w-4" />
                {subscriptionTier === 'couple_plus' ? 'Manage Couple Plus' : 'Continue with Couple Plus'}
              </button>
            </div>

            {/* Individual Plus Card */}
            <div className="keepsake-card mt-3 rounded-3xl p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="keepsake-heading text-lg">Individual Plus</h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">1 user &bull; Keeps themes across any space</p>
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-secondary)]">
                  <Lock className="h-3 w-3 text-[var(--accent-primary)]" /> Preview Access
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubscriptionTier('individual_plus');
                  setActiveOverlay('none');
                }}
                className="mt-3 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] py-2.5 text-xs font-semibold"
              >
                {subscriptionTier === 'individual_plus' ? 'Active Plan' : 'Choose Individual Plus (Preview)'}
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <button type="button" onClick={() => showToast('Synced subscription status from server')} className="underline">
                Sync / Restore Subscription
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.light();
                  setSubscriptionTier('free');
                }}
                className="underline"
              >
                Switch to Free Tier
              </button>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
};
