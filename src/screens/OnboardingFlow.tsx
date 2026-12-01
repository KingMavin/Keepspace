import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Copy,
  Feather,
  Gift,
  Heart,
  Lock,
  Mail,
  PartyPopper,
  RotateCcw,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import exifr from 'exifr';
import { InviteCelebrationOverlay } from '../components/animations/InviteCelebrationOverlay';
import { AutoTextarea } from '../components/layout/AutoTextarea';
import { SafeDateInput } from '../components/layout/SafeDateInput';
import { SAMPLE_PHOTOS } from '../core/demoData';
import { haptics } from '../core/haptics';
import { soundEffects } from '../core/soundEffects';
import { GenderOption } from '../core/types';
import { useDemoStore } from '../core/useDemoStore';
import { LegalDocModal } from './LegalDocModal';

export const OnboardingFlow: React.FC = () => {
  const onboardingStep = useDemoStore((s) => s.onboardingStep);
  const spaceName = useDemoStore((s) => s.spaceName);
  const spaceType = useDemoStore((s) => s.spaceType);
  const relationshipStartDate = useDemoStore((s) => s.relationshipStartDate);
  const inviteRevoked = useDemoStore((s) => s.inviteRevoked);
  const isSignedIn = useDemoStore((s) => s.isSignedIn);

  const setOnboardingStep = useDemoStore((s) => s.setOnboardingStep);
  const setSpaceDetails = useDemoStore((s) => s.setSpaceDetails);
  const updateProfile = useDemoStore((s) => s.updateProfile);
  const completeOnboardingToHome = useDemoStore((s) => s.completeOnboardingToHome);
  const toggleInviteRevoked = useDemoStore((s) => s.toggleInviteRevoked);
  const addMemory = useDemoStore((s) => s.addMemory);
  const signInOneTap = useDemoStore((s) => s.signInOneTap);
  const setGuestMode = useDemoStore((s) => s.setGuestMode);
  const showToast = useDemoStore((s) => s.showToast);

  // Screen 1 Auth Sheet & Legal Consent state
  const [authModalOpen, setAuthModalOpen] = useState<'signup' | 'signin' | null>(null);
  const [legalAgreed, setLegalAgreed] = useState(false);
  const [legalHint, setLegalHint] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);
  const [inviteCodeOpen, setInviteCodeOpen] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [inviteCodeError, setInviteCodeError] = useState('');
  const [birthYear, setBirthYear] = useState('2001');
  const [email, setEmail] = useState('julian@keepsake.app');
  const [ageError, setAgeError] = useState('');

  // Screen 2 Space Setup state
  const [yourName, setYourName] = useState('Julian');
  const [yourNickname, setYourNickname] = useState('Jay');
  const [partnerNickname, setPartnerNickname] = useState('Leni');
  const [gender, setGender] = useState<GenderOption>('male');

  // Screen 3 First Memory state
  const [mode, setMode] = useState<'photo' | 'text'>('photo');
  const [photoUrl, setPhotoUrl] = useState<string>(SAMPLE_PHOTOS[0].url);
  const [photoDate, setPhotoDate] = useState<string>('2026-10-18');
  const [caption, setCaption] = useState('First sunset on the Montmartre steps.');

  // Screen 5 Wax-Seal Envelope Unwrap state
  const [sealCracking, setSealCracking] = useState(false);
  const [unwrapped, setUnwrapped] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);

  useEffect(() => {
    if (onboardingStep === 5) {
      setUnwrapped(false);
      setSealCracking(false);
    }
  }, [onboardingStep]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const age = 2026 - Number(birthYear || 2020);
    if (age < 18) {
      setAgeError('Keepsake is for ages 18 and older.');
      return;
    }
    setAgeError('');
    signInOneTap('Email');
    setAuthModalOpen(null);
    if (authModalOpen === 'signin') {
      completeOnboardingToHome();
    } else {
      setOnboardingStep(2);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    try {
      const exif = await exifr.parse(file);
      if (exif?.DateTimeOriginal) {
        const iso = new Date(exif.DateTimeOriginal).toISOString().slice(0, 10);
        setPhotoDate(iso);
        showToast(`Original photo date found: ${iso}`);
      } else {
        showToast('Photo loaded');
      }
    } catch {
      showToast('Photo attached');
    }
  };

  const triggerWaxSealBreak = () => {
    if (sealCracking || unwrapped) return;
    setSealCracking(true);
    haptics.success();
    soundEffects.playTone(392, 0.45, 0.05, 'triangle', true);
    window.setTimeout(() => {
      setCelebrationKey((k) => k + 1);
      setUnwrapped(true);
      setSealCracking(false);
    }, 1050);
  };

  const senderInitial = (yourName || 'J').slice(0, 1).toUpperCase();
  const recipientInitial = (partnerNickname || 'L').slice(0, 1).toUpperCase();

  return (
    <div className="no-scrollbar relative flex flex-1 flex-col overflow-y-auto bg-[var(--bg-primary)] px-5 py-5 text-[var(--text-primary)]">
      {/* SCREEN 1: Guest-First Welcome & Optional 1-Tap Sign In */}
      {onboardingStep === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-1 flex-col justify-between py-2"
        >
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-semibold tracking-widest uppercase text-[var(--accent-primary)]">
              <Lock className="h-3 w-3" /> Private Scrapbook
            </span>
            <h1 className="keepsake-heading mt-4 text-4xl font-semibold leading-tight">Keepsake</h1>
            <p className="mx-auto mt-2 max-w-[265px] text-sm leading-relaxed text-[var(--text-secondary)]">
              A quiet space for couples and best friends—saved on your phones, away from social media.
            </p>
          </div>

          <div className="relative my-5 flex h-52 items-center justify-center">
            <motion.div
              animate={{ rotate: [-5, -3, -5] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="keepsake-card absolute h-44 w-40 -translate-x-8 rounded-2xl p-2"
            >
              <img src={SAMPLE_PHOTOS[2].url} alt="Sample Big Sur" className="h-32 w-full rounded-xl object-cover" />
              <p className="font-hand mt-1.5 text-center text-base text-[var(--text-secondary)]">Coast Drive</p>
            </motion.div>
            <motion.div
              animate={{ rotate: [4, 6, 4], y: [0, -4, 0] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
              className="keepsake-card relative z-10 h-48 w-44 translate-x-6 rounded-2xl p-2.5 shadow-xl"
            >
              <img src={SAMPLE_PHOTOS[0].url} alt="Sample Paris" className="h-36 w-full rounded-xl object-cover" />
              <p className="font-hand mt-1 text-center text-lg font-bold text-[var(--text-primary)]">Paris Sunset</p>
            </motion.div>
          </div>

          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3.5 py-2.5 text-left">
              <input
                type="checkbox"
                checked={legalAgreed}
                onChange={(e) => {
                  setLegalAgreed(e.target.checked);
                  if (e.target.checked) setLegalHint(false);
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent-primary)]"
              />
              <span className="text-[11px] leading-snug text-[var(--text-secondary)]">
                I confirm I am <strong className="text-[var(--text-primary)]">18 or older</strong> and agree to the{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setLegalDoc('terms');
                  }}
                  className="font-bold text-[var(--accent-primary)] underline underline-offset-2"
                >
                  Terms &amp; Conditions
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setLegalDoc('privacy');
                  }}
                  className="font-bold text-[var(--accent-primary)] underline underline-offset-2"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>
            {legalHint && (
              <p className="text-center text-[11px] font-semibold text-rose-500">
                Please confirm you are 18+ and agree to the Terms first.
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                if (!legalAgreed) {
                  setLegalHint(true);
                  haptics.warning();
                  return;
                }
                setGuestMode();
                setOnboardingStep(2);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md transition-transform active:scale-[0.99]"
            >
              Start Now (No Account Needed) <ArrowRight className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!legalAgreed) {
                    setLegalHint(true);
                    haptics.warning();
                    return;
                  }
                  signInOneTap('Google');
                  setOnboardingStep(2);
                }}
                className="rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                Continue with Google
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!legalAgreed) {
                    setLegalHint(true);
                    haptics.warning();
                    return;
                  }
                  signInOneTap('Apple');
                  setOnboardingStep(2);
                }}
                className="rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                Continue with Apple
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  if (!legalAgreed) {
                    setLegalHint(true);
                    haptics.warning();
                    return;
                  }
                  setInviteCodeError('');
                  setInviteCodeOpen(true);
                }}
                className="flex-1 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/8 py-2 text-center text-xs font-semibold text-[var(--accent-primary)]"
              >
                I Have an Invite Code
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!legalAgreed) {
                    setLegalHint(true);
                    haptics.warning();
                    return;
                  }
                  setAuthModalOpen('signin');
                }}
                className="flex-1 py-2 text-center text-xs font-semibold text-[var(--text-secondary)]"
              >
                Sign In with Email
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* SCREEN 2: Names, Nickname, Gender & Space Mode */}
      {onboardingStep === 2 && (
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex flex-1 flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOnboardingStep(1)}
                className="rounded-full border border-[var(--border-token)] p-2 text-[var(--text-secondary)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--text-secondary)]">Step 1 of 3</span>
              <div className="w-8" />
            </div>

            <h2 className="keepsake-heading mt-4 text-2xl">Who is this space for?</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Add nicknames if you like — you can change anything later.
            </p>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Your First Name</span>
                  <input
                    value={yourName}
                    onChange={(e) => setYourName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Your Nickname (Opt.)</span>
                  <input
                    value={yourNickname}
                    onChange={(e) => setYourNickname(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Their Nickname / Pet Name</span>
                <input
                  value={partnerNickname}
                  onChange={(e) => setPartnerNickname(e.target.value)}
                  placeholder="e.g. Leni, Babe, Bestie..."
                  className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
                />
              </label>

              <div>
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Gender (Optional)</span>
                <div className="mt-1 grid grid-cols-3 gap-2">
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
                      className={`rounded-xl border py-1.5 text-xs font-semibold ${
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

              <div className="block">
                <span className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                  {spaceType === 'duo_friends' ? 'Friendship Start Date (Optional)' : 'Relationship Start Date (Optional)'}
                </span>
                <SafeDateInput
                  optional
                  ariaLabel="Relationship start date"
                  value={relationshipStartDate}
                  onChange={(val) => setSpaceDetails({ relationshipStartDate: val })}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSpaceDetails({ spaceType: 'couple' })}
                  className={`rounded-2xl border p-2.5 text-left ${
                    spaceType === 'couple'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                      : 'border-[var(--border-token)] bg-[var(--bg-card)]'
                  }`}
                >
                  <Heart className="h-4 w-4 text-[var(--accent-primary)]" />
                  <p className="mt-1 text-xs font-bold">Couple Space</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSpaceDetails({ spaceType: 'duo_friends' })}
                  className={`rounded-2xl border p-2.5 text-left ${
                    spaceType === 'duo_friends'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                      : 'border-[var(--border-token)] bg-[var(--bg-card)]'
                  }`}
                >
                  <Users className="h-4 w-4 text-[var(--accent-secondary)]" />
                  <p className="mt-1 text-xs font-bold">Best Friends</p>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const first = yourName.trim() || 'Julian';
              const partner = partnerNickname.trim() || 'Elena';
              updateProfile('julian', {
                firstName: first,
                nickname: yourNickname.trim() || first,
                partnerPetName: partner,
                gender,
              });
              setSpaceDetails({ spaceName: `${partner} & ${first}` });
              setOnboardingStep(3);
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md"
          >
            Add First Memory <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {/* SCREEN 3: First Memory (Plain Copy) */}
      {onboardingStep === 3 && (
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex flex-1 flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOnboardingStep(2)}
                className="rounded-full border border-[var(--border-token)] p-2 text-[var(--text-secondary)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--text-secondary)]">Step 2 of 3</span>
              <div className="w-8" />
            </div>

            <h2 className="keepsake-heading mt-4 text-2xl">Wrap a first memory inside</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              So {partnerNickname || 'they'} open a real gift instead of an empty screen.
            </p>

            <div className="mt-4 flex gap-2 rounded-xl bg-[var(--bg-elevated)] p-1">
              <button
                type="button"
                onClick={() => setMode('photo')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                  mode === 'photo' ? 'bg-[var(--bg-card)] shadow-sm' : 'text-[var(--text-secondary)]'
                }`}
              >
                Photo &amp; Date
              </button>
              <button
                type="button"
                onClick={() => setMode('text')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
                  mode === 'text' ? 'bg-[var(--bg-card)] shadow-sm' : 'text-[var(--text-secondary)]'
                }`}
              >
                Text Note Only
              </button>
            </div>

            {mode === 'photo' && (
              <div className="keepsake-card mt-4 overflow-hidden rounded-2xl p-2.5">
                <img src={photoUrl} alt="First memory" className="h-44 w-full rounded-xl object-cover" />
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)]">
                    Photo Date: {photoDate}
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-token)] px-2.5 py-1 text-[11px] font-semibold">
                    <Camera className="h-3 w-3" /> Pick Photo
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>
            )}

            <AutoTextarea
              minRows={3}
              maxHeightPx={180}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a personal note for them..."
              className="mt-3 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] p-3 text-sm leading-relaxed outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              addMemory({
                type: mode === 'photo' ? 'photo' : 'text',
                title: 'Made For You',
                body: caption,
                memoryDate: photoDate,
                photoUrl: mode === 'photo' ? photoUrl : undefined,
                backNote: `Wrapped by ${yourNickname || yourName}.`,
              });
              setOnboardingStep(4);
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md"
          >
            Seal Gift Envelope <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {/* SCREEN 4: Illustrated Wax-Sealed Gift Invite Sheet */}
      {onboardingStep === 4 && (
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex flex-1 flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOnboardingStep(3)}
                className="rounded-full border border-[var(--border-token)] p-2 text-[var(--text-secondary)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--text-secondary)]">Step 3 of 3</span>
              <div className="w-8" />
            </div>

            <h2 className="keepsake-heading mt-4 text-2xl">Ready to send your gift</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Your photo stays private inside this sealed envelope until {partnerNickname || 'they'} accept it.
            </p>

            {/* Illustrated Linen Envelope Card */}
            <div className="keepsake-card relative mt-4 overflow-hidden rounded-3xl p-5 text-center">
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative mx-auto flex h-32 w-full max-w-[260px] flex-col items-center justify-center rounded-2xl border border-[#D8CBB8] bg-[#F5EFE4] text-[#2B2118] shadow-inner"
              >
                <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 260 128" preserveAspectRatio="none">
                  <path d="M0 0 L130 68 L260 0" fill="#ECE2D0" stroke="#D2C2AC" strokeWidth="1.2" />
                  <path d="M0 128 L98 54 M260 128 L162 54" stroke="#D2C2AC" strokeWidth="1" fill="none" />
                </svg>
                <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#B44F36] text-xs font-bold text-[#FAF6EE] shadow-md ring-4 ring-[#B44F36]/20">
                  {senderInitial}&hearts;{recipientInitial}
                </div>
                <p className="font-hand relative z-10 mt-2 text-lg text-[#5C4E42]">
                  For {partnerNickname || 'You'}
                </p>
              </motion.div>

              {!isSignedIn && (
                <div className="mt-3 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] p-2.5 text-left">
                  <p className="text-[10px] font-semibold text-[var(--text-secondary)]">
                    Quick 1-tap sign in to generate a private share link:
                  </p>
                  <button
                    type="button"
                    onClick={() => signInOneTap('Google')}
                    className="mt-1.5 w-full rounded-lg bg-[var(--accent-primary)] py-1.5 text-[11px] font-bold text-[var(--accent-contrast)]"
                  >
                    Sign In with 1 Tap
                  </button>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={inviteRevoked}
                  onClick={async () => {
                    const link = 'https://keepsake.app/invite/KS-7H3Q-9XPA';
                    try {
                      await navigator.clipboard.writeText(link);
                      showToast('Invite link copied: KS-7H3Q-9XPA');
                    } catch {
                      showToast('Invite code: KS-7H3Q-9XPA');
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] py-2.5 text-xs font-semibold disabled:opacity-40"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Link
                </button>
                <button
                  type="button"
                  disabled={inviteRevoked}
                  onClick={async () => {
                    const link = 'https://keepsake.app/invite/KS-7H3Q-9XPA';
                    if (navigator.share) {
                      try {
                        await navigator.share({
                          title: 'Join my private Keepsake space',
                          text: 'I made a private Keepsake space for us. Use code KS-7H3Q-9XPA:',
                          url: link,
                        });
                        return;
                      } catch {
                        // user cancelled share sheet
                      }
                    }
                    try {
                      await navigator.clipboard.writeText(link);
                    } catch {
                      // ignore
                    }
                    showToast('Invite link ready to share!');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-[var(--accent-contrast)] disabled:opacity-40"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share Gift
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleInviteRevoked}
              className="mt-2 flex w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold text-rose-500"
            >
              {inviteRevoked ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" /> Create Fresh Link
                </>
              ) : (
                'Cancel Link'
              )}
            </button>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                useDemoStore.getState().switchPersona('elena');
                setUnwrapped(false);
                setOnboardingStep(5);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 py-3 text-xs font-bold text-[var(--accent-primary)]"
            >
              <Feather className="h-4 w-4" /> Preview Opening as {partnerNickname || 'Leni'} &rarr;
            </button>
            <button
              type="button"
              onClick={completeOnboardingToHome}
              className="w-full rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] py-3 text-xs font-semibold text-[var(--text-secondary)]"
            >
              Go to Home Screen
            </button>
          </div>
        </motion.div>
      )}

      {/* SCREEN 5: Bespoke Illustrated Envelope & Wax-Seal Gift Unwrap */}
      {onboardingStep === 5 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="flex flex-1 flex-col justify-between py-2"
        >
          {!unwrapped ? (
            <div className="relative flex flex-1 flex-col items-center justify-between py-4 text-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  Private Gift Invite
                </p>
                <h2 className="keepsake-heading mt-2 text-3xl leading-tight">
                  {yourName || 'Julian'} sealed something for you
                </h2>
              </div>

              {/* Full Interactive Illustrated Stationery Envelope */}
              <div className="relative my-4 flex w-full max-w-[300px] flex-col items-center">
                <motion.div
                  animate={
                    sealCracking
                      ? { scale: [1, 1.04, 1.02], y: [0, -6, -2] }
                      : { y: [0, -5, 0] }
                  }
                  transition={
                    sealCracking
                      ? { duration: 1.0, ease: 'easeInOut' }
                      : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="relative flex h-64 w-full flex-col items-center justify-between overflow-hidden rounded-3xl border-2 border-[#D4C3AA] bg-[#FAF4E8] p-5 text-[#2B2118] shadow-2xl"
                >
                  {/* Animated Top Envelope Flap */}
                  <motion.svg
                    animate={sealCracking ? { y: -18, opacity: 0.65 } : { y: 0, opacity: 1 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    viewBox="0 0 300 256"
                  >
                    <path d="M18 236 Q45 196 78 176 M32 220 Q25 202 14 198" stroke="#8C5B3E" strokeWidth="1.5" fill="none" opacity="0.25" />
                    <path d="M282 236 Q255 196 222 176 M268 220 Q275 202 286 198" stroke="#8C5B3E" strokeWidth="1.5" fill="none" opacity="0.25" />
                    <path d="M0 0 L150 118 L300 0" fill="#EFE4D2" stroke="#CDBBA1" strokeWidth="1.4" />
                  </motion.svg>

                  <p className="font-hand relative z-10 mt-1 text-2xl text-[#6E4730]">
                    For {partnerNickname || 'Leni'}
                  </p>

                  {/* Clickable Embossed Wax Seal */}
                  <motion.button
                    type="button"
                    onClick={triggerWaxSealBreak}
                    animate={sealCracking ? { scale: [1, 1.18, 0.85], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
                    transition={{ duration: 0.9, ease: 'easeInOut' }}
                    className="group relative z-10 flex h-20 w-20 flex-col items-center justify-center rounded-full bg-[#B44F36] text-[#FAF6EE] shadow-xl ring-8 ring-[#B44F36]/15 transition-transform active:scale-95"
                  >
                    <Gift className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                    <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest">Open</span>
                  </motion.button>

                  <p className="relative z-10 text-[10px] font-semibold uppercase tracking-widest text-[#7D6A58]">
                    {sealCracking ? 'Unwrapping your keepsake...' : 'Tap wax seal to unwrap'}
                  </p>
                </motion.div>
              </div>

              <div className="w-full space-y-2">
                <p className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Your own private account &bull; Leave or decline anytime
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOnboardingStep(1);
                    showToast('Declined quietly — nothing sent back');
                  }}
                  className="block w-full py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Decline Privately
                </button>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="relative flex flex-1 flex-col justify-between"
            >
              <InviteCelebrationOverlay triggerKey={celebrationKey} />

              <div className="text-center">
                <div className="flex items-center justify-start">
                  <button
                    type="button"
                    onClick={() => {
                      haptics.medium();
                      setCelebrationKey((k) => k + 1);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-primary)]"
                  >
                    <PartyPopper className="h-3 w-3" /> Replay
                  </button>
                </div>
                <p className="font-hand mt-3 text-2xl text-[var(--accent-primary)]">Welcome to {spaceName}</p>
                <h2 className="keepsake-heading mt-1 text-2xl">{yourName || 'Julian'} started this for you</h2>

                <motion.div
                  initial={{ y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.8, ease: 'easeOut' }}
                  className="polaroid-frame mt-5 overflow-hidden rounded-2xl p-3 text-left"
                >
                  {mode === 'photo' && <img src={photoUrl} alt="Unwrapped gift" className="h-48 w-full rounded-xl object-cover" />}
                  <p className="font-hand mt-3 text-xl text-[var(--text-primary)]">&ldquo;{caption}&rdquo;</p>
                  <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{photoDate} &bull; First Memory</p>
                </motion.div>
              </div>

              <button
                type="button"
                onClick={completeOnboardingToHome}
                className="w-full rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-lg"
              >
                Enter Our Space
              </button>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Invite Code Entry Modal */}
      <AnimatePresence>
        {inviteCodeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-end bg-black/50 backdrop-blur-xs"
          >
            <motion.form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = inviteCodeInput.trim().toUpperCase();
                if (cleaned.length < 6) {
                  setInviteCodeError('Enter the invite code from your partner (e.g. KS-7H3Q-9XPA).');
                  return;
                }
                setInviteCodeOpen(false);
                useDemoStore.getState().switchPersona('elena');
                setUnwrapped(false);
                setOnboardingStep(5);
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full rounded-t-3xl border-t border-[var(--border-token)] bg-[var(--bg-card)] p-5 pb-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="keepsake-heading text-xl">Enter Invite Code</h3>
                <button type="button" onClick={() => setInviteCodeOpen(false)} className="text-xs font-semibold text-[var(--text-secondary)]">
                  Close
                </button>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Paste the gift code or link your partner or best friend shared with you.
              </p>
              <input
                value={inviteCodeInput}
                onChange={(e) => {
                  setInviteCodeInput(e.target.value);
                  setInviteCodeError('');
                }}
                placeholder="KS-7H3Q-9XPA"
                className="mt-4 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3.5 py-3 text-center text-sm font-bold tracking-[0.18em] uppercase outline-none"
              />
              {inviteCodeError && <p className="mt-2 text-xs font-semibold text-rose-500">{inviteCodeError}</p>}
              <button
                type="submit"
                className="mt-4 w-full rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)]"
              >
                Open Gift Invite
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Email Sign In / Age Modal */}
      <AnimatePresence>
        {authModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-end bg-black/50 backdrop-blur-xs"
          >
            <motion.form
              onSubmit={handleAuthSubmit}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full rounded-t-3xl border-t border-[var(--border-token)] bg-[var(--bg-card)] p-5 pb-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="keepsake-heading text-xl">
                  {authModalOpen === 'signup' ? 'Create Account' : 'Sign In with Email'}
                </h3>
                <button type="button" onClick={() => setAuthModalOpen(null)} className="text-xs font-semibold text-[var(--text-secondary)]">
                  Close
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Email</span>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[var(--text-secondary)]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] py-2.5 pr-3 pl-9 text-sm outline-none"
                    />
                  </div>
                </label>

                {authModalOpen === 'signup' && (
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Birth Year (18+)</span>
                    <input
                      type="number"
                      min="1920"
                      max="2026"
                      value={birthYear}
                      onChange={(e) => setBirthYear(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none"
                    />
                  </label>
                )}
                {ageError && <p className="text-xs font-semibold text-rose-500">{ageError}</p>}
              </div>

              <button type="submit" className="mt-5 w-full rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)]">
                Continue
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Legal Document Modal */}
      <AnimatePresence>
        {legalDoc && <LegalDocModal doc={legalDoc} onClose={() => setLegalDoc(null)} />}
      </AnimatePresence>
    </div>
  );
};
