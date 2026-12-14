import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  BookOpen,
  Eye,
} from 'lucide-react';
import { FLASHCARD_CATEGORIES, FLASHCARDS } from '../data/chapter12Data';
import { FlashcardCategory } from '../types/study';
import { soundEngine } from '../utils/soundEffects';

interface FlashcardsViewProps {
  masteredIds: string[];
  onToggleMastered: (id: string, mastered: boolean) => void;
  onResetMastered: () => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  masteredIds,
  onToggleMastered,
  onResetMastered,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FlashcardCategory>('all');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const filteredCards = useMemo(() => {
    let list = FLASHCARDS.filter((card) =>
      selectedCategory === 'all' ? true : card.category === selectedCategory
    );
    if (onlyUnmastered) {
      list = list.filter((card) => !masteredIds.includes(card.id));
    }
    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      list = [...list].sort(
        (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
      );
    }
    return list;
  }, [selectedCategory, onlyUnmastered, masteredIds, shuffledOrder]);

  useEffect(() => {
    if (currentIndex >= filteredCards.length) {
      setCurrentIndex(0);
    }
    setIsFlipped(false);
  }, [filteredCards.length, selectedCategory, onlyUnmastered]);

  const activeCard = filteredCards[currentIndex] || null;
  const masteredCount = masteredIds.length;
  const totalCount = FLASHCARDS.length;
  const progressPct = Math.round((masteredCount / totalCount) * 100);

  const handleFlip = () => {
    soundEngine.playFlip();
    setIsFlipped((prev) => !prev);
  };

  const handlePrev = () => {
    if (filteredCards.length <= 1) return;
    soundEngine.playSelect();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleNext = () => {
    if (filteredCards.length <= 1) return;
    soundEngine.playSelect();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handleShuffle = () => {
    soundEngine.playSelect();
    const ids = FLASHCARDS.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleMarkMastered = (mastered: boolean) => {
    if (!activeCard) return;
    if (mastered) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playSelect();
    }
    onToggleMastered(activeCard.id, mastered);
    if (filteredCards.length > 1) {
      setTimeout(() => {
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
      }, 180);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      } else if (e.code === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-6">
      {/* Top Progress & Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 text-balance">
              第12章 豬肉安全衛生核心學習字卡
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              點擊卡片或按空白鍵翻面檢視重點解答，支援主題分類篩選與熟記狀態追蹤。
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-xs text-slate-500">學習熟記進度</div>
              <div className="text-lg font-semibold text-slate-900 tabular-nums">
                {masteredCount} / {totalCount} ({progressPct}%)
              </div>
            </div>
            <div className="w-28 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
              <div
                className="h-full bg-sky-600 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${masteredCount / totalCount})` }}
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Category Filter Tabs & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {FLASHCARD_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  setSelectedCategory(cat.id);
                  setCurrentIndex(0);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setOnlyUnmastered((v) => !v);
                setCurrentIndex(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyUnmastered
                  ? 'bg-sky-50 border-sky-300 text-sky-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              僅看未熟記 ({FLASHCARDS.length - masteredCount})
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              隨機洗牌
            </button>
            {masteredCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  onResetMastered();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置紀錄
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Area: Interactive 3D Card Stage + Deck Index */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Card Stage */}
        <div className="lg:col-span-8 space-y-4">
          {activeCard ? (
            <>
              <div className="perspective-1200">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleFlip}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFlip();
                  }}
                  aria-label="翻轉學習字卡"
                  className={`relative w-full min-h-[340px] sm:min-h-[370px] transition-transform duration-500 preserve-3d cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-2xl ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front Face */}
                  <div className="absolute inset-0 backface-hidden bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sky-700">{activeCard.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeCard.sectionRef}</span>
                      </div>
                      <span className="tabular-nums font-mono">
                        第 {currentIndex + 1} / {filteredCards.length} 張
                      </span>
                    </div>

                    <div className="my-auto py-6 text-center space-y-4">
                      <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 leading-snug text-balance max-w-2xl mx-auto">
                        {activeCard.frontTitle}
                      </h3>
                      <p className="text-sm text-slate-500">
                        提示：{activeCard.frontHint}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1.5 text-sky-700 font-medium">
                        <Eye className="w-3.5 h-3.5" />
                        點擊卡片查看答案與解析
                      </span>
                      <span>
                        狀態：{masteredIds.includes(activeCard.id) ? '已熟記' : '學習中'}
                      </span>
                    </div>
                  </div>

                  {/* Back Face */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-900 text-slate-50 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sky-300">{activeCard.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeCard.sectionRef}</span>
                      </div>
                      <span className="tabular-nums font-mono">解答面</span>
                    </div>

                    <div className="my-auto py-4 space-y-4 overflow-y-auto max-h-[220px]">
                      <div className="text-base sm:text-lg leading-relaxed whitespace-pre-line text-slate-50">
                        {activeCard.backAnswer}
                      </div>
                      <div className="pt-3 border-t border-slate-700/80 text-sm text-sky-200">
                        記憶關鍵：{activeCard.keyTakeaway}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-300 pt-4 border-t border-slate-800">
                      <span>點擊卡片可翻回題目面</span>
                      <span>快捷鍵：空白鍵翻面 / 左右鍵換卡</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一張
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    下一張
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkMastered(false)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !masteredIds.includes(activeCard.id)
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    標記需複習
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkMastered(true)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      masteredIds.includes(activeCard.id)
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-sky-600 text-white hover:bg-sky-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {masteredIds.includes(activeCard.id) ? '已熟記（下一張）' : '標記已熟記'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-semibold text-slate-900">
                太棒了！目前篩選範圍內的字卡皆已熟記
              </h3>
              <p className="text-sm text-slate-600">
                您可以取消「僅看未熟記」繼續複習全部字卡，或前往模擬測驗挑戰 30 題選擇與 5 題問答。
              </p>
              <button
                type="button"
                onClick={() => setOnlyUnmastered(false)}
                className="px-4 py-2 text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors cursor-pointer"
              >
                顯示全部字卡
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Deck Navigator */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              字卡目錄（{filteredCards.length} 張）
            </h3>
            <span className="text-xs text-slate-500">點擊快速切換</span>
          </div>
          <div className="max-h-[410px] overflow-y-auto divide-y divide-slate-100 pr-1">
            {filteredCards.map((card, idx) => {
              const isActive = idx === currentIndex;
              const isMastered = masteredIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playSelect();
                    setCurrentIndex(idx);
                    setIsFlipped(false);
                  }}
                  className={`w-full text-left py-2.5 px-3 rounded-lg transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                    isActive ? 'bg-sky-50 text-sky-900' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}. {card.categoryLabel}
                    </div>
                    <div className="text-sm font-medium truncate mt-0.5">{card.frontTitle}</div>
                  </div>
                  <span
                    className={`text-xs shrink-0 mt-0.5 font-medium ${
                      isMastered ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {isMastered ? '已熟記' : '待複習'}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
