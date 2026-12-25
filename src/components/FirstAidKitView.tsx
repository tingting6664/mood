import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Heart,
  Layers,
  Leaf,
  MessageSquare,
  RefreshCw,
  SquarePen,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { GROUNDING_STEPS, PROMPT_DECK, WOODFISH_PHRASES } from '@/src/data/islandData';

interface FirstAidKitViewProps {
  woodfishCount: number;
  onIncrementWoodfish: () => void;
  onResetWoodfish: () => void;
  onGoToTreeHole: () => void;
}

interface FloatTextItem {
  id: number;
  text: string;
  leftPercent: number;
}

export function FirstAidKitView({
  woodfishCount,
  onIncrementWoodfish,
  onResetWoodfish,
  onGoToTreeHole,
}: FirstAidKitViewProps) {
  const [promptIndex, setPromptIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const isDesktopInitial = typeof window !== 'undefined' && window.innerWidth >= 1024;
  const [woodfishOpen, setWoodfishOpen] = useState(isDesktopInitial);
  const [groundingOpen, setGroundingOpen] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [tapping, setTapping] = useState(false);
  const [floats, setFloats] = useState<FloatTextItem[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const floatIdRef = useRef(0);

  const currentCard = PROMPT_DECK[promptIndex];
  const checkedCount = GROUNDING_STEPS.filter((s) => checkedSteps[s.id]).length;
  const allGroundingDone = checkedCount === GROUNDING_STEPS.length;

  const playWoodfishTone = (forcePlay = false) => {
    if (!soundEnabled && !forcePlay) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Ignore Web Audio errors
    }
  };

  const handleCycleCard = () => {
    setPromptIndex((prev) => (prev + 1) % PROMPT_DECK.length);
    setSelectedOptionIndex(null);
    setShowResult(false);
    setShowHint(false);
  };

  const handleSelectOption = (index: number) => {
    setSelectedOptionIndex(index);
    setShowHint(false);
  };

  const handleAcknowledge = () => {
    if (selectedOptionIndex === null) {
      setShowHint(true);
      return;
    }
    setShowHint(false);
    setShowResult(true);
  };

  const handleTapWoodfish = () => {
    setTapping(true);
    window.setTimeout(() => setTapping(false), 110);
    onIncrementWoodfish();
    playWoodfishTone();

    const phrase = WOODFISH_PHRASES[Math.floor(Math.random() * WOODFISH_PHRASES.length)];
    const id = ++floatIdRef.current;
    const leftPercent = 50 + (Math.random() * 24 - 12);
    setFloats((prev) => [...prev, { id, text: phrase, leftPercent }]);
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playWoodfishTone(true);
    }
  };

  const handleToggleGroundingStep = (stepId: string) => {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const handleResetGrounding = () => {
    setCheckedSteps({});
  };

  const renderOptionIcon = (iconType: 'clock' | 'message' | 'wind') => {
    if (iconType === 'clock') return <Clock className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />;
    if (iconType === 'message') return <MessageSquare className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />;
    return <Wind className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />;
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-6 soft-enter">
      {/* Page Heading */}
      <section className="flex flex-col gap-1">
        <h1 className="font-headline text-[24px] lg:text-[28px] leading-[32px] lg:leading-[36px] font-bold tracking-[-0.25px] text-light-on-surface text-balance">
          解憂急救包
        </h1>
        <p className="font-body text-[13px] lg:text-[14px] text-light-on-surface-variant text-pretty">
          用溫和的心理引導打破內耗迴圈，換個角度，讓情緒更平穩。
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
        {/* Featured Tool: Message Interpretation Card */}
        <article className="lg:col-span-7 w-full rounded-[24px] bg-light-surface-container-lowest p-5 lg:p-6 shadow-sm border border-light-outline-variant/40 flex flex-col gap-4 lg:gap-5">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                訊息解讀卡牌
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCycleCard}
              className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant/50 px-3.5 py-1.5 font-label text-[12px] font-medium hover:bg-light-surface-container transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>換一張</span>
            </button>
          </header>

          {!showResult ? (
            <div className="flex flex-col gap-4">
              {/* Thought Bubble */}
              <div className="rounded-[20px] bg-light-surface-container p-5 lg:p-6 flex flex-col gap-1.5 items-center text-center">
                <span className="font-label text-[12px] font-medium text-light-primary">
                  當腦袋出現這個想法時⋯
                </span>
                <p className="font-headline text-[20px] lg:text-[22px] leading-[30px] font-semibold text-light-on-surface text-balance">
                  {currentCard.prompt}
                </p>
              </div>

              {/* Reframing Options */}
              <div className="flex flex-col gap-2.5">
                <span className="font-label text-[12px] lg:text-[13px] font-medium text-light-on-surface-variant">
                  也可能是⋯（點選一個讓你安心的可能）
                </span>
                {currentCard.options.map((opt, idx) => {
                  const isSelected = selectedOptionIndex === idx;
                  return (
                    <button
                      key={`${currentCard.id}-opt-${idx}`}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left rounded-[16px] p-3.5 lg:p-4 border flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        isSelected
                          ? 'bg-light-surface-container-high border-light-primary ring-1 ring-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant/30 hover:bg-light-surface-container'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {renderOptionIcon(opt.icon)}
                        <span className="font-body text-[14px] text-light-on-surface">
                          {opt.label}
                        </span>
                      </span>
                      {isSelected ? (
                        <CheckCircle2
                          className="w-5 h-5 text-light-primary shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="w-5 h-5 text-light-on-surface-variant shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {showHint && (
                <p
                  role="status"
                  className="rounded-[12px] bg-light-secondary-container/70 text-light-on-secondary-container px-4 py-2 text-center font-label text-[12px] font-medium"
                >
                  先選一個最讓你安心的想法吧！
                </p>
              )}

              <button
                type="button"
                onClick={handleAcknowledge}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 min-h-[48px] font-label text-[14px] lg:text-[15px] font-semibold transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-[0.99] whitespace-nowrap"
              >
                <Heart className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                <span>我知道了，心安一點了</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 soft-enter">
              <div className="rounded-[20px] bg-light-secondary-container/55 border border-light-outline-variant/30 p-6 flex flex-col items-center text-center gap-2.5">
                <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                  <Leaf className="w-6 h-6" aria-hidden="true" />
                </div>
                <span className="font-label text-[12px] font-medium text-light-primary">
                  安心回饋結果
                </span>
                <p className="font-headline text-[19px] lg:text-[21px] leading-[29px] font-semibold text-light-on-surface text-balance">
                  {currentCard.affirmations[selectedOptionIndex ?? 0]}
                </p>
                <p className="font-body text-[13px] text-light-on-surface-variant text-pretty">
                  你選擇的安心想法：「{currentCard.options[selectedOptionIndex ?? 0]?.label}」
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCycleCard}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 min-h-[46px] font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                >
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>再抽一張卡牌</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToTreeHole}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-high text-light-on-surface px-6 py-3.5 min-h-[46px] font-label text-[14px] font-medium hover:bg-light-surface-container-highest transition-colors whitespace-nowrap"
                >
                  <SquarePen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>去匿名樹洞寫下心情</span>
                </button>
              </div>
            </div>
          )}
        </article>

        {/* Right Column: Other Relief Exercises */}
        <section className="lg:col-span-5 flex flex-col gap-3.5">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            更多舒緩練習
          </h2>

          {/* Electronic Wooden Fish */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              aria-expanded={woodfishOpen}
              onClick={() => setWoodfishOpen((prev) => !prev)}
              className="w-full text-left rounded-[20px] bg-light-surface-container-low p-4 border border-light-outline-variant/30 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                    電子木魚：分組降壓
                  </h3>
                  <span className="font-label text-[11px] font-medium text-light-secondary">
                    · 點一點
                  </span>
                </div>
                <p className="font-body text-[12px] lg:text-[13px] text-light-on-surface-variant text-pretty">
                  老師喊自由分組了嗎？點一下木魚，把焦慮敲散、好運＋1。
                </p>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-light-primary shrink-0 transition-transform duration-150 ${
                  woodfishOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {woodfishOpen && (
              <div className="rounded-[24px] bg-light-surface-container-lowest p-5 border border-light-outline-variant/40 shadow-sm flex flex-col items-center gap-4 text-center soft-enter">
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="w-9" aria-hidden="true" />
                  <p className="font-title text-[16px] font-semibold text-light-on-surface">
                    平靜值：
                    <span className="font-mono font-bold text-light-primary tabular-nums">
                      {woodfishCount}
                    </span>
                  </p>
                  <button
                    type="button"
                    aria-pressed={soundEnabled}
                    aria-label={
                      soundEnabled ? '切換木魚音效（目前開啟）' : '切換木魚音效（目前靜音）'
                    }
                    title={soundEnabled ? '關閉木魚音效' : '開啟木魚音效'}
                    onClick={handleToggleSound}
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      soundEnabled
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Tap Area */}
                <div className="relative flex flex-col items-center justify-center pt-6 pb-2 w-full">
                  <div
                    className="pointer-events-none absolute top-0 left-0 right-0 h-10 overflow-visible"
                    aria-hidden="true"
                  >
                    {floats.map((f) => (
                      <span
                        key={f.id}
                        className="woodfish-float-text absolute font-label text-[13px] font-bold text-light-primary select-none whitespace-nowrap"
                        style={{ left: `${f.leftPercent}%`, top: '10px' }}
                      >
                        {f.text}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleTapWoodfish}
                    aria-label="敲一下電子木魚"
                    className={`w-32 h-32 rounded-full bg-light-surface-container-low border-2 border-light-primary/30 shadow-sm flex items-center justify-center transition-transform duration-100 ease-out hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary select-none ${
                      tapping ? 'scale-90' : 'scale-100'
                    }`}
                  >
                    <svg
                      viewBox="0 0 120 120"
                      className="w-20 h-20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M22 66C22 44 40 28 63 28C86 28 100 43 100 63C100 82 84 94 61 94C38 94 22 83 22 66Z"
                        fill="#403F7D"
                      />
                      <path
                        d="M26 65C26 46 42 33 63 33C82 33 95 45 95 62C95 78 81 88 61 88C41 88 26 79 26 65Z"
                        fill="#EDE8F5"
                      />
                      <path
                        d="M44 62C56 60 72 60 88 63"
                        stroke="#2B2A5A"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <circle cx="88" cy="63" r="5" fill="#2B2A5A" />
                      <circle cx="46" cy="49" r="3.5" fill="#403F7D" />
                      <path
                        d="M84 22L97 34"
                        stroke="#2B2A5A"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="82"
                        cy="20"
                        r="5.5"
                        fill="#E8B4B8"
                        stroke="#2B2A5A"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </button>
                </div>

                {woodfishCount >= 10 && (
                  <p className="rounded-[12px] bg-light-secondary-container/70 text-light-on-secondary-container px-4 py-2.5 font-body text-[12px] lg:text-[13px] text-pretty">
                    已經敲散不少焦慮了，深吸一口氣，你會遇見好組員的！
                  </p>
                )}

                <button
                  type="button"
                  onClick={onResetWoodfish}
                  className="font-label text-[12px] text-light-on-surface-variant hover:text-light-primary underline underline-offset-4 transition-colors"
                >
                  歸零重敲
                </button>
              </div>
            )}
          </div>

          {/* Grounding Checklist */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              aria-expanded={groundingOpen}
              onClick={() => setGroundingOpen((prev) => !prev)}
              className="w-full text-left rounded-[20px] bg-light-surface-container-low p-4 border border-light-outline-variant/30 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                    聚會後停止反芻思考
                  </h3>
                  <span className="font-label text-[11px] font-medium text-light-on-surface-variant tabular-nums">
                    · 5 分鐘
                  </span>
                </div>
                <p className="font-body text-[12px] lg:text-[13px] text-light-on-surface-variant text-pretty">
                  把聚會對話輕輕關機，把注意力帶回平靜的此刻。
                </p>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-light-primary shrink-0 transition-transform duration-150 ${
                  groundingOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {groundingOpen && (
              <div className="rounded-[24px] bg-light-surface-container-lowest p-5 border border-light-outline-variant/40 shadow-sm flex flex-col gap-2.5 soft-enter">
                <div className="flex items-center justify-between gap-2 pb-1">
                  <span className="font-label text-[12px] font-medium text-light-primary">
                    把注意力帶回此刻的 3 個小步驟
                  </span>
                  <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                    {checkedCount} / {GROUNDING_STEPS.length}
                  </span>
                </div>

                {GROUNDING_STEPS.map((step) => {
                  const isChecked = Boolean(checkedSteps[step.id]);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => handleToggleGroundingStep(step.id)}
                      className="w-full text-left flex items-start gap-2.5 rounded-[12px] p-2 hover:bg-light-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      {isChecked ? (
                        <CheckCircle2
                          className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="w-5 h-5 text-light-on-surface-variant shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`font-body text-[13px] leading-[20px] transition-colors ${
                          isChecked
                            ? 'text-light-on-surface-variant line-through'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {step.text}
                      </span>
                    </button>
                  );
                })}

                {allGroundingDone && (
                  <div className="mt-2 rounded-[16px] bg-light-surface-container-low border border-light-outline-variant/30 p-4 flex flex-col gap-2.5 soft-enter">
                    <p className="font-body text-[13px] text-light-on-surface text-pretty">
                      辛苦了，你已經把注意力溫柔地帶回此刻了。現在感覺怎麼樣？
                    </p>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={onGoToTreeHole}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2.5 font-label text-[12px] font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap"
                      >
                        <SquarePen className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>去匿名樹洞記下此刻</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetGrounding}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-light-surface-container-high text-light-on-surface px-4 py-2.5 font-label text-[12px] font-medium hover:bg-light-surface-container-highest transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>再練習一次</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
