import type { ReactNode } from 'react';
import { Leaf, MessageSquareHeart, MoonStar, Search, SquarePen } from 'lucide-react';
import type { TabId } from '@/src/types/island';

interface AppShellProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onSearchClick: () => void;
  isSearchActive: boolean;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof MessageSquareHeart }> = [
  { id: 'mood-board', label: '心情動態', icon: MessageSquareHeart },
  { id: 'tree-hole', label: '匿名樹洞', icon: SquarePen },
  { id: 'first-aid', label: '解憂急救包', icon: Leaf },
];

export function AppShell({
  activeTab,
  onSelectTab,
  onSearchClick,
  isSearchActive,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/40">
        <div className="w-full max-w-6xl mx-auto px-5 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('mood-board')}
            className="flex items-center gap-2.5 text-left rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0"
          >
            <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <MoonStar className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="flex flex-col lg:block">
              <span className="font-headline text-[16px] lg:text-[18px] leading-tight font-semibold text-light-on-surface whitespace-nowrap">
                島嶼相談所
              </span>
              <span className="lg:hidden font-label text-[11px] leading-tight text-light-on-surface-variant whitespace-nowrap">
                在這座島上，你並不孤單
              </span>
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Tabs */}
          <nav
            aria-label="桌面主要導覽"
            className="hidden lg:flex items-center gap-2 bg-light-surface-container-low p-1 rounded-full border border-light-outline-variant/30"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-full font-label text-[14px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search Action */}
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="搜尋心事"
            aria-expanded={activeTab === 'mood-board' ? isSearchActive : undefined}
            className={`inline-flex items-center justify-center w-10 h-10 lg:w-auto lg:h-10 lg:px-4 lg:gap-2 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 ${
              activeTab === 'mood-board' && isSearchActive
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high'
            }`}
          >
            <Search className="w-[18px] h-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
            <span className="hidden lg:inline font-label text-[13px] font-medium">搜尋心事</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 lg:px-8 py-4 lg:py-8 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden lg:block border-t border-light-outline-variant/30 mt-auto">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between text-[12px] text-light-on-surface-variant">
          <span>島嶼相談所 · 在這座島上，你並不孤單</span>
          <span>所有心事、草稿與私密信件皆僅保存在你的本機瀏覽器中</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="主要導覽"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant/40 px-4 py-1.5"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[44px] rounded-[16px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-surface-container text-light-primary font-semibold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low font-medium'
                }`}
              >
                <Icon
                  className="w-[19px] h-[19px]"
                  strokeWidth={isActive ? 2.2 : 1.9}
                  aria-hidden="true"
                />
                <span className="font-label text-[11px] leading-[14px] tracking-[0.2px] whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
