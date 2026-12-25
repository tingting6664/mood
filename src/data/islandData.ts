import avatarCat from '@/src/assets/images/avatar_cat_1798180413043.jpg';
import avatarOtter from '@/src/assets/images/avatar_otter_1798180412549.jpg';
import avatarOwl from '@/src/assets/images/avatar_owl_1798180413506.jpg';
import type {
  AnimalProfile,
  AvatarKey,
  GroundingStep,
  MoodPost,
  PromptCard,
  TopicTag,
} from '@/src/types/island';

export const AVATAR_ASSETS: Record<AvatarKey, { src: string; alt: string; insetCrop?: boolean }> = {
  otter: {
    src: avatarOtter,
    alt: '匿名小海獺頭像',
    insetCrop: true,
  },
  cat: {
    src: avatarCat,
    alt: '捧星小貓頭像',
    insetCrop: false,
  },
  owl: {
    src: avatarOwl,
    alt: '夜航貓頭鷹頭像',
    insetCrop: true,
  },
};

export const TREE_HOLE_TOPICS: TopicTag[] = ['分組焦慮', '訊息已讀', '社交疲勞', '其他'];

export const MOOD_BOARD_FILTERS: Array<{ id: 'all' | TopicTag; label: string }> = [
  { id: 'all', label: '全部心事' },
  { id: '分組焦慮', label: '#分組焦慮' },
  { id: '訊息已讀', label: '#訊息已讀' },
  { id: '社交疲勞', label: '#社交疲勞' },
  { id: '其他', label: '#其他' },
];

export const ANIMAL_PROFILES: AnimalProfile[] = [
  { author: '匿名小海獺', avatarKey: 'otter' },
  { author: '捧星小貓', avatarKey: 'cat' },
  { author: '夜航貓頭鷹', avatarKey: 'owl' },
  { author: '發呆小企鵝', avatarKey: 'otter' },
  { author: '軟綿綿雲朵羊', avatarKey: 'cat' },
];

export const DEFAULT_MOOD_POSTS: MoodPost[] = [
  {
    id: 'default-1',
    author: '匿名小海獺',
    avatarKey: 'otter',
    time: '12 分鐘前',
    minutes: 12,
    topic: '分組焦慮',
    text: '今天又要自由分組了⋯ 真的好怕跟別人不熟，每次老師喊「自己找組員」的時候，心跳都超快，還要假裝在看手機。',
    likes: 42,
    liked: true,
    allowReply: true,
    drawerOpen: true,
    replies: [
      '拍拍你，我也超討厭自由分組！但其實很多人也在等別人開口，你已經很勇敢了。',
      '下次試著先對旁邊同樣在滑手機的人微笑點頭，通常對方也會鬆一口氣喔。',
    ],
  },
  {
    id: 'default-2',
    author: '捧星小貓',
    avatarKey: 'cat',
    time: '38 分鐘前',
    minutes: 38,
    topic: '訊息已讀',
    text: '看到他已讀不回已經三個小時了，腦袋一直重播剛剛傳出去的句子，是不是我語氣太冷淡、還是說錯話了⋯',
    likes: 27,
    liked: false,
    allowReply: false,
    drawerOpen: false,
    replies: [],
  },
  {
    id: 'default-3',
    author: '夜航貓頭鷹',
    avatarKey: 'owl',
    time: '2 小時前',
    minutes: 120,
    topic: '社交疲勞',
    text: '聚會結束回到家，明明大家笑得很開心，我卻覺得好累。一直在回想剛剛哪句話是不是接得不夠好，好想把社交電量關掉。',
    likes: 19,
    liked: false,
    allowReply: true,
    drawerOpen: false,
    replies: [],
  },
];

export const PROMPT_DECK: PromptCard[] = [
  {
    id: 'card-1',
    prompt: '「他沒回我訊息，是不是討厭我？」',
    options: [
      { label: '他正在忙，還沒看到手機', icon: 'clock' },
      { label: '他習慣先把事情做完再一起回覆', icon: 'message' },
      { label: '他現在需要一點獨處安靜的時間', icon: 'wind' },
    ],
    affirmations: [
      '太好了，你願意給自己一點喘息的空間，不再急著用最壞的劇本責怪自己。',
      '把這份安心收進口袋，你已經做得很好了，等待的時候也能先照顧自己。',
      '尊重彼此的節奏是很溫柔的事，你並沒有被討厭，只是大家都在各自忙碌。',
    ],
  },
  {
    id: 'card-2',
    prompt: '「大家都在笑，只有我接不上話⋯」',
    options: [
      { label: '每個人擅長聊的話題本來就不同', icon: 'clock' },
      { label: '安靜微笑傾聽也是一種溫柔的參與', icon: 'message' },
      { label: '其實沒有人一直在盯著我看', icon: 'wind' },
    ],
    affirmations: [
      '不用勉強自己成為全場焦點，做自在的自己就已經足夠了。',
      '安靜的陪伴同樣很有力量，你不需要一直說話才算融入大家。',
      '把緊繃的肩膀放下來吧，你已經很棒地參與了這場聚會。',
    ],
  },
  {
    id: 'card-3',
    prompt: '「我剛剛說那句話，會不會太奇怪？」',
    options: [
      { label: '大家通常很快就會忘記對話的小細節', icon: 'clock' },
      { label: '這只是當下自然的分享，不代表我做錯了', icon: 'message' },
      { label: '真誠比完美接話更重要', icon: 'wind' },
    ],
    affirmations: [
      '太好了，你願意放過那些微小的細節，讓腦袋好好休息一下。',
      '允許自己偶爾不那麼完美，真實的表達本來就很可愛。',
      '把這份安心收進口袋，你的真誠遠比完美的回應更珍貴。',
    ],
  },
];

export const WOODFISH_PHRASES = [
  '焦慮 -1',
  '平靜 +1',
  '好隊友 +1',
  '順其自然',
  '深呼吸～',
  '好運 +1',
];

export const GROUNDING_STEPS: GroundingStep[] = [
  { id: 'step-1', text: '喝一口溫水，感受喉嚨與胸口的溫度' },
  { id: 'step-2', text: '說出房間裡你現在看到的 3 樣物品' },
  { id: 'step-3', text: '告訴自己：「今天的社交已經結束，我表現得夠好了」' },
];

export const INITIAL_VENT_TEXT = '今天又要自由分組了⋯ 好焦慮，真的好累⋯';

export function formatNowTime(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${d} ${hh}:${mm}`;
}

export function inferAvatarKey(author?: string, rawAvatar?: string): AvatarKey {
  if (author?.includes('貓頭鷹')) return 'owl';
  if (author?.includes('貓') || author?.includes('羊')) return 'cat';
  if (author?.includes('海獺') || author?.includes('企鵝')) return 'otter';
  if (rawAvatar?.includes('owl')) return 'owl';
  if (rawAvatar?.includes('cat')) return 'cat';
  return 'otter';
}
