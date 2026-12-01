export type PersonaId = 'julian' | 'elena';

export type ThemeId =
  | 'classic-paper'
  | 'evening-noir'
  | 'midnight-starlight'
  | 'comic-hero'
  | 'nature-botanical'
  | 'sakura-rose';

export type SubscriptionTier = 'free' | 'individual_plus' | 'couple_plus';

export type SpaceStatus = 'onboarding' | 'active' | 'partner_left' | 'fresh_page';

export type SpaceType = 'couple' | 'duo_friends';

export type MainTab = 'home' | 'timeline' | 'play' | 'settings';

export type ActiveOverlay =
  | 'none'
  | 'create-memory'
  | 'batch-backfill'
  | 'memory-detail'
  | 'theme-studio'
  | 'storage-backup'
  | 'paywall'
  | 'turn-the-page'
  | 'past-vault'
  | 'year-wrapped'
  | 'audio-scrapbook'
  | 'book-studio'
  | 'little-things'
  | 'app-lock'
  | 'profile-names'
  | 'calendar-sync'
  | 'ai-search'
  | 'feedback-survey'
  | 'install-pwa'
  | 'spaces-hub'
  | 'legal-terms'
  | 'legal-privacy';

export type GenderOption = 'female' | 'male' | 'other' | 'unspecified';

export interface PersonProfile {
  firstName: string;
  nickname: string;
  partnerPetName: string;
  gender: GenderOption;
}

export interface CheatSheetNote {
  id: string;
  text: string;
  source?: string;
  createdAt: number;
}

export interface SyncedCalendarEvent {
  id: string;
  title: string;
  date: string;
  source: 'google' | 'ics';
  selected: boolean;
}

export type ThemeMotif =
  | 'wax-seal'
  | 'candle'
  | 'moon-galaxy'
  | 'spider-comic'
  | 'fern-leaf'
  | 'sakura-flower';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tier: 'free' | 'plus';
  vibe: string;
  swatches: [string, string, string, string];
  particleLabel: string;
  issueTag: string;
  heroSectionLabel: string;
  pulseLabel: string;
  pulseToast: string;
  badgeSymbol: string;
  motif: ThemeMotif;
}

export interface MixtapeSong {
  id: string;
  title: string;
  artist: string;
  duration: string;
  coverGradient: string;
  dedication?: string;
  externalUrl?: string;
  provider?: 'keepsake' | 'youtube' | 'spotify' | 'apple';
  youtubeId?: string;
  hasVoiceIntro?: boolean;
}

export interface MemoryItem {
  id: string;
  authorId: PersonaId;
  authorName: string;
  type: 'photo' | 'text' | 'voice' | 'doodle' | 'milestone';
  title: string;
  body: string;
  memoryDate: string; // YYYY-MM-DD
  createdAt: number; // epoch ms (controls live 10-min edit window!)
  editedAt?: number;
  photoUrl?: string;
  doodleDataUrl?: string;
  backNote?: string;
  backStamp?: string;
  locationLabel?: string;
  weatherStamp?: string;
  distanceLabel?: string;
  song?: MixtapeSong;
  voiceDuration?: string;
  voiceLabel?: string;
  hiddenForUsers: PersonaId[];
  isDeletedForAll?: boolean;
  isRelayIncoming?: boolean;
  isOnThisDay?: boolean;
}

export interface LetterItem {
  id: string;
  authorId: PersonaId;
  authorName: string;
  title: string;
  body: string;
  promptUsed?: string;
  createdAt: number;
  editedAt?: number;
  promotedToTimeline?: boolean;
  hiddenForUsers: PersonaId[];
}

export interface CountdownItem {
  id: string;
  authorId: PersonaId;
  title: string;
  targetDate: string; // YYYY-MM-DD
  location?: string;
  isMystery: boolean;
  isRevealed?: boolean;
  emoji: string;
}

export interface QuizItem {
  id: string;
  authorId: PersonaId;
  question: string;
  correctAnswer: string;
  wager?: string;
  partnerGuess?: string;
  isScratched: boolean;
  promotedToTimeline?: boolean;
}

export interface TimeCapsuleItem {
  id: string;
  authorId: PersonaId;
  title: string;
  message: string;
  unlockDate: string; // YYYY-MM-DD
  isUnlocked: boolean;
  isMutual: boolean;
  hasOpened?: boolean;
}

export interface BucketListItem {
  id: string;
  title: string;
  category: 'Date Night' | 'Travel' | 'Everyday';
  completed: boolean;
  completedDate?: string;
  promotedToMemory?: boolean;
}

export interface ArchivedSpace {
  id: string;
  title: string;
  dateRange: string;
  memoryCount: number;
  coverQuote: string;
  highlights: Array<{ title: string; date: string; note: string }>;
}

export interface SavedSpace {
  id: string;
  spaceName: string;
  spaceType: SpaceType;
  relationshipStartDate: string;
  spaceStatus: 'active' | 'partner_left';
  memories: MemoryItem[];
  letters: LetterItem[];
  countdowns: CountdownItem[];
  quizzes: QuizItem[];
  capsules: TimeCapsuleItem[];
  bucketList: BucketListItem[];
  mixtape: MixtapeSong[];
  calendarEvents: SyncedCalendarEvent[];
  createdAt: number;
}
