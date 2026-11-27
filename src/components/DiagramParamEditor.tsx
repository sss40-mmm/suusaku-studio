import React from 'react';
import { Calculator, Trash2 } from 'lucide-react';
import { DiagramSpec } from '../types/test';
import {
  computeQuartiles,
  createDefaultDiagram,
  recalculateAnswerFromDiagram,
} from '../engine/diagramQuestionGenerator';

interface DiagramParamEditorProps {
  diagram?: DiagramSpec;
  diagramLabel?: string;
  onChangeDiagram: (diagram: DiagramSpec | undefined) => void;
  onChangeLabel: (label: string) => void;
  onSyncAnswer: (answer: string, explanation: string) => void;
}

const DIAGRAM_OPTIONS: Array<{ kind: DiagramSpec['kind']; label: string }> = [
  { kind: 'boxplot', label: '箱ひげ図' },
  { kind: 'histogram', label: 'ヒストグラム' },
  { kind: 'frequency_table', label: '度数分布表' },
  { kind: 'pie_chart', label: '円グラフ' },
  { kind: 'probability', label: '確率（袋の玉・さいころ）' },
  { kind: 'function_graph', label: '関数グラフ（比例/一次/二次/折れ線）' },
  { kind: 'inverse_table', label: '反比例の対応表' },
  { kind: 'plane_angle', label: '平面図形（角度）' },
  { kind: 'construction', label: '作図（接線・二等分線・垂線）' },
  { kind: 'proof_figure', label: '証明図形（合同・相似）' },
  { kind: 'pythagorean', label: '三平方の定理の図形' },
  { kind: 'solid_3d', label: '空間図形（円錐・立方体・錐・球）' },
];

export const DiagramParamEditor: React.FC<DiagramParamEditorProps> = ({
  diagram,
  diagramLabel,
  onChangeDiagram,
  onChangeLabel,
  onSyncAnswer,
}) => {
  if (!diagram) {
    return (
      <div className="p-3 bg-[#F8FAFC] border border-[#DCE3EA] rounded space-y-2">
        <div className="text-xs font-semibold text-slate-700">
          図表・グラフ・図形をこの問題に付ける
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DIAGRAM_OPTIONS.map((opt) => (
            <button
              key={opt.kind}
              type="button"
              onClick={() => onChangeDiagram(createDefaultDiagram(opt.kind))}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-[#CBD5E1] hover:border-[#1E40AF] hover:text-[#1E40AF] rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              ＋ {opt.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const canRecalc = recalculateAnswerFromDiagram(diagram) !== null;

  const handleRecalc = () => {
    const res = recalculateAnswerFromDiagram(diagram);
    if (res) onSyncAnswer(res.answer, res.explanation);
  };

  return (
    <div className="p-3 bg-[#F8FAFC] border border-[#DCE3EA] rounded space-y-3">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5EBF1]">
        <div className="flex items-center gap-2">
          <select
            value={diagram.kind}
            onChange={(e) =>
              onChangeDiagram(createDefaultDiagram(e.target.value as DiagramSpec['kind']))
            }
            className="px-2 py-1 text-xs font-semibold bg-white border border-[#CBD5E1] rounded"
          >
            {DIAGRAM_OPTIONS.map((opt) => (
              <option key={opt.kind} value={opt.kind}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={diagramLabel ?? ''}
            onChange={(e) => onChangeLabel(e.target.value)}
            placeholder="ラベル（自動: 図 1）"
            className="w-28 px-2 py-1 text-xs bg-white border border-[#CBD5E1] rounded"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {canRecalc && (
            <button
              type="button"
              onClick={handleRecalc}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1E40AF] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <Calculator className="w-3 h-3" />
              図から解答を再計算
            </button>
          )}
          <button
            type="button"
            onClick={() => onChangeDiagram(undefined)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-red-700 hover:bg-red-50 rounded cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            図を外す
          </button>
        </div>
      </div>

      {/* Type-specific parameter controls */}
      {diagram.kind === 'boxplot' && (
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-600 mb-0.5">向き</label>
              <select
                value={diagram.orientation}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    orientation: e.target.value as 'horizontal' | 'vertical',
                  })
                }
                className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
              >
                <option value="horizontal">横型（1群）</option>
                <option value="vertical">縦型（比較）</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">単位</label>
              <input
                type="text"
                value={diagram.unit}
                onChange={(e) => onChangeDiagram({ ...diagram, unit: e.target.value })}
                className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">穴埋め箇所</label>
              <select
                value={diagram.blankField ?? 'none'}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    blankField: e.target.value as 'q1' | 'median' | 'q3' | 'none',
                  })
                }
                className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
              >
                <option value="none">なし</option>
                <option value="q1">第1四分位数</option>
                <option value="median">中央値</option>
                <option value="q3">第3四分位数</option>
              </select>
            </div>
          </div>

          {diagram.orientation === 'horizontal' && (
            <div>
              <label className="block text-slate-600 mb-0.5">
                生データ（カンマ区切りで入力すると四分位数を自動計算）
              </label>
              <input
                type="text"
                value={(diagram.rawDataList ?? []).join(', ')}
                onChange={(e) => {
                  const nums = e.target.value
                    .split(/[,、\s]+/)
                    .map((s) => Number(s.trim()))
                    .filter((n) => Number.isFinite(n));
                  if (nums.length >= 4) {
                    const stats = computeQuartiles(nums);
                    onChangeDiagram({
                      ...diagram,
                      rawDataList: nums,
                      axisMin: Math.min(0, stats.min - 1),
                      axisMax: stats.max + 1,
                      series: [{ label: '', ...stats }],
                    });
                  } else {
                    onChangeDiagram({ ...diagram, rawDataList: nums });
                  }
                }}
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          )}
        </div>
      )}

      {diagram.kind === 'histogram' && (
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-600 mb-0.5">開始階級</label>
              <input
                type="number"
                value={diagram.classStart}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, classStart: Number(e.target.value) || 0 })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">階級の幅</label>
              <input
                type="number"
                min={1}
                value={diagram.classWidth}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    classWidth: Math.max(1, Number(e.target.value) || 5),
                  })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">単位</label>
              <input
                type="text"
                value={diagram.unit}
                onChange={(e) => onChangeDiagram({ ...diagram, unit: e.target.value })}
                className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">各階級の度数（カンマ区切り）</label>
            <input
              type="text"
              value={diagram.frequencies.join(', ')}
              onChange={(e) => {
                const nums = e.target.value
                  .split(/[,、\s]+/)
                  .map((s) => Math.max(0, Number(s.trim()) || 0));
                if (nums.length > 0) onChangeDiagram({ ...diagram, frequencies: nums });
              }}
              className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={diagram.showPolygon}
              onChange={(e) => onChangeDiagram({ ...diagram, showPolygon: e.target.checked })}
            />
            <span>度数折れ線（折れ線グラフ）を重ねて表示</span>
          </label>
        </div>
      )}

      {diagram.kind === 'frequency_table' && (
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-600 mb-0.5">開始値</label>
              <input
                type="number"
                value={diagram.classStart}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, classStart: Number(e.target.value) || 0 })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">階級の幅</label>
              <input
                type="number"
                min={1}
                value={diagram.classWidth}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    classWidth: Math.max(1, Number(e.target.value) || 3),
                  })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">単位</label>
              <input
                type="text"
                value={diagram.unit}
                onChange={(e) => onChangeDiagram({ ...diagram, unit: e.target.value })}
                className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">A群の度数（カンマ区切り）</label>
            <input
              type="text"
              value={diagram.freqA.join(', ')}
              onChange={(e) => {
                const nums = e.target.value
                  .split(/[,、\s]+/)
                  .map((s) => Math.max(0, Number(s.trim()) || 0));
                if (nums.length > 0) onChangeDiagram({ ...diagram, freqA: nums });
              }}
              className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(diagram.showRelativeFreq)}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    showRelativeFreq: e.target.checked,
                    groupBLabel: e.target.checked ? undefined : diagram.groupBLabel,
                  })
                }
              />
              <span>相対度数の列を表示</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={(diagram.maskedRows ?? []).length > 0}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    maskedRows: e.target.checked
                      ? [Math.max(0, diagram.freqA.length - 1)]
                      : [],
                  })
                }
              />
              <span>最下行を網掛け（消えた表モード）</span>
            </label>
          </div>
        </div>
      )}

      {diagram.kind === 'pie_chart' && (
        <div className="space-y-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">タイトル</label>
            <input
              type="text"
              value={diagram.title ?? ''}
              onChange={(e) => onChangeDiagram({ ...diagram, title: e.target.value })}
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            />
          </div>
          <div className="space-y-1">
            {diagram.slices.map((sl, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5">
                <input
                  type="text"
                  value={sl.label}
                  onChange={(e) => {
                    const next = diagram.slices.map((s, i) =>
                      i === idx ? { ...s, label: e.target.value } : s
                    );
                    onChangeDiagram({ ...diagram, slices: next });
                  }}
                  className="col-span-7 px-2 py-1 bg-white border border-[#CBD5E1] rounded"
                />
                <input
                  type="number"
                  min={1}
                  value={sl.value}
                  onChange={(e) => {
                    const next = diagram.slices.map((s, i) =>
                      i === idx ? { ...s, value: Math.max(1, Number(e.target.value) || 1) } : s
                    );
                    onChangeDiagram({ ...diagram, slices: next });
                  }}
                  className="col-span-5 px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {diagram.kind === 'probability' && (
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">種類</label>
            <select
              value={diagram.variant}
              onChange={(e) =>
                onChangeDiagram({
                  ...diagram,
                  variant: e.target.value as 'balls' | 'dice',
                })
              }
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            >
              <option value="balls">袋と赤玉・白玉</option>
              <option value="dice">2つのさいころ</option>
            </select>
          </div>
          {diagram.variant === 'balls' && (
            <>
              <div>
                <label className="block text-slate-600 mb-0.5">赤玉（個）</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={diagram.redCount ?? 2}
                  onChange={(e) =>
                    onChangeDiagram({ ...diagram, redCount: Number(e.target.value) || 1 })
                  }
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-0.5">白玉（個）</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={diagram.whiteCount ?? 3}
                  onChange={(e) =>
                    onChangeDiagram({ ...diagram, whiteCount: Number(e.target.value) || 1 })
                  }
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
            </>
          )}
        </div>
      )}

      {diagram.kind === 'function_graph' && (
        <div className="space-y-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">グラフ種別</label>
            <select
              value={diagram.variant}
              onChange={(e) => {
                const v = e.target.value as typeof diagram.variant;
                if (v === 'linear') {
                  onChangeDiagram({
                    kind: 'function_graph',
                    variant: 'linear',
                    xMin: -6,
                    xMax: 6,
                    yMin: -6,
                    yMax: 6,
                    a1: 1,
                    b1: 1,
                    a2: -1,
                    b2: 5,
                  });
                } else if (v === 'inverse') {
                  onChangeDiagram({
                    kind: 'function_graph',
                    variant: 'inverse',
                    xMin: -6,
                    xMax: 6,
                    yMin: -6,
                    yMax: 6,
                    k: 6,
                  });
                } else if (v === 'quadratic') {
                  onChangeDiagram({
                    kind: 'function_graph',
                    variant: 'quadratic',
                    xMin: -5,
                    xMax: 5,
                    yMin: -2,
                    yMax: 10,
                    quadA: 0.5,
                    pointX1: -2,
                    pointX2: 4,
                  });
                } else if (v === 'parabola_compare') {
                  onChangeDiagram({
                    kind: 'function_graph',
                    variant: 'parabola_compare',
                    xMin: -4,
                    xMax: 4,
                    yMin: -4,
                    yMax: 6,
                  });
                } else {
                  onChangeDiagram({
                    kind: 'function_graph',
                    variant: 'travel',
                    xMin: 0,
                    xMax: 16,
                    yMin: 0,
                    yMax: 1300,
                    travelPoints: [
                      { x: 0, y: 0 },
                      { x: 5, y: 400 },
                      { x: 6, y: 400 },
                      { x: 10, y: 0 },
                      { x: 11, y: 0 },
                      { x: 15, y: 1200 },
                    ],
                    caption: '秋さんのグラフ',
                  });
                }
              }}
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            >
              <option value="linear">一次関数（2直線）</option>
              <option value="inverse">反比例（双曲線）</option>
              <option value="quadratic">二次関数 y=ax² と直線</option>
              <option value="parabola_compare">放物線の開き比較（ア〜オ）</option>
              <option value="travel">速さと時間の折れ線（ダイヤグラム）</option>
            </select>
          </div>

          {diagram.variant === 'linear' && (
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-slate-600">傾き a₁</label>
                <input
                  type="number"
                  step={0.5}
                  value={diagram.a1 ?? 1}
                  onChange={(e) => onChangeDiagram({ ...diagram, a1: Number(e.target.value) })}
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600">切片 b₁</label>
                <input
                  type="number"
                  value={diagram.b1 ?? 0}
                  onChange={(e) => onChangeDiagram({ ...diagram, b1: Number(e.target.value) })}
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600">傾き a₂</label>
                <input
                  type="number"
                  step={0.5}
                  value={diagram.a2 ?? -1}
                  onChange={(e) => onChangeDiagram({ ...diagram, a2: Number(e.target.value) })}
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600">切片 b₂</label>
                <input
                  type="number"
                  value={diagram.b2 ?? 4}
                  onChange={(e) => onChangeDiagram({ ...diagram, b2: Number(e.target.value) })}
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
            </div>
          )}

          {diagram.variant === 'inverse' && (
            <div>
              <label className="block text-slate-600 mb-0.5">比例定数 a（y = a/x）</label>
              <input
                type="number"
                value={diagram.k ?? 6}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, k: Number(e.target.value) || 6 })
                }
                className="w-32 px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          )}

          {diagram.variant === 'quadratic' && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-slate-600">係数 a (y=ax²)</label>
                <input
                  type="number"
                  step={0.25}
                  value={diagram.quadA ?? 0.5}
                  onChange={(e) =>
                    onChangeDiagram({ ...diagram, quadA: Number(e.target.value) || 0.5 })
                  }
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600">点Aの x座標</label>
                <input
                  type="number"
                  value={diagram.pointX1 ?? -2}
                  onChange={(e) =>
                    onChangeDiagram({ ...diagram, pointX1: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
              <div>
                <label className="block text-slate-600">点Bの x座標</label>
                <input
                  type="number"
                  value={diagram.pointX2 ?? 4}
                  onChange={(e) =>
                    onChangeDiagram({ ...diagram, pointX2: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {diagram.kind === 'inverse_table' && (
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">比例定数 a (xy=a)</label>
            <input
              type="number"
              value={diagram.k}
              onChange={(e) =>
                onChangeDiagram({ ...diagram, k: Number(e.target.value) || 6 })
              }
              className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">空欄の位置</label>
            <select
              value={diagram.blankIndex}
              onChange={(e) =>
                onChangeDiagram({ ...diagram, blankIndex: Number(e.target.value) })
              }
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            >
              {diagram.xValues.map((xv, i) =>
                xv === 0 ? null : (
                  <option key={i} value={i}>
                    x = {xv} の下
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">空欄文字</label>
            <input
              type="text"
              value={diagram.blankLabel}
              onChange={(e) => onChangeDiagram({ ...diagram, blankLabel: e.target.value })}
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            />
          </div>
        </div>
      )}

      {diagram.kind === 'plane_angle' && (
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">図のパターン</label>
            <select
              value={diagram.variant}
              onChange={(e) =>
                onChangeDiagram({
                  ...diagram,
                  variant: e.target.value as typeof diagram.variant,
                })
              }
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            >
              <option value="parallel_triangle">平行線と交差（PDF型）</option>
              <option value="parallel_zigzag">平行線とくの字</option>
              <option value="circle_inscribed">円周角と中心角</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">角度1（°）</label>
            <input
              type="number"
              min={10}
              max={85}
              value={diagram.angle1}
              onChange={(e) =>
                onChangeDiagram({ ...diagram, angle1: Number(e.target.value) || 40 })
              }
              className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
            />
          </div>
          {diagram.variant !== 'circle_inscribed' && (
            <div>
              <label className="block text-slate-600 mb-0.5">角度2（°）</label>
              <input
                type="number"
                min={10}
                max={85}
                value={diagram.angle2}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, angle2: Number(e.target.value) || 50 })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          )}
        </div>
      )}

      {diagram.kind === 'construction' && (
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">作図の種類</label>
            <select
              value={diagram.variant}
              onChange={(e) =>
                onChangeDiagram({
                  ...diagram,
                  variant: e.target.value as typeof diagram.variant,
                })
              }
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            >
              <option value="circle_tangent">円の接線（PDF型）</option>
              <option value="perp_bisector">垂直二等分線</option>
              <option value="angle_bisector">角の二等分線</option>
              <option value="perp_from_point">点Pから直線ℓへの垂線</option>
            </select>
          </div>
          <div className="flex items-end text-[11px] text-slate-500 pb-1">
            ※ 右上の「模範解答つき確認」をONにするとコンパス弧の解答図を表示します
          </div>
        </div>
      )}

      {diagram.kind === 'proof_figure' && (
        <div className="text-xs">
          <label className="block text-slate-600 mb-0.5">証明図形テンプレート</label>
          <select
            value={diagram.variant}
            onChange={(e) =>
              onChangeDiagram({
                ...diagram,
                variant: e.target.value as typeof diagram.variant,
              })
            }
            className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
          >
            <option value="rectangle_segments">長方形内の交差線分（PDF R8 問4型）</option>
            <option value="butterfly_parallel">平行線とちょうちょ型（相似・合同）</option>
            <option value="isosceles_median">二等辺三角形と中線</option>
          </select>
        </div>
      )}

      {diagram.kind === 'pythagorean' && (
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <label className="block text-slate-600 mb-0.5">図の種類</label>
            <select
              value={diagram.variant}
              onChange={(e) =>
                onChangeDiagram({
                  ...diagram,
                  variant: e.target.value as 'right_triangle' | 'circle_chord',
                  unknownSide: e.target.value === 'circle_chord' ? 'chord' : 'hypotenuse',
                })
              }
              className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
            >
              <option value="right_triangle">直角三角形</option>
              <option value="circle_chord">円と弦</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">
              {diagram.variant === 'circle_chord' ? '中心からの距離' : '辺 a'}
            </label>
            <input
              type="number"
              min={1}
              value={diagram.a}
              onChange={(e) =>
                onChangeDiagram({ ...diagram, a: Math.max(1, Number(e.target.value) || 3) })
              }
              className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-0.5">
              {diagram.variant === 'circle_chord' ? '半径 r' : '辺 b'}
            </label>
            <input
              type="number"
              min={1}
              value={diagram.b}
              onChange={(e) =>
                onChangeDiagram({ ...diagram, b: Math.max(1, Number(e.target.value) || 5) })
              }
              className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
            />
          </div>
        </div>
      )}

      {diagram.kind === 'solid_3d' && (
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-4 gap-2">
            <div className="col-span-2">
              <label className="block text-slate-600 mb-0.5">立体の種類</label>
              <select
                value={diagram.shape}
                onChange={(e) =>
                  onChangeDiagram({
                    ...diagram,
                    shape: e.target.value as typeof diagram.shape,
                  })
                }
                className="w-full px-2 py-1 bg-white border border-[#CBD5E1] rounded"
              >
                <option value="cone">円錐</option>
                <option value="cube">立方体</option>
                <option value="cuboid">直方体</option>
                <option value="square_pyramid">正四角錐</option>
                <option value="triangular_pyramid">三角錐</option>
                <option value="sphere">球</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 mb-0.5">
                {diagram.shape === 'cone' || diagram.shape === 'sphere' ? '半径' : '辺 / 横'}
              </label>
              <input
                type="number"
                min={1}
                value={diagram.a}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, a: Math.max(1, Number(e.target.value) || 2) })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            {diagram.shape !== 'cube' && diagram.shape !== 'sphere' && (
              <div>
                <label className="block text-slate-600 mb-0.5">
                  {diagram.shape === 'cone' ? '母線' : diagram.shape === 'cuboid' ? '縦' : '高さ / 辺'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={diagram.b ?? 6}
                  onChange={(e) =>
                    onChangeDiagram({ ...diagram, b: Math.max(1, Number(e.target.value) || 6) })
                  }
                  className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
                />
              </div>
            )}
          </div>

          {(diagram.shape === 'cuboid' || diagram.shape === 'triangular_pyramid') && (
            <div className="w-28">
              <label className="block text-slate-600 mb-0.5">高さ</label>
              <input
                type="number"
                min={1}
                value={diagram.c ?? 4}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, c: Math.max(1, Number(e.target.value) || 4) })
                }
                className="w-full px-2 py-1 font-mono-num bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          )}

          {diagram.shape === 'cone' && (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(diagram.showShortestString)}
                onChange={(e) =>
                  onChangeDiagram({ ...diagram, showShortestString: e.target.checked })
                }
              />
              <span>側面を1周する「最短の糸」と点Aを描画（PDF R8 問2 III型）</span>
            </label>
          )}
        </div>
      )}
    </div>
  );
};
