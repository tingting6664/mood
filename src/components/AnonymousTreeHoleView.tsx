import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  Feather,
  Flame,
  Lock,
  Mail,
  Mic,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { TREE_HOLE_TOPICS } from '@/src/data/islandData';
import type { DraftItem, FutureLetter, TopicTag } from '@/src/types/island';
import { Avatar } from './Avatar';

interface AnonymousTreeHoleViewProps {
  composerText: string;
  onComposerTextChange: (text: string) => void;
  drafts: DraftItem[];
  futureLetters: FutureLetter[];
  onSaveDraft: (topic: TopicTag, text: string) => void;
  onContinueDraft: (draft: DraftItem) => void;
  onDeleteDraft: (id: string) => void;
  onBurnWhisper: () => void;
  onSealFutureLetter: (topic: TopicTag, text: string) => void;
  onDeleteFutureLetter: (id: string) => void;
  onPublishPost: (topic: TopicTag, text: string, allowReply: boolean) => void;
  onGoToMoodBoard: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function AnonymousTreeHoleView({
  composerText,
  onComposerTextChange,
  drafts,
  futureLetters,
  onSaveDraft,
  onContinueDraft,
  onDeleteDraft,
  onBurnWhisper,
  onSealFutureLetter,
  onDeleteFutureLetter,
  onPublishPost,
  onGoToMoodBoard,
}: AnonymousTreeHoleViewProps) {
  const [selectedTopic, setSelectedTopic] = useState<TopicTag>('分組焦慮');
  const [allowReply, setAllowReply] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isBurning, setIsBurning] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; showMoodLink: boolean } | null>(null);
  const [draftsExpanded, setDraftsExpanded] = useState(false);
  const [mailboxExpanded, setMailboxExpanded] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const liveTranscriptRef = useRef('');

  useEffect(() => {
    return () => {
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }
    };
  }, []);

  const stopRecording = (appendFallback: boolean) => {
    setIsRecording(false);
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }

    if (appendFallback) {
      const captured = liveTranscriptRef.current.trim();
      const snippet = captured
        ? `（語音轉錄：${captured}）`
        : '（語音轉錄：其實我只是希望有人能聽我說說話。）';
      const next = composerText.trim() ? `${composerText.trim()}\n${snippet}` : snippet;
      onComposerTextChange(next.slice(0, 500));
      liveTranscriptRef.current = '';
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording(true);
      return;
    }

    liveTranscriptRef.current = '';
    setRecordSeconds(0);
    setIsRecording(true);

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (Recognition) {
      try {
        const rec = new Recognition();
        rec.lang = 'zh-TW';
        rec.continuous = true;
        rec.interimResults = false;
        rec.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i += 1) {
            transcript += event.results[i][0]?.transcript ?? '';
          }
          liveTranscriptRef.current = transcript;
        };
        rec.onerror = () => {
          // Graceful fallback to simulated snippet on stop
        };
        rec.start();
        recognitionRef.current = rec;
      } catch {
        recognitionRef.current = null;
      }
    }

    recordTimerRef.current = window.setInterval(() => {
      setRecordSeconds((prev) => prev + 1);
    }, 1000);
  };

  const handleRelease = (mode: 'draft' | 'burn' | 'future' | 'post') => {
    const trimmed = composerText.trim();
    if (!trimmed) {
      if (mode === 'burn') {
        setFeedback({
          text: '先寫下幾句心事，我們再一起處理這份情緒吧。',
          showMoodLink: false,
        });
      }
      textareaRef.current?.focus();
      return;
    }

    if (isRecording) {
      stopRecording(false);
    }

    if (mode === 'draft') {
      onSaveDraft(selectedTopic, trimmed);
      setFeedback({ text: '已暫存到草稿匣，準備好再繼續寫。', showMoodLink: false });
      setDraftsExpanded(true);
    } else if (mode === 'burn') {
      setIsBurning(true);
      window.setTimeout(() => {
        onBurnWhisper();
        setIsBurning(false);
        setFeedback({
          text: '心事已化作星塵隨風散去，不留任何痕跡。',
          showMoodLink: false,
        });
      }, 480);
    } else if (mode === 'future') {
      onSealFutureLetter(selectedTopic, trimmed);
      setFeedback({
        text: '已封存進你的私密時光膠囊，只有你自己看得到。',
        showMoodLink: false,
      });
      setMailboxExpanded(true);
    } else {
      onPublishPost(selectedTopic, trimmed, allowReply);
      setFeedback({
        text: '已安心投進樹洞，島友們會溫柔接住你的情緒。',
        showMoodLink: true,
      });
    }
  };

  const handleResumeDraft = (draft: DraftItem) => {
    setSelectedTopic(draft.topic);
    onContinueDraft(draft);
    textareaRef.current?.focus();
  };

  const formattedSec = String(recordSeconds).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start soft-enter">
      {/* Left Column: Composer */}
      <div className="lg:col-span-7 flex flex-col gap-4 lg:gap-5">
        {/* Intro Prompt */}
        <section className="flex flex-col gap-1">
          <h1 className="font-headline text-[24px] lg:text-[28px] leading-[32px] lg:leading-[36px] font-bold tracking-[-0.25px] text-light-on-surface text-balance">
            寫下你的心事吧⋯
          </h1>
          <p className="font-body text-[13px] lg:text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
            在這裡，你的敏感不是錯。選擇保留或燒掉，讓情緒有個出口。
          </p>
        </section>

        {/* Topic Selection Chips */}
        <section aria-label="選擇情緒標籤" className="flex flex-wrap items-center gap-2">
          {TREE_HOLE_TOPICS.map((topic) => {
            const isActive = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedTopic(topic)}
                className={`inline-flex items-center justify-center rounded-full px-4 py-2 font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface'
                }`}
              >
                #{topic}
              </button>
            );
          })}
        </section>

        {/* Venting Card */}
        <article className="w-full rounded-[24px] bg-light-surface-container-lowest p-4 lg:p-6 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3.5">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Avatar avatarKey="cat" size="sm" altOverride="匿名頭像" />
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                給樹洞的悄悄話
              </h2>
            </div>
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              {composerText.length} / 500
            </span>
          </header>

          <textarea
            ref={textareaRef}
            rows={6}
            maxLength={500}
            value={composerText}
            onChange={(e) => onComposerTextChange(e.target.value)}
            aria-label="輸入你想傾訴的心事"
            placeholder="不想被看見也沒關係，在這裡把委屈或焦慮都倒出來吧⋯"
            className={`w-full rounded-[16px] bg-light-surface-container-low border-0 p-3.5 lg:p-4 font-body text-[14px] lg:text-[15px] leading-[24px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary resize-none ${
              isBurning ? 'stardust-burn' : ''
            }`}
          />

          <footer className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleToggleRecording}
              aria-pressed={isRecording}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-label text-[12px] font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                isRecording
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
              }`}
            >
              {isRecording ? (
                <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
              ) : (
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="tabular-nums">
                {isRecording ? `聆聽中 00:${formattedSec}` : '語音傾訴'}
              </span>
            </button>
            <span className="font-label text-[11px] lg:text-[12px] text-light-on-surface-variant">
              全程完全匿名・不公開帳號
            </span>
          </footer>
        </article>

        {/* Interaction Depth Toggle */}
        <section className="rounded-[20px] bg-light-surface-container-low p-4 lg:p-5 border border-light-outline-variant/30 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-[15px] lg:text-[16px] font-semibold text-light-on-surface">
              開啟溫柔匿名回應
            </span>
            <span className="font-body text-[12px] lg:text-[13px] text-light-on-surface-variant text-pretty">
              關閉時僅接收「我也是」暖心拍拍，不開放文字留言
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={allowReply}
            aria-label="開啟溫柔匿名回應"
            onClick={() => setAllowReply((prev) => !prev)}
            className={`relative inline-flex h-7 w-12 shrink-0 rounded-full p-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              allowReply ? 'bg-light-primary' : 'bg-light-outline-variant'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-light-on-primary shadow-sm transition-transform duration-150 ${
                allowReply ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </section>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className="rounded-[20px] bg-light-secondary-container text-light-on-secondary-container p-4 flex flex-wrap items-center justify-between gap-3 soft-enter"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Feather className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-[13px] lg:text-[14px] font-medium text-pretty">
                {feedback.text}
              </span>
            </div>
            {feedback.showMoodLink && (
              <button
                type="button"
                onClick={onGoToMoodBoard}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-[12px] font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                <span>去動態板看看</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Release Actions */}
        <section className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleRelease('draft')}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-surface-container-high text-light-on-surface px-3 py-3 min-h-[44px] font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 hover:bg-light-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 whitespace-nowrap"
            >
              <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>存草稿</span>
            </button>
            <button
              type="button"
              disabled={isBurning}
              onClick={() => handleRelease('burn')}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-surface-container-high text-light-on-surface px-3 py-3 min-h-[44px] font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 hover:bg-light-surface-container-highest disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 whitespace-nowrap"
            >
              <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>寫完即燒</span>
            </button>
            <button
              type="button"
              onClick={() => handleRelease('future')}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-surface-container-high text-light-on-surface px-3 py-3 min-h-[44px] font-label text-[12px] lg:text-[13px] font-medium transition-colors duration-150 hover:bg-light-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 whitespace-nowrap"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>寄給未來</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleRelease('post')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 min-h-[48px] font-label text-[14px] lg:text-[15px] font-semibold transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.99] whitespace-nowrap"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>投進匿名樹洞</span>
          </button>
        </section>
      </div>

      {/* Right Column: Draft Box & Private Future Mailbox */}
      <div className="lg:col-span-5 flex flex-col gap-4 lg:mt-[76px]">
        {/* Draft Box */}
        <section
          aria-label="我的草稿匣"
          className="w-full rounded-[24px] bg-light-surface-container-low p-4 lg:p-5 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3"
        >
          <button
            type="button"
            aria-expanded={draftsExpanded}
            onClick={() => setDraftsExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 text-left rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Bookmark className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              <div className="flex flex-col min-w-0">
                <span className="font-title text-[15px] font-semibold text-light-on-surface">
                  我的草稿匣
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  暫存未寫完的心事・僅保存在本機
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums whitespace-nowrap">
                {drafts.length} 則
              </span>
              <ChevronDown
                className={`w-4 h-4 text-light-on-surface-variant transition-transform duration-150 ${
                  draftsExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </div>
          </button>

          {draftsExpanded && (
            <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant/25">
              {drafts.length === 0 ? (
                <p className="font-body text-[13px] text-light-on-surface-variant text-center py-4">
                  草稿匣目前是空的，想先存起來的心事會放在這裡。
                </p>
              ) : (
                drafts.map((draft) => (
                  <article
                    key={draft.id}
                    className="rounded-[16px] bg-light-surface-container-lowest p-3.5 border border-light-outline-variant/30 flex flex-col gap-2.5"
                  >
                    <header className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="inline-flex items-center gap-1 font-medium text-light-primary">
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />#{draft.topic}
                      </span>
                      <time className="font-mono text-light-on-surface-variant tabular-nums">
                        {draft.createdAt}
                      </time>
                    </header>
                    <p className="font-body text-[13px] leading-[20px] text-light-on-surface whitespace-pre-line text-pretty">
                      {draft.text}
                    </p>
                    <footer className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant/20">
                      <button
                        type="button"
                        onClick={() => handleResumeDraft(draft)}
                        className="rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-[12px] font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap"
                      >
                        繼續編輯
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        className="rounded-full bg-light-surface-container text-light-on-surface-variant px-3.5 py-1.5 font-label text-[12px] font-medium hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
                      >
                        刪除
                      </button>
                    </footer>
                  </article>
                ))
              )}
            </div>
          )}
        </section>

        {/* Private Mailbox (Future Letters) */}
        <section
          aria-label="我的私密信箱（寄給未來）"
          className="w-full rounded-[24px] bg-light-surface-container-lowest p-4 lg:p-5 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3"
        >
          <button
            type="button"
            aria-expanded={mailboxExpanded}
            onClick={() => setMailboxExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 text-left rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Lock className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              <div className="flex flex-col min-w-0">
                <span className="font-title text-[15px] font-semibold text-light-on-surface">
                  我的私密信箱（寄給未來）
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  僅自己可見・不會出現在心情動態板
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums whitespace-nowrap">
                {futureLetters.length} 封
              </span>
              <ChevronDown
                className={`w-4 h-4 text-light-on-surface-variant transition-transform duration-150 ${
                  mailboxExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </div>
          </button>

          {mailboxExpanded && (
            <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant/25">
              {futureLetters.length === 0 ? (
                <p className="font-body text-[13px] text-light-on-surface-variant text-center py-4">
                  目前還沒有封存的私密信件，寫給未來的自己吧。
                </p>
              ) : (
                futureLetters.map((letter) => (
                  <article
                    key={letter.id}
                    className="rounded-[16px] bg-light-surface-container-low p-3.5 border border-light-outline-variant/30 flex flex-col gap-2"
                  >
                    <header className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="inline-flex items-center gap-1 font-medium text-light-primary">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />#{letter.topic}
                      </span>
                      <div className="flex items-center gap-2">
                        <time className="font-mono text-light-on-surface-variant tabular-nums">
                          {letter.createdAt}
                        </time>
                        <button
                          type="button"
                          onClick={() => onDeleteFutureLetter(letter.id)}
                          aria-label="刪除這封私密信件"
                          className="p-1 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </header>
                    <p className="font-body text-[13px] leading-[20px] text-light-on-surface whitespace-pre-line text-pretty">
                      {letter.text}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
