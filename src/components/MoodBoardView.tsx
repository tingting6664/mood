import { type FormEvent, type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  HeartHandshake,
  Lock,
  MessageCircle,
  MoonStar,
  Search,
  SquarePen,
  X,
} from 'lucide-react';
import { MOOD_BOARD_FILTERS } from '@/src/data/islandData';
import type { MoodPost, SortMode, TopicTag } from '@/src/types/island';
import { Avatar } from './Avatar';

interface MoodBoardViewProps {
  posts: MoodPost[];
  searchOpen: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onCloseSearch: () => void;
  onToggleResonance: (postId: string) => void;
  onToggleDrawer: (postId: string) => void;
  onSubmitReply: (postId: string, replyText: string) => void;
  onGoToTreeHole: () => void;
}

export function MoodBoardView({
  posts,
  searchOpen,
  searchQuery,
  onSearchQueryChange,
  onCloseSearch,
  onToggleResonance,
  onToggleDrawer,
  onSubmitReply,
  onGoToTreeHole,
}: MoodBoardViewProps) {
  const [sortMode, setSortMode] = useState<SortMode>('latest');
  const [activeFilter, setActiveFilter] = useState<'all' | TopicTag>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const sorted = [...posts].sort((a, b) => {
      if (sortMode === 'popular') {
        return b.likes - a.likes;
      }
      if (a.minutes !== b.minutes) {
        return a.minutes - b.minutes;
      }
      return (b.createdTimestamp ?? 0) - (a.createdTimestamp ?? 0);
    });

    return sorted.filter((post) => {
      const topicMatch = activeFilter === 'all' || post.topic === activeFilter;
      if (!topicMatch) return false;
      if (!query) return true;
      const haystack = [post.author, `#${post.topic}`, post.text, ...post.replies]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [posts, sortMode, activeFilter, searchQuery]);

  const handleReplySubmit = (postId: string, e?: FormEvent) => {
    if (e) e.preventDefault();
    const value = (replyDrafts[postId] ?? '').trim();
    if (!value) return;
    onSubmitReply(postId, value);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleReplyKeyDown = (postId: string, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      handleReplySubmit(postId);
    }
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-6 soft-enter">
      {/* Collapsible Search Bar */}
      {searchOpen && (
        <div className="flex items-center gap-2 rounded-full bg-light-surface-container-low border border-light-outline-variant/40 px-4 py-2 focus-within:ring-2 focus-within:ring-light-primary transition-shadow">
          <Search className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="搜尋關鍵字，例如：分組、已讀、聚會⋯"
            aria-label="搜尋心事關鍵字"
            className="w-full bg-transparent border-0 p-0 text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="清除搜尋文字"
              className="p-1 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onCloseSearch}
              aria-label="收合搜尋列"
              className="p-1 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Page Title & Sort Switch */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[24px] lg:text-[28px] leading-[32px] lg:leading-[36px] font-bold tracking-[-0.25px] text-light-on-surface text-balance">
            心情動態板
          </h1>
          <p className="font-body text-[13px] lg:text-[14px] text-light-on-surface-variant">
            原來大家也有這些煩惱 · 共{' '}
            <span className="font-mono tabular-nums">{filteredPosts.length}</span> 則心事
          </p>
        </div>

        <div
          className="inline-flex items-center rounded-full bg-light-surface-container p-1 gap-1 shrink-0"
          role="tablist"
          aria-label="排序方式"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sortMode === 'popular'}
            onClick={() => setSortMode('popular')}
            className={`rounded-full px-3.5 py-1.5 font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              sortMode === 'popular'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            熱門共鳴
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sortMode === 'latest'}
            onClick={() => setSortMode('latest')}
            className={`rounded-full px-3.5 py-1.5 font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              sortMode === 'latest'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            最新傾訴
          </button>
        </div>
      </section>

      {/* Topic Filter Chips */}
      <section aria-label="話題篩選" className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {MOOD_BOARD_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 inline-flex items-center justify-center rounded-full px-4 py-2 font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onGoToTreeHole}
          className="hidden lg:inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-[13px] font-medium hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <SquarePen className="w-4 h-4" aria-hidden="true" />
          <span>寫下心事</span>
        </button>
      </section>

      {/* Mood Feed Grid */}
      {filteredPosts.length > 0 ? (
        <section
          aria-label="匿名心情列表"
          className="grid grid-cols-1 lg:grid-cols-2 items-start gap-4 lg:gap-5"
        >
          {filteredPosts.map((post) => {
            const replyCount = post.replies.length;
            const draftValue = replyDrafts[post.id] ?? '';

            return (
              <article
                key={post.id}
                className="w-full rounded-[24px] bg-light-surface-container-lowest p-5 lg:p-6 shadow-sm border border-light-outline-variant/40 flex flex-col gap-4"
              >
                {/* Card Header */}
                <header className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar avatarKey={post.avatarKey} altOverride={`${post.author}頭像`} />
                    <div className="min-w-0">
                      <h2 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
                        {post.author}
                      </h2>
                      <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums">
                        {post.time}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-label text-[12px] font-medium text-light-primary whitespace-nowrap">
                    #{post.topic}
                  </span>
                </header>

                {/* Post Body */}
                <p className="font-body text-[14px] lg:text-[15px] leading-[24px] text-light-on-surface whitespace-pre-line text-pretty">
                  {post.text}
                </p>

                {/* Actions Footer */}
                <footer className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant/25">
                  <button
                    type="button"
                    aria-pressed={post.liked}
                    onClick={() => onToggleResonance(post.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 min-h-[40px] font-label text-[13px] lg:text-[14px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary active:scale-95 ${
                      post.liked
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-secondary-container/80 hover:text-light-on-secondary-container'
                    }`}
                  >
                    <Heart
                      className="w-[16px] h-[16px] shrink-0"
                      fill={post.liked ? 'currentColor' : 'none'}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>我也是</span>
                    <span className="font-mono text-[12px] font-medium tabular-nums">
                      {post.likes}
                    </span>
                  </button>

                  {post.allowReply ? (
                    <button
                      type="button"
                      aria-expanded={post.drawerOpen}
                      onClick={() => onToggleDrawer(post.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant px-3.5 py-2 min-h-[40px] font-label text-[12px] font-medium hover:bg-light-surface-container transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {replyCount > 0 ? `${replyCount} 則溫柔回應` : '送出暖心回應'}
                      </span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-light-on-surface-variant font-label text-[12px] whitespace-nowrap">
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>純粹傾訴・僅收拍拍</span>
                    </span>
                  )}
                </footer>

                {/* Expandable Gentle Anonymous Reply Drawer */}
                {post.allowReply && post.drawerOpen && (
                  <div className="rounded-[16px] bg-light-surface-container-low p-3.5 lg:p-4 flex flex-col gap-3">
                    {replyCount > 0 && (
                      <div className="flex flex-col gap-2.5">
                        {post.replies.map((reply, idx) => (
                          <div key={`${post.id}-reply-${idx}`} className="flex items-start gap-2.5">
                            <HeartHandshake
                              className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                              「{reply}」
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => handleReplySubmit(post.id, e)}
                      className={`flex items-center gap-2 ${
                        replyCount > 0 ? 'pt-3 border-t border-light-outline-variant/25' : ''
                      }`}
                    >
                      <input
                        type="text"
                        value={draftValue}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        onKeyDown={(e) => handleReplyKeyDown(post.id, e)}
                        placeholder="留下一句溫柔的匿名鼓勵⋯"
                        aria-label="留下一句溫柔的匿名鼓勵"
                        className="flex-1 min-w-0 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/40 px-4 py-2 font-body text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                      />
                      <button
                        type="submit"
                        disabled={!draftValue.trim()}
                        className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-[12px] font-medium hover:bg-light-primary-container disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        送出
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      ) : (
        <div className="rounded-[24px] bg-light-surface-container-low p-10 text-center flex flex-col items-center gap-3">
          <MoonStar className="w-8 h-8 text-light-primary" aria-hidden="true" />
          <p className="font-title text-[16px] font-semibold text-light-on-surface">
            目前沒有符合的心事
          </p>
          <p className="font-body text-[13px] text-light-on-surface-variant">
            試試看其他關鍵字，或到匿名樹洞寫下你的想法
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {(activeFilter !== 'all' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  onSearchQueryChange('');
                }}
                className="rounded-full bg-light-surface-container-high text-light-on-surface px-4 py-2 font-label text-[12px] font-medium hover:bg-light-surface-container-highest transition-colors whitespace-nowrap"
              >
                顯示全部心事
              </button>
            )}
            <button
              type="button"
              onClick={onGoToTreeHole}
              className="rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-[12px] font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              前往匿名樹洞
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
