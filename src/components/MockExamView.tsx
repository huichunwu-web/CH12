import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  FileText,
  RotateCcw,
  Award,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ESSAY_QUESTIONS, MCQ_QUESTIONS } from '../data/chapter12Data';
import { soundEngine } from '../utils/soundEffects';

export type ExamMode = 'practice' | 'exam';

interface MockExamViewProps {
  examMode: ExamMode;
  onChangeMode: (mode: ExamMode) => void;
  mcqAnswers: Record<number, number>;
  onSelectMcq: (questionId: number, optionIndex: number) => void;
  essayAnswers: Record<number, string>;
  onChangeEssay: (questionId: number, text: string) => void;
  essayManualScores: Record<number, number>;
  onChangeEssayScore: (questionId: number, score: number) => void;
  examSubmitted: boolean;
  onSubmitExam: () => void;
  onResetExam: () => void;
  onOpenPdfModal: () => void;
}

export function evaluateEssayAutoScore(questionId: number, text: string): {
  suggestedScore: number;
  matchedIndices: number[];
} {
  const q = ESSAY_QUESTIONS.find((item) => item.id === questionId);
  if (!q || !text.trim()) return { suggestedScore: 0, matchedIndices: [] };
  const normalized = text.replace(/\s+/g, '');
  let total = 0;
  const matchedIndices: number[] = [];

  q.rubricItems.forEach((rubric, idx) => {
    const regex = new RegExp(rubric.keyword, 'i');
    if (regex.test(normalized)) {
      total += rubric.points;
      matchedIndices.push(idx);
    }
  });

  return {
    suggestedScore: Math.min(q.maxPoints, total),
    matchedIndices,
  };
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  examMode,
  onChangeMode,
  mcqAnswers,
  onSelectMcq,
  essayAnswers,
  onChangeEssay,
  essayManualScores,
  onChangeEssayScore,
  examSubmitted,
  onSubmitExam,
  onResetExam,
  onOpenPdfModal,
}) => {
  const [activePart, setActivePart] = useState<'mcq' | 'essay'>('mcq');
  const [activeMcqIndex, setActiveMcqIndex] = useState<number>(0);
  const [essayCheckedIds, setEssayCheckedIds] = useState<number[]>([]);
  const [showWrongOnly, setShowWrongOnly] = useState<boolean>(false);

  const mcqAnsweredCount = Object.keys(mcqAnswers).length;
  const essayAnsweredCount = ESSAY_QUESTIONS.filter(
    (q) => (essayAnswers[q.id] || '').trim().length > 0
  ).length;

  const mcqStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    MCQ_QUESTIONS.forEach((q) => {
      const chosen = mcqAnswers[q.id];
      if (chosen !== undefined) {
        if (chosen === q.correctIndex) correct++;
        else wrong++;
      }
    });
    return {
      correct,
      wrong,
      score: correct * 2,
      maxScore: MCQ_QUESTIONS.length * 2,
    };
  }, [mcqAnswers]);

  const essayStats = useMemo(() => {
    let total = 0;
    ESSAY_QUESTIONS.forEach((q) => {
      if (essayManualScores[q.id] !== undefined) {
        total += essayManualScores[q.id];
      } else {
        total += evaluateEssayAutoScore(q.id, essayAnswers[q.id] || '').suggestedScore;
      }
    });
    return {
      score: total,
      maxScore: ESSAY_QUESTIONS.reduce((acc, q) => acc + q.maxPoints, 0),
    };
  }, [essayAnswers, essayManualScores]);

  const totalScore = mcqStats.score + essayStats.score;
  const showResults = examSubmitted || examMode === 'practice';

  const displayedMcqs = useMemo(() => {
    if (showWrongOnly && showResults) {
      return MCQ_QUESTIONS.filter((q) => {
        const chosen = mcqAnswers[q.id];
        return chosen !== undefined && chosen !== q.correctIndex;
      });
    }
    return MCQ_QUESTIONS;
  }, [showWrongOnly, showResults, mcqAnswers]);

  const currentMcq = displayedMcqs[activeMcqIndex] || displayedMcqs[0] || null;

  const handleOptionClick = (questionId: number, optionIdx: number, correctIdx: number) => {
    if (examMode === 'exam' && examSubmitted) return;
    if (examMode === 'practice' && mcqAnswers[questionId] !== undefined) return;

    onSelectMcq(questionId, optionIdx);

    if (examMode === 'practice') {
      if (optionIdx === correctIdx) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playIncorrect();
      }
    } else {
      soundEngine.playSelect();
    }
  };

  const handleCheckEssay = (questionId: number) => {
    const res = evaluateEssayAutoScore(questionId, essayAnswers[questionId] || '');
    if (essayManualScores[questionId] === undefined) {
      onChangeEssayScore(questionId, res.suggestedScore);
    }
    if (!essayCheckedIds.includes(questionId)) {
      setEssayCheckedIds((prev) => [...prev, questionId]);
    }
    if (res.suggestedScore >= 4) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playSelect();
    }
  };

  const handleSubmitFullExam = () => {
    // Auto-populate essay suggested scores for any essay without manual score
    ESSAY_QUESTIONS.forEach((q) => {
      if (essayManualScores[q.id] === undefined) {
        const res = evaluateEssayAutoScore(q.id, essayAnswers[q.id] || '');
        onChangeEssayScore(q.id, res.suggestedScore);
      }
    });
    soundEngine.playComplete();
    onSubmitExam();
  };

  return (
    <div className="space-y-6">
      {/* Top Exam Control & Score Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              模擬測驗：選擇題 30 題 ＋ 問答題 5 題（滿分 100 分）
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              選擇題每題 2 分（共 60 分），問答題每題 8 分（共 40 分）。可切換即時練習或模擬考模式。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  onChangeMode('practice');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  examMode === 'practice'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                練習模式（即時音效與解析）
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  onChangeMode('exam');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  examMode === 'exam'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                模擬考模式（統一交卷）
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setEssayCheckedIds([]);
                setShowWrongOnly(false);
                setActiveMcqIndex(0);
                onResetExam();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重新作答
            </button>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Live Progress & Section Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setActivePart('mcq');
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePart === 'mcq'
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              第一部分：選擇題 ({mcqAnsweredCount}/30)
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setActivePart('essay');
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePart === 'essay'
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              第二部分：問答題 ({essayAnsweredCount}/5)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
            {(examSubmitted || examMode === 'practice') && (
              <div className="flex items-center gap-3 text-slate-700">
                <span>
                  選擇題：<strong className="text-slate-900">{mcqStats.score}</strong> / 60
                </span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span>
                  問答題：<strong className="text-slate-900">{essayStats.score}</strong> / 40
                </span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span className="font-semibold text-sky-700">
                  目前總分：{totalScore} / 100
                </span>
              </div>
            )}

            {examMode === 'exam' && !examSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitFullExam}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                交卷並計算總分
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  onOpenPdfModal();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                輸出測驗報告 PDF
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Exam Submitted Summary Banner */}
      {examMode === 'exam' && examSubmitted && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Award className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-emerald-950">
                模擬測驗已交卷完成！總成績：{totalScore} 分（滿分 100 分）
              </h3>
              <p className="text-sm text-emerald-900 mt-0.5">
                選擇題答對 {mcqStats.correct} 題、答錯 {mcqStats.wrong} 題（得 {mcqStats.score} 分）；問答題系統依關鍵字初步採計 {essayStats.score} 分，您可至問答題區微調自評分數後輸出 PDF 報告。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PART 1: 30 MCQs */}
      {activePart === 'mcq' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Question Stage */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            {currentMcq ? (
              <>
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sky-700 tabular-nums">
                      第 {currentMcq.id} 題 / 共 30 題
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentMcq.sectionRef}</span>
                  </div>
                  <span className="tabular-nums">配分：2 分</span>
                </div>

                <h3 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
                  {currentMcq.question}
                </h3>

                <div className="space-y-3">
                  {currentMcq.options.map((optText, idx) => {
                    const chosen = mcqAnswers[currentMcq.id];
                    const isSelected = chosen === idx;
                    const isCorrectOpt = idx === currentMcq.correctIndex;
                    const revealAnswer =
                      (examMode === 'practice' && chosen !== undefined) ||
                      (examMode === 'exam' && examSubmitted);

                    let btnStyle =
                      'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300';
                    if (revealAnswer) {
                      if (isCorrectOpt) {
                        btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      } else if (isSelected && !isCorrectOpt) {
                        btnStyle = 'border-red-400 bg-red-50 text-red-950';
                      } else {
                        btnStyle = 'border-slate-200 bg-slate-50/50 text-slate-500';
                      }
                    } else if (isSelected) {
                      btnStyle = 'border-sky-600 bg-sky-50 text-sky-950';
                    }

                    const optionLetters = ['A', 'B', 'C', 'D'];

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleOptionClick(currentMcq.id, idx, currentMcq.correctIndex)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${btnStyle}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-md border border-current/25 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                            {optionLetters[idx]}
                          </span>
                          <span className="text-sm sm:text-base leading-relaxed">{optText}</span>
                        </div>

                        {revealAnswer && isCorrectOpt && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 mt-1">
                            <CheckCircle2 className="w-4 h-4" />
                            正確答案
                          </span>
                        )}
                        {revealAnswer && isSelected && !isCorrectOpt && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0 mt-1">
                            <XCircle className="w-4 h-4" />
                            你的選擇
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Block */}
                {((examMode === 'practice' && mcqAnswers[currentMcq.id] !== undefined) ||
                  (examMode === 'exam' && examSubmitted)) && (
                  <div
                    className={`rounded-xl p-4 border text-sm leading-relaxed ${
                      mcqAnswers[currentMcq.id] === currentMcq.correctIndex
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/70 border-amber-200 text-slate-900'
                    }`}
                  >
                    <div className="font-semibold flex items-center gap-1.5 mb-1">
                      {mcqAnswers[currentMcq.id] === currentMcq.correctIndex ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>答對了！教材解析：</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-amber-700" />
                          <span>
                            {mcqAnswers[currentMcq.id] === undefined
                              ? '未作答 — 正確解析：'
                              : '答錯了 — 教材解析：'}
                          </span>
                        </>
                      )}
                    </div>
                    <p>{currentMcq.explanation}</p>
                  </div>
                )}

                {/* Prev / Next Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={activeMcqIndex === 0}
                    onClick={() => {
                      soundEngine.playSelect();
                      setActiveMcqIndex((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一題
                  </button>

                  {activeMcqIndex < displayedMcqs.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playSelect();
                        setActiveMcqIndex((i) => Math.min(displayedMcqs.length - 1, i + 1));
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
                    >
                      下一題
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playSelect();
                        setActivePart('essay');
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      前往第二部分：問答題 (5題)
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="text-base font-medium text-slate-900">目前沒有錯誤的選擇題！</p>
                <button
                  type="button"
                  onClick={() => setShowWrongOnly(false)}
                  className="px-4 py-2 text-sm font-medium bg-sky-600 text-white rounded-lg cursor-pointer"
                >
                  顯示全部 30 題
                </button>
              </div>
            )}
          </div>

          {/* Question Navigator Grid */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">題號導覽（30題）</h3>
              {showResults && mcqStats.wrong > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSelect();
                    setShowWrongOnly((v) => !v);
                    setActiveMcqIndex(0);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    showWrongOnly
                      ? 'bg-red-50 border-red-300 text-red-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  僅看錯題 ({mcqStats.wrong})
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 gap-2 tabular-nums">
              {displayedMcqs.map((q, idx) => {
                const chosen = mcqAnswers[q.id];
                const isAnswered = chosen !== undefined;
                const isCurrent = currentMcq?.id === q.id;
                const reveal =
                  (examMode === 'practice' && isAnswered) ||
                  (examMode === 'exam' && examSubmitted);

                let cellClass = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                if (reveal && isAnswered) {
                  cellClass =
                    chosen === q.correctIndex
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold'
                      : 'border-red-300 bg-red-50 text-red-800 font-semibold';
                } else if (isAnswered) {
                  cellClass = 'border-sky-300 bg-sky-50 text-sky-800 font-semibold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playSelect();
                      setActiveMcqIndex(idx);
                    }}
                    className={`h-10 rounded-lg border text-sm transition-colors cursor-pointer ${cellClass} ${
                      isCurrent ? 'ring-2 ring-sky-600 ring-offset-1' : ''
                    }`}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span>已作答</span>
                <span className="tabular-nums font-medium text-slate-800">{mcqAnsweredCount} / 30 題</span>
              </div>
              {showResults && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-700">答對題數</span>
                    <span className="tabular-nums font-medium text-emerald-700">{mcqStats.correct} 題</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-700">答錯題數</span>
                    <span className="tabular-nums font-medium text-red-700">{mcqStats.wrong} 題</span>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* PART 2: 5 ESSAY QUESTIONS */}
      {activePart === 'essay' && (
        <div className="space-y-5">
          {ESSAY_QUESTIONS.map((q) => {
            const text = essayAnswers[q.id] || '';
            const autoEval = evaluateEssayAutoScore(q.id, text);
            const currentScore =
              essayManualScores[q.id] !== undefined
                ? essayManualScores[q.id]
                : autoEval.suggestedScore;
            const showRubric =
              examSubmitted || essayCheckedIds.includes(q.id);

            return (
              <div
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sky-700">問答第 {q.id} 題 / 共 5 題</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.sectionRef}</span>
                  </div>
                  <span className="tabular-nums font-medium text-slate-700">
                    配分：{q.maxPoints} 分
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                  {q.question}
                </h3>

                <div>
                  <label htmlFor={`essay-${q.id}`} className="sr-only">
                    問答題 {q.id} 作答欄
                  </label>
                  <textarea
                    id={`essay-${q.id}`}
                    rows={4}
                    value={text}
                    onChange={(e) => onChangeEssay(q.id, e.target.value)}
                    placeholder="請依據教材重點輸入您的作答內容（系統將依關鍵知識要點進行比對輔助評分）..."
                    className="w-full rounded-xl border border-slate-300 p-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 leading-relaxed"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 tabular-nums">
                    目前字數：{text.trim().length} 字
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCheckEssay(q.id)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {showRubric ? '重新比對關鍵要點' : '檢視參考解答與採分檢核'}
                  </button>
                </div>

                {showRubric && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
                      <div className="text-sm font-semibold text-slate-900">
                        採分要點比對與自評給分
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-600">
                          關鍵字建議得分：<strong className="tabular-nums">{autoEval.suggestedScore}</strong> / {q.maxPoints} 分
                        </span>
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                          確認採計分數：
                          <select
                            value={currentScore}
                            onChange={(e) => {
                              soundEngine.playSelect();
                              onChangeEssayScore(q.id, Number(e.target.value));
                            }}
                            className="border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-900 font-mono tabular-nums"
                          >
                            {Array.from({ length: q.maxPoints + 1 }, (_, n) => (
                              <option key={n} value={n}>
                                {n} 分
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.rubricItems.map((item, idx) => {
                        const hit = autoEval.matchedIndices.includes(idx);
                        return (
                          <div
                            key={idx}
                            className={`flex items-start gap-2 text-xs p-2.5 rounded-lg border ${
                              hit
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {hit ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <span>
                              {item.label}（{item.points} 分）
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5 pt-2">
                      <div className="text-xs font-semibold text-sky-800">教材標準參考解答：</div>
                      <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                        {q.referenceAnswer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
