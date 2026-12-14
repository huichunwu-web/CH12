import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, FileDown, Check } from 'lucide-react';
import { FlashcardsView } from './components/FlashcardsView';
import { ExamMode, MockExamView, evaluateEssayAutoScore } from './components/MockExamView';
import { ScenariosView } from './components/ScenariosView';
import { ReferenceView } from './components/ReferenceView';
import { PdfExportModal } from './components/PdfExportModal';
import { ESSAY_QUESTIONS, FLASHCARDS, MCQ_QUESTIONS, SCENARIO_CASES } from './data/chapter12Data';
import { MainSection, StudentProfile } from './types/study';
import { soundEngine } from './utils/soundEffects';

const STORAGE_KEY = 'ch12_pork_safety_study_v1';

interface SavedState {
  profile: StudentProfile;
  soundEnabled: boolean;
  masteredFlashcardIds: string[];
  examMode: ExamMode;
  mcqAnswers: Record<number, number>;
  essayAnswers: Record<number, string>;
  essayManualScores: Record<number, number>;
  examSubmitted: boolean;
  scenarioAnswers: Record<string, string>;
  scenarioReflections: Record<string, string>;
}

const DEFAULT_STATE: SavedState = {
  profile: {
    studentId: '',
    studentName: '',
    className: '',
  },
  soundEnabled: true,
  masteredFlashcardIds: [],
  examMode: 'practice',
  mcqAnswers: {},
  essayAnswers: {},
  essayManualScores: {},
  examSubmitted: false,
  scenarioAnswers: {},
  scenarioReflections: {},
};

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [saved, setSaved] = useState<SavedState>(() => loadSavedState());
  const [activeSection, setActiveSection] = useState<MainSection>('flashcards');
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(saved.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore quota errors
    }
  }, [saved]);

  const updateProfile = (field: keyof StudentProfile, value: string) => {
    setSaved((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value,
      },
    }));
  };

  const handleToggleSound = () => {
    const next = !saved.soundEnabled;
    soundEngine.setEnabled(next);
    setSaved((prev) => ({ ...prev, soundEnabled: next }));
    if (next) {
      soundEngine.playCorrect();
    }
  };

  const handleToggleMastered = (id: string, mastered: boolean) => {
    setSaved((prev) => {
      const exists = prev.masteredFlashcardIds.includes(id);
      if (mastered && !exists) {
        return { ...prev, masteredFlashcardIds: [...prev.masteredFlashcardIds, id] };
      }
      if (!mastered && exists) {
        return {
          ...prev,
          masteredFlashcardIds: prev.masteredFlashcardIds.filter((item) => item !== id),
        };
      }
      return prev;
    });
  };

  const mcqCorrectCount = MCQ_QUESTIONS.filter(
    (q) => saved.mcqAnswers[q.id] === q.correctIndex
  ).length;
  const essayScoreSum = ESSAY_QUESTIONS.reduce((acc, q) => {
    if (saved.essayManualScores[q.id] !== undefined) return acc + saved.essayManualScores[q.id];
    return acc + evaluateEssayAutoScore(q.id, saved.essayAnswers[q.id] || '').suggestedScore;
  }, 0);
  const scenarioDoneSteps = SCENARIO_CASES.reduce(
    (acc, sc) => acc + sc.steps.filter((s) => saved.scenarioAnswers[s.id] !== undefined).length,
    0
  );
  const scenarioTotalSteps = SCENARIO_CASES.reduce((acc, sc) => acc + sc.steps.length, 0);

  const navItems: { id: MainSection; label: string }[] = [
    { id: 'flashcards', label: '學習字卡' },
    { id: 'exam', label: '模擬測驗' },
    { id: 'scenarios', label: '情境分析' },
    { id: 'reference', label: '重點與圖表' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('flashcards');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            第12章 豬肉安全衛生學習平台
          </a>

          {/* Zone 2: Concise Single-line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playSelect();
                    setActiveSection(item.id);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-sky-600 text-sky-700 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setPdfModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              輸出 PDF 報告
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  setActiveSection(item.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Workspace Toolbar: Student ID, Name, Class, Progress & Sound Toggle */}
      <section className="no-print bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Student Credentials Form */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 max-w-2xl">
            <div>
              <label htmlFor="student-id" className="block text-xs font-medium text-slate-600 mb-1">
                學生學號
              </label>
              <input
                id="student-id"
                type="text"
                value={saved.profile.studentId}
                onChange={(e) => updateProfile('studentId', e.target.value)}
                placeholder="例如：B11204001"
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-slate-50/50 text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div>
              <label htmlFor="student-name" className="block text-xs font-medium text-slate-600 mb-1">
                學生姓名
              </label>
              <input
                id="student-name"
                type="text"
                value={saved.profile.studentName}
                onChange={(e) => updateProfile('studentName', e.target.value)}
                placeholder="請輸入真實姓名"
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-slate-50/50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div>
              <label htmlFor="student-class" className="block text-xs font-medium text-slate-600 mb-1">
                班級 / 組別（選填）
              </label>
              <input
                id="student-class"
                type="text"
                value={saved.profile.className}
                onChange={(e) => updateProfile('className', e.target.value)}
                placeholder="例如：食科三甲"
                className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-slate-50/50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          </div>

          {/* Learning Summary & Audio Toggle */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
              <span>
                字卡 <strong className="text-slate-900">{saved.masteredFlashcardIds.length}/{FLASHCARDS.length}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                選擇題 <strong className="text-slate-900">{Object.keys(saved.mcqAnswers).length}/30</strong>
                {saved.examMode === 'practice' || saved.examSubmitted
                  ? `（對 ${mcqCorrectCount}）`
                  : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                問答題 <strong className="text-slate-900">{essayScoreSum}/40分</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                情境 <strong className="text-slate-900">{scenarioDoneSteps}/{scenarioTotalSteps}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {saved.profile.studentId.trim() && saved.profile.studentName.trim() && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 mr-1">
                  <Check className="w-3.5 h-3.5" />
                  已自動存檔
                </span>
              )}
              <button
                type="button"
                onClick={handleToggleSound}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  saved.soundEnabled
                    ? 'bg-sky-50 border-sky-300 text-sky-800 hover:bg-sky-100'
                    : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {saved.soundEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4" />
                    答題音效：開啟
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4" />
                    答題音效：靜音
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeSection === 'flashcards' && (
          <FlashcardsView
            masteredIds={saved.masteredFlashcardIds}
            onToggleMastered={handleToggleMastered}
            onResetMastered={() =>
              setSaved((prev) => ({ ...prev, masteredFlashcardIds: [] }))
            }
          />
        )}

        {activeSection === 'exam' && (
          <MockExamView
            examMode={saved.examMode}
            onChangeMode={(mode) =>
              setSaved((prev) => ({ ...prev, examMode: mode }))
            }
            mcqAnswers={saved.mcqAnswers}
            onSelectMcq={(questionId, optionIndex) =>
              setSaved((prev) => ({
                ...prev,
                mcqAnswers: { ...prev.mcqAnswers, [questionId]: optionIndex },
              }))
            }
            essayAnswers={saved.essayAnswers}
            onChangeEssay={(questionId, text) =>
              setSaved((prev) => ({
                ...prev,
                essayAnswers: { ...prev.essayAnswers, [questionId]: text },
              }))
            }
            essayManualScores={saved.essayManualScores}
            onChangeEssayScore={(questionId, score) =>
              setSaved((prev) => ({
                ...prev,
                essayManualScores: { ...prev.essayManualScores, [questionId]: score },
              }))
            }
            examSubmitted={saved.examSubmitted}
            onSubmitExam={() =>
              setSaved((prev) => ({ ...prev, examSubmitted: true }))
            }
            onResetExam={() =>
              setSaved((prev) => ({
                ...prev,
                mcqAnswers: {},
                essayAnswers: {},
                essayManualScores: {},
                examSubmitted: false,
              }))
            }
            onOpenPdfModal={() => setPdfModalOpen(true)}
          />
        )}

        {activeSection === 'scenarios' && (
          <ScenariosView
            scenarioAnswers={saved.scenarioAnswers}
            onSelectScenarioOption={(stepId, optionId) =>
              setSaved((prev) => ({
                ...prev,
                scenarioAnswers: { ...prev.scenarioAnswers, [stepId]: optionId },
              }))
            }
            scenarioReflections={saved.scenarioReflections}
            onChangeReflection={(scenarioId, text) =>
              setSaved((prev) => ({
                ...prev,
                scenarioReflections: { ...prev.scenarioReflections, [scenarioId]: text },
              }))
            }
            onResetScenarios={() =>
              setSaved((prev) => ({
                ...prev,
                scenarioAnswers: {},
                scenarioReflections: {},
              }))
            }
          />
        )}

        {activeSection === 'reference' && <ReferenceView />}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="no-print border-t border-slate-200 bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>第12章 豬肉安全衛生教材互動學習與評量系統</span>
          <span>學習進度與作答紀錄自動儲存於本機瀏覽器</span>
        </div>
      </footer>

      {/* PDF Export Modal & Printable Sheet */}
      <PdfExportModal
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        profile={saved.profile}
        masteredFlashcardIds={saved.masteredFlashcardIds}
        mcqAnswers={saved.mcqAnswers}
        essayAnswers={saved.essayAnswers}
        essayManualScores={saved.essayManualScores}
        scenarioAnswers={saved.scenarioAnswers}
        scenarioReflections={saved.scenarioReflections}
      />
    </div>
  );
}
