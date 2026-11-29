import React, { useState } from 'react';
import { Check, Heart, ShieldCheck, Users, X } from 'lucide-react';
import { BottomSheet } from '../components/layout/BottomSheet';
import { GenderOption } from '../core/types';
import { useDemoStore } from '../core/useDemoStore';

export const ProfileNamesSheet: React.FC = () => {
  const activePersona = useDemoStore((s) => s.activePersona);
  const profiles = useDemoStore((s) => s.profiles);
  const spaceName = useDemoStore((s) => s.spaceName);
  const spaceType = useDemoStore((s) => s.spaceType);
  const relationshipStartDate = useDemoStore((s) => s.relationshipStartDate);
  const isSignedIn = useDemoStore((s) => s.isSignedIn);

  const updateProfile = useDemoStore((s) => s.updateProfile);
  const setSpaceDetails = useDemoStore((s) => s.setSpaceDetails);
  const signInOneTap = useDemoStore((s) => s.signInOneTap);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);

  const cur = profiles[activePersona];
  const [firstName, setFirstName] = useState(cur.firstName);
  const [nickname, setNickname] = useState(cur.nickname);
  const [partnerPetName, setPartnerPetName] = useState(cur.partnerPetName);
  const [draftSpaceName, setDraftSpaceName] = useState(spaceName);
  const [startDate, setStartDate] = useState(relationshipStartDate);
  const [gender, setGender] = useState<GenderOption>(cur.gender);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(activePersona, {
      firstName: firstName.trim() || cur.firstName,
      nickname: nickname.trim() || firstName.trim() || cur.nickname,
      partnerPetName: partnerPetName.trim(),
      gender,
    });
    setSpaceDetails({
      spaceName: draftSpaceName.trim() || spaceName,
      relationshipStartDate: startDate,
    });
    setActiveOverlay('none');
  };

  return (
    <BottomSheet onClose={() => setActiveOverlay('none')}>
      <form onSubmit={save} className="space-y-4 px-5 pt-2 pb-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              Profile
            </p>
            <h2 className="keepsake-heading mt-0.5 text-2xl">General Information</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveOverlay('none')}
            aria-label="Close Profile Sheet"
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Your First Name</span>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Your Nickname</span>
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Jay"
              className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {spaceType === 'duo_friends' ? 'Best Friend Nickname (Optional)' : 'Partner Nickname / Pet Name'}
          </span>
          <input
            value={partnerPetName}
            onChange={(e) => setPartnerPetName(e.target.value)}
            placeholder="What you call them in this space..."
            className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
          />
          <p className="mt-1 text-[10px] text-[var(--text-secondary)]">
            First names remain available as an option on printed hardcover book covers.
          </p>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Space Name</span>
            <input
              value={draftSpaceName}
              onChange={(e) => setDraftSpaceName(e.target.value)}
              placeholder="e.g. Elena & Julian"
              className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Start Date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
            />
          </label>
        </div>

        {/* Gender Selector */}
        <div>
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Gender</span>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {(
              [
                ['female', 'Female'],
                ['male', 'Male'],
                ['other', 'Other'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setGender(val)}
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  gender === val
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'border-[var(--border-token)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Space Mode Switch */}
        <div>
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Space Mode</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSpaceDetails({ spaceType: 'couple' })}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                spaceType === 'couple'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                  : 'border-[var(--border-token)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
              }`}
            >
              <Heart className="h-3.5 w-3.5" /> Couple
            </button>
            <button
              type="button"
              onClick={() => setSpaceDetails({ spaceType: 'duo_friends' })}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                spaceType === 'duo_friends'
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                  : 'border-[var(--border-token)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Best Friends
            </button>
          </div>
        </div>

        {/* Account Status / 1-Tap Sign In */}
        <div className="rounded-2xl border border-[var(--border-token)] bg-[var(--bg-elevated)]/60 p-3">
          {isSignedIn ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <ShieldCheck className="h-4 w-4" /> Signed in &bull; Ready to invite or back up
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] text-[var(--text-secondary)]">
                Using locally without an account. Sign in anytime to invite someone or save backups:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => signInOneTap('Google')}
                  className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] py-2 text-xs font-semibold"
                >
                  1-Tap Google
                </button>
                <button
                  type="button"
                  onClick={() => signInOneTap('Apple')}
                  className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] py-2 text-xs font-semibold"
                >
                  1-Tap Apple
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-bold text-[var(--accent-contrast)]"
        >
          <Check className="h-4 w-4" /> Save Changes
        </button>
      </form>
    </BottomSheet>
  );
};
