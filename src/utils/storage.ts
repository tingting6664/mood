import {
  DEFAULT_MOOD_POSTS,
  INITIAL_VENT_TEXT,
  inferAvatarKey,
} from '@/src/data/islandData';
import type { DraftItem, FutureLetter, MoodPost, TopicTag } from '@/src/types/island';

const KEYS = {
  posts: 'moodPosts',
  postsInit: 'moodPostsInitialized',
  drafts: 'moodDrafts',
  futureLetters: 'futureLetters',
  composerDraft: 'island_whisper_draft',
  woodfishCount: 'calmWoodfishCount',
} as const;

const VALID_TOPICS: TopicTag[] = ['分組焦慮', '訊息已讀', '社交疲勞', '其他'];

function normalizeTopic(topic: unknown): TopicTag {
  if (typeof topic === 'string' && VALID_TOPICS.includes(topic as TopicTag)) {
    return topic as TopicTag;
  }
  return '其他';
}

function normalizePost(raw: Record<string, unknown>): MoodPost {
  const author = typeof raw.author === 'string' ? raw.author : '匿名小海獺';
  const avatarKey =
    raw.avatarKey === 'otter' || raw.avatarKey === 'cat' || raw.avatarKey === 'owl'
      ? raw.avatarKey
      : inferAvatarKey(author, typeof raw.avatar === 'string' ? raw.avatar : undefined);

  return {
    id: String(raw.id ?? `post-${Date.now()}`),
    author,
    avatarKey,
    time: typeof raw.time === 'string' ? raw.time : '剛剛',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    minutes: typeof raw.minutes === 'number' && Number.isFinite(raw.minutes) ? raw.minutes : 0,
    createdTimestamp:
      typeof raw.createdTimestamp === 'number' && Number.isFinite(raw.createdTimestamp)
        ? raw.createdTimestamp
        : undefined,
    topic: normalizeTopic(raw.topic),
    text: typeof raw.text === 'string' ? raw.text : '',
    likes: typeof raw.likes === 'number' && Number.isFinite(raw.likes) ? raw.likes : 1,
    liked: Boolean(raw.liked),
    allowReply: raw.allowReply !== false,
    drawerOpen: Boolean(raw.drawerOpen),
    replies: Array.isArray(raw.replies)
      ? raw.replies.filter((r): r is string => typeof r === 'string')
      : [],
  };
}

export function loadMoodPosts(): MoodPost[] {
  try {
    const raw = localStorage.getItem(KEYS.posts);
    let parsed: MoodPost[] = [];
    if (raw) {
      const json = JSON.parse(raw);
      if (Array.isArray(json)) {
        parsed = json
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map(normalizePost);
      }
    }

    if (!localStorage.getItem(KEYS.postsInit)) {
      const existingIds = new Set(parsed.map((p) => p.id));
      DEFAULT_MOOD_POSTS.forEach((def) => {
        if (!existingIds.has(def.id)) {
          parsed.push({ ...def, replies: [...def.replies] });
        }
      });
      localStorage.setItem(KEYS.posts, JSON.stringify(parsed));
      localStorage.setItem(KEYS.postsInit, '1');
    }

    return parsed.length > 0 ? parsed : DEFAULT_MOOD_POSTS.map((p) => ({ ...p, replies: [...p.replies] }));
  } catch {
    return DEFAULT_MOOD_POSTS.map((p) => ({ ...p, replies: [...p.replies] }));
  }
}

export function saveMoodPosts(posts: MoodPost[]): void {
  try {
    localStorage.setItem(KEYS.posts, JSON.stringify(posts));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function loadDrafts(): DraftItem[] {
  try {
    const raw = localStorage.getItem(KEYS.drafts);
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        id: String(item.id ?? Date.now()),
        topic: normalizeTopic(item.topic),
        text: typeof item.text === 'string' ? item.text : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
      }));
  } catch {
    return [];
  }
}

export function saveDrafts(drafts: DraftItem[]): void {
  try {
    localStorage.setItem(KEYS.drafts, JSON.stringify(drafts));
  } catch {
    // Ignore storage errors
  }
}

export function loadFutureLetters(): FutureLetter[] {
  try {
    const raw = localStorage.getItem(KEYS.futureLetters);
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        id: String(item.id ?? Date.now()),
        topic: normalizeTopic(item.topic),
        text: typeof item.text === 'string' ? item.text : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
      }));
  } catch {
    return [];
  }
}

export function saveFutureLetters(letters: FutureLetter[]): void {
  try {
    localStorage.setItem(KEYS.futureLetters, JSON.stringify(letters));
  } catch {
    // Ignore storage errors
  }
}

export function loadComposerDraft(): string {
  try {
    const saved = localStorage.getItem(KEYS.composerDraft);
    return saved !== null ? saved : INITIAL_VENT_TEXT;
  } catch {
    return INITIAL_VENT_TEXT;
  }
}

export function saveComposerDraft(text: string): void {
  try {
    if (text) {
      localStorage.setItem(KEYS.composerDraft, text);
    } else {
      localStorage.removeItem(KEYS.composerDraft);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearComposerDraft(): void {
  try {
    localStorage.removeItem(KEYS.composerDraft);
  } catch {
    // Ignore storage errors
  }
}

export function loadWoodfishCount(): number {
  try {
    const raw = localStorage.getItem(KEYS.woodfishCount);
    const parsed = parseInt(raw ?? '0', 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveWoodfishCount(count: number): void {
  try {
    localStorage.setItem(KEYS.woodfishCount, String(count));
  } catch {
    // Ignore storage errors
  }
}
