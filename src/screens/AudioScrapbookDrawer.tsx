import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Mic, Pause, Play, Square, Trash2, X } from 'lucide-react';
import { BottomSheet } from '../components/layout/BottomSheet';
import { haptics } from '../core/haptics';
import { useDemoStore } from '../core/useDemoStore';

export const AudioScrapbookDrawer: React.FC = () => {
  const memories = useDemoStore((s) => s.memories);
  const addMemory = useDemoStore((s) => s.addMemory);
  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const setOtherAudioActive = useDemoStore((s) => s.setOtherAudioActive);

  const [recording, setRecording] = useState(false);
  const [hasRecordedClip, setHasRecordedClip] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [title, setTitle] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    setOtherAudioActive(recording || previewPlaying || playingId !== null);
    return () => setOtherAudioActive(false);
  }, [recording, previewPlaying, playingId, setOtherAudioActive]);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const audioMemories = memories.filter((m) => m.type === 'voice' || m.voiceDuration);

  const stopToPreview = () => {
    setRecording(false);
    setHasRecordedClip(true);
    haptics.light();
  };

  const discardRecording = () => {
    setRecording(false);
    setHasRecordedClip(false);
    setPreviewPlaying(false);
    setSeconds(0);
    setTitle('');
  };

  const saveVoiceMemo = () => {
    const dur = `00:${String(Math.max(4, seconds)).padStart(2, '0')}`;
    const label = title.trim() || 'Voice Note';
    haptics.success();
    addMemory({
      type: 'voice',
      title: label,
      body: 'Voice note saved to your story.',
      memoryDate: new Date().toISOString().slice(0, 10),
      voiceDuration: dur,
      voiceLabel: label,
    });
    discardRecording();
  };

  return (
    <BottomSheet onClose={() => setActiveOverlay('none')} maxHeightClass="max-h-[85%]">
      <div className="px-5 pt-2 pb-8">
        <div className="flex items-center justify-between">
          <h3 className="keepsake-heading text-2xl">Voice Notes</h3>
          <button
            type="button"
            onClick={() => setActiveOverlay('none')}
            aria-label="Close Voice Notes"
            className="rounded-full p-1.5 text-[var(--text-secondary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2-Step Recorder: Record -> Stop -> Preview & Name -> Save */}
        <div className="mt-4 rounded-3xl border border-[var(--border-token)] bg-[var(--bg-elevated)] p-4 text-center">
          <div className="flex h-12 items-center justify-center gap-1">
            {Array.from({ length: 20 }).map((_, idx) => (
              <motion.span
                key={idx}
                animate={{
                  height: recording || previewPlaying ? [10, 14 + ((idx * 17) % 28), 8] : 8,
                }}
                transition={{
                  repeat: recording || previewPlaying ? Infinity : 0,
                  duration: 0.55 + (idx % 4) * 0.12,
                }}
                className="w-1.5 rounded-full bg-[var(--accent-primary)]"
              />
            ))}
          </div>

          <p className="mt-2 text-lg font-bold tabular-nums">00:{String(seconds).padStart(2, '0')}</p>

          {!hasRecordedClip ? (
            <div className="mt-3 flex justify-center">
              {!recording ? (
                <button
                  type="button"
                  onClick={() => {
                    setSeconds(0);
                    setHasRecordedClip(false);
                    setRecording(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)]"
                >
                  <Mic className="h-3.5 w-3.5" /> Start Recording
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopToPreview}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <Square className="h-3.5 w-3.5" /> Stop Recording
                </button>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-2.5 text-left">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewPlaying((p) => !p)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-card)] text-[var(--accent-primary)] shadow-xs"
                  aria-label={previewPlaying ? 'Pause preview' : 'Play preview'}
                >
                  {previewPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                </button>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Name this voice note..."
                  className="flex-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={discardRecording}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Discard
                </button>
                <button
                  type="button"
                  onClick={saveVoiceMemo}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] py-2 text-xs font-semibold text-[var(--accent-contrast)]"
                >
                  <Check className="h-3.5 w-3.5" /> Save to Timeline
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Saved List */}
        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Saved ({audioMemories.length})
          </p>
          {audioMemories.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-2xl border border-[var(--border-token)] bg-[var(--bg-primary)] p-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlayingId((id) => (id === m.id ? null : m.id))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                >
                  {playingId === m.id ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <div>
                  <p className="text-xs font-bold">{m.voiceLabel || m.title}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">
                    {m.authorName} &bull; {m.voiceDuration || '00:30'}
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-[var(--text-secondary)]">{m.memoryDate}</span>
            </div>
          ))}
        </div>
      </div>
    </BottomSheet>
  );
};
