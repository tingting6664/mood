import { useEffect, useState } from 'react';
import { AppShell } from '@/src/components/AppShell';
import { AnonymousTreeHoleView } from '@/src/components/AnonymousTreeHoleView';
import { FirstAidKitView } from '@/src/components/FirstAidKitView';
import { MoodBoardView } from '@/src/components/MoodBoardView';
import { ANIMAL_PROFILES, formatNowTime } from '@/src/data/islandData';
import type { DraftItem, FutureLetter, MoodPost, TabId, TopicTag } from '@/src/types/island';
import {
  clearComposerDraft,
  loadComposerDraft,
  loadDrafts,
  loadFutureLetters,
  loadMoodPosts,
  loadWoodfishCount,
  saveComposerDraft,
  saveDrafts,
  saveFutureLetters,
  saveMoodPosts,
  saveWoodfishCount,
} from '@/src/utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('mood-board');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [posts, setPosts] = useState<MoodPost[]>(() => loadMoodPosts());
  const [drafts, setDrafts] = useState<DraftItem[]>(() => loadDrafts());
  const [futureLetters, setFutureLetters] = useState<FutureLetter[]>(() => loadFutureLetters());
  const [composerText, setComposerText] = useState<string>(() => loadComposerDraft());
  const [woodfishCount, setWoodfishCount] = useState<number>(() => loadWoodfishCount());

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === 'moodPosts') {
        setPosts(loadMoodPosts());
      }
      if (!e.key || e.key === 'moodDrafts') {
        setDrafts(loadDrafts());
      }
      if (!e.key || e.key === 'futureLetters') {
        setFutureLetters(loadFutureLetters());
      }
      if (!e.key || e.key === 'calmWoodfishCount') {
        setWoodfishCount(loadWoodfishCount());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchClick = () => {
    if (activeTab !== 'mood-board') {
      setActiveTab('mood-board');
      setSearchOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  };

  const handleComposerTextChange = (text: string) => {
    setComposerText(text);
    saveComposerDraft(text);
  };

  const handleToggleResonance = (postId: string) => {
    setPosts((prev) => {
      const next = prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.liked;
        return {
          ...post,
          liked: nextLiked,
          likes: Math.max(0, post.likes + (nextLiked ? 1 : -1)),
        };
      });
      saveMoodPosts(next);
      return next;
    });
  };

  const handleToggleDrawer = (postId: string) => {
    setPosts((prev) => {
      const next = prev.map((post) =>
        post.id === postId ? { ...post, drawerOpen: !post.drawerOpen } : post
      );
      saveMoodPosts(next);
      return next;
    });
  };

  const handleSubmitReply = (postId: string, replyText: string) => {
    setPosts((prev) => {
      const next = prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              drawerOpen: true,
              replies: [...post.replies, replyText],
            }
          : post
      );
      saveMoodPosts(next);
      return next;
    });
  };

  const handleSaveDraft = (topic: TopicTag, text: string) => {
    const newDraft: DraftItem = {
      id: String(Date.now()),
      topic,
      text,
      createdAt: formatNowTime(),
    };
    setDrafts((prev) => {
      const next = [newDraft, ...prev];
      saveDrafts(next);
      return next;
    });
    setComposerText('');
    clearComposerDraft();
  };

  const handleContinueDraft = (draft: DraftItem) => {
    setComposerText(draft.text);
    saveComposerDraft(draft.text);
    setDrafts((prev) => {
      const next = prev.filter((item) => item.id !== draft.id);
      saveDrafts(next);
      return next;
    });
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveDrafts(next);
      return next;
    });
  };

  const handleBurnWhisper = () => {
    setComposerText('');
    clearComposerDraft();
  };

  const handleSealFutureLetter = (topic: TopicTag, text: string) => {
    const newLetter: FutureLetter = {
      id: String(Date.now()),
      topic,
      text,
      createdAt: formatNowTime(),
    };
    setFutureLetters((prev) => {
      const next = [newLetter, ...prev];
      saveFutureLetters(next);
      return next;
    });
    setComposerText('');
    clearComposerDraft();
  };

  const handleDeleteFutureLetter = (id: string) => {
    setFutureLetters((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveFutureLetters(next);
      return next;
    });
  };

  const handlePublishPost = (topic: TopicTag, text: string, allowReply: boolean) => {
    const profile = ANIMAL_PROFILES[Math.floor(Math.random() * ANIMAL_PROFILES.length)];
    const now = Date.now();
    const newPost: MoodPost = {
      id: String(now),
      topic,
      text,
      allowReply,
      author: profile.author,
      avatarKey: profile.avatarKey,
      time: '剛剛',
      createdAt: formatNowTime(),
      minutes: 0,
      createdTimestamp: now,
      likes: 1,
      liked: false,
      drawerOpen: false,
      replies: [],
    };
    setPosts((prev) => {
      const next = [newPost, ...prev];
      saveMoodPosts(next);
      return next;
    });
    setComposerText('');
    clearComposerDraft();
  };

  const handleIncrementWoodfish = () => {
    setWoodfishCount((prev) => {
      const next = prev + 1;
      saveWoodfishCount(next);
      return next;
    });
  };

  const handleResetWoodfish = () => {
    setWoodfishCount(0);
    saveWoodfishCount(0);
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onSearchClick={handleSearchClick}
      isSearchActive={searchOpen}
    >
      {activeTab === 'mood-board' && (
        <MoodBoardView
          posts={posts}
          searchOpen={searchOpen}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onCloseSearch={() => {
            setSearchOpen(false);
            setSearchQuery('');
          }}
          onToggleResonance={handleToggleResonance}
          onToggleDrawer={handleToggleDrawer}
          onSubmitReply={handleSubmitReply}
          onGoToTreeHole={() => handleSelectTab('tree-hole')}
        />
      )}

      {activeTab === 'tree-hole' && (
        <AnonymousTreeHoleView
          composerText={composerText}
          onComposerTextChange={handleComposerTextChange}
          drafts={drafts}
          futureLetters={futureLetters}
          onSaveDraft={handleSaveDraft}
          onContinueDraft={handleContinueDraft}
          onDeleteDraft={handleDeleteDraft}
          onBurnWhisper={handleBurnWhisper}
          onSealFutureLetter={handleSealFutureLetter}
          onDeleteFutureLetter={handleDeleteFutureLetter}
          onPublishPost={handlePublishPost}
          onGoToMoodBoard={() => handleSelectTab('mood-board')}
        />
      )}

      {activeTab === 'first-aid' && (
        <FirstAidKitView
          woodfishCount={woodfishCount}
          onIncrementWoodfish={handleIncrementWoodfish}
          onResetWoodfish={handleResetWoodfish}
          onGoToTreeHole={() => handleSelectTab('tree-hole')}
        />
      )}
    </AppShell>
  );
}
