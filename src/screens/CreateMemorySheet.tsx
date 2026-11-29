import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  ImagePlus,
  Link2,
  MapPin,
  Mic,
  Music,
  Pause,
  PenLine,
  Play,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import exifr from 'exifr';
import { AutoTextarea } from '../components/layout/AutoTextarea';
import { BottomSheet } from '../components/layout/BottomSheet';
import { SAMPLE_PHOTOS } from '../core/demoData';
import { haptics } from '../core/haptics';
import { MixtapeSong } from '../core/types';
import { useDemoStore } from '../core/useDemoStore';

interface Props {
  initialMode?: 'single' | 'batch';
}

interface BatchDraft {
  id: string;
  url: string;
  date: string;
  location: string;
  title: string;
  weather: string;
}

export const CreateMemorySheet: React.FC<Props> = ({ initialMode = 'single' }) => {
  const [mode, setMode] = useState<'single' | 'voice' | 'batch'>(initialMode === 'batch' ? 'batch' : 'single');

  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const addMemory = useDemoStore((s) => s.addMemory);
  const addMemoriesBatch = useDemoStore((s) => s.addMemoriesBatch);
  const mixtape = useDemoStore((s) => s.mixtape);
  const addMixtapeSong = useDemoStore((s) => s.addMixtapeSong);
  const photoHashes = useDemoStore((s) => s.photoHashes);
  const registerPhotoHash = useDemoStore((s) => s.registerPhotoHash);
  const setOtherAudioActive = useDemoStore((s) => s.setOtherAudioActive);
  const showToast = useDemoStore((s) => s.showToast);

  // Single photo/memory state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [backNote, setBackNote] = useState('');
  const [showBackNote, setShowBackNote] = useState(false);
  const [memoryDate, setMemoryDate] = useState(new Date().toISOString().slice(0, 10));
  const [photoUrl, setPhotoUrl] = useState<string>(SAMPLE_PHOTOS[0].url);
  const [includePhoto, setIncludePhoto] = useState(true);
  const [locationLabel, setLocationLabel] = useState('London, Soho');
  const [selectedSong, setSelectedSong] = useState<MixtapeSong | undefined>(undefined);
  const [songLinkOpen, setSongLinkOpen] = useState(false);
  const [newSongTitle, setNewSongTitle] = useState('');
  const [newSongUrl, setNewSongUrl] = useState('');

  // 2-step Voice capture state (Record -> Stop -> Preview & Name -> Save)
  const [recording, setRecording] = useState(false);
  const [hasVoiceClip, setHasVoiceClip] = useState(false);
  const [voicePreviewPlaying, setVoicePreviewPlaying] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [voiceTitle, setVoiceTitle] = useState('');

  useEffect(() => {
    setOtherAudioActive(recording || voicePreviewPlaying);
    return () => setOtherAudioActive(false);
  }, [recording, voicePreviewPlaying, setOtherAudioActive]);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setVoiceSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  // Batch state
  const [batchItems, setBatchItems] = useState<BatchDraft[]>(
    SAMPLE_PHOTOS.slice(0, 4).map((p, idx) => ({
      id: `b-${idx}`,
      url: p.url,
      date: p.date,
      location: p.location,
      title: p.label,
      weather: p.weather,
    }))
  );

  const computeSha256 = async (file: File): Promise<string | null> => {
    try {
      if (!window.crypto?.subtle) return null;
      const buf = await file.arrayBuffer();
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return null;
    }
  };

  const handleSinglePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    setIncludePhoto(true);
    const hash = await computeSha256(file);
    const isDuplicate = hash ? photoHashes.includes(hash) : false;
    if (hash) registerPhotoHash(hash);

    try {
      const exif = await exifr.parse(file);
      if (exif?.DateTimeOriginal) {
        const d = new Date(exif.DateTimeOriginal).toISOString().slice(0, 10);
        setMemoryDate(d);
        showToast(isDuplicate ? `Already saved before — date set to ${d}` : `Photo date set to ${d}`);
      } else {
        showToast(isDuplicate ? 'This photo was already added earlier' : 'Photo attached');
      }
    } catch {
      showToast(isDuplicate ? 'This photo was already added earlier' : 'Photo attached');
    }
  };

  const handleBatchFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 10);
    if (!files.length) return;
    let skippedDupes = 0;
    const rawDrafts = await Promise.all(
      files.map(async (file, i) => {
        const hash = await computeSha256(file);
        if (hash && photoHashes.includes(hash)) {
          skippedDupes += 1;
          return null;
        }
        if (hash) registerPhotoHash(hash);
        const url = URL.createObjectURL(file);
        let date = new Date(file.lastModified || Date.now()).toISOString().slice(0, 10);
        try {
          const exif = await exifr.parse(file);
          if (exif?.DateTimeOriginal) {
            date = new Date(exif.DateTimeOriginal).toISOString().slice(0, 10);
          }
        } catch {
          // ignore
        }
        return {
          id: `up-${Date.now()}-${i}`,
          url,
          date,
          location: 'City',
          title: file.name.replace(/\.[^.]+$/, ''),
          weather: 'Clear',
        } satisfies BatchDraft;
      })
    );
    const drafts = rawDrafts.filter((d): d is BatchDraft => Boolean(d));
    drafts.sort((a, b) => b.date.localeCompare(a.date));
    if (drafts.length > 0) setBatchItems(drafts);
    showToast(
      skippedDupes > 0
        ? `Sorted ${drafts.length} photos (${skippedDupes} duplicate skipped)`
        : `Sorted ${drafts.length} photos by date`
    );
  };

  const handleQuickSongAdd = () => {
    if (!newSongUrl.trim() && !newSongTitle.trim()) return;
    const titleGuess = newSongTitle.trim() || 'Playlist Track';
    addMixtapeSong(titleGuess, 'From Playlist', '', newSongUrl.trim());
    const newest = useDemoStore.getState().mixtape[0];
    if (newest) setSelectedSong(newest);
    setNewSongTitle('');
    setNewSongUrl('');
    setSongLinkOpen(false);
  };

  const submitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    addMemory({
      type: includePhoto ? 'photo' : 'text',
      title: title.trim() || 'Quiet Moment',
      body: body.trim() || 'Saved in our story.',
      memoryDate,
      photoUrl: includePhoto ? photoUrl : undefined,
      backNote: showBackNote && backNote.trim() ? backNote.trim() : undefined,
      locationLabel: locationLabel.trim() || undefined,
      song: selectedSong,
    });
  };

  const saveVoiceToTimeline = () => {
    const dur = `00:${String(Math.max(4, voiceSeconds)).padStart(2, '0')}`;
    const label = voiceTitle.trim() || 'Voice Note';
    haptics.success();
    addMemory({
      type: 'voice',
      title: label,
      body: 'Spoken note saved to Timeline.',
      memoryDate: new Date().toISOString().slice(0, 10),
      voiceDuration: dur,
      voiceLabel: label,
    });
  };

  const submitBatch = () => {
    const sorted = [...batchItems].sort((a, b) => b.date.localeCompare(a.date));
    addMemoriesBatch(
      sorted.map((item) => ({
        type: 'photo',
        title: item.title || 'Photo Memory',
        body: 'Added from photos.',
        memoryDate: item.date,
        photoUrl: item.url,
        locationLabel: item.location,
        weatherStamp: item.weather,
      }))
    );
  };

  return (
    <BottomSheet onClose={() => setActiveOverlay('none')}>
      {/* 3-Mode Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-token)] px-5 py-3">
        <div className="flex gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
          {(
            [
              ['single', 'Photo'],
              ['voice', 'Voice'],
              ['batch', 'Old Photos'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                mode === id ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveOverlay('none')}
          aria-label="Close composer"
          className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* TAB 1: PHOTO / NOTE */}
      {mode === 'single' && (
        <form onSubmit={submitSingle} className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)]">
              <Camera className="h-3.5 w-3.5" strokeWidth={1.7} /> Take Photo
              <input type="file" accept="image/*" capture="environment" onChange={handleSinglePhoto} className="hidden" />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-token)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold">
              <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" strokeWidth={1.6} /> Choose Photo
              <input type="file" accept="image/*" onChange={handleSinglePhoto} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => setIncludePhoto((v) => !v)}
              className="rounded-full border border-[var(--border-token)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              {includePhoto ? 'Text Only' : 'Add Photo'}
            </button>
          </div>

          {includePhoto && (
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border-token)]">
              <img src={photoUrl} alt="Selected preview" className="h-40 w-full object-cover" />
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto bg-[var(--bg-elevated)] p-2">
                {SAMPLE_PHOTOS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setPhotoUrl(s.url);
                      setMemoryDate(s.date);
                      setLocationLabel(s.location);
                    }}
                    className="h-9 w-12 shrink-0 overflow-hidden rounded-lg border border-[var(--border-token)]"
                  >
                    <img src={s.url} alt={s.label} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Date</span>
              <input
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">City</span>
              <input
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
              />
            </label>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title..."
            className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm font-semibold outline-none"
          />

          <AutoTextarea
            minRows={3}
            maxHeightPx={200}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a note..."
            className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] p-3 text-sm leading-relaxed outline-none"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowBackNote((b) => !b)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
                showBackNote
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                  : 'border-[var(--border-token)]'
              }`}
            >
              <PenLine className="h-3 w-3" strokeWidth={1.6} /> Note on back
            </button>
          </div>

          {showBackNote && (
            <AutoTextarea
              minRows={2}
              maxHeightPx={150}
              value={backNote}
              onChange={(e) => setBackNote(e.target.value)}
              placeholder="Write a private note on the back of this photo..."
              className="font-hand lined-note-bg w-full rounded-xl border border-dashed border-[var(--accent-primary)] bg-[var(--bg-elevated)] p-3 text-xl leading-relaxed outline-none"
            />
          )}

          {/* Attach from Shared Playlist or Paste Spotify/Apple Link */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                <Music className="h-3 w-3" strokeWidth={1.6} /> Attach Song from Playlist
              </span>
              <button
                type="button"
                onClick={() => setSongLinkOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)]"
              >
                <Link2 className="h-3 w-3" /> Paste Spotify / Apple Link
              </button>
            </div>

            {songLinkOpen && (
              <div className="space-y-1.5 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-elevated)]/60 p-2.5">
                <input
                  value={newSongTitle}
                  onChange={(e) => setNewSongTitle(e.target.value)}
                  placeholder="Song name..."
                  className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs outline-none"
                />
                <div className="flex gap-1.5">
                  <input
                    value={newSongUrl}
                    onChange={(e) => setNewSongUrl(e.target.value)}
                    placeholder="Spotify, Apple Music, or YouTube URL..."
                    className="flex-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleQuickSongAdd}
                    className="rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    Attach
                  </button>
                </div>
              </div>
            )}

            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {mixtape.map((song) => (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => setSelectedSong((cur) => (cur?.id === song.id ? undefined : song))}
                  className={`shrink-0 rounded-xl border px-3 py-1.5 text-left text-[11px] ${
                    selectedSong?.id === song.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 font-bold'
                      : 'border-[var(--border-token)] bg-[var(--bg-primary)]'
                  }`}
                >
                  {song.title}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md"
          >
            Save Memory
          </button>
        </form>
      )}

      {/* TAB 2: VOICE NOTE (2-Step Record -> Preview & Name -> Save) */}
      {mode === 'voice' && (
        <div className="flex-1 space-y-4 px-5 py-5">
          <div className="rounded-3xl border border-[var(--border-token)] bg-[var(--bg-elevated)] p-5 text-center">
            <div className="flex h-14 items-center justify-center gap-1">
              {Array.from({ length: 20 }).map((_, idx) => (
                <motion.span
                  key={idx}
                  animate={{ height: recording || voicePreviewPlaying ? [10, 14 + ((idx * 17) % 30), 8] : 8 }}
                  transition={{ repeat: recording || voicePreviewPlaying ? Infinity : 0, duration: 0.55 + (idx % 4) * 0.12 }}
                  className="w-1.5 rounded-full bg-[var(--accent-primary)]"
                />
              ))}
            </div>

            <p className="mt-2 text-lg font-bold tabular-nums">00:{String(voiceSeconds).padStart(2, '0')}</p>

            {!hasVoiceClip ? (
              <div className="mt-4 flex justify-center">
                {!recording ? (
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceSeconds(0);
                      setHasVoiceClip(false);
                      setRecording(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    <Mic className="h-3.5 w-3.5" /> Start Recording
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRecording(false);
                      setHasVoiceClip(true);
                      haptics.light();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-6 py-2.5 text-xs font-semibold text-white"
                  >
                    <Square className="h-3.5 w-3.5" /> Stop Recording
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-left">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVoicePreviewPlaying((p) => !p)}
                    aria-label={voicePreviewPlaying ? 'Pause preview' : 'Play preview'}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-card)] text-[var(--accent-primary)] shadow-xs"
                  >
                    {voicePreviewPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                  </button>
                  <input
                    value={voiceTitle}
                    onChange={(e) => setVoiceTitle(e.target.value)}
                    placeholder="Name this voice note..."
                    className="flex-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHasVoiceClip(false);
                      setVoicePreviewPlaying(false);
                      setVoiceSeconds(0);
                      setVoiceTitle('');
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Discard
                  </button>
                  <button
                    type="button"
                    onClick={saveVoiceToTimeline}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-[var(--accent-contrast)]"
                  >
                    <Check className="h-3.5 w-3.5" /> Attach to Timeline
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: IMPORT OLD PHOTOS */}
      {mode === 'batch' && (
        <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="keepsake-heading text-lg">Import Old Photos</h3>
              <p className="text-xs text-[var(--text-secondary)]">Sorted automatically by date.</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-2.5 py-2 text-xs font-semibold text-[var(--accent-contrast)]">
                <Camera className="h-3.5 w-3.5" /> Camera
                <input type="file" accept="image/*" capture="environment" onChange={handleBatchFiles} className="hidden" />
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-semibold">
                <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Pick
                <input type="file" accept="image/*" multiple onChange={handleBatchFiles} className="hidden" />
              </label>
            </div>
          </div>

          <div className="space-y-2.5">
            {batchItems.map((item, i) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-primary)] p-2"
              >
                <img src={item.url} alt={item.title} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    value={item.title}
                    onChange={(e) =>
                      setBatchItems((arr) => arr.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x)))
                    }
                    className="w-full bg-transparent text-xs font-bold outline-none"
                  />
                  <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
                    <span className="rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 font-bold text-[var(--accent-primary)]">
                      {item.date}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-2.5 w-2.5 shrink-0" strokeWidth={1.6} /> {item.location}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              haptics.success();
              submitBatch();
            }}
            className="w-full rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md"
          >
            Save All {batchItems.length} Photos
          </button>
        </div>
      )}
    </BottomSheet>
  );
};
