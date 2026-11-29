import React, { useState } from 'react';
import { Lock, Plus, Trash2, X } from 'lucide-react';
import { AutoTextarea } from '../components/layout/AutoTextarea';
import { BottomSheet } from '../components/layout/BottomSheet';
import { haptics } from '../core/haptics';
import { useDemoStore } from '../core/useDemoStore';

export const LittleThingsSheet: React.FC = () => {
  const activePersona = useDemoStore((s) => s.activePersona);
  const profiles = useDemoStore((s) => s.profiles);
  const cheatSheetByPersona = useDemoStore((s) => s.cheatSheetByPersona);

  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const addCheatSheetNote = useDemoStore((s) => s.addCheatSheetNote);
  const removeCheatSheetNote = useDemoStore((s) => s.removeCheatSheetNote);

  const [newText, setNewText] = useState('');

  const partnerId = activePersona === 'julian' ? 'elena' : 'julian';
  const partnerDisplay = profiles[activePersona]?.partnerPetName || profiles[partnerId]?.firstName || 'Them';
  const notes = cheatSheetByPersona[activePersona] ?? [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    haptics.success();
    addCheatSheetNote(newText);
    setNewText('');
  };

  return (
    <BottomSheet onClose={() => setActiveOverlay('none')} maxHeightClass="max-h-[84%]">
      <div className="no-scrollbar space-y-4 overflow-y-auto px-5 pt-2 pb-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="keepsake-heading text-2xl">Notes</h2>
            <Lock className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-label="Private notes" />
          </div>
          <button
            type="button"
            onClick={() => setActiveOverlay('none')}
            aria-label="Close Notes"
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Freeform Quick Add Input */}
        <form onSubmit={handleAdd} className="flex items-end gap-2">
          <AutoTextarea
            minRows={1}
            maxHeightPx={140}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleAdd(e);
              }
            }}
            placeholder={`Jot something down about ${partnerDisplay}...`}
            className="flex-1 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] px-3.5 py-2.5 text-xs leading-relaxed outline-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1 rounded-2xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>

        {/* Simple Apple-Notes-style Notepad */}
        <div className="keepsake-card lined-note-bg divide-y divide-[var(--border-token)]/60 rounded-3xl px-4 py-1">
          {notes.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-secondary)]">
              Jot down coffee orders, sizes, favorites, or gift ideas here.
            </p>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">{note.text}</p>
                  {note.source && (
                    <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">{note.source}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeCheatSheetNote(note.id)}
                  aria-label="Delete note"
                  className="shrink-0 rounded-lg p-1 text-[var(--text-secondary)] hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
