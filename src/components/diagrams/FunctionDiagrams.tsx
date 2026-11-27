import React from 'react';
import { FunctionGraphDiagram, InverseTableDiagram } from '../../types/test';

export const FunctionGraphSvg: React.FC<{ spec: FunctionGraphDiagram }> = ({ spec }) => {
  const { variant, xMin, xMax, yMin, yMax } = spec;

  const w = 230;
  const h = 225;
  const padL = 26;
  const padR = 22;
  const padT = 22;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const xSpan = Math.max(1, xMax - xMin);
  const ySpan = Math.max(1, yMax - yMin);

  const toX = (x: number) => padL + ((x - xMin) / xSpan) * plotW;
  const toY = (y: number) => padT + plotH - ((y - yMin) / ySpan) * plotH;

  const ox = toX(0);
  const oy = toY(0);

  // Determine neat grid spacing
  const xStep = xSpan <= 12 ? 1 : xSpan <= 20 ? 2 : 5;
  const yStep = ySpan <= 12 ? 1 : ySpan <= 20 ? 2 : ySpan <= 60 ? 10 : ySpan <= 200 ? 20 : 200;

  const xGrid: number[] = [];
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) xGrid.push(x);
  const yGrid: number[] = [];
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) yGrid.push(y);

  const clipId = `clip_fn_${variant}_${xMin}_${xMax}_${yMin}_${yMax}`.replace(/[^a-zA-Z0-9_]/g, '_');

  const sampleCurvePath = (fn: (x: number) => number, fromX: number, toXVal: number, steps = 120): string => {
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = fromX + ((toXVal - fromX) * i) / steps;
      const y = fn(x);
      if (!Number.isFinite(y) || y < yMin - ySpan || y > yMax + ySpan) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block max-w-full h-auto bg-white"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={padL} y={padT} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {/* Outer border for grid */}
      <rect x={padL} y={padT} width={plotW} height={plotH} fill="#fff" stroke="#999" strokeWidth={0.8} />

      {/* Grid lines */}
      {xGrid.map((x) => (
        <line
          key={`xg_${x}`}
          x1={toX(x)}
          y1={padT}
          x2={toX(x)}
          y2={padT + plotH}
          stroke={x === 0 ? '#000' : '#bbb'}
          strokeWidth={x === 0 ? 1.3 : 0.6}
          strokeDasharray={x === 0 ? undefined : '2 2'}
        />
      ))}
      {yGrid.map((y) => (
        <line
          key={`yg_${y}`}
          x1={padL}
          y1={toY(y)}
          x2={padL + plotW}
          y2={toY(y)}
          stroke={y === 0 ? '#000' : '#bbb'}
          strokeWidth={y === 0 ? 1.3 : 0.6}
          strokeDasharray={y === 0 ? undefined : '2 2'}
        />
      ))}

      {/* Axes Arrows & Labels */}
      {xMin <= 0 && xMax >= 0 && (
        <text x={ox} y={padT - 6} textAnchor="middle" fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">
          {spec.yLabel || 'y'}
        </text>
      )}
      {yMin <= 0 && yMax >= 0 && (
        <text x={padL + plotW + 10} y={oy + 4} textAnchor="middle" fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">
          {spec.xLabel || 'x'}
        </text>
      )}
      {xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0 && (
        <text x={ox - 9} y={oy + 12} fontSize={11} fontFamily="Times New Roman, serif" fill="#000">
          O
        </text>
      )}

      {/* Tick numbers (every 2 steps so labels never crowd) */}
      {xGrid
        .filter((x) => x !== 0 && (xSpan <= 10 ? x % 2 === 0 : true))
        .map((x) => (
          <text
            key={`xt_${x}`}
            x={toX(x)}
            y={Math.min(padT + plotH + 13, Math.max(padT + 12, oy + 13))}
            textAnchor="middle"
            fontSize={9.5}
            fill="#000"
          >
            {x}
          </text>
        ))}
      {yGrid
        .filter((y) => y !== 0 && (ySpan <= 10 ? y % 2 === 0 : true))
        .map((y) => (
          <text
            key={`yt_${y}`}
            x={Math.max(padL - 4, ox - 5)}
            y={toY(y) + 3.5}
            textAnchor="end"
            fontSize={9.5}
            fill="#000"
          >
            {y}
          </text>
        ))}

      {/* Clipped Curves */}
      <g clipPath={`url(#${clipId})`}>
        {variant === 'linear' && (
          <>
            {spec.a1 !== undefined && spec.b1 !== undefined && (
              <path
                d={sampleCurvePath((x) => spec.a1! * x + spec.b1!, xMin, xMax, 4)}
                fill="none"
                stroke="#000"
                strokeWidth={1.6}
              />
            )}
            {spec.a2 !== undefined && spec.b2 !== undefined && (
              <path
                d={sampleCurvePath((x) => spec.a2! * x + spec.b2!, xMin, xMax, 4)}
                fill="none"
                stroke="#000"
                strokeWidth={1.4}
                strokeDasharray="5 3"
              />
            )}
          </>
        )}

        {variant === 'inverse' && spec.k !== undefined && (
          <>
            <path
              d={sampleCurvePath((x) => spec.k! / x, xMin, -0.15, 80)}
              fill="none"
              stroke="#000"
              strokeWidth={1.6}
            />
            <path
              d={sampleCurvePath((x) => spec.k! / x, 0.15, xMax, 80)}
              fill="none"
              stroke="#000"
              strokeWidth={1.6}
            />
          </>
        )}

        {variant === 'quadratic' && spec.quadA !== undefined && (
          <>
            <path
              d={sampleCurvePath((x) => spec.quadA! * x * x, xMin, xMax, 120)}
              fill="none"
              stroke="#000"
              strokeWidth={1.7}
            />
            {spec.pointX1 !== undefined && spec.pointX2 !== undefined && (() => {
              const x1 = spec.pointX1!;
              const y1 = spec.quadA! * x1 * x1;
              const x2 = spec.pointX2!;
              const y2 = spec.quadA! * x2 * x2;
              const slope = (y2 - y1) / (x2 - x1 || 1);
              const intercept = y1 - slope * x1;
              return (
                <>
                  <path
                    d={sampleCurvePath((x) => slope * x + intercept, xMin, xMax, 4)}
                    fill="none"
                    stroke="#000"
                    strokeWidth={1.3}
                  />
                  <circle cx={toX(x1)} cy={toY(y1)} r={3} fill="#000" />
                  <circle cx={toX(x2)} cy={toY(y2)} r={3} fill="#000" />
                  <text x={toX(x1) - 10} y={toY(y1) - 5} fontSize={11} fontWeight="bold" fill="#000">
                    A
                  </text>
                  <text x={toX(x2) + 6} y={toY(y2) - 5} fontSize={11} fontWeight="bold" fill="#000">
                    B
                  </text>
                </>
              );
            })()}
          </>
        )}

        {variant === 'parabola_compare' && (
          <>
            {[2, 1, 0.5, -0.5, -2].map((aVal, idx) => (
              <path
                key={aVal}
                d={sampleCurvePath((x) => aVal * x * x, xMin, xMax, 90)}
                fill="none"
                stroke="#000"
                strokeWidth={idx === 1 ? 1.9 : 1.15}
              />
            ))}
          </>
        )}

        {variant === 'travel' && spec.travelPoints && spec.travelPoints.length > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#000"
              strokeWidth={1.8}
              points={spec.travelPoints.map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`).join(' ')}
            />
            {spec.travelPoints.map((p, idx) => (
              <circle key={idx} cx={toX(p.x)} cy={toY(p.y)} r={2.3} fill="#000" />
            ))}
          </>
        )}
      </g>

      {/* Parabola comparison labels */}
      {variant === 'parabola_compare' && (
        <g fontSize={10.5} fontWeight="bold" fill="#000">
          <text x={toX(-2.1)} y={padT - 5}>ア</text>
          <text x={toX(-1.3)} y={padT - 5}>イ</text>
          <text x={toX(1.3)} y={padT - 5}>①</text>
          <text x={toX(2.4)} y={padT - 5}>ウ</text>
          <text x={toX(1.3)} y={padT + plotH + 14}>エ</text>
          <text x={toX(2.6)} y={padT + plotH + 14}>オ</text>
        </g>
      )}

      {spec.caption && (
        <text x={padL + plotW - 6} y={padT + 14} textAnchor="end" fontSize={10} fill="#000">
          {spec.caption}
        </text>
      )}
    </svg>
  );
};

export const InverseTableView: React.FC<{ spec: InverseTableDiagram }> = ({ spec }) => {
  const { k, xValues, blankIndex, blankLabel } = spec;
  return (
    <table className="border-collapse border border-black text-[13px] font-exam-serif bg-white text-black">
      <tbody>
        <tr>
          <td className="border border-black px-3 py-1.5 text-center italic font-serif">x</td>
          <td className="border border-black px-2 py-1.5 text-center">…</td>
          {xValues.map((x, idx) => (
            <td key={idx} className="border border-black px-3 py-1.5 text-center font-mono-num">
              {x < 0 ? `−${Math.abs(x)}` : x}
            </td>
          ))}
          <td className="border border-black px-2 py-1.5 text-center">…</td>
        </tr>
        <tr>
          <td className="border border-black px-3 py-1.5 text-center italic font-serif">y</td>
          <td className="border border-black px-2 py-1.5 text-center">…</td>
          {xValues.map((x, idx) => {
            if (x === 0) {
              return (
                <td key={idx} className="border border-black p-0 relative w-9 h-8">
                  <svg width="100%" height="100%" viewBox="0 0 36 32" preserveAspectRatio="none">
                    <line x1="0" y1="0" x2="36" y2="32" stroke="#000" strokeWidth="1" />
                    <line x1="36" y1="0" x2="0" y2="32" stroke="#000" strokeWidth="1" />
                  </svg>
                </td>
              );
            }
            if (idx === blankIndex) {
              return (
                <td key={idx} className="border border-black px-2 py-1 text-center">
                  <span className="inline-block border border-black px-2 py-0.5 font-exam-gothic font-bold text-[12px]">
                    {blankLabel}
                  </span>
                </td>
              );
            }
            const y = k / x;
            const formatted = Number.isInteger(y) ? (y < 0 ? `−${Math.abs(y)}` : `${y}`) : y.toFixed(1);
            return (
              <td key={idx} className="border border-black px-3 py-1.5 text-center font-mono-num">
                {formatted}
              </td>
            );
          })}
          <td className="border border-black px-2 py-1.5 text-center">…</td>
        </tr>
      </tbody>
    </table>
  );
};
