import React, { useRef, useState } from 'react';
import { X, Download, Printer, CheckCircle2, AlertCircle } from 'lucide-react';
import { domToCanvas } from 'modern-screenshot';
import { jsPDF } from 'jspdf';
import {
  ESSAY_QUESTIONS,
  FLASHCARDS,
  MCQ_QUESTIONS,
  RACTOPAMINE_COUNTRY_TABLE,
  SCENARIO_CASES,
} from '../data/chapter12Data';
import { PdfExportOptions, StudentProfile } from '../types/study';
import { evaluateEssayAutoScore } from './MockExamView';
import { soundEngine } from '../utils/soundEffects';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  masteredFlashcardIds: string[];
  mcqAnswers: Record<number, number>;
  essayAnswers: Record<number, string>;
  essayManualScores: Record<number, number>;
  scenarioAnswers: Record<string, string>;
  scenarioReflections: Record<string, string>;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  onClose,
  profile,
  masteredFlashcardIds,
  mcqAnswers,
  essayAnswers,
  essayManualScores,
  scenarioAnswers,
  scenarioReflections,
}) => {
  const reportRef = useRef<HTMLDivElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [options, setOptions] = useState<PdfExportOptions>({
    includeProfile: true,
    includeFlashcards: true,
    includeMcqDetails: true,
    mcqWrongOnly: false,
    includeEssays: true,
    includeScenarios: true,
    includeReferenceTables: false,
  });

  if (!isOpen) return null;

  const mcqCorrect = MCQ_QUESTIONS.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const mcqScore = mcqCorrect * 2;
  const essayScore = ESSAY_QUESTIONS.reduce((acc, q) => {
    if (essayManualScores[q.id] !== undefined) return acc + essayManualScores[q.id];
    return acc + evaluateEssayAutoScore(q.id, essayAnswers[q.id] || '').suggestedScore;
  }, 0);
  const totalScore = mcqScore + essayScore;

  const displayedMcqs = options.mcqWrongOnly
    ? MCQ_QUESTIONS.filter((q) => mcqAnswers[q.id] !== q.correctIndex)
    : MCQ_QUESTIONS;

  const optionLetters = ['A', 'B', 'C', 'D'];
  const formattedTime = new Date().toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    setExportStatus(null);

    try {
      const sourceCanvas = await domToCanvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidthMm = 210;
      const pageHeightMm = 297;
      const marginMm = 10;
      const printableWidthMm = pageWidthMm - marginMm * 2;
      const printableHeightMm = pageHeightMm - marginMm * 2;

      // Pixels per mm at current rendered canvas width
      const pxPerMm = sourceCanvas.width / printableWidthMm;
      const sliceHeightPx = Math.floor(printableHeightMm * pxPerMm);

      let offsetY = 0;
      let pageIndex = 0;

      while (offsetY < sourceCanvas.height) {
        const currentSlicePx = Math.min(sliceHeightPx, sourceCanvas.height - offsetY);
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = sourceCanvas.width;
        pageCanvas.height = currentSlicePx;

        const ctx = pageCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            sourceCanvas,
            0,
            offsetY,
            sourceCanvas.width,
            currentSlicePx,
            0,
            0,
            sourceCanvas.width,
            currentSlicePx
          );
        }

        const sliceImgData = pageCanvas.toDataURL('image/jpeg', 0.94);
        const sliceHeightMm = currentSlicePx / pxPerMm;

        if (pageIndex > 0) {
          pdf.addPage();
        }
        pdf.addImage(sliceImgData, 'JPEG', marginMm, marginMm, printableWidthMm, sliceHeightMm);

        offsetY += currentSlicePx;
        pageIndex += 1;
      }

      const idPart = profile.studentId.trim() || '未填學號';
      const namePart = profile.studentName.trim() || '未填姓名';
      const filename = `${idPart}_${namePart}_第12章豬肉安全衛生學習報告.pdf`;

      pdf.save(filename);
      soundEngine.playExport();
      setExportStatus(`已成功下載 ${filename}`);
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportStatus('PDF 產生過程發生異常，建議改用右側「列印 / 系統另存 PDF」按鈕。');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    soundEngine.playExport();
    window.print();
  };

  const toggleOption = (key: keyof PdfExportOptions) => {
    soundEngine.playSelect();
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:static print:bg-white print:p-0">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-xl print:max-h-none print:border-none print:shadow-none">
        {/* Modal Header (Hidden in Print) */}
        <div className="no-print flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">PDF 學習報告輸出設定與預覽</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              勾選要匯出的報告章節，可即時預覽並直接下載為 A4 PDF 檔案
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉預覽視窗"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Toolbar (Hidden in Print) */}
        <div className="no-print px-6 py-4 bg-slate-50 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800">
              <input
                type="checkbox"
                checked={options.includeProfile}
                onChange={() => toggleOption('includeProfile')}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              學生資料與總成績表
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800">
              <input
                type="checkbox"
                checked={options.includeFlashcards}
                onChange={() => toggleOption('includeFlashcards')}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              學習字卡熟記狀態
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800">
              <input
                type="checkbox"
                checked={options.includeMcqDetails}
                onChange={() => toggleOption('includeMcqDetails')}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              選擇題作答明細（30題）
            </label>
            {options.includeMcqDetails && (
              <label className="inline-flex items-center gap-2 cursor-pointer text-sky-800 font-medium">
                <input
                  type="checkbox"
                  checked={options.mcqWrongOnly}
                  onChange={() => toggleOption('mcqWrongOnly')}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
                />
                僅顯示錯題/未答題
              </label>
            )}
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800">
              <input
                type="checkbox"
                checked={options.includeEssays}
                onChange={() => toggleOption('includeEssays')}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              問答題作答與解析（5題）
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800">
              <input
                type="checkbox"
                checked={options.includeScenarios}
                onChange={() => toggleOption('includeScenarios')}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              情境分析紀錄與筆記
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-800">
              <input
                type="checkbox"
                checked={options.includeReferenceTables}
                onChange={() => toggleOption('includeReferenceTables')}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              附錄：各國萊劑容許量表
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-600">
              {(!profile.studentId.trim() || !profile.studentName.trim()) && (
                <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  提醒：尚未填寫學號或姓名，建議先於頁首工具列補齊以利成績歸檔。
                </span>
              )}
              {exportStatus && (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {exportStatus}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border border-slate-300 bg-white text-slate-800 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                列印 / 系統另存 PDF
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {isExporting ? '正在產生 PDF...' : '立即下載 PDF 檔案'}
              </button>
            </div>
          </div>
        </div>

        {/* Printable A4 Preview Sheet */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-200/70 print:p-0 print:bg-white print:overflow-visible">
          <div
            ref={reportRef}
            className="print-only-container mx-auto bg-white text-slate-900 w-full max-w-[794px] p-8 sm:p-10 shadow-sm border border-slate-200 space-y-6"
          >
            {/* Document Title Header */}
            <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-slate-500">食品安全衛生學習評量報告</div>
                <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
                  第12章 豬肉安全衛生 學習歷程與測驗成績單
                </h1>
              </div>
              <div className="text-xs text-slate-600 text-right tabular-nums">
                <div>匯出時間：{formattedTime}</div>
              </div>
            </div>

            {/* Section 1: Student Profile & Summary Score */}
            {options.includeProfile && (
              <section className="print-break-inside-avoid space-y-3">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  一、學生基本資料與成績總覽
                </h2>
                <div className="grid grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">
                  <div>
                    <div className="text-xs text-slate-500">學生學號</div>
                    <div className="font-semibold text-slate-900 font-mono mt-0.5">
                      {profile.studentId.trim() || '未填寫'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">學生姓名</div>
                    <div className="font-semibold text-slate-900 mt-0.5">
                      {profile.studentName.trim() || '未填寫'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">班級 / 組別</div>
                    <div className="font-semibold text-slate-900 mt-0.5">
                      {profile.className.trim() || '一般課程組'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 text-center tabular-nums">
                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="text-xs text-slate-500">學習字卡熟記</div>
                    <div className="text-lg font-bold text-slate-900 mt-1">
                      {masteredFlashcardIds.length} / {FLASHCARDS.length}
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="text-xs text-slate-500">選擇題得分 (60)</div>
                    <div className="text-lg font-bold text-slate-900 mt-1">
                      {mcqScore} 分
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="text-xs text-slate-500">問答題得分 (40)</div>
                    <div className="text-lg font-bold text-slate-900 mt-1">
                      {essayScore} 分
                    </div>
                  </div>
                  <div className="border border-sky-300 bg-sky-50 rounded-lg p-3">
                    <div className="text-xs text-sky-800">模擬測驗總分</div>
                    <div className="text-lg font-bold text-sky-900 mt-1">
                      {totalScore} / 100
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Section 2: Flashcards Mastery */}
            {options.includeFlashcards && (
              <section className="space-y-2.5">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  二、學習字卡掌握清單（已熟記 {masteredFlashcardIds.length} / {FLASHCARDS.length} 張）
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {FLASHCARDS.map((card, i) => {
                    const done = masteredFlashcardIds.includes(card.id);
                    return (
                      <div
                        key={card.id}
                        className="flex items-start justify-between gap-2 border border-slate-200 rounded-md px-3 py-2 print-break-inside-avoid"
                      >
                        <span className="text-slate-800">
                          {i + 1}. {card.frontTitle}
                        </span>
                        <span
                          className={`shrink-0 font-semibold ${
                            done ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {done ? '已熟記' : '待複習'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Section 3: MCQ Details */}
            {options.includeMcqDetails && (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  三、模擬測驗：選擇題作答明細（{options.mcqWrongOnly ? '僅顯示錯題/未答' : '全部30題'}）
                </h2>
                {displayedMcqs.length === 0 ? (
                  <p className="text-xs text-emerald-700 font-medium">全部 30 題選擇題皆作答正確！</p>
                ) : (
                  <div className="space-y-2.5">
                    {displayedMcqs.map((q) => {
                      const chosen = mcqAnswers[q.id];
                      const isCorrect = chosen === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className="border border-slate-200 rounded-lg p-3 text-xs space-y-1 print-break-inside-avoid"
                        >
                          <div className="flex items-start justify-between gap-3 font-semibold text-slate-900">
                            <span>
                              {q.id}. {q.question}
                            </span>
                            <span
                              className={`shrink-0 ${
                                isCorrect ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {chosen === undefined ? '未作答' : isCorrect ? '正確 (+2)' : '錯誤 (0)'}
                            </span>
                          </div>
                          <div className="text-slate-600">
                            您的答案：{chosen !== undefined ? `${optionLetters[chosen]}. ${q.options[chosen]}` : '無'}
                            {' · '}
                            標準答案：<strong className="text-slate-900">{optionLetters[q.correctIndex]}. {q.options[q.correctIndex]}</strong>
                          </div>
                          <div className="text-slate-600 bg-slate-50 rounded p-2">
                            解析：{q.explanation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Section 4: Essay Questions */}
            {options.includeEssays && (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  四、模擬測驗：問答題作答與解析（5題）
                </h2>
                <div className="space-y-3">
                  {ESSAY_QUESTIONS.map((q) => {
                    const ans = (essayAnswers[q.id] || '').trim();
                    const score =
                      essayManualScores[q.id] !== undefined
                        ? essayManualScores[q.id]
                        : evaluateEssayAutoScore(q.id, ans).suggestedScore;
                    return (
                      <div
                        key={q.id}
                        className="border border-slate-200 rounded-lg p-3.5 text-xs space-y-2 print-break-inside-avoid"
                      >
                        <div className="flex items-start justify-between gap-2 font-semibold text-slate-900">
                          <span>
                            問答 {q.id}. {q.question}
                          </span>
                          <span className="shrink-0 tabular-nums text-sky-800">
                            得分：{score} / {q.maxPoints}
                          </span>
                        </div>
                        <div className="bg-white border border-slate-200 rounded p-2.5 text-slate-800 whitespace-pre-line">
                          <span className="font-semibold text-slate-500">學生作答：</span>
                          {ans || '（尚未填寫作答內容）'}
                        </div>
                        <div className="bg-slate-50 rounded p-2.5 text-slate-700 whitespace-pre-line">
                          <span className="font-semibold text-slate-900">參考解答：</span>
                          {q.referenceAnswer}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Section 5: Scenarios */}
            {options.includeScenarios && (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  五、食安實務情境分析紀錄
                </h2>
                <div className="space-y-3">
                  {SCENARIO_CASES.map((sc) => (
                    <div
                      key={sc.id}
                      className="border border-slate-200 rounded-lg p-3.5 text-xs space-y-2 print-break-inside-avoid"
                    >
                      <div className="font-semibold text-slate-900">
                        {sc.numberLabel}：{sc.title}（{sc.sectionRef}）
                      </div>
                      <div className="space-y-1">
                        {sc.steps.map((st, idx) => {
                          const chosenId = scenarioAnswers[st.id];
                          const opt = st.options.find((o) => o.id === chosenId);
                          return (
                            <div key={st.id} className="text-slate-700">
                              步驟 {idx + 1}：
                              {opt ? (
                                <span className={opt.isCorrect ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                                  {opt.isCorrect ? '［研判正確］' : '［研判待修正］'} {opt.label}
                                </span>
                              ) : (
                                <span className="text-slate-400">尚未作答</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="bg-slate-50 rounded p-2 text-slate-800 whitespace-pre-line">
                        <span className="font-semibold text-slate-600">分析筆記：</span>
                        {(scenarioReflections[sc.id] || '').trim() || '（尚未填寫筆記）'}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 6: Reference Table Appendix */}
            {options.includeReferenceTables && (
              <section className="space-y-2.5 print-break-inside-avoid">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                  附錄、各國豬肉內臟及其他可食部位萊克多巴胺殘留容許量（ppm）
                </h2>
                <table className="w-full text-xs border-collapse border border-slate-300 tabular-nums">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 py-1.5 px-2 text-left">部位</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">台</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">Codex</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">美</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">加</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">澳</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">日</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">韓</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-right">紐</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RACTOPAMINE_COUNTRY_TABLE.map((r) => (
                      <tr key={r.part}>
                        <td className="border border-slate-300 py-1 px-2 font-medium">{r.part}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right font-semibold">{r.tw}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.codex}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.us}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.ca}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.au}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.jp}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.kr}</td>
                        <td className="border border-slate-300 py-1 px-2 text-right">{r.nz}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
