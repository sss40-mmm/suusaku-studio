import React from 'react';
import {
  BoxPlotDiagram,
  FrequencyTableDiagram,
  HistogramDiagram,
  PieChartDiagram,
  ProbabilityDiagram,
} from '../../types/test';

// ==========================================
// 1. Box Plot (Horizontal & Comparative Vertical)
// ==========================================
export const BoxPlotSvg: React.FC<{ spec: BoxPlotDiagram }> = ({ spec }) => {
  const { orientation, unit, axisMin, axisMax, axisStep, series, blankField, blankLabel } = spec;
  const span = Math.max(1, axisMax - axisMin);

  if (orientation === 'horizontal') {
    const s = series[0] ?? { label: '', min: 1, q1: 4, median: 6, q3: 7, max: 17 };
    const w = 270;
    const h = 110;
    const padL = 20;
    const padR = 38;
    const boxTop = 18;
    const boxH = 56;
    const plotW = w - padL - padR;
    const toX = (v: number) => padL + ((v - axisMin) / span) * plotW;

    const xMin = toX(s.min);
    const xQ1 = toX(s.q1);
    const xMed = toX(s.median);
    const xQ3 = toX(s.q3);
    const xMax = toX(s.max);
    const midY = boxTop + boxH / 2;

    const marks: Array<{ key: 'min' | 'q1' | 'median' | 'q3' | 'max'; x: number; val: number }> = [
      { key: 'min', x: xMin, val: s.min },
      { key: 'q1', x: xQ1, val: s.q1 },
      { key: 'median', x: xMed, val: s.median },
      { key: 'q3', x: xQ3, val: s.q3 },
      { key: 'max', x: xMax, val: s.max },
    ];

    return (
      <div className="space-y-2">
        {spec.rawDataList && spec.rawDataList.length > 0 && (
          <div className="border border-black px-2.5 py-1.5 text-[12px] font-exam-serif bg-white">
            <div className="font-exam-gothic font-bold text-[11px] mb-0.5">〔データ〕</div>
            <div className="leading-relaxed tracking-wide">
              {spec.rawDataList.join('、')}
            </div>
            <div className="text-right text-[11px] mt-0.5">（単位：{unit}）</div>
          </div>
        )}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          className="block max-w-full h-auto bg-white"
        >
          {/* Outer exam frame matching R8 PDF p.2 Fig 1 */}
          <rect x={padL - 8} y={boxTop} width={plotW + 16} height={boxH} fill="none" stroke="#000" strokeWidth={1.1} />

          {/* Whiskers */}
          <line x1={xMin} y1={midY} x2={xQ1} y2={midY} stroke="#000" strokeWidth={1.3} />
          <line x1={xQ3} y1={midY} x2={xMax} y2={midY} stroke="#000" strokeWidth={1.3} />
          <line x1={xMin} y1={midY - 12} x2={xMin} y2={midY + 12} stroke="#000" strokeWidth={1.3} />
          <line x1={xMax} y1={midY - 12} x2={xMax} y2={midY + 12} stroke="#000" strokeWidth={1.3} />

          {/* Box Q1..Q3 */}
          <rect
            x={xQ1}
            y={midY - 16}
            width={Math.max(2, xQ3 - xQ1)}
            height={32}
            fill="#fff"
            stroke="#000"
            strokeWidth={1.3}
          />
          {/* Median line */}
          <line x1={xMed} y1={midY - 16} x2={xMed} y2={midY + 16} stroke="#000" strokeWidth={1.8} />

          {/* Bottom labels + optional blank box */}
          {marks.map((m) => {
            const isBlank = blankField && blankField !== 'none' && m.key === blankField;
            if (isBlank) {
              return (
                <g key={m.key}>
                  <rect x={m.x - 10} y={boxTop + boxH + 7} width={20} height={18} fill="#fff" stroke="#000" strokeWidth={1.1} />
                  <text
                    x={m.x}
                    y={boxTop + boxH + 20}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight="bold"
                    fill="#000"
                  >
                    {blankLabel || 'あ'}
                  </text>
                </g>
              );
            }
            return (
              <text
                key={m.key}
                x={m.x}
                y={boxTop + boxH + 20}
                textAnchor="middle"
                fontSize={11}
                fill="#000"
              >
                {m.val}
              </text>
            );
          })}
          <text x={w - 4} y={boxTop + boxH + 20} textAnchor="end" fontSize={11} fill="#000">
            （{unit}）
          </text>
        </svg>
      </div>
    );
  }

  // Vertical comparative box plot (matching R7 PDF p.4 Fig 1 A vs B)
  const w = 230;
  const h = 215;
  const padL = 44;
  const padR = 16;
  const padT = 26;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toY = (v: number) => padT + plotH - ((v - axisMin) / span) * plotH;

  const ticks: number[] = [];
  const step = Math.max(1, axisStep || Math.round(span / 5));
  for (let v = axisMin; v <= axisMax + 0.0001; v += step) {
    ticks.push(Math.round(v * 100) / 100);
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block max-w-full h-auto bg-white"
    >
      <text x={padL - 8} y={14} textAnchor="end" fontSize={11} fill="#000">
        ({unit})
      </text>
      {/* Plot frame */}
      <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#000" strokeWidth={1.1} />

      {/* Horizontal grid & y-axis ticks */}
      {ticks.map((t) => {
        const y = toY(t);
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#999" strokeWidth={0.7} strokeDasharray="2 2" />
            <text x={padL - 6} y={y + 4} textAnchor="end" fontSize={11} fill="#000">
              {t}
            </text>
          </g>
        );
      })}

      {/* Vertical box series */}
      {series.map((s, idx) => {
        const cx = padL + ((idx + 0.5) / Math.max(1, series.length)) * plotW;
        const boxW = Math.min(36, plotW / (series.length * 2.2));
        const yMin = toY(s.min);
        const yQ1 = toY(s.q1);
        const yMed = toY(s.median);
        const yQ3 = toY(s.q3);
        const yMax = toY(s.max);
        return (
          <g key={s.label + idx}>
            <line x1={cx} y1={padT} x2={cx} y2={padT + plotH} stroke="#ccc" strokeWidth={0.7} />
            {/* Whiskers */}
            <line x1={cx} y1={yMax} x2={cx} y2={yQ3} stroke="#000" strokeWidth={1.3} />
            <line x1={cx} y1={yQ1} x2={cx} y2={yMin} stroke="#000" strokeWidth={1.3} />
            <line x1={cx - 10} y1={yMax} x2={cx + 10} y2={yMax} stroke="#000" strokeWidth={1.3} />
            <line x1={cx - 10} y1={yMin} x2={cx + 10} y2={yMin} stroke="#000" strokeWidth={1.3} />
            {/* Box */}
            <rect
              x={cx - boxW / 2}
              y={yQ3}
              width={boxW}
              height={Math.max(2, yQ1 - yQ3)}
              fill="#fff"
              stroke="#000"
              strokeWidth={1.3}
            />
            {/* Median */}
            <line x1={cx - boxW / 2} y1={yMed} x2={cx + boxW / 2} y2={yMed} stroke="#000" strokeWidth={1.8} />
            {/* Group Label */}
            <text x={cx} y={padT + plotH + 17} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#000">
              {s.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ==========================================
// 2. Histogram & Frequency Polygon
// ==========================================
export const HistogramSvg: React.FC<{ spec: HistogramDiagram }> = ({ spec }) => {
  const { unit, classStart, classWidth, frequencies, showPolygon, yLabel = '人数（人）' } = spec;
  const n = Math.max(1, frequencies.length);
  const maxFreq = Math.max(4, ...frequencies);
  const yMax = Math.ceil((maxFreq + 1) / 2) * 2;

  const w = 265;
  const h = 195;
  const padL = 38;
  const padR = 18;
  const padT = 24;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const barW = plotW / (n + 1);

  const toY = (v: number) => padT + plotH - (v / yMax) * plotH;
  const yStep = yMax <= 10 ? 2 : yMax <= 20 ? 5 : 10;
  const yTicks: number[] = [];
  for (let v = 0; v <= yMax; v += yStep) yTicks.push(v);

  const polyPoints: Array<[number, number]> = [
    [padL + barW * 0.5, toY(0)],
    ...frequencies.map((f, i): [number, number] => [padL + barW * (i + 1) + barW / 2, toY(f)]),
    [padL + barW * (n + 1) + barW * 0.2, toY(0)],
  ];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block max-w-full h-auto bg-white"
    >
      <text x={8} y={14} fontSize={10.5} fill="#000">
        {yLabel}
      </text>

      {/* Grid lines */}
      {yTicks.map((t) => {
        const y = toY(t);
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#bbb" strokeWidth={0.7} strokeDasharray="2 2" />
            <text x={padL - 5} y={y + 3.5} textAnchor="end" fontSize={10} fill="#000">
              {t}
            </text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#000" strokeWidth={1.2} />
      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#000" strokeWidth={1.2} />

      {/* Bars */}
      {frequencies.map((f, i) => {
        const x = padL + barW * (i + 0.5);
        const y = toY(f);
        const bh = padT + plotH - y;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={Math.max(0, bh)}
            fill="#E5E7EB"
            stroke="#000"
            strokeWidth={1.1}
          />
        );
      })}

      {/* Frequency polygon */}
      {showPolygon && (
        <g>
          <polyline
            fill="none"
            stroke="#000"
            strokeWidth={1.6}
            points={polyPoints.map(([x, y]) => `${x},${y}`).join(' ')}
          />
          {frequencies.map((f, i) => (
            <circle
              key={i}
              cx={padL + barW * (i + 1)}
              cy={toY(f)}
              r={2.4}
              fill="#000"
            />
          ))}
        </g>
      )}

      {/* X ticks */}
      {Array.from({ length: n + 1 }).map((_, i) => {
        const x = padL + barW * (i + 0.5);
        const val = classStart + i * classWidth;
        return (
          <g key={i}>
            <line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 4} stroke="#000" strokeWidth={1} />
            <text x={x} y={padT + plotH + 15} textAnchor="middle" fontSize={10} fill="#000">
              {val}
            </text>
          </g>
        );
      })}

      <text x={w - 4} y={h - 4} textAnchor="end" fontSize={10} fill="#000">
        （{unit}）
      </text>
    </svg>
  );
};

// ==========================================
// 3. Frequency Distribution Table (PDF R8 p.4 & R7 p.3 style)
// ==========================================
export const FrequencyTableView: React.FC<{ spec: FrequencyTableDiagram }> = ({ spec }) => {
  const {
    unit,
    groupALabel,
    groupBLabel,
    classStart,
    classWidth,
    freqA,
    freqB,
    showRelativeFreq,
    maskedRows = [],
  } = spec;

  const totalA = freqA.reduce((a, b) => a + b, 0);
  const totalB = freqB ? freqB.reduce((a, b) => a + b, 0) : 0;
  const hasB = Boolean(groupBLabel && freqB && freqB.length === freqA.length);
  const maskStyle = {
    backgroundImage:
      'repeating-linear-gradient(135deg, #cbd5e1 0px, #cbd5e1 2px, #f1f5f9 2px, #f1f5f9 5px)',
  };

  return (
    <table className="border-collapse border border-black text-[12px] font-exam-serif bg-white text-black">
      <thead>
        <tr>
          <th
            rowSpan={hasB ? 2 : 1}
            className="border border-black px-2.5 py-1 text-center font-normal whitespace-nowrap"
          >
            階級（{unit}）
          </th>
          {hasB ? (
            <>
              <th className="border border-black px-2.5 py-1 text-center font-normal whitespace-nowrap">
                {groupALabel}
              </th>
              <th className="border border-black px-2.5 py-1 text-center font-normal whitespace-nowrap">
                {groupBLabel}
              </th>
            </>
          ) : (
            <>
              <th className="border border-black px-2.5 py-1 text-center font-normal whitespace-nowrap">
                {groupALabel || '度数（人）'}
              </th>
              {showRelativeFreq && (
                <th className="border border-black px-2.5 py-1 text-center font-normal whitespace-nowrap">
                  相対度数
                </th>
              )}
            </>
          )}
        </tr>
        {hasB && (
          <tr>
            <th className="border border-black px-2 py-0.5 text-center font-normal text-[11px]">
              度数（人）
            </th>
            <th className="border border-black px-2 py-0.5 text-center font-normal text-[11px]">
              度数（人）
            </th>
          </tr>
        )}
      </thead>
      <tbody>
        {freqA.map((val, i) => {
          const lo = classStart + i * classWidth;
          const hi = lo + classWidth;
          const isMasked = maskedRows.includes(i);
          const rel = totalA > 0 ? (val / totalA).toFixed(2) : '0.00';
          return (
            <tr key={i}>
              <td className="border border-black px-2 py-0.5 text-center whitespace-nowrap font-mono-num">
                {i === 0 ? (
                  <>
                    {lo}
                    <sup className="text-[8px]">以上</sup>〜{hi}
                    <sup className="text-[8px]">未満</sup>
                  </>
                ) : (
                  `${lo} 〜 ${hi}`
                )}
              </td>
              <td
                style={isMasked ? maskStyle : undefined}
                className="border border-black px-2.5 py-0.5 text-right font-mono-num"
              >
                {isMasked ? '　' : val}
              </td>
              {hasB && freqB && (
                <td
                  style={isMasked ? maskStyle : undefined}
                  className="border border-black px-2.5 py-0.5 text-right font-mono-num"
                >
                  {isMasked ? '　' : freqB[i]}
                </td>
              )}
              {!hasB && showRelativeFreq && (
                <td
                  style={isMasked ? maskStyle : undefined}
                  className="border border-black px-2.5 py-0.5 text-right font-mono-num"
                >
                  {isMasked ? '　' : rel}
                </td>
              )}
            </tr>
          );
        })}
        <tr>
          <td className="border border-black px-2 py-1 text-center font-normal">計</td>
          <td
            style={maskedRows.includes(-1) ? maskStyle : undefined}
            className="border border-black px-2.5 py-1 text-right font-mono-num"
          >
            {maskedRows.includes(-1) ? '　' : totalA}
          </td>
          {hasB && (
            <td
              style={maskedRows.includes(-1) ? maskStyle : undefined}
              className="border border-black px-2.5 py-1 text-right font-mono-num"
            >
              {maskedRows.includes(-1) ? '　' : totalB}
            </td>
          )}
          {!hasB && showRelativeFreq && (
            <td className="border border-black px-2.5 py-1 text-right font-mono-num">1.00</td>
          )}
        </tr>
      </tbody>
    </table>
  );
};

// ==========================================
// 4. Pie Chart (Print-friendly monochrome fills)
// ==========================================
export const PieChartSvg: React.FC<{ spec: PieChartDiagram }> = ({ spec }) => {
  const total = Math.max(
    1,
    spec.slices.reduce((sum, s) => sum + Math.max(0, s.value), 0)
  );
  const size = 210;
  const cx = 105;
  const cy = 105;
  const r = 74;
  const fills = ['#FFFFFF', '#E5E7EB', '#D1D5DB', '#F3F4F6', '#9CA3AF'];

  let currentAngle = -Math.PI / 2; // Start at 12 o'clock

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size + (spec.title ? 16 : 0)}
      viewBox={`0 0 ${size} ${size + (spec.title ? 16 : 0)}`}
      className="block max-w-full h-auto bg-white"
    >
      {spec.title && (
        <text x={cx} y={13} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#000">
          {spec.title}
        </text>
      )}
      <g transform={spec.title ? 'translate(0, 14)' : undefined}>
        {spec.slices.map((slice, idx) => {
          const ratio = Math.max(0, slice.value) / total;
          const angle = ratio * Math.PI * 2;
          const start = currentAngle;
          const end = currentAngle + angle;
          currentAngle = end;

          const x1 = cx + r * Math.cos(start);
          const y1 = cy + r * Math.sin(start);
          const x2 = cx + r * Math.cos(end);
          const y2 = cy + r * Math.sin(end);
          const largeArc = angle > Math.PI ? 1 : 0;

          const mid = start + angle / 2;
          const lx = cx + r * 0.62 * Math.cos(mid);
          const ly = cy + r * 0.62 * Math.sin(mid);
          const pct = Math.round(ratio * 100);

          const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          return (
            <g key={slice.label + idx}>
              <path
                d={d}
                fill={fills[idx % fills.length]}
                stroke="#000"
                strokeWidth={1.1}
              />
              {pct >= 7 && (
                <>
                  <text x={lx} y={ly - 2} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#000">
                    {slice.label}
                  </text>
                  <text x={lx} y={ly + 10} textAnchor="middle" fontSize={9.5} fill="#000">
                    {pct}%
                  </text>
                </>
              )}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={1.3} />
      </g>
    </svg>
  );
};

// ==========================================
// 5. Probability Illustrations (Balls in Bag / Two Dice)
// ==========================================
export const ProbabilitySvg: React.FC<{ spec: ProbabilityDiagram }> = ({ spec }) => {
  if (spec.variant === 'dice') {
    const drawDie = (ox: number, oy: number, topVal: number, leftVal: number, rightVal: number) => {
      const pipCoords = (val: number): Array<[number, number]> => {
        const map: Record<number, Array<[number, number]>> = {
          1: [[0.5, 0.5]],
          2: [[0.25, 0.25], [0.75, 0.75]],
          3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
          4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]],
          5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
          6: [[0.25, 0.2], [0.75, 0.2], [0.25, 0.5], [0.75, 0.5], [0.25, 0.8], [0.75, 0.8]],
        };
        return map[val] ?? map[1];
      };
      // Isometric cube faces
      const s = 26;
      const dx = s * 0.86;
      const dy = s * 0.48;
      return (
        <g transform={`translate(${ox},${oy})`}>
          {/* Top face */}
          <polygon points={`0,${-dy} ${dx},0 0,${dy} ${-dx},0`} fill="#fff" stroke="#000" strokeWidth={1.1} />
          {/* Left face */}
          <polygon points={`${-dx},0 0,${dy} 0,${dy + s} ${-dx},${s}`} fill="#f3f4f6" stroke="#000" strokeWidth={1.1} />
          {/* Right face */}
          <polygon points={`${dx},0 0,${dy} 0,${dy + s} ${dx},${s}`} fill="#fff" stroke="#000" strokeWidth={1.1} />
          {/* Top pips */}
          {pipCoords(topVal).map(([u, v], i) => {
            const px = (u - v) * dx;
            const py = -dy + (u + v) * dy;
            return <circle key={`t${i}`} cx={px} cy={py} r={2} fill="#000" />;
          })}
          {/* Left pips */}
          {pipCoords(leftVal).map(([u, v], i) => {
            const px = -dx + u * dx;
            const py = u * dy + v * s;
            return <circle key={`l${i}`} cx={px} cy={py} r={1.8} fill="#000" />;
          })}
          {/* Right pips */}
          {pipCoords(rightVal).map(([u, v], i) => {
            const px = u * dx;
            const py = dy - u * dy + v * s;
            return <circle key={`r${i}`} cx={px} cy={py} r={1.8} fill="#000" />;
          })}
        </g>
      );
    };

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={140}
        height={80}
        viewBox="0 0 140 80"
        className="block max-w-full h-auto bg-white"
      >
        {drawDie(38, 25, spec.diceValues?.[0] ?? 2, 1, 3)}
        {drawDie(100, 25, spec.diceValues?.[1] ?? 5, 4, 6)}
      </svg>
    );
  }

  // Bag with Red & White balls (matching R8 PDF p.2 問1(7))
  const red = Math.min(6, Math.max(1, spec.redCount ?? 2));
  const white = Math.min(6, Math.max(1, spec.whiteCount ?? 3));
  const balls: Array<'赤' | '白'> = [
    ...Array<'赤'>(red).fill('赤'),
    ...Array<'白'>(white).fill('白'),
  ];
  const positions: Array<[number, number]> = [
    [44, 64],
    [66, 64],
    [88, 64],
    [55, 46],
    [77, 46],
    [33, 46],
    [99, 46],
    [44, 30],
    [66, 30],
    [88, 30],
    [55, 78],
    [77, 78],
  ];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={132}
      height={96}
      viewBox="0 0 132 96"
      className="block max-w-full h-auto bg-white"
    >
      {/* Bag silhouette */}
      <path
        d="M 46 18 C 44 10, 54 10, 58 14 C 63 8, 69 8, 74 14 C 78 10, 88 10, 86 18 L 80 26 C 106 34, 114 54, 110 72 C 107 84, 92 88, 66 88 C 40 88, 25 84, 22 72 C 18 54, 26 34, 52 26 Z"
        fill="#FAFAFA"
        stroke="#000"
        strokeWidth={1.1}
      />
      <line x1={48} y1={24} x2={84} y2={24} stroke="#000" strokeWidth={1.1} />

      {balls.slice(0, positions.length).map((color, i) => {
        const [bx, by] = positions[i];
        const isRed = color === '赤';
        return (
          <g key={i}>
            <circle
              cx={bx}
              cy={by}
              r={9.5}
              fill={isRed ? '#CBD5E1' : '#FFFFFF'}
              stroke="#000"
              strokeWidth={1.1}
            />
            <text x={bx} y={by + 3.5} textAnchor="middle" fontSize={9.5} fontWeight="bold" fill="#000">
              {color}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
