import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Disc3,
  ExternalLink,
  Eye,
  HelpCircle,
  Link2,
  ListChecks,
  Lock,
  Mic,
  Pause,
  PenLine,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Timer,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { ScratchCardCanvas } from '../components/animations/ScratchCardCanvas';
import { AutoTextarea } from '../components/layout/AutoTextarea';
import { haptics } from '../core/haptics';
import { mixtapeAudio } from '../core/mixtapeAudio';
import { useDemoStore } from '../core/useDemoStore';

type MainSection = 'letters' | 'plans' | 'quizzes' | 'music';
type ComposerKind = 'mixtape' | 'letters' | 'countdowns' | 'quizzes' | 'bucket' | null;

function detectLocalHint(text: string): string | null {
  const lower = text.toLowerCase();
  const triggers = ['favorite', 'favourite', 'loves ', 'really want', 'iced oat', 'almond croissant', 'tulip', 'size '];
  const matched = triggers.find((t) => lower.includes(t));
  if (!matched) return null;
  const sentences = text.split(/[.!?]/).map((s) => s.trim()).filter(Boolean);
  return sentences.find((s) => s.toLowerCase().includes(matched)) ?? sentences[0] ?? null;
}

export const PlayAndLettersScreen: React.FC = () => {
  const [section, setSection] = useState<MainSection>('letters');
  const [plansView, setPlansView] = useState<'list' | 'calendar'>('list');
  const [calSyncOpen, setCalSyncOpen] = useState(false);
  const [calMonthOffset, setCalMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>('2026-12-18');

  const activePersona = useDemoStore((s) => s.activePersona);
  const memories = useDemoStore((s) => s.memories);
  const letters = useDemoStore((s) => s.letters);
  const countdowns = useDemoStore((s) => s.countdowns);
  const quizzes = useDemoStore((s) => s.quizzes);
  const capsules = useDemoStore((s) => s.capsules);
  const bucketList = useDemoStore((s) => s.bucketList);
  const mixtape = useDemoStore((s) => s.mixtape);
  const activeSongId = useDemoStore((s) => s.activeSongId);
  const isPlayingSong = useDemoStore((s) => s.isPlayingSong);
  const isOtherAudioActive = useDemoStore((s) => s.isOtherAudioActive);
  const mixtapeElapsedSec = useDemoStore((s) => s.mixtapeElapsedSec);
  const smartHintsEnabled = useDemoStore((s) => s.smartHintsEnabled);
  const dismissedHintIds = useDemoStore((s) => s.dismissedHintIds);
  const calendarEvents = useDemoStore((s) => s.calendarEvents);

  const togglePlaySong = useDemoStore((s) => s.togglePlaySong);
  const setMixtapeElapsedSec = useDemoStore((s) => s.setMixtapeElapsedSec);
  const addMixtapeSong = useDemoStore((s) => s.addMixtapeSong);
  const addLetter = useDemoStore((s) => s.addLetter);
  const promoteLetterToStory = useDemoStore((s) => s.promoteLetterToStory);
  const addCountdown = useDemoStore((s) => s.addCountdown);
  const revealMysteryCountdown = useDemoStore((s) => s.revealMysteryCountdown);
  const addQuiz = useDemoStore((s) => s.addQuiz);
  const markQuizScratched = useDemoStore((s) => s.markQuizScratched);
  const addCapsule = useDemoStore((s) => s.addCapsule);
  const unsealCapsule = useDemoStore((s) => s.unsealCapsule);
  const toggleBucketItem = useDemoStore((s) => s.toggleBucketItem);
  const addBucketItem = useDemoStore((s) => s.addBucketItem);
  const promoteBucketToMemory = useDemoStore((s) => s.promoteBucketToMemory);
  const addCheatSheetNote = useDemoStore((s) => s.addCheatSheetNote);
  const dismissSmartHint = useDemoStore((s) => s.dismissSmartHint);
  const toggleCalendarEvent = useDemoStore((s) => s.toggleCalendarEvent);
  const addCalendarEvent = useDemoStore((s) => s.addCalendarEvent);
  const showToast = useDemoStore((s) => s.showToast);

  // Composer sheet state
  const [composerOpen, setComposerOpen] = useState<ComposerKind>(null);
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [textC, setTextC] = useState('');
  const [musicLink, setMusicLink] = useState('');
  const [hasVoiceIntro, setHasVoiceIntro] = useState(false);
  const [isCapsuleLock, setIsCapsuleLock] = useState(false);
  const [isMystery, setIsMystery] = useState(false);

  const activeIdx = Math.max(0, mixtape.findIndex((s) => s.id === activeSongId));
  const currentSong = mixtape[activeIdx] ?? mixtape[0];

  const [barHeights, setBarHeights] = useState<number[]>(() =>
    mixtapeAudio.getCalmWaveHeights(28, 0, false)
  );
  const totalSec = 252;

  useEffect(() => {
    const active = isPlayingSong && !isOtherAudioActive;
    if (!active) {
      setBarHeights(mixtapeAudio.getCalmWaveHeights(28, 0, false));
      return;
    }
    const id = window.setInterval(() => {
      setBarHeights(mixtapeAudio.getCalmWaveHeights(28, performance.now(), true));
    }, 65);
    return () => window.clearInterval(id);
  }, [isPlayingSong, isOtherAudioActive]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const stepTrack = (delta: number) => {
    if (!mixtape.length) return;
    const nextIdx = (activeIdx + delta + mixtape.length) % mixtape.length;
    haptics.light();
    useDemoStore.setState({ activeSongId: mixtape[nextIdx].id, isPlayingSong: true });
  };

  const calBase = useMemo(() => new Date(2026, 11 + calMonthOffset, 1), [calMonthOffset]);
  const calYear = calBase.getFullYear();
  const calMonth = calBase.getMonth();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const startWeekday = calBase.getDay();
  const monthTitle = calBase.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const markedDates = useMemo(() => {
    const map = new Map<string, string[]>();
    const addMark = (d: string, label: string) => {
      const existing = map.get(d) ?? [];
      map.set(d, [...existing, label]);
    };
    memories.forEach((m) => addMark(m.memoryDate, `Memory: ${m.title}`));
    countdowns.forEach((c) => {
      const hidden = c.isMystery && !c.isRevealed && c.authorId !== activePersona;
      addMark(c.targetDate, `Countdown: ${hidden ? 'Surprise' : c.title}`);
    });
    calendarEvents.filter((e) => e.selected).forEach((e) => addMark(e.date, e.title));
    return map;
  }, [memories, countdowns, calendarEvents, activePersona]);

  const handleIcsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const summary = txt.match(/SUMMARY:(.+)/)?.[1]?.trim() || file.name.replace(/\.ics$/i, '');
      const dtRaw = txt.match(/DTSTART[^:]*:(\d{4})(\d{2})(\d{2})/);
      const date = dtRaw ? `${dtRaw[1]}-${dtRaw[2]}-${dtRaw[3]}` : '2026-12-20';
      addCalendarEvent(summary, date, 'ics');
    } catch {
      showToast('Could not read .ics file');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (composerOpen === 'mixtape') {
      addMixtapeSong(textA || 'Late Night Song', textB || 'Shared Track', textC || '', musicLink, hasVoiceIntro);
    } else if (composerOpen === 'letters') {
      if (isCapsuleLock) {
        addCapsule(textA || 'Anniversary Letter', textB || 'Opening this later.', textC || '2027-11-20', true);
      } else {
        addLetter(textA || 'Thinking of you', textB || 'Leaving this note for you.');
      }
    } else if (composerOpen === 'countdowns') {
      addCountdown(textA || 'Weekend Getaway', textB || '2026-12-28', isMystery, '');
    } else if (composerOpen === 'quizzes') {
      addQuiz(
        textA || 'Where did we get caught in the rain?',
        textB || 'Outside the Montmartre bakery',
        textC || 'Loser buys coffee'
      );
    } else if (composerOpen === 'bucket') {
      addBucketItem(textA || 'Stargaze from a rooftop', 'Date Night');
    }
    setComposerOpen(null);
    setTextA('');
    setTextB('');
    setTextC('');
    setMusicLink('');
    setHasVoiceIntro(false);
    setIsCapsuleLock(false);
    setIsMystery(false);
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Clean Header & 4 1-Word Section Tabs */}
      <div className="border-b border-[var(--border-token)] bg-[var(--bg-primary)] px-4 pt-3 pb-2.5">
        <h1 className="keepsake-heading text-2xl">Together</h1>

        <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-2xl bg-[var(--bg-elevated)] p-1">
          {(
            [
              ['letters', 'Letters', BookOpen],
              ['plans', 'Plans', Compass],
              ['quizzes', 'Quizzes', HelpCircle],
              ['music', 'Music', Disc3],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                haptics.light();
                setSection(id);
              }}
              className={`relative isolate inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                section === id ? 'text-[var(--accent-contrast)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {section === id && (
                <motion.span
                  layoutId="together-tab-pill"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.28 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-[var(--accent-primary)]"
                />
              )}
              <Icon className="h-3.5 w-3.5" strokeWidth={1.6} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4 pb-8">
        {/* ROOM 1: LETTERS (+ Prominent Write a Letter CTA & Time Capsules) */}
        {section === 'letters' && (
          <>
            <button
              type="button"
              onClick={() => setComposerOpen('letters')}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-bold text-[var(--accent-contrast)] shadow-md"
            >
              <PenLine className="h-4 w-4" /> Write a Letter
            </button>

            {capsules.map((cap) => (
              <motion.div layout key={cap.id} className="keepsake-card rounded-2xl p-4">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                  <span className="text-[var(--accent-primary)]">Time Capsule &bull; {cap.unlockDate}</span>
                  {!cap.isUnlocked && <Lock className="h-3.5 w-3.5 text-[var(--text-secondary)]" />}
                </div>
                <h3 className="keepsake-heading mt-1 text-lg">{cap.title}</h3>
                {cap.hasOpened ? (
                  <p className="lined-note-bg mt-2 rounded-xl bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed">
                    {cap.message}
                  </p>
                ) : cap.isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      haptics.success();
                      unsealCapsule(cap.id);
                    }}
                    className="mt-2.5 w-full rounded-xl bg-[var(--accent-primary)] py-2 text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    Open Capsule
                  </button>
                ) : (
                  <p className="mt-1 text-xs italic text-[var(--text-secondary)]">Opens {cap.unlockDate}</p>
                )}
              </motion.div>
            ))}

            {letters.map((letItem) => {
              const isFromPartner = letItem.authorId !== activePersona;
              const localHint =
                smartHintsEnabled && isFromPartner && !dismissedHintIds.includes(letItem.id)
                  ? detectLocalHint(letItem.body)
                  : null;

              return (
                <div key={letItem.id} className="keepsake-card lined-note-bg rounded-2xl p-4">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    <span className="text-[var(--accent-primary)]">From {letItem.authorName}</span>
                    {letItem.promotedToTimeline && <span>Saved</span>}
                  </div>
                  <h3 className="keepsake-heading mt-1 text-lg">{letItem.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{letItem.body}</p>

                  {localHint && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--bg-primary)]/90 px-2.5 py-2">
                      <p className="line-clamp-1 text-[10px] text-[var(--text-secondary)]">
                        <Sparkles className="mr-1 inline h-3 w-3 text-[var(--accent-primary)]" />
                        Save &ldquo;{localHint}&rdquo; to Notes?
                      </p>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            addCheatSheetNote(localHint, `From ${letItem.authorName}`);
                            dismissSmartHint(letItem.id);
                          }}
                          className="rounded-lg bg-[var(--accent-primary)] px-2 py-1 text-[10px] font-bold text-[var(--accent-contrast)]"
                        >
                          + Save
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissSmartHint(letItem.id)}
                          aria-label="Dismiss hint"
                          className="p-0.5 text-[var(--text-secondary)]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {!letItem.promotedToTimeline && (
                    <button
                      type="button"
                      onClick={() => promoteLetterToStory(letItem.id)}
                      className="mt-3 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[11px] font-semibold"
                    >
                      + Add to Timeline
                    </button>
                  )}
                </div>
              );
            })}
          </>
        )}

        {/* ROOM 2: PLANS (Countdowns + Bucket List + Calendar) */}
        {section === 'plans' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
                <button
                  type="button"
                  onClick={() => setPlansView('list')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    plansView === 'list' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <ListChecks className="h-3 w-3" /> List &amp; Bucket List
                </button>
                <button
                  type="button"
                  onClick={() => setPlansView('calendar')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    plansView === 'calendar' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <CalendarIcon className="h-3 w-3" /> Calendar
                </button>
              </div>

              {plansView === 'calendar' && (
                <button
                  type="button"
                  onClick={() => setCalSyncOpen(true)}
                  className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--accent-primary)]"
                >
                  Sync Calendar
                </button>
              )}
            </div>

            {plansView === 'list' ? (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h2 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Countdowns
                    </h2>
                    <button
                      type="button"
                      onClick={() => setComposerOpen('countdowns')}
                      className="text-[11px] font-semibold text-[var(--accent-primary)]"
                    >
                      + Add Countdown
                    </button>
                  </div>

                  {countdowns.map((cd) => {
                    const hidden = cd.isMystery && !cd.isRevealed && cd.authorId !== activePersona;
                    return (
                      <div key={cd.id} className="keepsake-card flex items-center justify-between gap-3 rounded-2xl p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                            <Timer className="h-4 w-4" />
                          </div>
                          <div>
                            <h3 className="keepsake-heading text-base">
                              {hidden ? 'A surprise awaits\u2026' : cd.title}
                            </h3>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              {cd.targetDate}
                              {cd.location && !hidden ? ` \u2022 ${cd.location}` : ''}
                            </p>
                          </div>
                        </div>
                        {cd.isMystery && !cd.isRevealed && cd.authorId === activePersona && (
                          <button
                            type="button"
                            onClick={() => revealMysteryCountdown(cd.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-contrast)]"
                          >
                            <Eye className="h-3 w-3" /> Reveal
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h2 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Shared Bucket List
                    </h2>
                    <button
                      type="button"
                      onClick={() => setComposerOpen('bucket')}
                      className="text-[11px] font-semibold text-[var(--accent-primary)]"
                    >
                      + Add Goal
                    </button>
                  </div>

                  {bucketList.map((item) => (
                    <div key={item.id} className="keepsake-card flex items-center justify-between gap-3 rounded-2xl p-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          haptics.success();
                          toggleBucketItem(item.id);
                        }}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            item.completed
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                              : 'border-[var(--border-token)]'
                          }`}
                        >
                          {item.completed && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <p className={`text-xs font-semibold ${item.completed ? 'line-through opacity-70' : ''}`}>
                          {item.title}
                        </p>
                      </button>
                      {item.completed && !item.promotedToMemory && (
                        <button
                          type="button"
                          onClick={() => promoteBucketToMemory(item.id)}
                          className="shrink-0 rounded-xl bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--accent-primary)]"
                        >
                          + Timeline
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="keepsake-card rounded-2xl p-3.5">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCalMonthOffset((o) => o - 1)}
                      className="rounded-lg border border-[var(--border-token)] p-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <h3 className="keepsake-heading text-base">{monthTitle}</h3>
                    <button
                      type="button"
                      onClick={() => setCalMonthOffset((o) => o + 1)}
                      className="rounded-lg border border-[var(--border-token)] p-1"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[var(--text-secondary)]">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                      <span key={idx}>{d}</span>
                    ))}
                  </div>

                  <div className="mt-1.5 grid grid-cols-7 gap-1 text-center">
                    {Array.from({ length: startWeekday }).map((_, i) => (
                      <div key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: daysInMonth }, (_, idx) => {
                      const dayNum = idx + 1;
                      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                      const marks = markedDates.get(iso);
                      const isSel = selectedDay === iso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => setSelectedDay(iso)}
                          className={`relative flex h-8 flex-col items-center justify-center rounded-xl text-xs font-medium ${
                            isSel
                              ? 'bg-[var(--accent-primary)] font-bold text-[var(--accent-contrast)]'
                              : marks
                                ? 'bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]'
                                : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {dayNum}
                          {marks && !isSel && (
                            <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedDay && (
                  <div className="keepsake-card rounded-2xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      {selectedDay}
                    </p>
                    {markedDates.get(selectedDay)?.length ? (
                      <ul className="mt-1.5 space-y-1 text-xs">
                        {markedDates.get(selectedDay)?.map((item, i) => (
                          <li key={i} className="font-medium text-[var(--text-primary)]">
                            &bull; {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">Nothing scheduled this day.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* ROOM 3: CUSTOM QUIZZES */}
        {section === 'quizzes' && (
          <>
            <button
              type="button"
              onClick={() => setComposerOpen('quizzes')}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-bold text-[var(--accent-contrast)] shadow-md"
            >
              <HelpCircle className="h-4 w-4" /> Write a Quiz
            </button>

            {quizzes.map((qz) => (
              <div key={qz.id} className="keepsake-card space-y-3 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[var(--accent-primary)]">
                    By {qz.authorId === 'julian' ? 'Julian' : 'Elena'}
                  </span>
                  {qz.wager && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                      <Award className="h-3 w-3 text-[var(--accent-primary)]" /> {qz.wager}
                    </span>
                  )}
                </div>
                <h3 className="keepsake-heading text-lg leading-snug">{qz.question}</h3>
                <ScratchCardCanvas
                  hiddenText={qz.correctAnswer}
                  initiallyRevealed={qz.isScratched}
                  onRevealed={() => {
                    haptics.success();
                    markQuizScratched(qz.id, false);
                  }}
                />
                {qz.isScratched && !qz.promotedToTimeline && (
                  <button
                    type="button"
                    onClick={() => markQuizScratched(qz.id, true)}
                    className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] py-2 text-xs font-semibold"
                  >
                    + Save to Timeline
                  </button>
                )}
              </div>
            ))}
          </>
        )}

        {/* ROOM 4: DEDICATED MIXTAPE SCREEN */}
        {section === 'music' && currentSong && (
          <div className="space-y-4">
            <div className="keepsake-card overflow-hidden rounded-3xl p-4">
              <div
                className="flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-white shadow-inner transition-[background] duration-700"
                style={{
                  background: isPlayingSong
                    ? currentSong.coverGradient
                    : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest">
                  <span className="rounded-md bg-black/25 px-2 py-0.5">
                    {currentSong.provider && currentSong.provider !== 'keepsake' ? currentSong.provider : 'Mixtape'}
                  </span>
                  <span className="rounded-md bg-black/25 px-2 py-0.5 tabular-nums">
                    {formatTime(mixtapeElapsedSec)} / {currentSong.duration}
                  </span>
                </div>

                {currentSong.youtubeId && isPlayingSong && (
                  <div className="mx-auto my-3 h-16 w-16 overflow-hidden rounded-full border-2 border-white/60 bg-black shadow-lg">
                    <iframe
                      title={currentSong.title}
                      src={`https://www.youtube.com/embed/${currentSong.youtubeId}?autoplay=1&enablejsapi=1`}
                      className="h-16 w-16 border-0"
                      allow="autoplay; encrypted-media"
                    />
                  </div>
                )}

                <div className="my-4 flex h-16 items-center justify-between gap-[3px] rounded-xl border border-white/20 bg-black/25 px-3 py-2">
                  {barHeights.map((pct, idx) => {
                    const passed = idx / barHeights.length <= mixtapeElapsedSec / totalSec;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          haptics.light();
                          setMixtapeElapsedSec(Math.round((idx / barHeights.length) * totalSec));
                          if (!isPlayingSong) togglePlaySong(currentSong.id);
                        }}
                        className="flex h-full flex-1 items-center justify-center p-0"
                      >
                        <span
                          className="w-full rounded-full transition-[height,background-color] duration-200"
                          style={{
                            height: `${pct}%`,
                            backgroundColor: passed ? '#FFFFFF' : 'rgba(255,255,255,0.38)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>

                <div>
                  <h3 className="keepsake-heading text-xl text-white">{currentSong.title}</h3>
                  <p className="text-xs text-white/85">{currentSong.artist}</p>
                </div>
              </div>

              {currentSong.dedication && (
                <p className="font-hand mt-3 rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-lg leading-snug">
                  &ldquo;{currentSong.dedication}&rdquo;
                </p>
              )}

              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => stepTrack(-1)}
                  aria-label="Previous track"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-token)] bg-[var(--bg-elevated)]"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    haptics.medium();
                    togglePlaySong(currentSong.id);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] shadow-md"
                >
                  {isPlayingSong ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isPlayingSong ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Next track"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-token)] bg-[var(--bg-elevated)]"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Playlist ({mixtape.length})
                </span>
                <button
                  type="button"
                  onClick={() => setComposerOpen('mixtape')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]"
                >
                  <Link2 className="h-3.5 w-3.5" /> Add Song / Paste Link
                </button>
              </div>

              {mixtape.map((song, idx) => {
                const isSelected = song.id === currentSong.id;
                return (
                  <div
                    key={song.id}
                    className={`keepsake-card flex items-center justify-between gap-3 rounded-2xl p-3 ${
                      isSelected ? 'ring-2 ring-[var(--accent-primary)]' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        haptics.light();
                        togglePlaySong(song.id);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                        style={{ background: song.coverGradient }}
                      >
                        {isSelected && isPlayingSong ? <Volume2 className="h-4 w-4 animate-pulse" /> : String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">{song.title}</p>
                        <p className="truncate text-[11px] text-[var(--text-secondary)]">{song.artist}</p>
                      </div>
                    </button>
                    {song.externalUrl && (
                      <a
                        href={song.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open link"
                        className="rounded-lg p-1.5 text-[var(--accent-primary)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Selective Calendar Sync Drawer */}
      {calSyncOpen && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/50 backdrop-blur-xs">
          <div className="no-scrollbar max-h-[82%] w-full space-y-3 overflow-y-auto rounded-t-3xl border-t border-[var(--border-token)] bg-[var(--bg-card)] p-5 pb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="keepsake-heading text-xl">Sync Selected Events</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">Pick only dates you want to share.</p>
              </div>
              <button type="button" onClick={() => setCalSyncOpen(false)}>
                <X className="h-5 w-5 text-[var(--text-secondary)]" />
              </button>
            </div>

            <div className="space-y-1.5">
              {calendarEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => toggleCalendarEvent(ev.id)}
                  className="flex w-full items-center justify-between rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-left"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{ev.title}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">{ev.date}</p>
                  </div>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      ev.selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                        : 'border-[var(--border-token)]'
                    }`}
                  >
                    {ev.selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border-token)] bg-[var(--bg-elevated)] py-2.5 text-[11px] font-semibold">
                <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Import .ics
                <input type="file" accept=".ics" onChange={handleIcsUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => showToast('Copied subscription link!')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] py-2.5 text-[11px] font-semibold text-[var(--accent-contrast)]"
              >
                <CalendarIcon className="h-3.5 w-3.5" /> Add to Phone
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Composer Sheet (Zero Idea Button) */}
      {composerOpen && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="no-scrollbar max-h-[88%] w-full space-y-3 overflow-y-auto rounded-t-3xl border-t border-[var(--border-token)] bg-[var(--bg-card)] p-5 pb-8"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="keepsake-heading text-xl">
                {composerOpen === 'mixtape'
                  ? 'Add Song'
                  : composerOpen === 'letters'
                    ? 'Write a Letter'
                    : composerOpen === 'countdowns'
                      ? 'New Countdown'
                      : composerOpen === 'bucket'
                        ? 'New Goal'
                        : 'Write a Quiz'}
              </h3>
              <div className="flex items-center gap-2">
                {composerOpen === 'letters' && (
                  <button
                    type="button"
                    onClick={() => {
                      haptics.light();
                      setIsCapsuleLock((locked) => !locked);
                    }}
                    aria-label={isCapsuleLock ? 'Turn off time capsule lock' : 'Lock as time capsule until date'}
                    title={isCapsuleLock ? 'Time Capsule Locked (tap to unlock)' : 'Lock until a future date'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      isCapsuleLock
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/14 text-[var(--accent-primary)]'
                        : 'border-[var(--border-token)] bg-[var(--bg-primary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
                    {isCapsuleLock && <span>{textC || '2027-10-15'}</span>}
                  </button>
                )}
                <button type="button" onClick={() => setComposerOpen(null)} className="text-xs font-semibold text-[var(--text-secondary)]">
                  Close
                </button>
              </div>
            </div>

            {composerOpen === 'letters' && isCapsuleLock && (
              <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--bg-elevated)]/70 px-3 py-2">
                <label className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">Open on</span>
                  <input
                    type="date"
                    value={textC || '2027-10-15'}
                    onChange={(e) => setTextC(e.target.value)}
                    className="rounded-lg border border-[var(--border-token)] bg-[var(--bg-card)] px-2.5 py-1 text-xs outline-none"
                  />
                </label>
              </div>
            )}

            {composerOpen === 'quizzes' || composerOpen === 'bucket' ? (
              <AutoTextarea
                minRows={2}
                maxHeightPx={150}
                required
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                placeholder={composerOpen === 'quizzes' ? 'Ask a question...' : 'What do you want to do?'}
                className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm leading-relaxed outline-none"
              />
            ) : (
              <input
                required
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                placeholder={composerOpen === 'mixtape' ? 'Song title...' : 'Title...'}
                className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none"
              />
            )}

            {composerOpen === 'letters' && (
              <AutoTextarea
                minRows={6}
                maxHeightPx={280}
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                placeholder="Write your letter..."
                className="min-h-[150px] rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] p-3.5 text-sm leading-relaxed outline-none"
              />
            )}

            {composerOpen === 'quizzes' && (
              <AutoTextarea
                minRows={2}
                maxHeightPx={140}
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                placeholder="Hidden answer..."
                className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm leading-relaxed outline-none"
              />
            )}

            {(composerOpen === 'mixtape' || composerOpen === 'countdowns') && (
              <input
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                placeholder={composerOpen === 'mixtape' ? 'Artist...' : 'Date (YYYY-MM-DD)'}
                className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none"
              />
            )}

            {composerOpen === 'mixtape' && (
              <>
                <input
                  value={musicLink}
                  onChange={(e) => setMusicLink(e.target.value)}
                  placeholder="Paste Spotify, Apple Music, or YouTube link..."
                  className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
                />
                <AutoTextarea
                  minRows={2}
                  maxHeightPx={120}
                  value={textC}
                  onChange={(e) => setTextC(e.target.value)}
                  placeholder="Short dedication note..."
                  className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-xs leading-relaxed outline-none"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input type="checkbox" checked={hasVoiceIntro} onChange={(e) => setHasVoiceIntro(e.target.checked)} />
                  <Mic className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Attach 10-second voice intro
                </label>
              </>
            )}

            {composerOpen === 'quizzes' && (
              <AutoTextarea
                minRows={1}
                maxHeightPx={100}
                value={textC}
                onChange={(e) => setTextC(e.target.value)}
                placeholder="Optional fun bet (e.g. Winner picks dinner)"
                className="rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-xs leading-relaxed outline-none"
              />
            )}

            {composerOpen === 'countdowns' && (
              <label className="flex items-center gap-2 text-xs font-medium">
                <input type="checkbox" checked={isMystery} onChange={(e) => setIsMystery(e.target.checked)} />
                Mystery Mode (Hide title until zero)
              </label>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl bg-[var(--accent-primary)] py-3 text-sm font-semibold text-[var(--accent-contrast)]"
            >
              Save
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
