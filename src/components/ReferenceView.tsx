import React, { useState } from 'react';
import { RACTOPAMINE_COUNTRY_TABLE } from '../data/chapter12Data';
import { soundEngine } from '../utils/soundEffects';

export const ReferenceView: React.FC = () => {
  const [ppmInput, setPpmInput] = useState<string>('0.01');
  const [activeDiagramTab, setActiveDiagramTab] = useState<'slaughter' | 'seals' | 'meatCompare'>('slaughter');

  const parsedPpm = Number.parseFloat(ppmInput);
  const validPpm = Number.isFinite(parsedPpm) && parsedPpm >= 0 ? parsedPpm : 0;
  const ppbVal = validPpm * 1000;
  const pptVal = validPpm * 1000000;
  const mgPerKg = validPpm;

  return (
    <div className="space-y-6">
      {/* Section 1: Interactive Unit Converter + Toxicity Ladder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              殘留濃度單位互動換算器（ppm / ppb / ppt）
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              輸入 ppm 數值（例如台灣肌肉容許量 0.01 ppm），即時查看 ppb 與 ppt 對應濃度。
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="ppm-converter" className="block text-sm font-medium text-slate-700">
              輸入濃度數值（單位：ppm / mg per kg）
            </label>
            <div className="flex items-center gap-2">
              <input
                id="ppm-converter"
                type="number"
                step="0.001"
                min="0"
                value={ppmInput}
                onChange={(e) => setPpmInput(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  setPpmInput('0.01');
                }}
                className="px-3 py-2 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                肌肉 0.01
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSelect();
                  setPpmInput('0.04');
                }}
                className="px-3 py-2 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                肝腎 0.04
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">ppm（百萬分之一）</div>
              <div className="text-base font-semibold text-slate-900 font-mono tabular-nums mt-1">
                {mgPerKg.toLocaleString('zh-TW', { maximumFractionDigits: 6 })}
              </div>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-3">
              <div className="text-xs text-sky-700">ppb（十億分之一）</div>
              <div className="text-base font-semibold text-sky-900 font-mono tabular-nums mt-1">
                {ppbVal.toLocaleString('zh-TW', { maximumFractionDigits: 4 })}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">ppt（兆分之一）</div>
              <div className="text-base font-semibold text-slate-900 font-mono tabular-nums mt-1">
                {pptVal.toLocaleString('zh-TW', { maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
            <div>• 1 kg 的 1/1000 = 1 g；1 g 的 1/1000 = 1 mg；1 mg 的 1/1000 = 1 ppm</div>
            <div>• 1 ppm 的 1/1000 = 1 ppb；1 ppb 的 1/1000 = 1 ppt</div>
            <div className="font-medium text-red-700">
              • 殘留毒性排序：ppt（戴奧辛） &gt; ppb（爭議性動物用藥與農藥） &gt; ppm（食品添加物與農藥）
            </div>
          </div>
        </div>

        {/* Country Residue Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                豬肉內臟及其他可食部位萊克多巴胺殘留容許量對照表
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                資料來源：TFDA 新聞資料 · 單位：ppm（* 台灣肺部依其他可供食用部位標準 0.01 ppm）
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="text-left py-2.5 px-3 font-semibold">部位</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold text-sky-800 bg-sky-50">台</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">Codex</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">美</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">加</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">澳</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">日</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">韓</th>
                  <th className="text-right py-2.5 px-2.5 font-semibold">紐</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RACTOPAMINE_COUNTRY_TABLE.map((row) => (
                  <tr key={row.part} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">{row.part}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-sky-800 bg-sky-50/60">
                      {row.tw}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.codex}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.us}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.ca}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.au}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.jp}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.kr}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">{row.nz}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="font-semibold text-slate-900">美牛進口新規定（2021/1/1 生效）</div>
              <p className="mt-1">放寬 30 個月齡以上牛齡進口，萊克多巴胺安全容許值維持 10 ppb 不變。</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900">美豬進口鬆綁新規定（2021/1/1 中央社圖）</div>
              <p className="mt-1">開放使用並訂安全容許值：肌肉 10 ppb、脂肪 10 ppb、肝臟 40 ppb、腎臟 90 ppb。</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Interactive Visual Diagrams (Slaughter Process / Seals / Problem Meat) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">圖解重點與現場判別圖鑑</h2>
            <p className="text-sm text-slate-600 mt-0.5">切換檢視屠宰廠作業流程、合格標章結構與異常肉品外觀判別</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setActiveDiagramTab('slaughter');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDiagramTab === 'slaughter' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              屠宰作業流程
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setActiveDiagramTab('seals');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDiagramTab === 'seals' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              CAS 與防檢局標章
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSelect();
                setActiveDiagramTab('meatCompare');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDiagramTab === 'meatCompare' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              異常肉品判別圖鑑
            </button>
          </div>
        </div>

        {activeDiagramTab === 'slaughter' && (
          <div className="space-y-4">
            <div className="text-xs text-slate-600">
              家畜（Livestock） → 屠宰（Slaughtering） → 胴體（Carcasses） → 肉品（Meats）
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-amber-200 bg-amber-50/40 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-amber-900">第一階段：污染區</span>
                  <span className="text-xs text-amber-800">影響生化功能與肉質</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-900">
                  <span className="px-3 py-1.5 bg-white border border-amber-200 rounded-lg">1. 繫留</span>
                  <span aria-hidden="true">→</span>
                  <span className="px-3 py-1.5 bg-white border border-amber-200 rounded-lg">2. 人道昏迷</span>
                  <span aria-hidden="true">→</span>
                  <span className="px-3 py-1.5 bg-white border border-amber-200 rounded-lg">3. 放血</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  決定屠肉生化功能及品質關鍵特性：色澤（Color）、保水性（WHC）與 pH 值。
                </p>
              </div>

              <div className="border border-sky-200 bg-sky-50/40 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-sky-900">第二階段：準清潔區 → 清潔區</span>
                  <span className="text-xs text-sky-800">屠體衛生品質檢驗</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-900">
                  {['燙毛', '脫毛', '剖胸', '剖腹', '取內臟', '鋸半', '沖洗', '吊掛'].map((step, i, arr) => (
                    <React.Fragment key={step}>
                      <span className="px-2.5 py-1 bg-white border border-sky-200 rounded-md">{step}</span>
                      {i < arr.length - 1 && <span aria-hidden="true" className="text-slate-400">→</span>}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  微生物檢驗項目：總生菌數、大腸桿菌群（Coliform）、大腸桿菌（E. coli）。
                </p>
              </div>
            </div>
          </div>
        )}

        {activeDiagramTab === 'seals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="border border-slate-200 rounded-xl p-5 flex items-center gap-5 bg-slate-50/50">
              <svg viewBox="0 0 180 90" className="w-44 h-24 shrink-0" aria-label="防檢局屠宰衛生合格標誌丙式示意圖">
                <rect x="6" y="6" width="168" height="60" rx="10" fill="#ffffff" stroke="#dc2626" strokeWidth="3" />
                <text x="18" y="31" fontSize="14" fontWeight="700" fill="#dc2626">防 檢 局</text>
                <text x="18" y="53" fontSize="14" fontWeight="700" fill="#dc2626">屠宰衛生</text>
                <text x="95" y="49" fontSize="28" fontWeight="700" fill="#dc2626">合格</text>
                <text x="26" y="83" fontSize="13" fontWeight="600" fill="#dc2626" letterSpacing="1.5">8888 A 900101</text>
              </svg>
              <div className="space-y-1.5">
                <div className="text-sm font-semibold text-slate-900">防檢局屠宰衛生檢查合格標誌</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  共分為甲、乙、丙、丁、戊五種形式，生鮮豬肉外包裝最常見為「丙式」，代表經過合法電動屠宰場獸醫師檢查合格。
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-5 flex items-center gap-5 bg-slate-50/50">
              <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0" aria-label="CAS台灣優良農產品標章示意圖">
                <circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#dc2626" strokeWidth="3" />
                <circle cx="60" cy="60" r="34" fill="none" stroke="#dc2626" strokeWidth="2.5" />
                <text x="60" y="19" textAnchor="middle" fontSize="10" fontWeight="700" fill="#dc2626">台灣優良農產品</text>
                <text x="60" y="70" textAnchor="middle" fontSize="28" fontWeight="800" fill="#dc2626">CAS</text>
                <text x="60" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#dc2626">第888888號</text>
              </svg>
              <div className="space-y-1.5">
                <div className="text-sm font-semibold text-slate-900">CAS 認證三階段把關</div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>• 前端：飼料與動物血清檢查</div>
                  <div>• 中端：經過防檢局屠宰衛生合格</div>
                  <div>• 末端：CAS 驗證標章與產銷履歷辨識</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeDiagramTab === 'meatCompare' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-emerald-200 bg-emerald-50/30 rounded-xl p-4 space-y-2">
              <div className="text-sm font-semibold text-emerald-900">正常高品質豬肉</div>
              <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                <li>• 色澤自然紅潤（不死白、不太鮮紅）</li>
                <li>• 均勻大理石紋油花</li>
                <li>• 手觸按壓有彈性、可迅速回彈</li>
                <li>• 國產肉於上市前 1～2 天屠宰</li>
              </ul>
            </div>

            <div className="border border-amber-200 bg-amber-50/30 rounded-xl p-4 space-y-2">
              <div className="text-sm font-semibold text-amber-900">灌水肉（添加磷酸鹽水）</div>
              <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                <li>• 屠宰後以細針灌入保水劑磷酸鹽水增重</li>
                <li>• 色澤較死白，按壓無彈性、無法回彈</li>
                <li>• 冷藏肉用力一甩，水容易釋出變濕濕的</li>
                <li>• 磷酸鹽7功能：保水/緩衝防腐/螯合Q/乳化/分散/膨鬆/抗結塊</li>
              </ul>
            </div>

            <div className="border border-red-200 bg-red-50/30 rounded-xl p-4 space-y-2">
              <div className="text-sm font-semibold text-red-900">斃死豬與進口冷凍雞小腿特徵</div>
              <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                <li>• 斃死豬含血黑變，不做炸豬排而改滷排骨/排骨酥掩飾</li>
                <li>• 血中鐵離子＋甲硫胺基酸 → 硫化鐵（表面綠色小點）</li>
                <li>• 進口冷凍雞腿屠宰在半年以前，價格約國產一半</li>
                <li>• 進口雞小腿骨髓常氧化黑紫；加工添加磷酸鹽使炸油劣變</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
