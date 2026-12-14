import React, { useState } from 'react';
import { CheckCircle2, XCircle, Compass, RotateCcw } from 'lucide-react';
import { SCENARIO_CASES } from '../data/chapter12Data';
import { soundEngine } from '../utils/soundEffects';

interface ScenariosViewProps {
  scenarioAnswers: Record<string, string>;
  onSelectScenarioOption: (stepId: string, optionId: string) => void;
  scenarioReflections: Record<string, string>;
  onChangeReflection: (scenarioId: string, text: string) => void;
  onResetScenarios: () => void;
}

const ScenarioVisualHeader: React.FC<{
  type: 'market' | 'kitchen' | 'packaging' | 'slaughter';
}> = ({ type }) => {
  if (type === 'market') {
    return (
      <svg viewBox="0 0 320 110" className="w-full h-28 rounded-xl bg-slate-50 border border-slate-200" aria-hidden="true">
        <rect x="20" y="20" width="125" height="70" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="82" y="45" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">對照組 A：死白無彈性</text>
        <ellipse cx="82" cy="68" rx="34" ry="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx="115" cy="76" r="4" fill="#38bdf8" />
        <circle cx="125" cy="72" r="3" fill="#38bdf8" />
        <rect x="175" y="20" width="125" height="70" rx="8" fill="#ffffff" stroke="#86efac" strokeWidth="1.5" />
        <text x="237" y="45" textAnchor="middle" fontSize="11" fontWeight="600" fill="#047857">對照組 B：自然紅潤＋CAS</text>
        <ellipse cx="237" cy="68" rx="34" ry="12" fill="#fda4af" stroke="#e11d48" strokeWidth="1.5" />
      </svg>
    );
  }
  if (type === 'kitchen') {
    return (
      <svg viewBox="0 0 320 110" className="w-full h-28 rounded-xl bg-slate-50 border border-slate-200" aria-hidden="true">
        <rect x="20" y="20" width="130" height="70" rx="8" fill="#ffffff" stroke="#fca5a5" strokeWidth="1.5" />
        <text x="85" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="#991b1b">含血黑變與硫化鐵綠點</text>
        <rect x="48" y="52" width="74" height="24" rx="6" fill="#57534e" />
        <circle cx="68" cy="63" r="3" fill="#22c55e" />
        <circle cx="96" cy="67" r="2.5" fill="#22c55e" />
        <circle cx="82" cy="59" r="2" fill="#22c55e" />
        <rect x="170" y="20" width="130" height="70" rx="8" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.5" />
        <text x="235" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="#92400e">進口雞小腿骨髓黑紫</text>
        <path d="M200 66 L265 66" stroke="#a8a29e" strokeWidth="10" strokeLinecap="round" />
        <path d="M210 66 L255 66" stroke="#4c1d95" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'packaging') {
    return (
      <svg viewBox="0 0 320 110" className="w-full h-28 rounded-xl bg-slate-50 border border-slate-200" aria-hidden="true">
        <rect x="20" y="18" width="135" height="74" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="87" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">外包裝中文原產地標示</text>
        <text x="87" y="58" textAnchor="middle" fontSize="10" fill="#334155">豬肉（美國）· 豬肝（加拿大）</text>
        <text x="87" y="75" textAnchor="middle" fontSize="10" fill="#0284c7">※ 依屠宰國標示（不含豬脂）</text>
        <rect x="170" y="18" width="130" height="74" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="235" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">檢驗單位換算</text>
        <text x="235" y="61" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#0369a1">0.01 ppm = 10 ppb</text>
        <text x="235" y="77" textAnchor="middle" fontSize="10" fill="#dc2626">毒性：ppt &gt; ppb &gt; ppm</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 110" className="w-full h-28 rounded-xl bg-slate-50 border border-slate-200" aria-hidden="true">
      <rect x="20" y="18" width="130" height="74" rx="8" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.5" />
      <text x="85" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">屠宰階段 1（污染區）</text>
      <text x="85" y="60" textAnchor="middle" fontSize="10" fill="#334155">繫留 → 人道昏迷 → 放血</text>
      <text x="85" y="76" textAnchor="middle" fontSize="10" fill="#64748b">色澤 · 保水性 · pH值</text>
      <rect x="170" y="18" width="130" height="74" rx="8" fill="#ffffff" stroke="#7dd3fc" strokeWidth="1.5" />
      <text x="235" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">屠宰階段 2（清潔區）</text>
      <text x="235" y="60" textAnchor="middle" fontSize="10" fill="#334155">燙毛至吊掛</text>
      <text x="235" y="76" textAnchor="middle" fontSize="10" fill="#64748b">總生菌數 · 大腸桿菌群</text>
    </svg>
  );
};

export const ScenariosView: React.FC<ScenariosViewProps> = ({
  scenarioAnswers,
  onSelectScenarioOption,
  scenarioReflections,
  onChangeReflection,
  onResetScenarios,
}) => {
  const [activeId, setActiveId] = useState<string>(SCENARIO_CASES[0].id);

  const activeCase = SCENARIO_CASES.find((c) => c.id === activeId) || SCENARIO_CASES[0];

  const completedStepsTotal = SCENARIO_CASES.reduce((acc, sc) => {
    const doneSteps = sc.steps.filter((s) => scenarioAnswers[s.id] !== undefined).length;
    return acc + doneSteps;
  }, 0);
  const totalSteps = SCENARIO_CASES.reduce((acc, sc) => acc + sc.steps.length, 0);

  return (
    <div className="space-y-6">
      {/* Header & Case Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              實務情境分析：食安稽查與採買決策模擬
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              透過 4 個貼近市場採買、團膳廚房、包裝標示與屠宰稽核的真實情境，練習判讀問題肉品與法規適用。
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm text-slate-600 tabular-nums">
              完成步驟：<strong className="text-slate-900">{completedStepsTotal}</strong> / {totalSteps}
            </span>
            {completedStepsTotal > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  onResetScenarios();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置情境
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {SCENARIO_CASES.map((sc) => {
            const isCurrent = sc.id === activeCase.id;
            const stepDone = sc.steps.filter((s) => scenarioAnswers[s.id] !== undefined).length;
            const stepCorrect = sc.steps.filter((s) => {
              const chosenId = scenarioAnswers[s.id];
              return s.options.find((o) => o.id === chosenId)?.isCorrect;
            }).length;

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  setActiveId(sc.id);
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-sky-50 border-sky-400 text-sky-950'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-sky-700">{sc.numberLabel}</span>
                  <span className="tabular-nums">
                    {stepDone}/{sc.steps.length} 題（對 {stepCorrect}）
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 mt-1 line-clamp-1">
                  {sc.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Scenario Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Case Brief & Visual Summary */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-2">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="font-semibold text-sky-700">{activeCase.numberLabel}</span>
              <span aria-hidden="true">·</span>
              <span>對應章節：{activeCase.sectionRef}</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900">{activeCase.title}</h3>
          </div>

          <ScenarioVisualHeader type={activeCase.visualType} />

          <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
            <div>
              <div className="font-semibold text-slate-900 mb-1">現場背景</div>
              <p>{activeCase.setting}</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 mb-1">分析任務</div>
              <p>{activeCase.brief}</p>
            </div>
          </div>

          {/* Scenario Conclusion once all steps answered */}
          {activeCase.steps.every((s) => scenarioAnswers[s.id] !== undefined) && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                本情境核心結論
              </div>
              <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                {activeCase.conclusionSummary}
              </p>
            </div>
          )}
        </aside>

        {/* Right: Diagnostic Decision Steps & Analytical Reflection */}
        <div className="lg:col-span-7 space-y-5">
          {activeCase.steps.map((step, sIdx) => {
            const chosenOptionId = scenarioAnswers[step.id];
            const chosenOption = step.options.find((o) => o.id === chosenOptionId);

            return (
              <div
                key={step.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-sky-700">研判步驟 {sIdx + 1}</span>
                  <span>{step.clueTitle}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs sm:text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">{step.clueTitle}：</span>
                  {step.clueDetail}
                </div>

                <h4 className="text-base font-semibold text-slate-900 leading-relaxed">
                  {step.prompt}
                </h4>

                <div className="space-y-2.5">
                  {step.options.map((opt) => {
                    const isSelected = chosenOptionId === opt.id;
                    let cls =
                      'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                    if (chosenOptionId !== undefined) {
                      if (opt.isCorrect) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      } else if (isSelected && !opt.isCorrect) {
                        cls = 'border-red-400 bg-red-50 text-red-950';
                      } else {
                        cls = 'border-slate-200 bg-slate-50/50 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (chosenOptionId !== undefined) return;
                          onSelectScenarioOption(step.id, opt.id);
                          if (opt.isCorrect) {
                            soundEngine.playCorrect();
                          } else {
                            soundEngine.playIncorrect();
                          }
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${cls}`}
                      >
                        <span className="text-sm leading-relaxed">{opt.label}</span>
                        {chosenOptionId !== undefined && opt.isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        )}
                        {chosenOptionId !== undefined && isSelected && !opt.isCorrect && (
                          <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {chosenOption && (
                  <div
                    className={`rounded-xl p-4 border text-sm leading-relaxed ${
                      chosenOption.isCorrect
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/70 border-amber-200 text-slate-900'
                    }`}
                  >
                    <div className="font-semibold mb-1">
                      {chosenOption.isCorrect ? '研判正確' : '研判修正提醒'}
                    </div>
                    <p>{chosenOption.feedback}</p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Reflection Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">
              情境延伸分析筆記（將一併匯入 PDF 學習報告）
            </h4>
            <p className="text-xs sm:text-sm text-slate-600">{activeCase.reflectionPrompt}</p>
            <textarea
              rows={3}
              value={scenarioReflections[activeCase.id] || ''}
              onChange={(e) => onChangeReflection(activeCase.id, e.target.value)}
              placeholder="請輸入您針對此食安情境的分析觀點或改善對策..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
