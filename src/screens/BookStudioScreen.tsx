import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, FileText, Music, ShoppingBag } from 'lucide-react';
import { haptics } from '../core/haptics';
import { useDemoStore } from '../core/useDemoStore';

const COVERS = [
  { name: 'Terracotta', bg: '#C05A3F', text: '#FAF7F2' },
  { name: 'Sage', bg: '#3D6B4F', text: '#F2F5F0' },
  { name: 'Velvet Noir', bg: '#18181B', text: '#E3B368' },
  { name: 'Midnight', bg: '#131C3A', text: '#F6E7CB' },
];

type SpreadLayout = 'gallery' | 'scrapbook' | 'chronicle';
type PaperStock = 'cotton' | 'botanical' | 'starlight' | 'lined';

const SPREAD_LAYOUTS: Array<{ id: SpreadLayout; label: string; desc: string }> = [
  { id: 'gallery', label: 'Gallery', desc: 'Clean full-bleed & pull quote' },
  { id: 'scrapbook', label: 'Scrapbook', desc: 'Tilted photo & handwritten back note' },
  { id: 'chronicle', label: 'Chronicle', desc: 'Double border & story columns' },
];

const PAPER_STOCKS: Array<{ id: PaperStock; label: string; bg: string; swatch: string }> = [
  { id: 'cotton', label: 'Cotton', bg: '#FAF6EE', swatch: '#FAF6EE' },
  { id: 'botanical', label: 'Botanical', bg: '#F4F7F2', swatch: '#DCE7D7' },
  { id: 'starlight', label: 'Starlight', bg: '#F6F2EA', swatch: '#E9DFCB' },
  { id: 'lined', label: 'Lined', bg: '#FAF6EE', swatch: '#EEDCC5' },
];

export const BookStudioScreen: React.FC = () => {
  const spaceName = useDemoStore((s) => s.spaceName);
  const profiles = useDemoStore((s) => s.profiles);
  const memories = useDemoStore((s) => s.memories);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const showToast = useDemoStore((s) => s.showToast);

  const [coverIdx, setCoverIdx] = useState(0);
  const [nameMode, setNameMode] = useState<'first' | 'nick'>('first');
  const [layout, setLayout] = useState<SpreadLayout>('gallery');
  const [paper, setPaper] = useState<PaperStock>('cotton');
  const [spread, setSpread] = useState(1);

  const photoMemories = memories.filter((m) => !m.isDeletedForAll && Boolean(m.photoUrl));
  const activeMem = photoMemories.length ? photoMemories[(spread - 1) % photoMemories.length] : null;
  const photo = activeMem
    ? {
        url: activeMem.photoUrl!,
        label: activeMem.title,
        date: activeMem.memoryDate,
        location: activeMem.locationLabel || 'Together',
      }
    : null;

  const cover = COVERS[coverIdx];
  const paperMeta = PAPER_STOCKS.find((p) => p.id === paper) ?? PAPER_STOCKS[0];

  const coverTitle =
    profiles.elena.firstName && profiles.julian.firstName
      ? nameMode === 'first'
        ? `${profiles.elena.firstName} & ${profiles.julian.firstName}`
        : `${profiles.elena.nickname || profiles.elena.firstName} & ${profiles.julian.nickname || profiles.julian.firstName}`
      : spaceName || 'Our Keepsake';

  const [customTitle, setCustomTitle] = useState('');
  const [orderPreviewOpen, setOrderPreviewOpen] = useState(false);
  const visibleMemories = memories.filter((m) => !m.isDeletedForAll);
  const pageCount = visibleMemories.length === 0 ? 0 : Math.max(2, visibleMemories.length * 2);
  const displayedTitle = customTitle.trim() || `${coverTitle} \u2022 Year One`;

  const handleExportProof = () => {
    if (visibleMemories.length === 0) {
      showToast('Add at least 1 memory before exporting a book proof.');
      return;
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${displayedTitle}</title><style>body{font-family:Georgia,serif;background:#FAF6EE;color:#2B2118;max-width:680px;margin:40px auto;padding:24px;}h1{margin:0 0 8px;}.cover{background:${cover.bg};color:${cover.text};padding:32px;border-radius:16px;margin-bottom:32px;}.mem{border-top:1px solid #D8CBB8;padding:16px 0;}</style></head><body><div class="cover"><p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.8">Linen Edition • ${pageCount} pages</p><h1>${displayedTitle}</h1></div>${visibleMemories
      .map((m) => `<div class="mem"><p style="font-size:12px;color:#7A6A58">${m.memoryDate}${m.locationLabel ? ' • ' + m.locationLabel : ''}</p><h2>${m.title}</h2><p>${m.body}</p></div>`)
      .join('')}</body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keepsake-book-proof.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Book proof downloaded (.html — open & Print to PDF)');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-[var(--bg-primary)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-token)] px-4 py-3">
        <button
          type="button"
          onClick={() => setActiveOverlay('none')}
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <h2 className="keepsake-heading truncate text-lg">Book Studio</h2>
        <div className="w-12" />
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-4 py-4 pb-8">
        {/* Hardcover Mockup & Cover Name Toggle */}
        <div className="keepsake-card rounded-3xl p-4 text-center">
          <div className="relative mx-auto flex h-44 w-36 flex-col justify-between overflow-hidden rounded-r-2xl rounded-l-md p-4 text-left shadow-xl transition-colors"
            style={{ backgroundColor: cover.bg, color: cover.text }}
          >
            {/* Linen Spine Edge Shadow */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 to-transparent" />
            <span className="pl-1 text-[8px] font-bold tracking-[0.2em] uppercase opacity-80">Linen Edition</span>
            <div className="pl-1">
              <p className="font-display text-base font-semibold leading-tight">{displayedTitle}</p>
              <p className="font-hand mt-1 text-sm opacity-90">
                {pageCount} {pageCount === 1 ? 'page' : 'pages'}
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
            {COVERS.map((c, i) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  haptics.light();
                  setCoverIdx(i);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                  coverIdx === i
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--text-primary)]'
                    : 'border-[var(--border-token)] text-[var(--text-secondary)]'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-black/20" style={{ backgroundColor: c.bg }} />
                {c.name}
              </button>
            ))}
          </div>

          {/* First Names vs Nicknames Switch */}
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setNameMode('first')}
              className={`truncate rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                nameMode === 'first'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {profiles.elena.firstName && profiles.julian.firstName
                ? `First Names (${profiles.elena.firstName} & ${profiles.julian.firstName})`
                : 'First Names'}
            </button>
            <button
              type="button"
              onClick={() => setNameMode('nick')}
              className={`truncate rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                nameMode === 'nick'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {profiles.elena.nickname && profiles.julian.nickname
                ? `Nicknames (${profiles.elena.nickname} & ${profiles.julian.nickname})`
                : 'Nicknames'}
            </button>
          </div>

          <input
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={`${coverTitle} \u2022 Year One (custom cover title)`}
            className="mt-2.5 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-center text-xs font-medium outline-none"
          />
        </div>

        {/* 3 Editorial Spread Layouts + 4 Subtle Paper Stocks */}
        <div className="keepsake-card space-y-3 rounded-3xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Spread Pages {spread * 2 - 1}&ndash;{spread * 2}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Previous spread"
                onClick={() => setSpread((s) => Math.max(1, s - 1))}
                className="rounded-lg border border-[var(--border-token)] p-1"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next spread"
                onClick={() => setSpread((s) => Math.min(4, s + 1))}
                className="rounded-lg border border-[var(--border-token)] p-1"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 3 Layout Switcher */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--bg-elevated)] p-1">
            {SPREAD_LAYOUTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  haptics.light();
                  setLayout(item.id);
                }}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                  layout === item.id
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Open 2-Page Spread Canvas with Gutter Shadow */}
          <div className="relative rounded-2xl border border-[#D8CBB8] p-1 shadow-md" style={{ backgroundColor: '#DFD4C4' }}>
            <div
              className={`relative grid min-h-[196px] grid-cols-2 overflow-hidden rounded-xl border border-[#CBBBA4] text-[#2B2118] shadow-inner ${
                paper === 'lined' ? 'lined-note-bg' : ''
              }`}
              style={{ backgroundColor: paperMeta.bg }}
            >
              {/* Subtle Paper Ornament Overlay */}
              {paper === 'botanical' && (
                <svg className="pointer-events-none absolute -right-2 -bottom-2 h-24 w-24 opacity-15" viewBox="0 0 80 80">
                  <path d="M12 68 Q35 45 68 16 M32 50 Q26 35 16 32 M44 38 Q42 22 34 18 M54 28 Q64 32 70 26" stroke="#3D6B4F" strokeWidth="1.5" fill="none" />
                </svg>
              )}
              {paper === 'starlight' && (
                <svg className="pointer-events-none absolute top-2 right-2 h-16 w-16 opacity-20" viewBox="0 0 60 60">
                  <path d="M36 10 A12 12 0 1 0 48 26 A9 9 0 1 1 36 10 Z" fill="#A67C32" />
                  <circle cx="18" cy="18" r="1.4" fill="#A67C32" />
                  <circle cx="24" cy="34" r="1" fill="#A67C32" />
                </svg>
              )}

              {/* Realistic Center Spine Gutter Crease */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-5 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/15 to-transparent" />

              {/* LAYOUT 1: GALLERY MONOGRAPH */}
              {!photo ? (
                <div className="col-span-2 flex flex-col items-center justify-center p-6 text-center">
                  <BookOpen className="h-6 w-6 text-[#9A4A35]" />
                  <p className="font-display mt-2 text-sm font-semibold">
                    Your hardcover book begins with your first photo
                  </p>
                  <p className="mt-1 text-[10px] text-[#5C4E42]">
                    Add memories to preview your printed spreads here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveOverlay('create-memory')}
                    className="mt-3 rounded-xl bg-[#C05A3F] px-3.5 py-1.5 text-[10px] font-semibold text-[#FAF7F2]"
                  >
                    Add First Memory
                  </button>
                </div>
              ) : (
                <>
                  {layout === 'gallery' && (
                    <>
                      <div className="flex flex-col justify-between p-3.5 pr-4">
                        <div>
                          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#9A4A35]">
                            Chapter 0{spread} &bull; {photo.date}
                          </p>
                          <h4 className="font-display mt-2 text-sm font-semibold leading-snug">{photo.label}</h4>
                          <p className="mt-1.5 text-[10px] italic leading-relaxed text-[#5C4E42]">
                            &ldquo;Kept quietly from {photo.location} with a small note tucked behind it.&rdquo;
                          </p>
                        </div>
                        <div className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#CBBBA4] bg-white/55 px-2 py-1 text-[8px] font-bold text-[#6E5D4F]">
                          <Music className="h-2.5 w-2.5 text-[#9A4A35]" /> Scan Song Stamp
                        </div>
                      </div>
                      <div className="p-2 pl-2.5">
                        <img src={photo.url} alt={photo.label} className="h-full min-h-[172px] w-full rounded-md object-cover" />
                      </div>
                    </>
                  )}

                  {/* LAYOUT 2: TACTILE SCRAPBOOK */}
                  {layout === 'scrapbook' && (
                    <>
                      <div className="flex items-center justify-center p-3 pr-3.5">
                        <div className="relative -rotate-2 bg-white p-1.5 pb-3 shadow-md">
                          <span className="absolute -top-1.5 left-1/2 h-2.5 w-8 -translate-x-1/2 rotate-1 bg-[#E7D8BE]/85" />
                          <img src={photo.url} alt={photo.label} className="h-28 w-full object-cover" />
                          <p className="font-hand mt-1 text-center text-xs">{photo.location}</p>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between p-3.5 pl-4">
                        <div>
                          <span className="inline-block rounded-full border border-[#C05A3F]/40 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#C05A3F]">
                            Note From Back
                          </span>
                          <p className="font-hand mt-2 text-base leading-snug text-[#2B2118]">
                            &ldquo;{activeMem?.backNote || 'Saved together in our keepsake.'}&rdquo;
                          </p>
                        </div>
                        <p className="text-[9px] font-semibold text-[#6E5D4F]">
                          {spaceName || 'Our Space'} &bull; {photo.date}
                        </p>
                      </div>
                    </>
                  )}

                  {/* LAYOUT 3: EDITORIAL CHRONICLE */}
                  {layout === 'chronicle' && (
                    <div className="col-span-2 p-2.5">
                      <div className="flex h-full flex-col justify-between border border-[#B8A894] p-2">
                        <img src={photo.url} alt={photo.label} className="h-24 w-full object-cover" />
                        <div className="mt-2 grid grid-cols-2 gap-4 px-1">
                          <div>
                            <p className="text-[8px] font-bold uppercase tracking-widest text-[#9A4A35]">{photo.date}</p>
                            <p className="font-display text-xs font-bold">{photo.label}</p>
                          </div>
                          <p className="text-[9.5px] leading-relaxed text-[#4E3F33]">
                            Remembered in {photo.location}. Saved forever in hardcover.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 4 Paper Background Picker */}
          <div className="space-y-1.5 pt-0.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Page Paper
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {PAPER_STOCKS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPaper(st.id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-full border px-1.5 py-1 text-[10px] font-semibold ${
                    paper === st.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--text-primary)]'
                      : 'border-[var(--border-token)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: st.swatch }} />
                  <span className="truncate">{st.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportProof}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] py-3 text-xs font-semibold"
          >
            <FileText className="h-4 w-4 text-[var(--accent-primary)]" /> Export PDF Proof
          </button>
          <button
            type="button"
            onClick={() => {
              if (visibleMemories.length === 0) {
                showToast('Add at least 1 memory to preview your book order.');
                return;
              }
              setOrderPreviewOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-contrast)]"
          >
            <ShoppingBag className="h-4 w-4" /> Preview Order
          </button>
        </div>
      </div>

      {orderPreviewOpen && (
        <div className="absolute inset-0 z-50 flex items-end bg-black/55 backdrop-blur-xs">
          <div className="w-full space-y-3 rounded-t-3xl border-t border-[var(--border-token)] bg-[var(--bg-card)] p-5 pb-8">
            <div className="flex items-center justify-between">
              <h3 className="keepsake-heading text-xl">Hardcover Print Summary</h3>
              <button
                type="button"
                onClick={() => setOrderPreviewOpen(false)}
                className="text-xs font-semibold text-[var(--text-secondary)]"
              >
                Close
              </button>
            </div>
            <div className="space-y-1.5 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-primary)] p-3.5 text-xs">
              <p><span className="font-semibold">Title:</span> {displayedTitle}</p>
              <p><span className="font-semibold">Cover:</span> {cover.name} Linen</p>
              <p><span className="font-semibold">Layout &amp; Paper:</span> {layout} &bull; {paperMeta.label}</p>
              <p><span className="font-semibold">Length:</span> {pageCount} pages ({visibleMemories.length} memories)</p>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Yearly hardcover printouts ship to supported regions at launch. You can export your printable proof anytime for free.
            </p>
            <button
              type="button"
              onClick={() => {
                setOrderPreviewOpen(false);
                showToast('Book configuration saved!');
              }}
              className="w-full rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-contrast)]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
