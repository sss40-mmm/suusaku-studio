import React from 'react';
import {
  ConstructionDiagram,
  PlaneAngleDiagram,
  ProofFigureDiagram,
  PythagoreanDiagram,
  Solid3DDiagram,
} from '../../types/test';

// ==========================================
// 1. Plane Angle Diagrams (Parallel Lines & Circle Inscribed Angle)
// ==========================================
export const PlaneAngleSvg: React.FC<{ spec: PlaneAngleDiagram }> = ({ spec }) => {
  const { variant, angle1, angle2, unknownLabel = 'x' } = spec;

  if (variant === 'circle_inscribed') {
    // R7 PDF p.3 Fig 1 style: Circle O with A, B, C, inscribed angle A and triangle OBC
    const cx = 100;
    const cy = 96;
    const r = 68;
    const ax = cx - 12;
    const ay = cy - r + 2;
    const bx = cx - 48;
    const by = cy + 48;
    const cxPt = cx + 48;
    const cyPt = cy + 48;

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={200}
        height={190}
        viewBox="0 0 200 190"
        className="block max-w-full h-auto bg-white"
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={1.2} />
        {/* Triangle ABC & Radii OB, OC */}
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#000" strokeWidth={1.2} />
        <line x1={ax} y1={ay} x2={cxPt} y2={cyPt} stroke="#000" strokeWidth={1.2} />
        <line x1={bx} y1={by} x2={cxPt} y2={cyPt} stroke="#000" strokeWidth={1.2} />
        <line x1={cx} y1={cy} x2={bx} y2={by} stroke="#000" strokeWidth={1.1} />
        <line x1={cx} y1={cy} x2={cxPt} y2={cyPt} stroke="#000" strokeWidth={1.1} />

        {/* Center dot O */}
        <circle cx={cx} cy={cy} r={2.4} fill="#000" />
        <text x={cx + 6} y={cy - 3} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">O</text>

        {/* Vertices */}
        <text x={ax - 4} y={ay - 8} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">A</text>
        <text x={bx - 14} y={by + 8} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">B</text>
        <text x={cxPt + 6} y={cyPt + 8} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">C</text>

        {/* Angle A arc & label */}
        <path d={`M ${ax - 6} ${ay + 18} A 18 18 0 0 0 ${ax + 9} ${ay + 17}`} fill="none" stroke="#000" strokeWidth={1} />
        <text x={ax + 12} y={ay + 24} fontSize={11.5} fill="#000">{angle1}°</text>

        {/* Unknown angle x at B (angle OBC) */}
        <path d={`M ${bx + 15} ${by} A 15 15 0 0 0 ${bx + 11} ${by - 11}`} fill="none" stroke="#000" strokeWidth={1} />
        <text x={bx + 20} y={by - 5} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">
          {unknownLabel}
        </text>
      </svg>
    );
  }

  if (variant === 'parallel_triangle') {
    // R8 PDF p.3 Fig 2 style: Parallel lines m || n crossed by two intersecting lines forming a triangle
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={210}
        height={145}
        viewBox="0 0 210 145"
        className="block max-w-full h-auto bg-white"
      >
        {/* Parallel lines m and n */}
        <line x1={26} y1={42} x2={194} y2={42} stroke="#000" strokeWidth={1.2} />
        <line x1={26} y1={96} x2={194} y2={96} stroke="#000" strokeWidth={1.2} />
        <text x={14} y={46} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">m</text>
        <text x={14} y={100} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">n</text>

        {/* Transversal 1 (top-left to bottom-right) */}
        <line x1={68} y1={14} x2={140} y2={132} stroke="#000" strokeWidth={1.2} />
        {/* Transversal 2 (top-right to bottom-left) */}
        <line x1={182} y1={18} x2={72} y2={134} stroke="#000" strokeWidth={1.2} />

        {/* Angle x near m */}
        <path d="M 73 42 A 14 14 0 0 0 92 54" fill="none" stroke="#000" strokeWidth={1} />
        <text x={66} y={60} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">
          {unknownLabel}
        </text>

        {/* Angle 1 above n */}
        <path d="M 134 96 A 14 14 0 0 0 128 84" fill="none" stroke="#000" strokeWidth={1} />
        <text x={136} y={90} fontSize={11.5} fill="#000">{angle1}°</text>

        {/* Angle 2 below n */}
        <path d="M 108 96 A 14 14 0 0 0 119 109" fill="none" stroke="#000" strokeWidth={1} />
        <text x={96} y={122} fontSize={11.5} fill="#000">{angle2}°</text>
      </svg>
    );
  }

  // Parallel lines with zig-zag (くの字)
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={210}
      height={140}
      viewBox="0 0 210 140"
      className="block max-w-full h-auto bg-white"
    >
      <line x1={26} y1={32} x2={192} y2={32} stroke="#000" strokeWidth={1.2} />
      <line x1={26} y1={108} x2={192} y2={108} stroke="#000" strokeWidth={1.2} />
      <text x={14} y={36} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">m</text>
      <text x={14} y={112} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">n</text>

      {/* Zig-zag segments */}
      <polyline points="148,32 82,70 154,108" fill="none" stroke="#000" strokeWidth={1.3} />

      {/* Top angle */}
      <path d="M 128 32 A 20 20 0 0 0 132 42" fill="none" stroke="#000" strokeWidth={1} />
      <text x={100} y={46} fontSize={11.5} fill="#000">{angle1}°</text>

      {/* Bottom angle */}
      <path d="M 134 108 A 20 20 0 0 1 138 98" fill="none" stroke="#000" strokeWidth={1} />
      <text x={100} y={102} fontSize={11.5} fill="#000">{angle2}°</text>

      {/* Middle unknown angle x */}
      <path d="M 97 62 A 18 18 0 0 1 97 78" fill="none" stroke="#000" strokeWidth={1} />
      <text x={104} y={74} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">
        {unknownLabel}
      </text>
    </svg>
  );
};

// ==========================================
// 2. Construction Diagrams (With Compass-Arc Model Answer Layer!)
// ==========================================
export const ConstructionSvg: React.FC<{
  spec: ConstructionDiagram;
  showSolution?: boolean;
}> = ({ spec, showSolution = false }) => {
  const { variant, pointLabel = 'A', lineLabel = 'ℓ' } = spec;

  if (variant === 'circle_tangent') {
    // R8 PDF p.3 Fig 3: Circle O with point A on circumference, construct tangent line l
    const cx = 92;
    const cy = 96;
    const r = 56;
    const rad = -Math.PI / 4; // 45 deg top-right
    const ax = cx + r * Math.cos(rad);
    const ay = cy + r * Math.sin(rad);
    // Extended ray OA
    const extX = cx + (r + 36) * Math.cos(rad);
    const extY = cy + (r + 36) * Math.sin(rad);
    // Tangent line perpendicular to OA at A
    const tx1 = ax - 54 * Math.sin(rad);
    const ty1 = ay + 54 * Math.cos(rad);
    const tx2 = ax + 54 * Math.sin(rad);
    const ty2 = ay - 54 * Math.cos(rad);

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={185}
        viewBox="0 0 205 185"
        className="block max-w-full h-auto bg-white"
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={2.5} fill="#000" />
        <text x={cx - 4} y={cy + 16} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">O</text>

        <circle cx={ax} cy={ay} r={2.8} fill="#000" />
        <text x={ax + 8} y={ay - 2} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">{pointLabel}</text>

        {showSolution && (
          <g stroke="#1E40AF" fill="none">
            {/* Extended ray OA */}
            <line x1={cx} y1={cy} x2={extX} y2={extY} strokeWidth={1} strokeDasharray="3 2" />
            {/* Compass arc centered at A */}
            <circle cx={ax} cy={ay} r={22} strokeWidth={0.9} strokeDasharray="2 2" />
            {/* Perpendicular bisector arcs */}
            <path d={`M ${ax - 24} ${ay - 18} A 34 34 0 0 1 ${ax - 8} ${ay - 30}`} strokeWidth={0.9} />
            <path d={`M ${ax + 12} ${ay + 24} A 34 34 0 0 1 ${ax + 26} ${ay + 12}`} strokeWidth={0.9} />
            {/* Tangent line l */}
            <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} strokeWidth={1.6} />
            <text x={tx2 - 10} y={ty2 - 4} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#1E40AF" stroke="none">
              {lineLabel}
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (variant === 'perp_bisector') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={150}
        viewBox="0 0 205 150"
        className="block max-w-full h-auto bg-white"
      >
        <line x1={42} y1={80} x2={162} y2={80} stroke="#000" strokeWidth={1.2} />
        <circle cx={42} cy={80} r={2.8} fill="#000" />
        <circle cx={162} cy={80} r={2.8} fill="#000" />
        <text x={36} y={98} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">A</text>
        <text x={158} y={98} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">B</text>

        {showSolution && (
          <g stroke="#1E40AF" fill="none">
            <path d="M 88 22 A 76 76 0 0 1 114 30" strokeWidth={0.95} />
            <path d="M 116 22 A 76 76 0 0 0 90 30" strokeWidth={0.95} />
            <path d="M 88 138 A 76 76 0 0 0 114 130" strokeWidth={0.95} />
            <path d="M 116 138 A 76 76 0 0 1 90 130" strokeWidth={0.95} />
            <line x1={102} y1={10} x2={102} y2={144} strokeWidth={1.6} />
            <rect x={102} y={72} width={8} height={8} strokeWidth={0.9} />
            <text x={108} y={20} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#1E40AF" stroke="none">
              {lineLabel}
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (variant === 'angle_bisector') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={150}
        viewBox="0 0 205 150"
        className="block max-w-full h-auto bg-white"
      >
        <line x1={32} y1={115} x2={182} y2={115} stroke="#000" strokeWidth={1.2} />
        <line x1={32} y1={115} x2={148} y2={24} stroke="#000" strokeWidth={1.2} />
        <text x={20} y={120} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">O</text>
        <text x={152} y={24} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">A</text>
        <text x={184} y={119} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">B</text>

        {showSolution && (
          <g stroke="#1E40AF" fill="none">
            <path d="M 88 115 A 56 56 0 0 0 76 80" strokeWidth={0.95} />
            <path d="M 118 54 A 46 46 0 0 1 130 74" strokeWidth={0.95} />
            <path d="M 122 80 A 46 46 0 0 0 128 58" strokeWidth={0.95} />
            <line x1={32} y1={115} x2={176} y2={54} strokeWidth={1.6} />
          </g>
        )}
      </svg>
    );
  }

  // Perpendicular from point P to line l
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={205}
      height={145}
      viewBox="0 0 205 145"
      className="block max-w-full h-auto bg-white"
    >
      <line x1={24} y1={96} x2={186} y2={96} stroke="#000" strokeWidth={1.2} />
      <text x={12} y={100} fontSize={12} fontStyle="italic" fontFamily="Times New Roman, serif" fill="#000">
        {lineLabel}
      </text>
      <circle cx={106} cy={36} r={2.8} fill="#000" />
      <text x={113} y={34} fontSize={12} fontFamily="Times New Roman, serif" fill="#000">{pointLabel || 'P'}</text>

      {showSolution && (
        <g stroke="#1E40AF" fill="none">
          <path d="M 60 96 A 75 75 0 0 0 152 96" strokeWidth={0.95} />
          <path d="M 92 132 A 54 54 0 0 1 120 132" strokeWidth={0.95} />
          <path d="M 92 126 A 54 54 0 0 0 120 126" strokeWidth={0.95} />
          <line x1={106} y1={36} x2={106} y2={138} strokeWidth={1.6} />
          <rect x={106} y={88} width={8} height={8} strokeWidth={0.9} />
        </g>
      )}
    </svg>
  );
};

// ==========================================
// 3. Proof Figure Diagrams (Congruence & Similarity)
// ==========================================
export const ProofFigureSvg: React.FC<{ spec: ProofFigureDiagram }> = ({ spec }) => {
  if (spec.variant === 'rectangle_segments') {
    // R8 PDF p.8 Fig 2: Rectangle ABCD with E on AB, F midpoint of AD, BF & CE intersect at P, FR || AB
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={230}
        height={140}
        viewBox="0 0 230 140"
        className="block max-w-full h-auto bg-white"
      >
        <rect x={24} y={24} width={182} height={92} fill="none" stroke="#000" strokeWidth={1.2} />
        {/* F midpoint of AD (115, 24), R midpoint of BC (115, 116), E on AB (24, 56) */}
        <line x1={115} y1={24} x2={115} y2={116} stroke="#000" strokeWidth={1.1} />
        <line x1={24} y1={116} x2={115} y2={24} stroke="#000" strokeWidth={1.1} />
        <line x1={24} y1={56} x2={206} y2={116} stroke="#000" strokeWidth={1.1} />

        <g fontSize={12} fontFamily="Times New Roman, serif" fill="#000">
          <text x={14} y={20}>A</text>
          <text x={14} y={128}>B</text>
          <text x={208} y={128}>C</text>
          <text x={208} y={20}>D</text>
          <text x={11} y={60}>E</text>
          <text x={111} y={18}>F</text>
          <text x={111} y={131}>R</text>
          <text x={69} y={84}>P</text>
          <text x={120} y={84}>Q</text>
        </g>
      </svg>
    );
  }

  if (spec.variant === 'butterfly_parallel') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={215}
        height={145}
        viewBox="0 0 215 145"
        className="block max-w-full h-auto bg-white"
      >
        <line x1={38} y1={26} x2={156} y2={26} stroke="#000" strokeWidth={1.3} />
        <line x1={52} y1={118} x2={176} y2={118} stroke="#000" strokeWidth={1.3} />
        <line x1={38} y1={26} x2={176} y2={118} stroke="#000" strokeWidth={1.1} />
        <line x1={156} y1={26} x2={52} y2={118} stroke="#000" strokeWidth={1.1} />
        {/* Parallel arrow ticks */}
        <polyline points="94,22 100,26 94,30" fill="none" stroke="#000" strokeWidth={1} />
        <polyline points="110,114 116,118 110,122" fill="none" stroke="#000" strokeWidth={1} />

        <g fontSize={12} fontFamily="Times New Roman, serif" fill="#000">
          <text x={26} y={24}>A</text>
          <text x={160} y={24}>B</text>
          <text x={40} y={130}>C</text>
          <text x={178} y={130}>D</text>
          <text x={100} y={63}>O</text>
        </g>
      </svg>
    );
  }

  // Isosceles triangle with median / angle bisector
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={205}
      height={145}
      viewBox="0 0 205 145"
      className="block max-w-full h-auto bg-white"
    >
      <polygon points="102,20 34,122 170,122" fill="none" stroke="#000" strokeWidth={1.2} />
      <line x1={102} y1={20} x2={102} y2={122} stroke="#000" strokeWidth={1.1} />
      <line x1={34} y1={122} x2={136} y2={71} stroke="#000" strokeWidth={1} strokeDasharray="3 2" />
      <line x1={170} y1={122} x2={68} y2={71} stroke="#000" strokeWidth={1} strokeDasharray="3 2" />
      <g fontSize={12} fontFamily="Times New Roman, serif" fill="#000">
        <text x={98} y={15}>A</text>
        <text x={22} y={130}>B</text>
        <text x={173} y={130}>C</text>
        <text x={98} y={136}>M</text>
        <text x={55} y={70}>D</text>
        <text x={141} y={70}>E</text>
      </g>
    </svg>
  );
};

// ==========================================
// 4. Pythagorean Theorem Diagrams
// ==========================================
export const PythagoreanSvg: React.FC<{ spec: PythagoreanDiagram }> = ({ spec }) => {
  const { variant, a, b, unknownSide, unit } = spec;

  if (variant === 'circle_chord') {
    const cx = 100;
    const cy = 92;
    const r = 64;
    const yChord = cy + 32;
    const dx = Math.sqrt(r * r - 32 * 32);
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={175}
        viewBox="0 0 205 175"
        className="block max-w-full h-auto bg-white"
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={1.2} />
        <line x1={cx - dx} y1={yChord} x2={cx + dx} y2={yChord} stroke="#000" strokeWidth={1.4} />
        <line x1={cx} y1={cy} x2={cx} y2={yChord} stroke="#000" strokeWidth={1.1} strokeDasharray="3 2" />
        <line x1={cx} y1={cy} x2={cx + dx} y2={yChord} stroke="#000" strokeWidth={1.1} />
        <rect x={cx} y={yChord - 8} width={8} height={8} fill="none" stroke="#000" strokeWidth={0.9} />
        <circle cx={cx} cy={cy} r={2.4} fill="#000" />
        <text x={cx - 4} y={cy - 8} fontSize={12} fontFamily="Times New Roman, serif">O</text>
        <text x={cx - dx - 14} y={yChord + 4} fontSize={12} fontFamily="Times New Roman, serif">A</text>
        <text x={cx + dx + 6} y={yChord + 4} fontSize={12} fontFamily="Times New Roman, serif">B</text>
        <text x={cx - 28} y={cy + 20} fontSize={11}>{a}{unit}</text>
        <text x={cx + 30} y={cy + 12} fontSize={11}>{b}{unit}</text>
        <text x={cx - 6} y={yChord + 16} fontSize={11.5} fontStyle="italic" fontFamily="Times New Roman, serif">
          x {unit}
        </text>
      </svg>
    );
  }

  // Right triangle
  const ax = 40;
  const ay = 26;
  const bx = 40;
  const by = 122;
  const cx = 176;
  const cy = 122;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={215}
      height={150}
      viewBox="0 0 215 150"
      className="block max-w-full h-auto bg-white"
    >
      <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="none" stroke="#000" strokeWidth={1.3} />
      <rect x={bx} y={by - 10} width={10} height={10} fill="none" stroke="#000" strokeWidth={1} />
      <text x={ax - 12} y={ay + 4} fontSize={12} fontFamily="Times New Roman, serif">A</text>
      <text x={bx - 14} y={by + 10} fontSize={12} fontFamily="Times New Roman, serif">B</text>
      <text x={cx + 6} y={cy + 10} fontSize={12} fontFamily="Times New Roman, serif">C</text>

      {/* Side AB (height) */}
      <text x={bx - 32} y={(ay + by) / 2 + 4} fontSize={11.5}>
        {unknownSide === 'leg' ? 'x' : `${a}${unit}`}
      </text>
      {/* Side BC (base) */}
      <text x={(bx + cx) / 2 - 12} y={by + 18} fontSize={11.5}>
        {unknownSide === 'hypotenuse' ? `${b}${unit}` : `${a}${unit}`}
      </text>
      {/* Hypotenuse AC */}
      <text x={(ax + cx) / 2 + 8} y={(ay + cy) / 2 - 4} fontSize={11.5}>
        {unknownSide === 'hypotenuse' ? 'x' : `${b}${unit}`}
      </text>
    </svg>
  );
};

// ==========================================
// 5. 3D Solids (Cube, Cuboid, Cone, Square Pyramid, Triangular Pyramid, Sphere)
// ==========================================
export const Solid3DSvg: React.FC<{ spec: Solid3DDiagram }> = ({ spec }) => {
  const { shape, a, b, c, unit, showShortestString, showHeightLine } = spec;

  if (shape === 'cone') {
    // R8 PDF p.5 Fig 3: Cone with radius a, slant height b, optional shortest string around lateral surface
    const apexX = 104;
    const apexY = 20;
    const baseY = 148;
    const rx = 50;
    const ry = 16;

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={186}
        viewBox="0 0 205 186"
        className="block max-w-full h-auto bg-white"
      >
        {/* Back ellipse arc (dashed) */}
        <path
          d={`M ${apexX - rx} ${baseY} A ${rx} ${ry} 0 0 1 ${apexX + rx} ${baseY}`}
          fill="none"
          stroke="#000"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        {/* Front ellipse arc (solid) */}
        <path
          d={`M ${apexX - rx} ${baseY} A ${rx} ${ry} 0 0 0 ${apexX + rx} ${baseY}`}
          fill="none"
          stroke="#000"
          strokeWidth={1.3}
        />
        {/* Slant edges */}
        <line x1={apexX} y1={apexY} x2={apexX - rx} y2={baseY} stroke="#000" strokeWidth={1.3} />
        <line x1={apexX} y1={apexY} x2={apexX + rx} y2={baseY} stroke="#000" strokeWidth={1.3} />

        {/* Height & Radius */}
        <line x1={apexX} y1={apexY} x2={apexX} y2={baseY} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={apexX} y1={baseY} x2={apexX + rx} y2={baseY} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
        <rect x={apexX} y={baseY - 8} width={8} height={8} fill="none" stroke="#000" strokeWidth={0.9} />
        <circle cx={apexX} cy={baseY} r={2} fill="#000" />

        {/* Optional Shortest String wrapping lateral surface (PDF R8 p.5 Fig 3) */}
        {showShortestString && (
          <>
            <path
              d={`M ${apexX - rx} ${baseY} Q ${apexX + 12} ${baseY - 14} ${apexX + 34} ${baseY - 40}`}
              fill="none"
              stroke="#000"
              strokeWidth={1.2}
            />
            <path
              d={`M ${apexX - rx} ${baseY} Q ${apexX - 8} ${baseY - 38} ${apexX + 34} ${baseY - 40}`}
              fill="none"
              stroke="#000"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <text x={apexX - rx - 14} y={baseY + 4} fontSize={12} fontFamily="Times New Roman, serif">A</text>
          </>
        )}

        {/* Dimension labels */}
        <text x={apexX - rx + 6} y={apexY + 56} textAnchor="end" fontSize={11.5}>
          {b ?? 6}{unit}
        </text>
        <text x={apexX + rx / 2} y={baseY + 28} textAnchor="middle" fontSize={11.5}>
          {a}{unit}
        </text>
      </svg>
    );
  }

  if (shape === 'cube' || shape === 'cuboid') {
    const isCube = shape === 'cube';
    const fw = isCube ? 84 : 102;
    const fh = isCube ? 84 : 68;
    const dx = 34;
    const dy = 24;
    const x0 = 42;
    const y0 = 56;

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={210}
        height={172}
        viewBox="0 0 210 172"
        className="block max-w-full h-auto bg-white"
      >
        {/* Front face */}
        <rect x={x0} y={y0} width={fw} height={fh} fill="none" stroke="#000" strokeWidth={1.3} />
        {/* Top & Right visible edges */}
        <line x1={x0} y1={y0} x2={x0 + dx} y2={y0 - dy} stroke="#000" strokeWidth={1.3} />
        <line x1={x0 + fw} y1={y0} x2={x0 + fw + dx} y2={y0 - dy} stroke="#000" strokeWidth={1.3} />
        <line x1={x0 + dx} y1={y0 - dy} x2={x0 + fw + dx} y2={y0 - dy} stroke="#000" strokeWidth={1.3} />
        <line x1={x0 + fw + dx} y1={y0 - dy} x2={x0 + fw + dx} y2={y0 + fh - dy} stroke="#000" strokeWidth={1.3} />
        <line x1={x0 + fw} y1={y0 + fh} x2={x0 + fw + dx} y2={y0 + fh - dy} stroke="#000" strokeWidth={1.3} />

        {/* Hidden edges (dashed) */}
        <line x1={x0 + dx} y1={y0 - dy} x2={x0 + dx} y2={y0 + fh - dy} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={x0} y1={y0 + fh} x2={x0 + dx} y2={y0 + fh - dy} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={x0 + dx} y1={y0 + fh - dy} x2={x0 + fw + dx} y2={y0 + fh - dy} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />

        {/* Labels */}
        <text x={x0 + fw / 2} y={y0 + fh + 17} textAnchor="middle" fontSize={11.5}>
          {a}{unit}
        </text>
        {!isCube && (
          <>
            <text x={x0 + fw + dx / 2 + 12} y={y0 + fh - dy / 2 + 10} fontSize={11.5}>
              {b ?? a}{unit}
            </text>
            <text x={x0 - 8} y={y0 + fh / 2 + 4} textAnchor="end" fontSize={11.5}>
              {c ?? a}{unit}
            </text>
          </>
        )}
      </svg>
    );
  }

  if (shape === 'square_pyramid') {
    const ox = 104;
    const oy = 20;
    const fl = [44, 138];
    const fr = [132, 138];
    const br = [166, 110];
    const bl = [78, 110];
    const center = [(fl[0] + br[0]) / 2, (fl[1] + br[1]) / 2];

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={168}
        viewBox="0 0 205 168"
        className="block max-w-full h-auto bg-white"
      >
        {/* Visible edges */}
        <line x1={ox} y1={oy} x2={fl[0]} y2={fl[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={ox} y1={oy} x2={fr[0]} y2={fr[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={ox} y1={oy} x2={br[0]} y2={br[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={fl[0]} y1={fl[1]} x2={fr[0]} y2={fr[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={fr[0]} y1={fr[1]} x2={br[0]} y2={br[1]} stroke="#000" strokeWidth={1.3} />

        {/* Hidden edges */}
        <line x1={ox} y1={oy} x2={bl[0]} y2={bl[1]} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={fl[0]} y1={fl[1]} x2={bl[0]} y2={bl[1]} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={bl[0]} y1={bl[1]} x2={br[0]} y2={br[1]} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />

        {showHeightLine && (
          <>
            <line x1={ox} y1={oy} x2={center[0]} y2={center[1]} stroke="#000" strokeWidth={1} strokeDasharray="2 2" />
            <rect x={center[0]} y={center[1] - 7} width={7} height={7} fill="none" stroke="#000" strokeWidth={0.8} />
          </>
        )}

        <text x={(fl[0] + fr[0]) / 2} y={fl[1] + 17} textAnchor="middle" fontSize={11.5}>
          {a}{unit}
        </text>
        <text x={fr[0] + 22} y={(oy + br[1]) / 2} fontSize={11.5}>
          {b ?? a}{unit}
        </text>
      </svg>
    );
  }

  if (shape === 'triangular_pyramid') {
    const ox = 100;
    const oy = 20;
    const p1 = [44, 134];
    const p2 = [118, 146];
    const p3 = [166, 114];

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={205}
        height={170}
        viewBox="0 0 205 170"
        className="block max-w-full h-auto bg-white"
      >
        <line x1={ox} y1={oy} x2={p1[0]} y2={p1[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={ox} y1={oy} x2={p2[0]} y2={p2[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={ox} y1={oy} x2={p3[0]} y2={p3[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={p2[0]} y1={p2[1]} x2={p3[0]} y2={p3[1]} stroke="#000" strokeWidth={1.3} />
        <line x1={p1[0]} y1={p1[1]} x2={p3[0]} y2={p3[1]} stroke="#000" strokeWidth={1} strokeDasharray="3 3" />

        <g fontSize={11.5} fontFamily="Times New Roman, serif">
          <text x={ox - 4} y={oy - 6}>O</text>
          <text x={p1[0] - 13} y={p1[1] + 6}>A</text>
          <text x={p2[0] - 3} y={p2[1] + 15}>B</text>
          <text x={p3[0] + 6} y={p3[1] + 5}>C</text>
        </g>
        <text x={66} y={154} fontSize={11}>{a}{unit}</text>
        <text x={150} y={142} fontSize={11}>{b ?? a}{unit}</text>
        <text x={64} y={78} textAnchor="end" fontSize={11}>高さ {c ?? a}{unit}</text>
      </svg>
    );
  }

  // Sphere
  const cx = 96;
  const cy = 86;
  const r = 62;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={195}
      height={170}
      viewBox="0 0 195 170"
      className="block max-w-full h-auto bg-white"
    >
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#000" strokeWidth={1.3} />
      {/* Equator ellipse: back dashed, front solid */}
      <path d={`M ${cx - r} ${cy} A ${r} 20 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#000" strokeWidth={1} strokeDasharray="3 3" />
      <path d={`M ${cx - r} ${cy} A ${r} 20 0 0 0 ${cx + r} ${cy}`} fill="none" stroke="#000" strokeWidth={1.1} />
      {/* Center & radius */}
      <circle cx={cx} cy={cy} r={2.4} fill="#000" />
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#000" strokeWidth={1.1} strokeDasharray="3 2" />
      <text x={cx + r / 2} y={cy - 6} textAnchor="middle" fontSize={11.5}>
        {a}{unit}
      </text>
    </svg>
  );
};
