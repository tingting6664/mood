export type TabId = 'mood-board' | 'tree-hole' | 'first-aid';

export type TopicTag = '分組焦慮' | '訊息已讀' | '社交疲勞' | '其他';

export type SortMode = 'popular' | 'latest';

export type AvatarKey = 'otter' | 'cat' | 'owl';

export interface AnimalProfile {
  author: string;
  avatarKey: AvatarKey;
}

export interface MoodPost {
  id: string;
  author: string;
  avatarKey: AvatarKey;
  time: string;
  createdAt?: string;
  minutes: number;
  createdTimestamp?: number;
  topic: TopicTag;
  text: string;
  likes: number;
  liked: boolean;
  allowReply: boolean;
  drawerOpen: boolean;
  replies: string[];
}

export interface DraftItem {
  id: string;
  topic: TopicTag;
  text: string;
  createdAt: string;
}

export interface FutureLetter {
  id: string;
  topic: TopicTag;
  text: string;
  createdAt: string;
}

export interface PromptOption {
  label: string;
  icon: 'clock' | 'message' | 'wind';
}

export interface PromptCard {
  id: string;
  prompt: string;
  options: PromptOption[];
  affirmations: string[];
}

export interface GroundingStep {
  id: string;
  text: string;
}
