import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Heart, KeyRound, Plus, Users } from 'lucide-react';
import { haptics } from '../core/haptics';
import { SavedSpace, SpaceType } from '../core/types';
import { useDemoStore } from '../core/useDemoStore';

export const SpacesHubScreen: React.FC = () => {
  const activeSpaceId = useDemoStore((s) => s.activeSpaceId);
  const spaceName = useDemoStore((s) => s.spaceName);
  const spaceType = useDemoStore((s) => s.spaceType);
  const relationshipStartDate = useDemoStore((s) => s.relationshipStartDate);
  const spaceStatus = useDemoStore((s) => s.spaceStatus);
  const memories = useDemoStore((s) => s.memories);
  const spaces = useDemoStore((s) => s.spaces);

  const setActiveOverlay = useDemoStore((s) => s.setActiveOverlay);
  const switchSpace = useDemoStore((s) => s.switchSpace);
  const createNewSpace = useDemoStore((s) => s.createNewSpace);
  const showToast = useDemoStore((s) => s.showToast);

  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<SpaceType>('duo_friends');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  const activeSummary: SavedSpace = {
    id: activeSpaceId,
    spaceName: spaceName || 'Our Space',
    spaceType,
    relationshipStartDate,
    spaceStatus: spaceStatus === 'partner_left' ? 'partner_left' : 'active',
    memories,
    letters: [],
    countdowns: [],
    quizzes: [],
    capsules: [],
    bucketList: [],
    mixtape: [],
    calendarEvents: [],
    createdAt: Date.now(),
  };

  const allSpaces = [activeSummary, ...spaces.filter((sp) => sp.id !== activeSpaceId)];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    haptics.success();
    const ok = createNewSpace(newName, newType);
    if (ok) {
      setNewName('');
      setNewOpen(false);
    }
  };

  const handleJoinInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteCode.trim().toUpperCase();
    if (cleaned.length < 6) {
      showToast('Enter a valid invite code (e.g. KS-7H3Q-9XPA)');
      return;
    }
    haptics.success();
    createNewSpace(`Joined (${cleaned.slice(0, 7)})`, 'couple');
    setInviteCode('');
    setInviteOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-[var(--bg-primary)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-token)] px-4 py-3">
        <button
          type="button"
          onClick={() => setActiveOverlay('none')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <h2 className="keepsake-heading text-lg">My Spaces</h2>
        <div className="w-12" />
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-8">
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Switch between your spaces anytime without losing or leaving any chapter.
        </p>

        {/* All Spaces List */}
        <div className="space-y-2.5">
          {allSpaces.map((sp) => {
            const isActive = sp.id === activeSpaceId;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  haptics.light();
                  switchSpace(sp.id);
                }}
                className={`keepsake-card flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition ${
                  isActive ? 'ring-2 ring-[var(--accent-primary)]' : 'hover:bg-[var(--bg-elevated)]/40'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                    {sp.spaceType === 'duo_friends' ? <Users className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--text-primary)]">{sp.spaceName}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {sp.spaceType === 'duo_friends' ? 'Best Friends' : 'Couple'} &bull; {sp.memories.length}{' '}
                      {sp.memories.length === 1 ? 'memory' : 'memories'}
                    </p>
                  </div>
                </div>
                {isActive ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-primary)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-contrast)]">
                    <Check className="h-3 w-3" /> Active
                  </span>
                ) : (
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--accent-primary)]">Open</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Create New Space */}
        {!newOpen ? (
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3 text-xs font-semibold text-[var(--accent-contrast)] shadow-md"
          >
            <Plus className="h-4 w-4" /> Create New Space
          </button>
        ) : (
          <form onSubmit={handleCreate} className="keepsake-card space-y-3 rounded-2xl p-4">
            <h3 className="keepsake-heading text-base">New Space</h3>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={newType === 'duo_friends' ? 'e.g. Weekend Crew' : 'e.g. Alex & Sam'}
              className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNewType('couple')}
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  newType === 'couple'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'border-[var(--border-token)] text-[var(--text-secondary)]'
                }`}
              >
                Couple
              </button>
              <button
                type="button"
                onClick={() => setNewType('duo_friends')}
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  newType === 'duo_friends'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'border-[var(--border-token)] text-[var(--text-secondary)]'
                }`}
              >
                Best Friends
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="flex-1 rounded-xl border border-[var(--border-token)] py-2 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[var(--accent-primary)] py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                Create Space
              </button>
            </div>
          </form>
        )}

        {/* Join via Invite Code */}
        {!inviteOpen ? (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border-token)] bg-[var(--bg-card)] py-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <KeyRound className="h-4 w-4 text-[var(--accent-primary)]" /> Join Space with Invite Code
          </button>
        ) : (
          <form onSubmit={handleJoinInvite} className="keepsake-card space-y-2.5 rounded-2xl p-4">
            <h3 className="keepsake-heading text-base">Enter Invite Code</h3>
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="KS-7H3Q-9XPA"
              className="w-full rounded-xl border border-[var(--border-token)] bg-[var(--bg-primary)] px-3 py-2 text-center text-xs font-bold tracking-[0.16em] uppercase outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="flex-1 rounded-xl border border-[var(--border-token)] py-2 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[var(--accent-primary)] py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                Join Space
              </button>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  );
};
