import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ActiveOverlay,
  ArchivedSpace,
  BucketListItem,
  CheatSheetNote,
  CountdownItem,
  LetterItem,
  MainTab,
  MemoryItem,
  MixtapeSong,
  PersonaId,
  PersonProfile,
  QuizItem,
  SavedSpace,
  SpaceStatus,
  SpaceType,
  SubscriptionTier,
  SyncedCalendarEvent,
  ThemeId,
  TimeCapsuleItem,
} from './types';
import {
  INITIAL_ARCHIVED_SPACES,
  INITIAL_BUCKET_LIST,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CAPSULES,
  INITIAL_CHEAT_SHEETS,
  INITIAL_COUNTDOWNS,
  INITIAL_LETTERS,
  INITIAL_MEMORIES,
  INITIAL_PROFILES,
  INITIAL_QUIZZES,
  MIXTAPE_SONGS,
  SAMPLE_PHOTOS,
  THEMES,
} from './demoData';

interface ToastState {
  id: number;
  message: string;
  undoMemoryId?: string;
}

interface DemoStore {
  // Navigation & Persona
  previewNoticeAccepted: boolean;
  showSplash: boolean;
  showInstallPrompt: boolean;
  installPromptDismissed: boolean;
  seenScreenGuides: Record<string, boolean>;
  activeTab: MainTab;
  activeOverlay: ActiveOverlay;
  selectedMemoryId: string | null;
  onboardingStep: 1 | 2 | 3 | 4 | 5;
  activePersona: PersonaId;

  // Space, Auth & Security
  activeSpaceId: string;
  spaces: SavedSpace[];
  isSignedIn: boolean;
  profiles: Record<PersonaId, PersonProfile>;
  spaceName: string;
  spaceType: SpaceType;
  relationshipStartDate: string;
  spaceStatus: SpaceStatus;
  inviteRevoked: boolean;
  subscriptionTier: SubscriptionTier;
  themesByPersona: Record<PersonaId, ThemeId>;
  atmosphereEnabled: boolean;
  distanceMiles: number;
  lastBackupAt: string;
  pastVaultPin: string;
  appLockEnabled: boolean;
  appLockPin: string;
  biometricEnabled: boolean;
  isAppLocked: boolean;
  webAuthnCredentialId: string | null;

  // Domain Content
  memories: MemoryItem[];
  letters: LetterItem[];
  countdowns: CountdownItem[];
  quizzes: QuizItem[];
  capsules: TimeCapsuleItem[];
  bucketList: BucketListItem[];
  archivedSpaces: ArchivedSpace[];
  mixtape: MixtapeSong[];
  activeSongId: string | null;
  isPlayingSong: boolean;
  isOtherAudioActive: boolean;
  mixtapeElapsedSec: number;
  cheatSheetByPersona: Record<PersonaId, CheatSheetNote[]>;
  smartHintsEnabled: boolean;
  dismissedHintIds: string[];
  calendarEvents: SyncedCalendarEvent[];
  photoHashes: string[];

  // UI Feedback
  toast: ToastState | null;
  milestoneBannerCount: number | null;
  thinkingPulseAt: number | null;

  // Actions
  acceptPreviewNotice: () => void;
  signInOneTap: (method: string) => void;
  setGuestMode: () => void;
  updateProfile: (persona: PersonaId, patch: Partial<PersonProfile>) => void;
  updateAppLock: (patch: {
    appLockEnabled?: boolean;
    appLockPin?: string;
    biometricEnabled?: boolean;
    webAuthnCredentialId?: string | null;
  }) => void;
  lockAppNow: () => void;
  unlockApp: () => void;
  addCheatSheetNote: (text: string, source?: string) => void;
  removeCheatSheetNote: (id: string) => void;
  toggleSmartHints: () => void;
  dismissSmartHint: (id: string) => void;
  toggleCalendarEvent: (id: string) => void;
  addCalendarEvent: (title: string, date: string, source: 'google' | 'ics') => void;
  registerPhotoHash: (hash: string) => void;
  togglePlaySong: (songId?: string) => void;
  setMixtapeElapsedSec: (sec: number) => void;
  setOtherAudioActive: (active: boolean) => void;
  addMixtapeSong: (title: string, artist: string, dedication: string, externalUrl?: string, hasVoiceIntro?: boolean) => void;
  dismissSplash: () => void;
  setShowSplash: (v: boolean) => void;
  dismissInstallPrompt: () => void;
  openInstallPrompt: () => void;
  dismissScreenGuide: (screenKey: string) => void;
  resetScreenGuides: () => void;
  setActiveTab: (tab: MainTab) => void;
  setActiveOverlay: (overlay: ActiveOverlay) => void;
  openMemoryDetail: (id: string) => void;
  setOnboardingStep: (step: 1 | 2 | 3 | 4 | 5) => void;
  switchPersona: (persona: PersonaId) => void;

  setThemeForActivePersona: (theme: ThemeId) => void;
  toggleAtmosphere: () => void;
  setSubscriptionTier: (tier: SubscriptionTier) => void;
  setSpaceDetails: (details: { spaceName?: string; spaceType?: SpaceType; relationshipStartDate?: string }) => void;
  completeOnboardingToHome: () => void;
  toggleInviteRevoked: () => void;

  addMemory: (input: Omit<MemoryItem, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'hiddenForUsers'>) => void;
  addMemoriesBatch: (items: Array<Omit<MemoryItem, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'hiddenForUsers'>>) => void;
  editMemory: (id: string, title: string, body: string) => boolean;
  updateBackNote: (id: string, note: string) => void;
  updateBackStamp: (id: string, stamp: string) => void;
  deleteMemoryForMe: (id: string) => void;
  deleteMemoryForBoth: (id: string) => void;
  undoLastDelete: (id: string) => void;

  addLetter: (title: string, body: string, promptUsed?: string) => void;
  promoteLetterToStory: (letterId: string) => void;

  addCountdown: (title: string, targetDate: string, isMystery: boolean, emoji: string) => void;
  revealMysteryCountdown: (id: string) => void;

  addQuiz: (question: string, correctAnswer: string, wager?: string) => void;
  markQuizScratched: (id: string, promote?: boolean) => void;

  addCapsule: (title: string, message: string, unlockDate: string, isMutual: boolean) => void;
  unsealCapsule: (id: string) => void;

  toggleBucketItem: (id: string) => void;
  addBucketItem: (title: string, category: BucketListItem['category']) => void;
  promoteBucketToMemory: (id: string) => void;

  triggerThinkingPing: () => void;
  toggleReunionDistance: () => void;
  triggerRelayIncoming: () => void;
  ackRelayDownload: (id: string) => void;
  runCloudBackup: () => void;

  triggerSilentLeave: () => void;
  sealSpaceToPastVault: (pin: string) => void;
  deleteCurrentSpaceCleanly: () => void;
  deleteArchivedSpace: (id: string) => void;
  startNewSpaceFlow: () => void;
  switchSpace: (spaceId: string) => void;
  createNewSpace: (name: string, type: SpaceType) => boolean;
  importArchiveJson: (rawJson: string) => { ok: boolean; message: string };

  showToast: (message: string, undoMemoryId?: string) => void;
  clearToast: () => void;
  dismissMilestone: () => void;
  wipeLocalDeviceData: () => void;
  resetDemo: () => void;
}

const PERSONA_NAMES: Record<PersonaId, string> = {
  julian: 'Julian',
  elena: 'Elena',
};

export function getLocalIsoDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const ALLOWED_MUSIC_HOSTS = new Set([
  'open.spotify.com',
  'music.apple.com',
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'music.youtube.com',
]);

function sanitizeMusicUrl(raw?: string): string | undefined {
  if (!raw?.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' || !ALLOWED_MUSIC_HOSTS.has(parsed.hostname.toLowerCase())) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function detectMusicProvider(url?: string): { provider: MixtapeSong['provider']; youtubeId?: string } {
  const clean = sanitizeMusicUrl(url);
  if (!clean) return { provider: 'keepsake' };
  const ytMatch = clean.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|music\.youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/);
  if (ytMatch?.[1]) return { provider: 'youtube', youtubeId: ytMatch[1] };
  if (clean.includes('youtu.be') || clean.includes('youtube.com')) return { provider: 'youtube' };
  if (clean.includes('spotify.com')) return { provider: 'spotify' };
  if (clean.includes('music.apple.com')) return { provider: 'apple' };
  return { provider: 'keepsake' };
}

export const useDemoStore = create<DemoStore>()(
  persist(
    (set, get) => ({
      previewNoticeAccepted: false,
      showSplash: true,
      showInstallPrompt: false,
      installPromptDismissed: false,
      seenScreenGuides: {},
      activeTab: 'home',
      activeOverlay: 'none',
      selectedMemoryId: null,
      onboardingStep: 1,
      activePersona: 'julian',

      activeSpaceId: 'space-primary',
      spaces: [],
      isSignedIn: true,
      profiles: INITIAL_PROFILES,
      spaceName: 'Elena & Julian',
      spaceType: 'couple',
      relationshipStartDate: '2024-06-14',
      spaceStatus: 'active',
      inviteRevoked: false,
      subscriptionTier: 'free',
      themesByPersona: {
        julian: 'classic-paper',
        elena: 'evening-noir',
      },
      atmosphereEnabled: true,
      distanceMiles: 214,
      lastBackupAt: 'Today, 09:14 AM',
      pastVaultPin: '1234',
      appLockEnabled: false,
      appLockPin: '1234',
      biometricEnabled: false,
      isAppLocked: false,
      webAuthnCredentialId: null,

      memories: INITIAL_MEMORIES,
      letters: INITIAL_LETTERS,
      countdowns: INITIAL_COUNTDOWNS,
      quizzes: INITIAL_QUIZZES,
      capsules: INITIAL_CAPSULES,
      bucketList: INITIAL_BUCKET_LIST,
      archivedSpaces: INITIAL_ARCHIVED_SPACES,
      mixtape: MIXTAPE_SONGS,
      activeSongId: MIXTAPE_SONGS[0]?.id ?? null,
      isPlayingSong: false,
      isOtherAudioActive: false,
      mixtapeElapsedSec: 42,
      cheatSheetByPersona: INITIAL_CHEAT_SHEETS,
      smartHintsEnabled: true,
      dismissedHintIds: [],
      calendarEvents: INITIAL_CALENDAR_EVENTS,
      photoHashes: [],

      toast: null,
      milestoneBannerCount: null,
      thinkingPulseAt: null,

      acceptPreviewNotice: () => set({ previewNoticeAccepted: true, showSplash: true }),
      dismissSplash: () =>
        set({
          showSplash: false,
          showInstallPrompt: false,
        }),
      setShowSplash: (v) =>
        set(
          v
            ? {
                showSplash: true,
                showInstallPrompt: false,
                installPromptDismissed: false,
                seenScreenGuides: {},
              }
            : { showSplash: false }
        ),
      dismissInstallPrompt: () =>
        set({
          showInstallPrompt: false,
          installPromptDismissed: true,
          activeOverlay: 'none',
        }),
      openInstallPrompt: () => set({ showInstallPrompt: true, activeOverlay: 'install-pwa' }),
      dismissScreenGuide: (screenKey) =>
        set((s) => ({
          seenScreenGuides: { ...s.seenScreenGuides, [screenKey]: true },
        })),
      resetScreenGuides: () =>
        set({
          seenScreenGuides: {},
          toast: { id: Date.now(), message: 'Screen guides reset — tap tabs to see them again' },
        }),
      signInOneTap: (method) =>
        set({
          activeSpaceId: 'space-primary',
      spaces: [],
      isSignedIn: true,
          toast: { id: Date.now(), message: `Signed in with ${method} — ready to invite or back up` },
        }),
      setGuestMode: () => set({ isSignedIn: false }),
      updateProfile: (persona, patch) =>
        set((s) => {
          const updated = { ...s.profiles[persona], ...patch };
          const partner: PersonaId = persona === 'julian' ? 'elena' : 'julian';
          const leftName = s.profiles[partner].firstName || (partner === 'elena' ? 'Elena' : 'Julian');
          const rightName = updated.firstName || (persona === 'julian' ? 'Julian' : 'Elena');
          const nextSpaceName =
            persona === 'julian' ? `${leftName} & ${rightName}` : `${rightName} & ${leftName}`;
          return {
            profiles: { ...s.profiles, [persona]: updated },
            spaceName: nextSpaceName,
            toast: { id: Date.now(), message: 'Profile & names updated' },
          };
        }),
      updateAppLock: (patch) =>
        set((s) => ({
          ...s,
          ...patch,
          toast: { id: Date.now(), message: patch.appLockEnabled === false ? 'App Lock turned off' : 'App Lock settings saved on this phone' },
        })),
      lockAppNow: () => set({ isAppLocked: true, activeOverlay: 'none' }),
      unlockApp: () => set({ isAppLocked: false }),
      addCheatSheetNote: (text, source) =>
        set((s) => {
          const clean = text.trim();
          if (!clean) return s;
          const note: CheatSheetNote = {
            id: `cs-${Date.now()}`,
            text: clean,
            source,
            createdAt: Date.now(),
          };
          return {
            cheatSheetByPersona: {
              ...s.cheatSheetByPersona,
              [s.activePersona]: [note, ...s.cheatSheetByPersona[s.activePersona]],
            },
            toast: { id: Date.now(), message: 'Saved to Notes' },
          };
        }),
      removeCheatSheetNote: (id) =>
        set((s) => ({
          cheatSheetByPersona: {
            ...s.cheatSheetByPersona,
            [s.activePersona]: s.cheatSheetByPersona[s.activePersona].filter((n) => n.id !== id),
          },
        })),
      toggleSmartHints: () =>
        set((s) => ({
          smartHintsEnabled: !s.smartHintsEnabled,
          toast: {
            id: Date.now(),
            message: !s.smartHintsEnabled
              ? 'On-device smart hints turned on'
              : 'Smart hints turned off — manual save only',
          },
        })),
      dismissSmartHint: (id) =>
        set((s) => ({
          dismissedHintIds: s.dismissedHintIds.includes(id) ? s.dismissedHintIds : [...s.dismissedHintIds, id],
        })),
      toggleCalendarEvent: (id) =>
        set((s) => ({
          calendarEvents: s.calendarEvents.map((ev) => (ev.id === id ? { ...ev, selected: !ev.selected } : ev)),
        })),
      addCalendarEvent: (title, date, source) =>
        set((s) => ({
          calendarEvents: [
            { id: `cal-${Date.now()}`, title: title.trim() || 'Shared Event', date, source, selected: true },
            ...s.calendarEvents,
          ],
          toast: { id: Date.now(), message: 'Event added to shared calendar' },
        })),
      registerPhotoHash: (hash) =>
        set((s) => ({
          photoHashes: s.photoHashes.includes(hash) ? s.photoHashes : [...s.photoHashes, hash],
        })),
      setMixtapeElapsedSec: (sec) => set({ mixtapeElapsedSec: sec }),
      setOtherAudioActive: (active) => set({ isOtherAudioActive: active }),
      setActiveTab: (tab) => set({ activeTab: tab, activeOverlay: 'none' }),
      setActiveOverlay: (overlay) => set({ activeOverlay: overlay }),
      openMemoryDetail: (id) => set({ selectedMemoryId: id, activeOverlay: 'memory-detail' }),
      setOnboardingStep: (step) => set({ onboardingStep: step }),
      switchPersona: (persona) =>
        set((s) => ({
          activePersona: persona,
          toast: { id: Date.now(), message: `Viewing app as ${PERSONA_NAMES[persona]} (${s.themesByPersona[persona]})` },
        })),

      setThemeForActivePersona: (theme) =>
        set((s) => ({
          themesByPersona: { ...s.themesByPersona, [s.activePersona]: theme },
          toast: { id: Date.now(), message: `Applied theme for ${PERSONA_NAMES[s.activePersona]} only` },
        })),

      toggleAtmosphere: () =>
        set((s) => ({
          atmosphereEnabled: !s.atmosphereEnabled,
          toast: { id: Date.now(), message: !s.atmosphereEnabled ? 'Subtle paper motion enabled' : 'Clean static paper surface active' },
        })),

      setSubscriptionTier: (tier) =>
        set({
          subscriptionTier: tier,
          toast: {
            id: Date.now(),
            message:
              tier === 'couple_plus'
                ? 'Couple Plus unlocked for BOTH Julian & Elena!'
                : tier === 'individual_plus'
                  ? 'Individual Plus unlocked for your account!'
                  : 'Switched to Free Tier',
          },
        }),

      setSpaceDetails: (details) =>
        set((s) => ({
          spaceName: details.spaceName ?? s.spaceName,
          spaceType: details.spaceType ?? s.spaceType,
          relationshipStartDate: details.relationshipStartDate ?? s.relationshipStartDate,
        })),

      completeOnboardingToHome: () =>
        set({
          spaceStatus: 'active',
          activeTab: 'home',
          activeOverlay: 'none',
          onboardingStep: 1,
        }),

      toggleInviteRevoked: () =>
        set((s) => ({
          inviteRevoked: !s.inviteRevoked,
          toast: { id: Date.now(), message: !s.inviteRevoked ? 'Invite link revoked securely' : 'Fresh gift link generated' },
        })),

      addMemory: (input) =>
        set((s) => {
          if (s.spaceStatus === 'partner_left') {
            return { toast: { id: Date.now(), message: 'This archived space is read-only' } };
          }
          const authorName = s.profiles[s.activePersona]?.firstName || PERSONA_NAMES[s.activePersona];
          const newMem: MemoryItem = {
            ...input,
            id: `mem-${Date.now()}`,
            authorId: s.activePersona,
            authorName,
            createdAt: Date.now(),
            hiddenForUsers: [],
          };
          const next = [newMem, ...s.memories];
          const milestone = next.length === 10 || next.length % 10 === 0 ? next.length : null;
          return {
            memories: next,
            activeOverlay: 'none',
            milestoneBannerCount: milestone,
            toast: { id: Date.now(), message: 'Memory saved! (You can edit for 10 min)' },
          };
        }),

      addMemoriesBatch: (items) =>
        set((s) => {
          if (s.spaceStatus === 'partner_left') {
            return { toast: { id: Date.now(), message: 'This archived space is read-only' } };
          }
          const authorName = s.profiles[s.activePersona]?.firstName || PERSONA_NAMES[s.activePersona];
          const created: MemoryItem[] = items.map((item, idx) => ({
            ...item,
            id: `mem-batch-${Date.now()}-${idx}`,
            authorId: s.activePersona,
            authorName,
            createdAt: Date.now(),
            hiddenForUsers: [],
          }));
          return {
            memories: [...created, ...s.memories],
            activeOverlay: 'none',
            activeTab: 'timeline',
            toast: { id: Date.now(), message: `Added ${created.length} photos using original dates` },
          };
        }),

      editMemory: (id, title, body) => {
        const state = get();
        const item = state.memories.find((m) => m.id === id);
        if (!item) return false;
        const within10Min = Date.now() - item.createdAt <= 10 * 60 * 1000;
        if (item.authorId !== state.activePersona || !within10Min) return false;
        set({
          memories: state.memories.map((m) => (m.id === id ? { ...m, title, body, editedAt: Date.now() } : m)),
          toast: { id: Date.now(), message: 'Memory updated' },
        });
        return true;
      },

      updateBackNote: (id, note) =>
        set((s) => {
          const item = s.memories.find((m) => m.id === id);
          if (!item || item.authorId !== s.activePersona) {
            return { toast: { id: Date.now(), message: 'Only the author can edit this note' } };
          }
          return {
            memories: s.memories.map((m) => (m.id === id ? { ...m, backNote: note } : m)),
            toast: { id: Date.now(), message: 'Note on back saved' },
          };
        }),

      updateBackStamp: (id, stamp) =>
        set((s) => ({
          memories: s.memories.map((m) => (m.id === id ? { ...m, backStamp: stamp } : m)),
        })),

      deleteMemoryForMe: (id) =>
        set((s) => ({
          memories: s.memories.map((m) =>
            m.id === id ? { ...m, hiddenForUsers: [...new Set([...m.hiddenForUsers, s.activePersona])] } : m
          ),
          activeOverlay: 'none',
          selectedMemoryId: null,
          toast: { id: Date.now(), message: `Hidden from ${s.profiles[s.activePersona]?.firstName || PERSONA_NAMES[s.activePersona]}'s timeline only`, undoMemoryId: id },
        })),

      deleteMemoryForBoth: (id) =>
        set((s) => {
          const item = s.memories.find((m) => m.id === id);
          if (!item || item.authorId !== s.activePersona) {
            return { toast: { id: Date.now(), message: 'Only the author can delete for both' } };
          }
          return {
            memories: s.memories.map((m) => (m.id === id ? { ...m, isDeletedForAll: true } : m)),
            activeOverlay: 'none',
            selectedMemoryId: null,
            toast: { id: Date.now(), message: 'Deleted for both partners', undoMemoryId: id },
          };
        }),

      undoLastDelete: (id) =>
        set((s) => ({
          memories: s.memories.map((m) =>
            m.id === id
              ? { ...m, isDeletedForAll: false, hiddenForUsers: m.hiddenForUsers.filter((u) => u !== s.activePersona) }
              : m
          ),
          toast: { id: Date.now(), message: 'Memory restored to timeline' },
        })),

      addLetter: (title, body, promptUsed) =>
        set((s) => {
          if (s.spaceStatus === 'partner_left') {
            return { toast: { id: Date.now(), message: 'This archived space is read-only' } };
          }
          return {
            letters: [
              {
                id: `let-${Date.now()}`,
                authorId: s.activePersona,
                authorName: s.profiles[s.activePersona]?.firstName || PERSONA_NAMES[s.activePersona],
                title,
                body,
                promptUsed,
                createdAt: Date.now(),
                hiddenForUsers: [],
              },
              ...s.letters,
            ],
            toast: { id: Date.now(), message: 'Letter sent to space' },
          };
        }),

      promoteLetterToStory: (letterId) =>
        set((s) => {
          const letter = s.letters.find((l) => l.id === letterId);
          if (!letter || letter.promotedToTimeline) return s;
          const promotedMemory: MemoryItem = {
            id: `mem-let-${Date.now()}`,
            authorId: letter.authorId,
            authorName: letter.authorName,
            type: 'text',
            title: letter.title,
            body: letter.body,
            memoryDate: getLocalIsoDate(),
            createdAt: Date.now(),
            locationLabel: 'Journal Entry',
            hiddenForUsers: [],
          };
          return {
            letters: s.letters.map((l) => (l.id === letterId ? { ...l, promotedToTimeline: true } : l)),
            memories: [promotedMemory, ...s.memories],
            toast: { id: Date.now(), message: 'Letter promoted to Our Story Timeline!' },
          };
        }),

      addCountdown: (title, targetDate, isMystery, emoji) =>
        set((s) => ({
          countdowns: [
            {
              id: `cd-${Date.now()}`,
              authorId: s.activePersona,
              title,
              targetDate,
              isMystery,
              isRevealed: false,
              emoji,
            },
            ...s.countdowns,
          ],
          toast: { id: Date.now(), message: isMystery ? 'Mystery Countdown armed — title hidden from partner!' : 'Countdown added' },
        })),

      revealMysteryCountdown: (id) =>
        set((s) => ({
          countdowns: s.countdowns.map((c) => (c.id === id ? { ...c, isRevealed: true } : c)),
          toast: { id: Date.now(), message: 'Mystery Countdown unwrapped!' },
        })),

      addQuiz: (question, correctAnswer, wager) =>
        set((s) => ({
          quizzes: [
            {
              id: `qz-${Date.now()}`,
              authorId: s.activePersona,
              question,
              correctAnswer,
              wager,
              isScratched: false,
            },
            ...s.quizzes,
          ],
          toast: { id: Date.now(), message: 'Custom quiz sent to partner!' },
        })),

      markQuizScratched: (id, promote) =>
        set((s) => {
          const quiz = s.quizzes.find((q) => q.id === id);
          let nextMemories = s.memories;
          if (promote && quiz && !quiz.promotedToTimeline) {
            nextMemories = [
              {
                id: `mem-qz-${Date.now()}`,
                authorId: s.activePersona,
                authorName: PERSONA_NAMES[s.activePersona],
                type: 'milestone',
                title: `Quiz Memory: ${quiz.question}`,
                body: `Answer revealed: ${quiz.correctAnswer}${quiz.wager ? ` • Wager: ${quiz.wager}` : ''}`,
                memoryDate: new Date().toISOString().slice(0, 10),
                createdAt: Date.now(),
                hiddenForUsers: [],
              },
              ...s.memories,
            ];
          }
          return {
            quizzes: s.quizzes.map((q) => (q.id === id ? { ...q, isScratched: true, promotedToTimeline: promote ?? q.promotedToTimeline } : q)),
            memories: nextMemories,
            toast: promote ? { id: Date.now(), message: 'Quiz moment saved to Our Story Timeline!' } : s.toast,
          };
        }),

      addCapsule: (title, message, unlockDate, isMutual) =>
        set((s) => ({
          capsules: [
            {
              id: `cap-${Date.now()}`,
              authorId: s.activePersona,
              title,
              message,
              unlockDate,
              isUnlocked: false,
              isMutual,
            },
            ...s.capsules,
          ],
          toast: { id: Date.now(), message: `Time Capsule wax-sealed until ${unlockDate}` },
        })),

      unsealCapsule: (id) =>
        set((s) => ({
          capsules: s.capsules.map((c) => (c.id === id ? { ...c, hasOpened: true, isUnlocked: true } : c)),
          toast: { id: Date.now(), message: 'Time Capsule unsealed!' },
        })),

      toggleBucketItem: (id) =>
        set((s) => ({
          bucketList: s.bucketList.map((b) =>
            b.id === id
              ? { ...b, completed: !b.completed, completedDate: !b.completed ? new Date().toISOString().slice(0, 10) : undefined }
              : b
          ),
        })),

      addBucketItem: (title, category) =>
        set((s) => ({
          bucketList: [{ id: `bl-${Date.now()}`, title, category, completed: false }, ...s.bucketList],
          toast: { id: Date.now(), message: 'Added to Shared Bucket List' },
        })),

      promoteBucketToMemory: (id) =>
        set((s) => {
          const item = s.bucketList.find((b) => b.id === id);
          if (!item) return s;
          return {
            bucketList: s.bucketList.map((b) => (b.id === id ? { ...b, promotedToMemory: true } : b)),
            memories: [
              {
                id: `mem-bl-${Date.now()}`,
                authorId: s.activePersona,
                authorName: PERSONA_NAMES[s.activePersona],
                type: 'milestone',
                title: `Bucket List Completed: ${item.title}`,
                body: `Checked off together in ${item.category}!`,
                memoryDate: new Date().toISOString().slice(0, 10),
                createdAt: Date.now(),
                hiddenForUsers: [],
              },
              ...s.memories,
            ],
            toast: { id: Date.now(), message: 'Bucket List goal added to Timeline!' },
          };
        }),

      triggerThinkingPing: () =>
        set((s) => {
          const activeTheme = s.themesByPersona[s.activePersona] ?? 'classic-paper';
          const themeMeta = THEMES.find((t) => t.id === activeTheme) ?? THEMES[0];
          return {
            thinkingPulseAt: Date.now(),
            toast: { id: Date.now(), message: themeMeta.pulseToast },
          };
        }),

      togglePlaySong: (songId) =>
        set((s) => {
          const targetId = songId ?? s.activeSongId ?? s.mixtape[0]?.id ?? null;
          if (!targetId) return s;
          if (songId && songId !== s.activeSongId) {
            return { activeSongId: songId, isPlayingSong: true };
          }
          return { activeSongId: targetId, isPlayingSong: !s.isPlayingSong };
        }),

      addMixtapeSong: (title, artist, dedication, externalUrl, hasVoiceIntro) =>
        set((s) => {
          const { provider, youtubeId } = detectMusicProvider(externalUrl);
          const cleanUrl = sanitizeMusicUrl(externalUrl);
          const newSong: MixtapeSong = {
            id: `song-${Date.now()}`,
            title: title.trim() || 'Untitled Track',
            artist: artist.trim() || (provider === 'spotify' ? 'Spotify Link' : provider === 'apple' ? 'Apple Music Link' : provider === 'youtube' ? 'YouTube Track' : 'Shared Song'),
            duration: '03:42',
            coverGradient: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            dedication: dedication.trim() || undefined,
            externalUrl: cleanUrl,
            provider,
            youtubeId,
            hasVoiceIntro,
          };
          return {
            mixtape: [newSong, ...s.mixtape],
            activeSongId: newSong.id,
            isPlayingSong: true,
            toast: {
              id: Date.now(),
              message: externalUrl?.trim() && !cleanUrl
                ? 'Added song (only https Spotify/Apple/YouTube links allowed)'
                : `Added "${newSong.title}" to Our Mixtape`,
            },
          };
        }),

      toggleReunionDistance: () =>
        set((s) => {
          const nextDist = s.distanceMiles === 0 ? 214 : 0;
          return {
            distanceMiles: nextDist,
            toast: {
              id: Date.now(),
              message: nextDist === 0 ? '0 miles apart — Reunited!' : 'Long-distance stamp active (214 miles apart)',
            },
          };
        }),

      triggerRelayIncoming: () =>
        set((s) => {
          const sender: PersonaId = s.activePersona === 'julian' ? 'elena' : 'julian';
          const incoming: MemoryItem = {
            id: `mem-relay-${Date.now()}`,
            authorId: sender,
            authorName: PERSONA_NAMES[sender],
            type: 'photo',
            title: 'Fresh Photo from Partner',
            body: 'Encrypted memory payload downloaded directly to your phone. Server relay copy purged on ACK!',
            memoryDate: new Date().toISOString().slice(0, 10),
            createdAt: Date.now(),
            photoUrl: SAMPLE_PHOTOS[5].url,
            backNote: 'Found this autumn postcard tucked inside my coat.',
            locationLabel: 'Kyoto, Japan',
            weatherStamp: 'Amber Breeze 16°C',
            distanceLabel: '0 miles apart',
            isRelayIncoming: true,
            hiddenForUsers: [],
          };
          return {
            memories: [incoming, ...s.memories],
            activeTab: 'timeline',
            activeOverlay: 'none',
            toast: { id: Date.now(), message: 'Incoming encrypted memory arriving in Timeline...' },
          };
        }),

      ackRelayDownload: (id) =>
        set((s) => ({
          memories: s.memories.map((m) => (m.id === id ? { ...m, isRelayIncoming: false } : m)),
          toast: { id: Date.now(), message: 'Downloaded locally • Server relay purged (ACK sent)' },
        })),

      runCloudBackup: () =>
        set({
          lastBackupAt: `Just now (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
          toast: { id: Date.now(), message: 'Encrypted Cloud Vault snapshot synced to R2!' },
        }),

      triggerSilentLeave: () =>
        set((s) => ({
          spaceStatus: 'partner_left',
          activePersona: s.activePersona === 'julian' ? 'elena' : 'julian',
          activeOverlay: 'none',
          activeTab: 'home',
          toast: {
            id: Date.now(),
            message: 'Zero push notification sent. Showing quiet disconnected state.',
          },
        })),

      sealSpaceToPastVault: (pin) =>
        set((s) => {
          const visibleCount = s.memories.filter((m) => !m.isDeletedForAll).length;
          const sealed: ArchivedSpace = {
            id: `arch-${Date.now()}`,
            title: s.spaceName,
            dateRange: `${s.relationshipStartDate.slice(0, 4)} – 2026`,
            memoryCount: visibleCount,
            coverQuote: 'Sealed respectfully inside your private Past Vault.',
            highlights: s.memories.slice(0, 3).map((m) => ({
              title: m.title,
              date: m.memoryDate,
              note: m.body,
            })),
          };
          return {
            archivedSpaces: [sealed, ...s.archivedSpaces],
            pastVaultPin: pin || '1234',
            spaceStatus: 'fresh_page',
            activeOverlay: 'none',
            toast: { id: Date.now(), message: 'Chapter wax-sealed inside Past Vault behind PIN' },
          };
        }),

      deleteCurrentSpaceCleanly: () =>
        set({
          spaceStatus: 'fresh_page',
          memories: [],
          letters: [],
          activeOverlay: 'none',
          toast: { id: Date.now(), message: 'Space removed. Personal account & themes preserved.' },
        }),

      deleteArchivedSpace: (id) =>
        set((s) => ({
          archivedSpaces: s.archivedSpaces.filter((a) => a.id !== id),
          toast: { id: Date.now(), message: 'Archived volume permanently purged' },
        })),

      startNewSpaceFlow: () =>
        set({
          spaceStatus: 'onboarding',
          onboardingStep: 2,
          spaceName: 'New Chapter',
          activeOverlay: 'none',
          memories: [],
          letters: [],
          toast: { id: Date.now(), message: 'Starting fresh — keeping your existing account & Plus perks!' },
        }),

      switchSpace: (spaceId) =>
        set((s) => {
          if (spaceId === s.activeSpaceId) {
            return { activeTab: 'home', activeOverlay: 'none' };
          }
          const currentSnapshot: SavedSpace = {
            id: s.activeSpaceId,
            spaceName: s.spaceName || 'Our Space',
            spaceType: s.spaceType,
            relationshipStartDate: s.relationshipStartDate,
            spaceStatus: s.spaceStatus === 'partner_left' ? 'partner_left' : 'active',
            memories: s.memories,
            letters: s.letters,
            countdowns: s.countdowns,
            quizzes: s.quizzes,
            capsules: s.capsules,
            bucketList: s.bucketList,
            mixtape: s.mixtape,
            calendarEvents: s.calendarEvents,
            createdAt: Date.now(),
          };
          const otherSpaces = s.spaces.filter((sp) => sp.id !== s.activeSpaceId);
          const allSpaces = [currentSnapshot, ...otherSpaces];
          const target = allSpaces.find((sp) => sp.id === spaceId);
          if (!target) return s;
          return {
            spaces: allSpaces,
            activeSpaceId: target.id,
            spaceName: target.spaceName,
            spaceType: target.spaceType,
            relationshipStartDate: target.relationshipStartDate,
            spaceStatus: target.spaceStatus,
            memories: target.memories,
            letters: target.letters,
            countdowns: target.countdowns,
            quizzes: target.quizzes,
            capsules: target.capsules,
            bucketList: target.bucketList,
            mixtape: target.mixtape,
            activeSongId: target.mixtape[0]?.id ?? null,
            calendarEvents: target.calendarEvents,
            activeTab: 'home',
            activeOverlay: 'none',
            toast: { id: Date.now(), message: `Switched to ${target.spaceName}` },
          };
        }),

      createNewSpace: (name, type) => {
        const s = get();
        const currentSnapshot: SavedSpace = {
          id: s.activeSpaceId,
          spaceName: s.spaceName || 'Our Space',
          spaceType: s.spaceType,
          relationshipStartDate: s.relationshipStartDate,
          spaceStatus: s.spaceStatus === 'partner_left' ? 'partner_left' : 'active',
          memories: s.memories,
          letters: s.letters,
          countdowns: s.countdowns,
          quizzes: s.quizzes,
          capsules: s.capsules,
          bucketList: s.bucketList,
          mixtape: s.mixtape,
          calendarEvents: s.calendarEvents,
          createdAt: Date.now(),
        };
        const merged = [currentSnapshot, ...s.spaces.filter((sp) => sp.id !== s.activeSpaceId)];
        if (s.subscriptionTier === 'free') {
          const sameTypeCount = merged.filter((sp) => sp.spaceType === type).length;
          if (sameTypeCount >= 1) {
            set({
              spaces: merged,
              activeOverlay: 'paywall',
              toast: {
                id: Date.now(),
                message: `Free plan includes 1 ${type === 'duo_friends' ? 'Best Friends' : 'Couple'} space — upgrade for unlimited spaces.`,
              },
            });
            return false;
          }
        }
        const newId = `space-${Date.now()}`;
        const cleanName = name.trim() || (type === 'duo_friends' ? 'Best Friends Space' : 'Our Space');
        const created: SavedSpace = {
          id: newId,
          spaceName: cleanName,
          spaceType: type,
          relationshipStartDate: '',
          spaceStatus: 'active',
          memories: [],
          letters: [],
          countdowns: [],
          quizzes: [],
          capsules: [],
          bucketList: [],
          mixtape: [],
          calendarEvents: [],
          createdAt: Date.now(),
        };
        set({
          spaces: [created, ...merged],
          activeSpaceId: newId,
          spaceName: cleanName,
          spaceType: type,
          relationshipStartDate: '',
          spaceStatus: 'active',
          memories: [],
          letters: [],
          countdowns: [],
          quizzes: [],
          capsules: [],
          bucketList: [],
          mixtape: [],
          activeSongId: null,
          calendarEvents: [],
          activeTab: 'home',
          activeOverlay: 'none',
          toast: { id: Date.now(), message: `Created "${cleanName}"` },
        });
        return true;
      },

      importArchiveJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson);
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.memories)) {
            return { ok: false, message: 'Invalid backup file — missing memories list.' };
          }
          set((s) => ({
            spaceName: typeof parsed.spaceName === 'string' && parsed.spaceName.trim() ? parsed.spaceName.trim() : s.spaceName,
            memories: parsed.memories,
            letters: Array.isArray(parsed.letters) ? parsed.letters : s.letters,
            countdowns: Array.isArray(parsed.countdowns) ? parsed.countdowns : s.countdowns,
            quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : s.quizzes,
            capsules: Array.isArray(parsed.capsules) ? parsed.capsules : s.capsules,
            bucketList: Array.isArray(parsed.bucketList) ? parsed.bucketList : s.bucketList,
            mixtape: Array.isArray(parsed.mixtape) ? parsed.mixtape : s.mixtape,
            toast: {
              id: Date.now(),
              message: `Restored ${parsed.memories.length} memories from backup!`,
            },
          }));
          return { ok: true, message: `Restored ${parsed.memories.length} memories.` };
        } catch {
          return { ok: false, message: 'Could not read JSON backup file.' };
        }
      },

      showToast: (message, undoMemoryId) => set({ toast: { id: Date.now(), message, undoMemoryId } }),
      clearToast: () => set({ toast: null }),
      dismissMilestone: () => set({ milestoneBannerCount: null }),

      wipeLocalDeviceData: () => {
        try {
          window.localStorage.removeItem('keepsake-demo-v9');
        } catch {
          // ignore
        }
        get().resetDemo();
      },

      resetDemo: () =>
        set({
          showSplash: false,
          showInstallPrompt: false,
          installPromptDismissed: false,
          seenScreenGuides: {},
          activeTab: 'home',
          activeOverlay: 'none',
          selectedMemoryId: null,
          onboardingStep: 1,
          activePersona: 'julian',
          activeSpaceId: 'space-primary',
      spaces: [],
      isSignedIn: true,
          profiles: INITIAL_PROFILES,
          spaceName: 'Elena & Julian',
          spaceType: 'couple',
          relationshipStartDate: '2024-06-14',
          spaceStatus: 'active',
          inviteRevoked: false,
          subscriptionTier: 'free',
          themesByPersona: { julian: 'classic-paper', elena: 'evening-noir' },
          atmosphereEnabled: true,
          distanceMiles: 214,
          lastBackupAt: 'Today, 09:14 AM',
          pastVaultPin: '1234',
          appLockEnabled: false,
          appLockPin: '1234',
          biometricEnabled: false,
          isAppLocked: false,
          webAuthnCredentialId: null,
          memories: INITIAL_MEMORIES,
          letters: INITIAL_LETTERS,
          countdowns: INITIAL_COUNTDOWNS,
          quizzes: INITIAL_QUIZZES,
          capsules: INITIAL_CAPSULES,
          bucketList: INITIAL_BUCKET_LIST,
          archivedSpaces: INITIAL_ARCHIVED_SPACES,
          mixtape: MIXTAPE_SONGS,
          activeSongId: MIXTAPE_SONGS[0]?.id ?? null,
          isPlayingSong: false,
          isOtherAudioActive: false,
          mixtapeElapsedSec: 42,
          cheatSheetByPersona: INITIAL_CHEAT_SHEETS,
          smartHintsEnabled: true,
          dismissedHintIds: [],
          calendarEvents: INITIAL_CALENDAR_EVENTS,
          photoHashes: [],
          toast: { id: Date.now(), message: 'Reset to Elena & Julian sample space' },
          milestoneBannerCount: null,
          thinkingPulseAt: null,
        }),
    }),
    {
      name: 'keepsake-demo-v9',
      version: 9,
      partialize: (state) => ({
        previewNoticeAccepted: state.previewNoticeAccepted,
        installPromptDismissed: state.installPromptDismissed,
        seenScreenGuides: state.seenScreenGuides,
        activePersona: state.activePersona,
        activeSpaceId: state.activeSpaceId,
        spaces: state.spaces,
        isSignedIn: state.isSignedIn,
        profiles: state.profiles,
        spaceName: state.spaceName,
        spaceType: state.spaceType,
        relationshipStartDate: state.relationshipStartDate,
        spaceStatus: state.spaceStatus,
        subscriptionTier: state.subscriptionTier,
        themesByPersona: state.themesByPersona,
        atmosphereEnabled: state.atmosphereEnabled,
        lastBackupAt: state.lastBackupAt,
        memories: state.memories,
        letters: state.letters,
        countdowns: state.countdowns,
        quizzes: state.quizzes,
        capsules: state.capsules,
        bucketList: state.bucketList,
        archivedSpaces: state.archivedSpaces,
        mixtape: state.mixtape,
        activeSongId: state.activeSongId,
        cheatSheetByPersona: state.cheatSheetByPersona,
        smartHintsEnabled: state.smartHintsEnabled,
        dismissedHintIds: state.dismissedHintIds,
        calendarEvents: state.calendarEvents,
        photoHashes: state.photoHashes,
      }),
    }
  )
);
