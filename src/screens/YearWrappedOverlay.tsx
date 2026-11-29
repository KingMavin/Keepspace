import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookmarkPlus,
  Calendar,
  Coffee,
  Disc3,
  Eye,
  EyeOff,
  Heart,
  MapPin,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SAMPLE_PHOTOS } from '../core/demoData';
import { haptics } from '../core/haptics';
import { soundEffects } from '../core/soundEffects';
import { useDemoStore } from '../core/useDemoStore';

/**
 * Zero-re-render number counter mutating textContent directly inside requestAnimationFrame.
 */
const CountUp: React.FC<{ to: number; suffix?: string }> = ({ to, suffix = '' }) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 1200;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const val = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (spanRef.current) {
        spanRef.current.textContent = `${val.toLocaleString()}${suffix}`;
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, suffix]);

  return <span ref={spanRef}>0{suffix}</span>;
};

const FEATURED_MOMENT = {
  label: 'Rainy Soho Booth',
  note: 'You claimed the fogged window corner booth, ordered two espressos, and rescued the morning before work began.',
  photo: SAMPLE_PHOTOS[1].url,
  date: 'Nov 08',
};

const CHAPTER_STATS = [
  { label: 'October', count: 34, note: 'Most active month' },
  { label: 'Photos', count: 118, note: 'Moments captured' },
  { label: 'Voice Notes', count: 29, note: 'Clips recorded' },
  { label: 'Letters', count: 14, note: 'Written together' },
];

const FAVORITE_PLACES = [
  { city: 'Paris, France', visits: '62 memories', pct: 86 },
  { city: 'Soho, London', visits: '48 memories', pct: 68 },
  { city: 'Big Sur, CA', visits: '31 memories', pct: 46 },
];

const POSTER_SWATCHES = [
  // 4 Solid Matte Colors
  { id: 'clay', label: 'Clay', bg: '#B44F36', stop1: '#B44F36', stop2: '#B44F36', ink: '#FAF6EE', muted: '#F7DFD6' },
  { id: 'espresso', label: 'Espresso', bg: '#1B1613', stop1: '#1B1613', stop2: '#1B1613', ink: '#FAF6EE', muted: '#F2CC8F' },
  { id: 'sage', label: 'Sage', bg: '#2F5542', stop1: '#2F5542', stop2: '#2F5542', ink: '#F5F7F4', muted: '#CBE3D3' },
  { id: 'indigo', label: 'Indigo', bg: '#151E3F', stop1: '#151E3F', stop2: '#151E3F', ink: '#F4F6FF', muted: '#FDE68A' },
  // 4 Clean Gradients
  {
    id: 'amber-glow',
    label: 'Amber',
    bg: 'linear-gradient(155deg, #241914 0%, #B44F36 100%)',
    stop1: '#241914',
    stop2: '#B44F36',
    ink: '#FAF6EE',
    muted: '#F2CC8F',
  },
  {
    id: 'rose-dusk',
    label: 'Rose',
    bg: 'linear-gradient(155deg, #2D1824 0%, #B85272 100%)',
    stop1: '#2D1824',
    stop2: '#B85272',
    ink: '#FFF7FA',
    muted: '#FBCFE8',
  },
  {
    id: 'galaxy',
    label: 'Galaxy',
    bg: 'linear-gradient(155deg, #0D1126 0%, #372D6B 100%)',
    stop1: '#0D1126',
    stop2: '#372D6B',
    ink: '#F5F7FF',
    muted: '#93C5FD',
  },
  {
    id: 'linen',
    label: 'Sunlit',
    bg: 'linear-gradient(155deg, #F6EDE0 0%, #E7CBB1 100%)',
    stop1: '#F6EDE0',
    stop2: '#E7CBB1',
    ink: '#221A15',
    muted: '#9A432D',
  },
];

export const YearWrappedOverlay: React.FC = () => {
  const spaceName = useDemoStore((s) => s.spaceName);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const addMemory = useDemoStore((s) => s.addMemory);
  const showToast = useDemoStore((s) => s.showToast);
  const setOtherAudioActive = useDemoStore((s) => s.setOtherAudioActive);

  const [chapter, setChapter] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOtherAudioActive(soundOn);
    return () => setOtherAudioActive(false);
  }, [soundOn, setOtherAudioActive]);

  const [statsRevealed, setStatsRevealed] = useState(0);
  const [favoritePick, setFavoritePick] = useState<number>(0);

  const [posterSwatchIdx, setPosterSwatchIdx] = useState(4);
  const [showPosterPhoto, setShowPosterPhoto] = useState(true);

  useEffect(() => {
    containerRef.current?.scrollTo({ top: 0 });

    if (chapter === 0) {
      soundEffects.playTone(659.25, 0.7, 0.05, 'sine', soundOn);
    }

    if (chapter === 1) {
      setStatsRevealed(0);
      const timers = [0, 1, 2, 3].map((i) =>
        setTimeout(() => {
          setStatsRevealed(i + 1);
          soundEffects.playTone(330 + i * 75, 0.14, 0.04, 'triangle', soundOn);
        }, 200 + i * 220)
      );
      return () => timers.forEach(clearTimeout);
    }

    if (chapter === 6) {
      soundEffects.playChord([523.25, 659.25, 783.99, 1046.5], 0.11, 0.7, 0.045, 'sine', soundOn);
    }
  }, [chapter, soundOn]);

  const next = () => {
    haptics.light();
    setChapter((c) => Math.min(6, c + 1));
  };

  const activeSwatch = POSTER_SWATCHES[posterSwatchIdx] ?? POSTER_SWATCHES[0];

  const handleSharePoster = async () => {
    haptics.success();
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 720, 1280);
    grad.addColorStop(0, activeSwatch.stop1);
    grad.addColorStop(1, activeSwatch.stop2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1280);

    ctx.fillStyle = activeSwatch.muted;
    ctx.font = '700 24px sans-serif';
    ctx.fillText('2025 WRAPPED', 64, 104);

    ctx.fillStyle = activeSwatch.ink;
    ctx.font = '700 62px Georgia, serif';
    ctx.fillText(spaceName, 64, 186);

    const rows = [
      ['184', 'Memories & Photos Saved'],
      ['884', 'Days Together'],
      ['Texas Sun', 'Top Shared Song (38x)'],
      ['Paris & London', 'Top Cities Together'],
    ];

    rows.forEach(([big, sub], idx) => {
      const y = 380 + idx * 175;
      ctx.fillStyle = activeSwatch.ink;
      ctx.font = '700 72px Georgia, serif';
      ctx.fillText(big, 64, y);
      ctx.fillStyle = activeSwatch.muted;
      ctx.font = '600 26px sans-serif';
      ctx.fillText(sub, 64, y + 42);
    });

    ctx.fillStyle = activeSwatch.muted;
    ctx.font = '700 24px sans-serif';
    ctx.fillText('KEEPSAKE • PRIVATE SCRAPBOOK', 64, 1200);

    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!blob) return;

    const file = new File([blob], 'keepsake-2025-wrapped.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title: `${spaceName} — 2025 Wrapped`, files: [file] });
        return;
      } catch {
        // user cancelled share sheet; fall back gracefully
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keepsake-2025-wrapped.png';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Summary poster image saved!');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="no-scrollbar absolute inset-0 z-50 flex flex-col overflow-y-auto bg-[#13100E] text-[#FAF6EE]"
      style={{
        backgroundImage: 'radial-gradient(circle at 50% 18%, rgba(224, 122, 95, 0.18), transparent 55%)',
      }}
      ref={containerRef}
    >
      {/* Fixed 7-Segment Story Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-[#13100E]/96 px-4 pt-3.5 pb-3">
        <button
          type="button"
          onClick={() => setActiveOverlay('none')}
          aria-label="Exit Yearly Wrapped"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#FAF6EE] hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-1 gap-1.5" aria-label={`Chapter ${chapter + 1} of 7`}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span
              key={i}
              className="h-1 flex-1 rounded-full transition-colors duration-200"
              style={{
                backgroundColor: i <= chapter ? '#F2CC8F' : 'rgba(250, 246, 238, 0.2)',
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label={soundOn ? 'Mute sounds' : 'Enable sounds'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F2CC8F] hover:bg-white/20"
        >
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </header>

      {/* CHAPTER 0 — OPENING */}
      {chapter === 0 && (
        <motion.section
          key="wrap-0"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative flex flex-1 flex-col items-center justify-center px-6 py-8 text-center"
        >
          <p className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#F2CC8F]">
            Our Year Together
          </p>

          <h2 className="font-display mt-5 text-4xl font-bold leading-none tracking-tight text-[#FAF6EE]">
            {spaceName}
            <br />
            <span className="relative mt-2 inline-block">
              <span className="absolute -inset-x-2 bottom-1 h-3 rounded-sm bg-[#E07A5F]/85" />
              <span className="relative z-10">2025 Wrapped</span>
            </span>
          </h2>

          <p className="mt-5 max-w-[260px] text-sm leading-relaxed text-[#FAF6EE]/80">
            365 days of memories, voice notes, miles bridged, and slow mornings.
          </p>

          <button
            type="button"
            onClick={next}
            className="mt-9 rounded-full bg-[#F2CC8F] px-8 py-3.5 text-sm font-bold text-[#13100E] shadow-lg transition hover:brightness-105"
          >
            Open Recap
          </button>
        </motion.section>
      )}

      {/* CHAPTER 1 — BENTO STATS */}
      {chapter === 1 && (
        <motion.section
          key="wrap-1"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-1 flex-col justify-between px-4 pt-2 pb-8"
        >
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-bold uppercase leading-[0.95] text-[#FAF6EE]">
              First, the <span className="text-[#F2CC8F]">numbers</span> behind us.
            </h2>

            <motion.div
              animate={{ opacity: statsRevealed >= 1 ? 1 : 0, y: statsRevealed >= 1 ? 0 : 12 }}
              className="relative rounded-3xl bg-[#F2CC8F] p-5 text-[#13100E]"
            >
              <p className="text-[10px] font-bold tracking-[0.22em] uppercase opacity-75">
                Memories &amp; Photos Saved
              </p>
              <p className="font-display mt-1 text-5xl font-bold leading-none">
                {statsRevealed >= 1 && <CountUp to={184} />}
              </p>
              <p className="mt-1.5 text-xs font-semibold">884 Days Together (21,216 Hours)</p>
            </motion.div>

            <div className="grid grid-cols-2 gap-3">
              <motion.div
                animate={{ opacity: statsRevealed >= 2 ? 1 : 0, y: statsRevealed >= 2 ? 0 : 12 }}
                className="flex min-h-[136px] flex-col justify-between rounded-3xl bg-[#E07A5F] p-4 text-[#13100E]"
              >
                <p className="font-display text-3xl font-bold leading-none">
                  {statsRevealed >= 2 && <CountUp to={3410} suffix=" mi" />}
                </p>
                <p className="mt-1.5 text-xs font-semibold leading-snug">
                  Farthest apart &rarr; reunited in Paris &amp; London.
                </p>
              </motion.div>

              <motion.div
                animate={{ opacity: statsRevealed >= 3 ? 1 : 0, y: statsRevealed >= 3 ? 0 : 12 }}
                className="flex min-h-[136px] flex-col justify-between rounded-3xl bg-[#81B29A] p-4 text-[#13100E]"
              >
                <Coffee className="h-5 w-5" />
                <div>
                  <p className="font-display text-3xl font-bold leading-none">
                    {statsRevealed >= 3 && <CountUp to={47} />}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-snug">Voice notes &amp; cafe mornings.</p>
                </div>
              </motion.div>
            </div>

            <motion.div
              animate={{ opacity: statsRevealed >= 4 ? 1 : 0, y: statsRevealed >= 4 ? 0 : 12 }}
              className="flex items-center justify-between gap-3 rounded-3xl border border-dashed border-[#F2CC8F]/50 bg-white/5 p-4"
            >
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#F2CC8F]">Most Played Song</p>
                <p className="font-display mt-1 text-lg font-semibold text-[#FAF6EE]">Texas Sun &mdash; 38 Plays</p>
              </div>
              <Disc3 className="h-8 w-8 shrink-0 text-[#E07A5F]" />
            </motion.div>
          </div>

          <button
            type="button"
            onClick={next}
            className="mt-5 w-full rounded-full bg-[#F2CC8F] py-3.5 text-xs font-bold uppercase tracking-widest text-[#13100E]"
          >
            Continue
          </button>
        </motion.section>
      )}

      {/* CHAPTER 2 — FEATURED MOMENT OF THE YEAR */}
      {chapter === 2 && (
        <motion.section
          key="wrap-2"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-1 flex-col justify-between px-4 pt-2 pb-8"
        >
          <div>
            <h2 className="font-display text-3xl font-bold uppercase leading-[0.95]">
              It&rsquo;s the little things, <span className="text-[#E5989B]">actually.</span>
            </h2>

            <div className="mt-4 rounded-2xl bg-[#FAF6EE] p-3 pb-4 text-[#2B2118] shadow-xl">
              <img
                src={FEATURED_MOMENT.photo}
                alt={FEATURED_MOMENT.label}
                className="h-44 w-full rounded-xl object-cover"
              />
              <div className="mt-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#C05A3F]">
                <span>{FEATURED_MOMENT.label}</span>
                <span>{FEATURED_MOMENT.date}</span>
              </div>
              <p className="font-hand mt-1 text-lg leading-snug text-[#2B2118]">
                {FEATURED_MOMENT.note}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { src: SAMPLE_PHOTOS[2].url, caption: 'Big Sur Fog', rot: '-2deg' },
                { src: SAMPLE_PHOTOS[3].url, caption: 'Desert Stars', rot: '2deg' },
                { src: SAMPLE_PHOTOS[5].url, caption: 'Kyoto Maple', rot: '-1.5deg' },
              ].map((card) => (
                <div
                  key={card.caption}
                  style={{ transform: `rotate(${card.rot})` }}
                  className="rounded-xl bg-[#FAF6EE] p-1.5 pb-2 text-center text-[#2B2118] shadow-md"
                >
                  <img src={card.src} alt={card.caption} className="h-16 w-full rounded-lg object-cover" />
                  <p className="font-hand mt-1 text-sm leading-none">{card.caption}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={next}
            className="mt-6 w-full rounded-full bg-[#F2CC8F] py-3.5 text-xs font-bold uppercase tracking-widest text-[#13100E]"
          >
            Continue
          </button>
        </motion.section>
      )}

      {/* CHAPTER 3 — YOUR YEAR IN CHAPTERS (ORIGINAL STATS) */}
      {chapter === 3 && (
        <motion.section
          key="wrap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-1 flex-col justify-between px-4 pt-2 pb-8"
        >
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-bold uppercase leading-[0.95]">
              How your <span className="text-[#81B29A]">story</span> grew.
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              {CHAPTER_STATS.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/12 bg-white/5 p-3.5">
                  <p className="font-display text-2xl font-bold text-[#F2CC8F]">{item.count}</p>
                  <p className="mt-0.5 text-xs font-semibold text-[#FAF6EE]">{item.label}</p>
                  <p className="text-[10px] text-[#FAF6EE]/60">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 rounded-3xl border border-white/12 bg-white/5 p-4">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] uppercase text-[#81B29A]">
                <MapPin className="h-3.5 w-3.5" /> Top Places Saved
              </p>
              {FAVORITE_PLACES.map((place) => (
                <div key={place.city} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#FAF6EE]">{place.city}</span>
                    <span className="text-[11px] text-[#FAF6EE]/70">{place.visits}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-[#81B29A]" style={{ width: `${place.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={next}
            className="mt-5 w-full rounded-full bg-[#F2CC8F] py-3.5 text-xs font-bold uppercase tracking-widest text-[#13100E]"
          >
            Continue
          </button>
        </motion.section>
      )}

      {/* CHAPTER 4 — BOUNDARY-SAFE SHARED HIGHLIGHT PICKER */}
      {chapter === 4 && (
        <motion.section
          key="wrap-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-1 flex-col justify-between px-4 pt-2 pb-8"
        >
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E07A5F]/20 px-3 py-1 text-[10px] font-bold tracking-[0.18em] uppercase text-[#E07A5F]">
              <Heart className="h-3.5 w-3.5" /> Shared Favorites
            </span>

            <h2 className="font-display text-3xl font-bold leading-tight text-[#FAF6EE]">
              Pick your #1 moment to feature
            </h2>
            <p className="text-xs leading-relaxed text-[#FAF6EE]/75">
              Only from photos and captions you both saved on your shared Timeline.
            </p>

            <div className="space-y-2.5">
              {[
                { title: 'Montmartre Sunset', date: 'Oct 18 • Paris', url: SAMPLE_PHOTOS[0].url },
                { title: 'Sunday Espresso', date: 'Nov 08 • London', url: SAMPLE_PHOTOS[1].url },
                { title: 'Big Sur Coastline', date: 'Nov 20 • California', url: SAMPLE_PHOTOS[2].url },
              ].map((item, idx) => {
                const active = favoritePick === idx;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => {
                      haptics.light();
                      setFavoritePick(idx);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                      active
                        ? 'border-[#F2CC8F] bg-[#F2CC8F]/15'
                        : 'border-white/15 bg-white/5'
                    }`}
                  >
                    <img src={item.url} alt={item.title} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#FAF6EE]">{item.title}</p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-[#FAF6EE]/70">
                        <Calendar className="h-3 w-3" /> {item.date}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={next}
            className="mt-4 w-full rounded-full bg-[#F2CC8F] py-3.5 text-xs font-bold uppercase tracking-widest text-[#13100E]"
          >
            Read Year Letter
          </button>
        </motion.section>
      )}

      {/* CHAPTER 5 — YEAR LETTER */}
      {chapter === 5 && (
        <motion.section
          key="wrap-5"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-1 flex-col justify-between px-4 pt-2 pb-8"
        >
          <div className="lined-note-bg rounded-3xl bg-[#FAF6EE] p-6 text-[#2B2118] shadow-2xl">
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C05A3F]">Year Letter</p>
            <h3 className="font-display mt-2 text-2xl font-bold">Dear Us,</h3>
            <div className="mt-3 space-y-3 text-xs leading-relaxed text-[#4E3F33]">
              <p>What a year of airports, train platforms, voice memos in the rain, and quiet routines.</p>
              <p>Even with miles between cities, every saved photo and song kept our own small corner of the world warm.</p>
              <p>Here is to keeping next year just as carefully.</p>
            </div>
            <p className="font-hand mt-5 text-2xl text-[#C05A3F]">&mdash; Keepsake 2025</p>
          </div>

          <button
            type="button"
            onClick={next}
            className="mt-5 w-full rounded-full bg-[#F2CC8F] py-3.5 text-xs font-bold uppercase tracking-widest text-[#13100E]"
          >
            See Your Recap Card
          </button>
        </motion.section>
      )}

      {/* CHAPTER 6 — CLEAN SPOTIFY-STYLE SHARE POSTER */}
      {chapter === 6 && (
        <motion.section
          key="wrap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-1 flex-col items-center justify-center px-4 py-6 text-center"
        >
          <div className="w-full space-y-4">
              {/* Clean Spotify-Style Summary Card */}
              <div
                className="mx-auto flex w-full max-w-[300px] flex-col justify-between rounded-3xl p-5 text-left shadow-2xl transition-all"
                style={{ background: activeSwatch.bg, color: activeSwatch.ink }}
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: activeSwatch.muted }}>
                  <span>2025 WRAPPED</span>
                  <button
                    type="button"
                    onClick={() => setShowPosterPhoto((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 text-[9px] text-white"
                  >
                    {showPosterPhoto ? <Eye className="h-2.5 w-2.5" /> : <EyeOff className="h-2.5 w-2.5" />}
                    {showPosterPhoto ? 'Photo On' : 'Photo Hidden'}
                  </button>
                </div>

                {showPosterPhoto ? (
                  <img
                    src={SAMPLE_PHOTOS[favoritePick]?.url ?? SAMPLE_PHOTOS[0].url}
                    alt={spaceName}
                    className="mt-3 h-28 w-full rounded-2xl object-cover shadow-md"
                  />
                ) : (
                  <div className="mt-3 flex h-28 w-full items-center justify-center rounded-2xl border border-current/15 bg-black/10">
                    <span className="font-display text-3xl font-bold">{spaceName}</span>
                  </div>
                )}

                <div className="mt-3.5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="font-display text-2xl font-bold leading-none">184</p>
                    <p className="mt-0.5 text-[10px] opacity-80">Memories Saved</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold leading-none">884</p>
                    <p className="mt-0.5 text-[10px] opacity-80">Days Together</p>
                  </div>
                  <div>
                    <p className="truncate font-display text-sm font-bold leading-tight">Texas Sun</p>
                    <p className="text-[10px] opacity-80">Top Anthem (38x)</p>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold leading-tight">Paris &amp; London</p>
                    <p className="text-[10px] opacity-80">Top Cities</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-current/15 pt-2.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: activeSwatch.muted }}>
                  <span>{spaceName}</span>
                  <span>Keepsake</span>
                </div>
              </div>

              {/* 8 Swatch Selector (4 Solid + 4 Gradient) */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#FAF6EE]/65">
                  Card Background (Solid &amp; Gradient)
                </p>
                <div className="flex justify-center gap-1.5">
                  {POSTER_SWATCHES.map((sw, i) => (
                    <button
                      key={sw.id}
                      type="button"
                      title={sw.label}
                      aria-label={`Choose ${sw.label} card background`}
                      onClick={() => {
                        haptics.light();
                        setPosterSwatchIdx(i);
                      }}
                      className={`h-6 w-6 shrink-0 rounded-full border-2 transition-transform ${
                        posterSwatchIdx === i ? 'scale-110 border-white' : 'border-white/25'
                      }`}
                      style={{ background: sw.bg }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleSharePoster}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F2CC8F] py-3 text-xs font-bold uppercase tracking-wider text-[#13100E]"
                >
                  <Share2 className="h-4 w-4" /> Share Recap Image
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addMemory({
                      type: 'milestone',
                      title: '2025 Year Wrapped Highlight',
                      body: '184 memories saved across 3,410 miles.',
                      memoryDate: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 py-2.5 text-xs font-semibold text-[#FAF6EE]"
                >
                  <BookmarkPlus className="h-4 w-4" /> Save to Timeline
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOverlay('none')}
                  className="w-full py-1.5 text-xs font-semibold text-[#FAF6EE]/70"
                >
                  Done
                </button>
              </div>
          </div>
        </motion.section>
      )}
    </motion.div>
  );
};
