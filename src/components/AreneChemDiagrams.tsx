import React from 'react';

const INK = '#0F172A';
const ACCENT = '#2155FF';
const RED_NUM = '#DC2626';
const SUB_INK = '#475569';
const FONT_FAMILY = "'Plus Jakarta Sans', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif";

interface Point {
  x: number;
  y: number;
}

/**
 * Returns the 6 vertices of a point-up regular hexagon centered at (cx, cy) with radius r.
 * 0: top (pos 1)
 * 1: top-right (pos 2 / ortho)
 * 2: bottom-right (pos 3 / meta)
 * 3: bottom (pos 4 / para)
 * 4: bottom-left (pos 5 / meta)
 * 5: top-left (pos 6 / ortho)
 */
function hexVertices(cx: number, cy: number, r: number): Point[] {
  const dx = (r * Math.sqrt(3)) / 2;
  const dy = r / 2;
  return [
    { x: cx, y: cy - r },
    { x: cx + dx, y: cy - dy },
    { x: cx + dx, y: cy + dy },
    { x: cx, y: cy + r },
    { x: cx - dx, y: cy + dy },
    { x: cx - dx, y: cy - dy },
  ];
}

function pointsAttr(pts: Point[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

interface RingProps {
  cx: number;
  cy: number;
  r?: number;
  /** 'kekule1' = double bonds on 0-1, 2-3, 4-5 (matches PDF default); 'kekule2' = 1-2, 3-4, 5-0; 'circle' = inscribed circle; 'single' = cyclohexane */
  styleType?: 'kekule1' | 'kekule2' | 'circle' | 'single';
  strokeWidth?: number;
  highlightVertices?: number[];
  highlightColor?: string;
}

export const HexRing: React.FC<RingProps> = ({
  cx,
  cy,
  r = 34,
  styleType = 'kekule1',
  strokeWidth = 2,
  highlightVertices,
  highlightColor = ACCENT,
}) => {
  const outer = hexVertices(cx, cy, r);
  const inner = hexVertices(cx, cy, r * 0.8);

  const doubleEdges: [number, number][] =
    styleType === 'kekule1'
      ? [
          [0, 1],
          [2, 3],
          [4, 5],
        ]
      : styleType === 'kekule2'
      ? [
          [1, 2],
          [3, 4],
          [5, 0],
        ]
      : [];

  return (
    <g>
      <polygon
        points={pointsAttr(outer)}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {doubleEdges.map(([a, b], idx) => (
        <line
          key={idx}
          x1={inner[a].x.toFixed(1)}
          y1={inner[a].y.toFixed(1)}
          x2={inner[b].x.toFixed(1)}
          y2={inner[b].y.toFixed(1)}
          stroke={INK}
          strokeWidth={strokeWidth * 0.9}
          strokeLinecap="round"
        />
      ))}
      {styleType === 'circle' && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.6}
          fill="none"
          stroke={INK}
          strokeWidth={strokeWidth * 0.92}
        />
      )}
      {highlightVertices &&
        highlightVertices.map((vIdx) => (
          <circle
            key={vIdx}
            cx={outer[vIdx].x}
            cy={outer[vIdx].y}
            r={6.5}
            fill={highlightColor}
            fillOpacity={0.22}
            stroke={highlightColor}
            strokeWidth={1.8}
          />
        ))}
    </g>
  );
};

interface ArrowProps {
  x1: number;
  x2: number;
  y: number;
  topLabel?: React.ReactNode;
  bottomLabel?: React.ReactNode;
}

const ReactionArrow: React.FC<ArrowProps> = ({ x1, x2, y, topLabel, bottomLabel }) => {
  const midX = (x1 + x2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x2 - 8}
        y2={y}
        stroke={INK}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <polygon points={`${x2},${y} ${x2 - 11},${y - 5} ${x2 - 8.5},${y} ${x2 - 11},${y + 5}`} fill={INK} />
      {topLabel && (
        <text
          x={midX}
          y={y - 10}
          textAnchor="middle"
          fontSize="14.5"
          fontWeight="600"
          fill={INK}
          fontFamily={FONT_FAMILY}
        >
          {topLabel}
        </text>
      )}
      {bottomLabel && (
        <text
          x={midX}
          y={y + 21}
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          fill={ACCENT}
          fontFamily={FONT_FAMILY}
        >
          {bottomLabel}
        </text>
      )}
    </g>
  );
};

/* ============================================================================
 * 1. BỐN CHẤT THƯỜNG GẶP (Trang 1–2): Benzene, Toluene, Styrene, Naphthalene
 * ============================================================================ */

export const BenzeneStructureSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 180 140"
    className={className}
    role="img"
    aria-label="Công thức cấu tạo của benzene (vòng sáu cạnh có ba liên kết đôi xen kẽ)"
  >
    <rect width="180" height="140" fill="#FFFFFF" rx="8" />
    <HexRing cx={90} cy={66} r={38} styleType="kekule1" strokeWidth={2.2} />
    <text
      x="90"
      y="128"
      textAnchor="middle"
      fontSize="15"
      fontWeight="700"
      fill={INK}
      fontFamily={FONT_FAMILY}
    >
      Benzene
    </text>
  </svg>
);

export const TolueneStructureSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 180 165"
    className={className}
    role="img"
    aria-label="Công thức cấu tạo của toluene (methylbenzene): vòng benzene gắn nhóm CH3"
  >
    <rect width="180" height="165" fill="#FFFFFF" rx="8" />
    <HexRing cx={90} cy={92} r={35} styleType="kekule1" strokeWidth={2.2} />
    <line x1="90" y1="57" x2="90" y2="35" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
    <text
      x="95"
      y="28"
      textAnchor="middle"
      fontSize="16"
      fontWeight="700"
      fill={ACCENT}
      fontFamily={FONT_FAMILY}
    >
      CH<tspan dy="4" fontSize="11.5">3</tspan>
    </text>
    <text
      x="90"
      y="150"
      textAnchor="middle"
      fontSize="14.5"
      fontWeight="700"
      fill={INK}
      fontFamily={FONT_FAMILY}
    >
      Methylbenzene (toluene)
    </text>
  </svg>
);

export const StyreneStructureSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 210 170"
    className={className}
    role="img"
    aria-label="Công thức cấu tạo của styrene (vinylbenzene): vòng benzene gắn nhóm –CH=CH2"
  >
    <rect width="210" height="170" fill="#FFFFFF" rx="8" />
    <HexRing cx={92} cy={98} r={34} styleType="kekule1" strokeWidth={2.2} />
    {/* Vertical bond from pos 1 up to CH */}
    <line x1="92" y1="64" x2="92" y2="44" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
    <text
      x="92"
      y="39"
      textAnchor="middle"
      fontSize="15.5"
      fontWeight="700"
      fill={ACCENT}
      fontFamily={FONT_FAMILY}
    >
      CH
    </text>
    {/* Angled double bond up-right to CH2 */}
    <line x1="106" y1="29" x2="128" y2="17" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" />
    <line x1="109" y1="35" x2="131" y2="23" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" />
    <text
      x="151"
      y="21"
      textAnchor="middle"
      fontSize="15.5"
      fontWeight="700"
      fill={ACCENT}
      fontFamily={FONT_FAMILY}
    >
      CH<tspan dy="4" fontSize="11.5">2</tspan>
    </text>
    <text
      x="105"
      y="155"
      textAnchor="middle"
      fontSize="14.5"
      fontWeight="700"
      fill={INK}
      fontFamily={FONT_FAMILY}
    >
      Vinylbenzene (styrene)
    </text>
  </svg>
);

export const NaphthaleneStructureSvg: React.FC<{ className?: string }> = ({ className }) => {
  const r = 35;
  const dx = r * Math.sqrt(3);
  const cx1 = 92;
  const cx2 = cx1 + dx;
  const cy = 72;
  const leftOuter = hexVertices(cx1, cy, r);
  const leftInner = hexVertices(cx1, cy, r * 0.8);
  const rightOuter = hexVertices(cx2, cy, r);
  const rightInner = hexVertices(cx2, cy, r * 0.8);

  return (
    <svg
      viewBox="0 0 245 148"
      className={className}
      role="img"
      aria-label="Công thức cấu tạo của naphthalene: hai vòng benzene ngưng tụ có chung hai nguyên tử carbon kề nhau"
    >
      <rect width="245" height="148" fill="#FFFFFF" rx="8" />
      <polygon points={pointsAttr(leftOuter)} fill="#FFFFFF" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points={pointsAttr(rightOuter)} fill="#FFFFFF" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {/* Left ring: 3 alternating double bonds (0-1, 2-3, 4-5) */}
      {(
        [
          [0, 1],
          [2, 3],
          [4, 5],
        ] as [number, number][]
      ).map(([a, b], i) => (
        <line
          key={`l-${i}`}
          x1={leftInner[a].x.toFixed(1)}
          y1={leftInner[a].y.toFixed(1)}
          x2={leftInner[b].x.toFixed(1)}
          y2={leftInner[b].y.toFixed(1)}
          stroke={INK}
          strokeWidth={1.95}
          strokeLinecap="round"
        />
      ))}
      {/* Right ring: 2 double bonds (0-1, 2-3) completing aromatic conjugation */}
      {(
        [
          [0, 1],
          [2, 3],
        ] as [number, number][]
      ).map(([a, b], i) => (
        <line
          key={`r-${i}`}
          x1={rightInner[a].x.toFixed(1)}
          y1={rightInner[a].y.toFixed(1)}
          x2={rightInner[b].x.toFixed(1)}
          y2={rightInner[b].y.toFixed(1)}
          stroke={INK}
          strokeWidth={1.95}
          strokeLinecap="round"
        />
      ))}
      <text
        x="122.5"
        y="132"
        textAnchor="middle"
        fontSize="15"
        fontWeight="700"
        fill={INK}
        fontFamily={FONT_FAMILY}
      >
        Naphthalene
      </text>
    </svg>
  );
};

/* ============================================================================
 * 2. GỐC PHENYL VÀ BENZYL (Trang 2)
 * ============================================================================ */

export const PhenylBenzylSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 560 190"
    className={className}
    role="img"
    aria-label="So sánh gốc phenyl (liên kết trực tiếp tại vòng benzene) và gốc benzyl (có nhóm –CH2– giữa vòng và vị trí liên kết)"
  >
    <rect width="560" height="190" fill="#FFFFFF" rx="10" />

    {/* LEFT: Phenyl */}
    <HexRing cx={145} cy={98} r={38} styleType="kekule1" strokeWidth={2.2} highlightVertices={[0]} />
    {/* Open bond directly from ring pos 1 */}
    <line x1="145" y1="60" x2="145" y2="30" stroke={ACCENT} strokeWidth={2.6} strokeLinecap="round" />
    <circle cx="145" cy="27" r="4" fill={ACCENT} />
    <text x="157" y="32" fontSize="12.5" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
      vị trí gắn trực tiếp vào vòng
    </text>
    <text x="145" y="160" textAnchor="middle" fontSize="16" fontWeight="800" fill={INK} fontFamily={FONT_FAMILY}>
      Phenyl (C<tspan dy="4" fontSize="11.5">6</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="11.5">5</tspan><tspan dy="-4">–)</tspan>
    </text>

    {/* Divider */}
    <line x1="295" y1="22" x2="295" y2="168" stroke="#E2E8F0" strokeWidth={1.5} strokeDasharray="5 4" />

    {/* RIGHT: Benzyl */}
    <HexRing cx={415} cy={98} r={38} styleType="kekule1" strokeWidth={2.2} />
    {/* Bond from ring pos 1 up to CH2 */}
    <line x1="415" y1="60" x2="415" y2="38" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
    <text x="419" y="31" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
      CH<tspan dy="4" fontSize="12">2</tspan>
    </text>
    {/* Open bond extending right from CH2 */}
    <line x1="442" y1="25" x2="472" y2="25" stroke={ACCENT} strokeWidth={2.6} strokeLinecap="round" />
    <circle cx="475" cy="25" r="4" fill={ACCENT} />
    <text x="415" y="160" textAnchor="middle" fontSize="16" fontWeight="800" fill={INK} fontFamily={FONT_FAMILY}>
      Benzyl (C<tspan dy="4" fontSize="11.5">6</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="11.5">5</tspan><tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="11.5">2</tspan><tspan dy="-4">–)</tspan>
    </text>
  </svg>
);

/* ============================================================================
 * 3. BỐN ĐỒNG PHÂN ARENE CỦA C8H10 (Trang 2) — Có hỗ trợ nổi bật ortho/meta/para
 * ============================================================================ */

export type PositionHighlight = 'all' | 'ortho' | 'meta' | 'para';

export const C8H10IsomersSvg: React.FC<{
  highlight?: PositionHighlight;
  className?: string;
}> = ({ highlight = 'all', className }) => {
  const isOrtho = highlight === 'ortho';
  const isMeta = highlight === 'meta';
  const isPara = highlight === 'para';

  const cardStroke = (active: boolean) => (active ? ACCENT : '#E2E8F0');
  const cardBg = (active: boolean) => (active ? '#F5F8FF' : '#FFFFFF');

  const r = 34;

  // Center coordinates for the 4 cards
  const cy = 98;
  const c1 = 100; // Ethylbenzene
  const c2 = 305; // o-xylene
  const c3 = 515; // m-xylene
  const c4 = 720; // p-xylene

  const v2 = hexVertices(c2, cy, r);
  const v3 = hexVertices(c3, cy, r);
  const v4 = hexVertices(c4, cy, r);

  return (
    <svg
      viewBox="0 0 825 225"
      className={className}
      role="img"
      aria-label="Bốn đồng phân arene của C8H10: ethylbenzene, 1,2-dimethylbenzene (o-xylene), 1,3-dimethylbenzene (m-xylene) và 1,4-dimethylbenzene (p-xylene)"
    >
      <rect width="825" height="225" fill="#FFFFFF" rx="10" />

      {/* Card 1: Ethylbenzene */}
      <rect
        x="10"
        y="10"
        width="180"
        height="205"
        rx="14"
        fill={cardBg(false)}
        stroke={cardStroke(false)}
        strokeWidth={1.4}
        opacity={highlight === 'all' ? 1 : 0.6}
      />
      <HexRing cx={c1} cy={cy} r={r} styleType="kekule1" strokeWidth={2.1} />
      <line x1={c1} y1={cy - r} x2={c1} y2={cy - r - 20} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={c1 + 22} y={cy - r - 26} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">2</tspan><tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={c1} y="182" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Ethylbenzene
      </text>
      <text x={c1} y="201" textAnchor="middle" fontSize="12.5" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        (một nhánh ethyl)
      </text>

      {/* Card 2: o-Xylene (1,2-Dimethylbenzene) */}
      <rect
        x="208"
        y="10"
        width="195"
        height="205"
        rx="14"
        fill={cardBg(isOrtho)}
        stroke={cardStroke(isOrtho)}
        strokeWidth={isOrtho ? 2.2 : 1.4}
        opacity={highlight === 'all' || isOrtho ? 1 : 0.55}
      />
      <HexRing
        cx={c2}
        cy={cy}
        r={r}
        styleType="kekule1"
        strokeWidth={2.1}
        highlightVertices={isOrtho ? [0, 1] : undefined}
      />
      {/* Pos 1 CH3 */}
      <line x1={v2[0].x} y1={v2[0].y} x2={v2[0].x} y2={v2[0].y - 20} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={v2[0].x + 5} y={v2[0].y - 26} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={isOrtho ? ACCENT : INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={v2[0].x - 12} y={v2[0].y - 3} fontSize="12.5" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>
        1
      </text>
      {/* Pos 2 CH3 */}
      <line x1={v2[1].x} y1={v2[1].y} x2={v2[1].x + 17} y2={v2[1].y - 10} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={v2[1].x + 36} y={v2[1].y - 8} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={isOrtho ? ACCENT : INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={v2[1].x + 2} y={v2[1].y - 14} fontSize="12.5" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>
        2
      </text>
      <text x={c2} y="182" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        1,2-Dimethylbenzene
      </text>
      <text x={c2} y="201" textAnchor="middle" fontSize="13" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        (o-xylene)
      </text>

      {/* Card 3: m-Xylene (1,3-Dimethylbenzene) */}
      <rect
        x="418"
        y="10"
        width="195"
        height="205"
        rx="14"
        fill={cardBg(isMeta)}
        stroke={cardStroke(isMeta)}
        strokeWidth={isMeta ? 2.2 : 1.4}
        opacity={highlight === 'all' || isMeta ? 1 : 0.55}
      />
      <HexRing
        cx={c3}
        cy={cy}
        r={r}
        styleType="kekule1"
        strokeWidth={2.1}
        highlightVertices={isMeta ? [0, 2] : undefined}
      />
      {/* Pos 1 CH3 */}
      <line x1={v3[0].x} y1={v3[0].y} x2={v3[0].x} y2={v3[0].y - 20} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={v3[0].x + 5} y={v3[0].y - 26} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={isMeta ? ACCENT : INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={v3[0].x - 12} y={v3[0].y - 3} fontSize="12.5" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>
        1
      </text>
      {/* Pos 3 CH3 */}
      <line x1={v3[2].x} y1={v3[2].y} x2={v3[2].x + 17} y2={v3[2].y + 10} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={v3[2].x + 36} y={v3[2].y + 20} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={isMeta ? ACCENT : INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={v3[2].x + 8} y={v3[2].y - 2} fontSize="12.5" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>
        3
      </text>
      <text x={c3} y="182" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        1,3-Dimethylbenzene
      </text>
      <text x={c3} y="201" textAnchor="middle" fontSize="13" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        (m-xylene)
      </text>

      {/* Card 4: p-Xylene (1,4-Dimethylbenzene) */}
      <rect
        x="628"
        y="10"
        width="187"
        height="205"
        rx="14"
        fill={cardBg(isPara)}
        stroke={cardStroke(isPara)}
        strokeWidth={isPara ? 2.2 : 1.4}
        opacity={highlight === 'all' || isPara ? 1 : 0.55}
      />
      <HexRing
        cx={c4}
        cy={cy}
        r={r}
        styleType="kekule1"
        strokeWidth={2.1}
        highlightVertices={isPara ? [0, 3] : undefined}
      />
      {/* Pos 1 CH3 */}
      <line x1={v4[0].x} y1={v4[0].y} x2={v4[0].x} y2={v4[0].y - 20} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={v4[0].x + 5} y={v4[0].y - 26} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={isPara ? ACCENT : INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={v4[0].x - 12} y={v4[0].y - 3} fontSize="12.5" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>
        1
      </text>
      {/* Pos 4 CH3 */}
      <line x1={v4[3].x} y1={v4[3].y} x2={v4[3].x} y2={v4[3].y + 18} stroke={INK} strokeWidth={2.1} strokeLinecap="round" />
      <text x={v4[3].x + 5} y={v4[3].y + 34} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={isPara ? ACCENT : INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={v4[3].x - 13} y={v4[3].y + 13} fontSize="12.5" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>
        4
      </text>
      <text x={c4} y="182" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        1,4-Dimethylbenzene
      </text>
      <text x={c4} y="201" textAnchor="middle" fontSize="13" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        (p-xylene)
      </text>
    </svg>
  );
};

/* ============================================================================
 * 4. CÁC CÁCH BIỂU DIỄN VÒNG BENZENE (Trang 3) — Tĩnh, không tạo hiệu ứng chuyển động
 * ============================================================================ */

export const BenzeneRepresentationsSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 560 155"
    className={className}
    role="img"
    aria-label="Ba cách biểu diễn vòng benzene: hai dạng lục giác có ba liên kết đôi xen kẽ hoặc lục giác có vòng tròn bên trong"
  >
    <rect width="560" height="155" fill="#FFFFFF" rx="10" />
    <HexRing cx={105} cy={70} r={42} styleType="kekule1" strokeWidth={2.3} />
    <text x="180" y="78" textAnchor="middle" fontSize="24" fontWeight="700" fill={SUB_INK} fontFamily={FONT_FAMILY}>
      ;
    </text>
    <HexRing cx={255} cy={70} r={42} styleType="kekule2" strokeWidth={2.3} />
    <text x="352" y="76" textAnchor="middle" fontSize="17" fontWeight="600" fill={INK} fontFamily={FONT_FAMILY}>
      hoặc
    </text>
    <HexRing cx={455} cy={70} r={42} styleType="circle" strokeWidth={2.3} />

    <text x="180" y="138" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
      Lục giác với 3 liên kết đôi xen kẽ
    </text>
    <text x="455" y="138" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={ACCENT} fontFamily={FONT_FAMILY}>
      Lục giác có vòng tròn bên trong
    </text>
  </svg>
);

/* ============================================================================
 * 5. PHẢN ỨNG THẾ — HALOGEN HÓA BENZENE (Trang 4)
 * ============================================================================ */

export const BrominationBenzeneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const cy = 96;
  const r = 34;
  return (
    <svg
      viewBox="0 0 600 175"
      className={className}
      role="img"
      aria-label="Phương trình bromine hóa benzene: benzene cộng Br2 có xúc tác FeBr3, đun nóng tạo bromobenzene và HBr"
    >
      <rect width="600" height="175" fill="#FFFFFF" rx="10" />

      {/* Benzene */}
      <HexRing cx={88} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <text x="88" y="154" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Benzene
      </text>

      {/* + Br2 */}
      <text x="172" y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + Br<tspan dy="4" fontSize="13">2</tspan>
      </text>

      {/* Arrow */}
      <ReactionArrow
        x1={222}
        x2={342}
        y={cy}
        topLabel={
          <>
            FeBr<tspan dy="3.5" fontSize="11">3</tspan>
            <tspan dy="-3.5">, t°</tspan>
          </>
        }
      />

      {/* Bromobenzene */}
      <HexRing cx={412} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="412" y1={cy - r} x2="412" y2={cy - r - 22} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="412" y={cy - r - 28} textAnchor="middle" fontSize="17" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        Br
      </text>
      <text x="412" y="154" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Bromobenzene
      </text>

      {/* + HBr */}
      <text x="506" y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + HBr
      </text>
    </svg>
  );
};

/* ============================================================================
 * 6. PHẢN ỨNG THẾ — BROMINE HÓA TOLUENE (Sơ đồ hai nhánh, Trang 4)
 * ============================================================================ */

export const BrominationTolueneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const r = 32;
  const cxLeft = 95;
  const cyLeft = 165;

  const cxRight = 455;
  const cyTop = 94;
  const cyBot = 242;

  const vTop = hexVertices(cxRight, cyTop, r);
  const vBot = hexVertices(cxRight, cyBot, r);

  return (
    <svg
      viewBox="0 0 680 340"
      className={className}
      role="img"
      aria-label="Sơ đồ hai nhánh phản ứng bromine hóa toluene ưu tiên tạo o-bromotoluene và p-bromotoluene"
    >
      <rect width="680" height="340" fill="#FFFFFF" rx="10" />

      {/* Left: Toluene */}
      <HexRing cx={cxLeft} cy={cyLeft} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={cxLeft} y1={cyLeft - r} x2={cxLeft} y2={cyLeft - r - 20} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={cxLeft + 5} y={cyLeft - r - 26} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11.5">3</tspan>
      </text>
      <text x={cxLeft} y={cyLeft + r + 24} textAnchor="middle" fontSize="14" fontWeight="700" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Toluene
      </text>

      {/* Branched arrow */}
      <line x1="150" y1={cyLeft} x2="328" y2={cyLeft} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <text x="239" y={cyLeft - 12} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + Br<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">, FeBr</tspan><tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">, t°</tspan>
      </text>
      <text x="239" y={cyLeft + 21} textAnchor="middle" fontSize="14" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        − HBr
      </text>

      {/* Vertical split */}
      <line x1="328" y1={cyTop} x2="328" y2={cyBot} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      {/* Upper branch arrow */}
      <line x1="328" y1={cyTop} x2="390" y2={cyTop} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <polygon points={`398,${cyTop} 387,${cyTop - 5} 389.5,${cyTop} 387,${cyTop + 5}`} fill={INK} />
      {/* Lower branch arrow */}
      <line x1="328" y1={cyBot} x2="390" y2={cyBot} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <polygon points={`398,${cyBot} 387,${cyBot - 5} 389.5,${cyBot} 387,${cyBot + 5}`} fill={INK} />

      {/* Top product: o-bromotoluene */}
      <HexRing cx={cxRight} cy={cyTop} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={vTop[0].x} y1={vTop[0].y} x2={vTop[0].x} y2={vTop[0].y - 19} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vTop[0].x + 5} y={vTop[0].y - 25} textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11">3</tspan>
      </text>
      <text x={vTop[0].x - 13} y={vTop[0].y - 2} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>1</text>
      <line x1={vTop[1].x} y1={vTop[1].y} x2={vTop[1].x + 17} y2={vTop[1].y - 9} stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vTop[1].x + 31} y={vTop[1].y - 6} textAnchor="middle" fontSize="16" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        Br
      </text>
      <text x={vTop[1].x + 1} y={vTop[1].y - 13} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>2</text>
      <text x="556" y={cyTop + 4} textAnchor="start" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        o-bromotoluene
      </text>
      <text x="556" y={cyTop + 23} textAnchor="start" fontSize="12.5" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        (vị trí ortho: 2)
      </text>

      {/* Bottom product: p-bromotoluene */}
      <HexRing cx={cxRight} cy={cyBot} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={vBot[0].x} y1={vBot[0].y} x2={vBot[0].x} y2={vBot[0].y - 19} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vBot[0].x + 5} y={vBot[0].y - 25} textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11">3</tspan>
      </text>
      <text x={vBot[0].x - 13} y={vBot[0].y - 2} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>1</text>
      <line x1={vBot[3].x} y1={vBot[3].y} x2={vBot[3].x} y2={vBot[3].y + 19} stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vBot[3].x} y={vBot[3].y + 36} textAnchor="middle" fontSize="16" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        Br
      </text>
      <text x={vBot[3].x - 14} y={vBot[3].y + 14} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>4</text>
      <text x="556" y={cyBot + 4} textAnchor="start" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        p-bromotoluene
      </text>
      <text x="556" y={cyBot + 23} textAnchor="start" fontSize="12.5" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        (vị trí para: 4)
      </text>
    </svg>
  );
};

/* ============================================================================
 * 7. PHẢN ỨNG THẾ — NITRO HÓA BENZENE (Trang 4)
 * ============================================================================ */

export const NitrationBenzeneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const cy = 96;
  const r = 34;
  return (
    <svg
      viewBox="0 0 675 175"
      className={className}
      role="img"
      aria-label="Phương trình nitro hóa benzene với HNO3 đặc, xúc tác H2SO4 đặc, nhiệt độ không quá 50 độ C tạo nitrobenzene và nước"
    >
      <rect width="675" height="175" fill="#FFFFFF" rx="10" />

      <HexRing cx={76} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <text x="76" y="154" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Benzene
      </text>

      <text x="176" y={cy + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + HNO<tspan dy="4" fontSize="12">3</tspan><tspan dy="-4"> đặc</tspan>
      </text>

      <ReactionArrow
        x1={250}
        x2={425}
        y={cy}
        topLabel={
          <>
            H<tspan dy="3.5" fontSize="11">2</tspan>
            <tspan dy="-3.5">SO</tspan>
            <tspan dy="3.5" fontSize="11">4</tspan>
            <tspan dy="-3.5"> đặc, t° ≤ 50 °C</tspan>
          </>
        }
      />

      <HexRing cx={492} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="492" y1={cy - r} x2="492" y2={cy - r - 22} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="496" y={cy - r - 28} textAnchor="middle" fontSize="16.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        NO<tspan dy="4" fontSize="12">2</tspan>
      </text>
      <text x="492" y="154" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Nitrobenzene
      </text>

      <text x="596" y={cy + 6} textAnchor="middle" fontSize="17.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + H<tspan dy="4" fontSize="12.5">2</tspan><tspan dy="-4">O</tspan>
      </text>
    </svg>
  );
};

/* ============================================================================
 * 8. PHẢN ỨNG THẾ — NITRO HÓA TOLUENE (Sơ đồ hai nhánh, Trang 5)
 * ============================================================================ */

export const NitrationTolueneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const r = 32;
  const cxLeft = 88;
  const cyLeft = 165;

  const cxRight = 480;
  const cyTop = 94;
  const cyBot = 242;

  const vTop = hexVertices(cxRight, cyTop, r);
  const vBot = hexVertices(cxRight, cyBot, r);

  return (
    <svg
      viewBox="0 0 715 340"
      className={className}
      role="img"
      aria-label="Sơ đồ hai nhánh phản ứng nitro hóa toluene tạo hỗn hợp hai sản phẩm chính o-nitrotoluene và p-nitrotoluene"
    >
      <rect width="715" height="340" fill="#FFFFFF" rx="10" />

      {/* Left: Toluene */}
      <HexRing cx={cxLeft} cy={cyLeft} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={cxLeft} y1={cyLeft - r} x2={cxLeft} y2={cyLeft - r - 20} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={cxLeft + 5} y={cyLeft - r - 26} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11.5">3</tspan>
      </text>
      <text x={cxLeft} y={cyLeft + r + 24} textAnchor="middle" fontSize="14" fontWeight="700" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Toluene
      </text>

      {/* Branched arrow with generous room for condition text */}
      <line x1="142" y1={cyLeft} x2="364" y2={cyLeft} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <text x="253" y={cyLeft - 12} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + HNO<tspan dy="3.5" fontSize="10.5">3</tspan><tspan dy="-3.5"> đặc, H</tspan><tspan dy="3.5" fontSize="10.5">2</tspan><tspan dy="-3.5">SO</tspan><tspan dy="3.5" fontSize="10.5">4</tspan><tspan dy="-3.5"> đặc, t°</tspan>
      </text>
      <text x="253" y={cyLeft + 21} textAnchor="middle" fontSize="14" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        − H<tspan dy="3.5" fontSize="10.5">2</tspan><tspan dy="-3.5">O</tspan>
      </text>

      {/* Split */}
      <line x1="364" y1={cyTop} x2="364" y2={cyBot} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <line x1="364" y1={cyTop} x2="418" y2={cyTop} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <polygon points={`426,${cyTop} 415,${cyTop - 5} 417.5,${cyTop} 415,${cyTop + 5}`} fill={INK} />
      <line x1="364" y1={cyBot} x2="418" y2={cyBot} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <polygon points={`426,${cyBot} 415,${cyBot - 5} 417.5,${cyBot} 415,${cyBot + 5}`} fill={INK} />

      {/* Top: o-nitrotoluene */}
      <HexRing cx={cxRight} cy={cyTop} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={vTop[0].x} y1={vTop[0].y} x2={vTop[0].x} y2={vTop[0].y - 19} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vTop[0].x + 5} y={vTop[0].y - 25} textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11">3</tspan>
      </text>
      <text x={vTop[0].x - 13} y={vTop[0].y - 2} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>1</text>
      <line x1={vTop[1].x} y1={vTop[1].y} x2={vTop[1].x + 17} y2={vTop[1].y - 9} stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vTop[1].x + 38} y={vTop[1].y - 6} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        NO<tspan dy="4" fontSize="11">2</tspan>
      </text>
      <text x={vTop[1].x + 1} y={vTop[1].y - 13} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>2</text>
      <text x="580" y={cyTop + 4} textAnchor="start" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        o-nitrotoluene
      </text>
      <text x="580" y={cyTop + 23} textAnchor="start" fontSize="12.5" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        (vị trí ortho: 2)
      </text>

      {/* Bottom: p-nitrotoluene */}
      <HexRing cx={cxRight} cy={cyBot} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={vBot[0].x} y1={vBot[0].y} x2={vBot[0].x} y2={vBot[0].y - 19} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vBot[0].x + 5} y={vBot[0].y - 25} textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11">3</tspan>
      </text>
      <text x={vBot[0].x - 13} y={vBot[0].y - 2} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>1</text>
      <line x1={vBot[3].x} y1={vBot[3].y} x2={vBot[3].x} y2={vBot[3].y + 19} stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" />
      <text x={vBot[3].x + 4} y={vBot[3].y + 36} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        NO<tspan dy="4" fontSize="11">2</tspan>
      </text>
      <text x={vBot[3].x - 14} y={vBot[3].y + 14} fontSize="12" fontWeight="800" fill={RED_NUM} fontFamily={FONT_FAMILY}>4</text>
      <text x="580" y={cyBot + 4} textAnchor="start" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        p-nitrotoluene
      </text>
      <text x="580" y={cyBot + 23} textAnchor="start" fontSize="12.5" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        (vị trí para: 4)
      </text>
    </svg>
  );
};

/* ============================================================================
 * 9. PHẢN ỨNG CỘNG CHLORINE (Trang 6) — Vòng đơn C6H6Cl6, KHÔNG còn tính thơm
 * ============================================================================ */

export const ChlorinationAdditionSvg: React.FC<{ className?: string }> = ({ className }) => {
  const cy = 112;
  const r = 36;
  const cxProd = 472;
  const v = hexVertices(cxProd, cy, r);

  // Each vertex gets 1 H and 1 Cl radiating outward at slightly separated angles
  const subs: {
    vIdx: number;
    clDx: number;
    clDy: number;
    hDx: number;
    hDy: number;
    clTextDx: number;
    clTextDy: number;
    hTextDx: number;
    hTextDy: number;
  }[] = [
    // v0 (top)
    { vIdx: 0, clDx: -14, clDy: -22, hDx: 14, hDy: -22, clTextDx: -22, clTextDy: -28, hTextDx: 21, hTextDy: -28 },
    // v1 (top-right)
    { vIdx: 1, clDx: 22, clDy: -14, hDx: 26, hDy: 6, clTextDx: 34, clTextDy: -16, hTextDx: 36, hTextDy: 10 },
    // v2 (bottom-right)
    { vIdx: 2, clDx: 26, clDy: -4, hDx: 16, hDy: 22, clTextDx: 38, clTextDy: 0, hTextDx: 24, hTextDy: 34 },
    // v3 (bottom)
    { vIdx: 3, clDx: 14, clDy: 22, hDx: -14, hDy: 22, clTextDx: 22, clTextDy: 36, hTextDx: -21, hTextDy: 36 },
    // v4 (bottom-left)
    { vIdx: 4, clDx: -16, clDy: 22, hDx: -26, hDy: -4, clTextDx: -26, clTextDy: 35, hTextDx: -37, hTextDy: 1 },
    // v5 (top-left)
    { vIdx: 5, clDx: -26, clDy: -2, hDx: -16, hDy: -22, clTextDx: -38, clTextDy: 3, hTextDx: -23, hTextDy: -27 },
  ];

  return (
    <svg
      viewBox="0 0 640 228"
      className={className}
      role="img"
      aria-label="Phản ứng cộng chlorine vào benzene dưới ánh sáng UV và đun nóng tạo 1,2,3,4,5,6-hexachlorocyclohexane có vòng sáu cạnh toàn liên kết đơn"
    >
      <rect width="640" height="228" fill="#FFFFFF" rx="10" />

      {/* Benzene */}
      <HexRing cx={90} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <text x="90" y="176" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Benzene
      </text>

      {/* + 3Cl2 */}
      <text x="180" y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 3Cl<tspan dy="4" fontSize="13">2</tspan>
      </text>

      {/* Arrow */}
      <ReactionArrow x1={232} x2={352} y={cy} topLabel="UV, t°" />

      {/* Product: Cyclohexane ring (ONLY single bonds, NO aromatic circle, NO double bonds) */}
      <HexRing cx={cxProd} cy={cy} r={r} styleType="single" strokeWidth={2.2} />
      {subs.map((s) => {
        const pt = v[s.vIdx];
        return (
          <g key={s.vIdx}>
            <line
              x1={pt.x}
              y1={pt.y}
              x2={pt.x + s.clDx}
              y2={pt.y + s.clDy}
              stroke={ACCENT}
              strokeWidth={1.85}
              strokeLinecap="round"
            />
            <text
              x={pt.x + s.clTextDx}
              y={pt.y + s.clTextDy}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="800"
              fill={ACCENT}
              fontFamily={FONT_FAMILY}
            >
              Cl
            </text>
            <line
              x1={pt.x}
              y1={pt.y}
              x2={pt.x + s.hDx}
              y2={pt.y + s.hDy}
              stroke={INK}
              strokeWidth={1.75}
              strokeLinecap="round"
            />
            <text
              x={pt.x + s.hTextDx}
              y={pt.y + s.hTextDy}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill={INK}
              fontFamily={FONT_FAMILY}
            >
              H
            </text>
          </g>
        );
      })}

      <text x={cxProd} y="212" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        1,2,3,4,5,6-hexachlorocyclohexane
      </text>
    </svg>
  );
};

/* ============================================================================
 * 10. PHẢN ỨNG CỘNG HYDROGEN (Trang 6) — Cyclohexane (vòng đơn, KHÔNG còn tính thơm)
 * ============================================================================ */

export const HydrogenationAdditionSvg: React.FC<{ className?: string }> = ({ className }) => {
  const cy = 88;
  const r = 36;
  return (
    <svg
      viewBox="0 0 600 165"
      className={className}
      role="img"
      aria-label="Phản ứng hydrogen hóa benzene với xúc tác Ni, nhiệt độ và áp suất cao tạo cyclohexane (vòng sáu cạnh toàn liên kết đơn)"
    >
      <rect width="600" height="165" fill="#FFFFFF" rx="10" />

      <HexRing cx={88} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <text x="88" y="148" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Benzene
      </text>

      <text x="176" y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 3H<tspan dy="4" fontSize="13">2</tspan>
      </text>

      <ReactionArrow x1={228} x2={382} y={cy} topLabel="Ni, t°, áp suất" />

      {/* Product: Cyclohexane (ONLY single bonds) */}
      <HexRing cx={468} cy={cy} r={r} styleType="single" strokeWidth={2.3} />
      <text x="468" y="148" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Cyclohexane
      </text>
    </svg>
  );
};

/* ============================================================================
 * 11. PHẢN ỨNG OXI HÓA HOÀN TOÀN TOLUENE (Dựng bằng vòng cấu tạo, Trang 6)
 * ============================================================================ */

export const CombustionTolueneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const cy = 96;
  const r = 34;
  return (
    <svg
      viewBox="0 0 630 170"
      className={className}
      role="img"
      aria-label="Phương trình cháy hoàn toàn của toluene: 1 phân tử toluene cộng 9 O2 khi đun nóng tạo 7 CO2 và 4 H2O"
    >
      <rect width="630" height="170" fill="#FFFFFF" rx="10" />

      <HexRing cx={88} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="88" y1={cy - r} x2="88" y2={cy - r - 20} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="93" y={cy - r - 26} textAnchor="middle" fontSize="16" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11.5">3</tspan>
      </text>
      <text x="88" y="154" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Toluene
      </text>

      <text x="182" y={cy + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 9O<tspan dy="4" fontSize="13">2</tspan>
      </text>

      <ReactionArrow x1={238} x2={342} y={cy} topLabel="t°" />

      <text x="485" y={cy + 6} textAnchor="middle" fontSize="18.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        7CO<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4"> + 4H</tspan><tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">O</tspan>
      </text>
    </svg>
  );
};

/* ============================================================================
 * 12. PHẢN ỨNG OXI HÓA NHÓM ALKYL CỦA TOLUENE & ACID HÓA (Trang 6 — Cấu tạo)
 * ============================================================================ */

export const OxidationAlkylTolueneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const r = 32;
  const cy1 = 96;
  const cy2 = 258;

  return (
    <svg
      viewBox="0 0 770 335"
      className={className}
      role="img"
      aria-label="Hai phương trình oxi hóa nhóm methyl của toluene bằng KMnO4 khi đun nóng tạo potassium benzoate, MnO2 kết tủa, KOH và H2O; sau đó acid hóa bằng HCl tạo benzoic acid và KCl"
    >
      <rect width="770" height="335" fill="#FFFFFF" rx="10" />

      {/* Step 1 badge text */}
      <text x="18" y="26" fontSize="13" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        Bước 1. Oxi hóa nhóm –CH₃ bằng dung dịch KMnO₄ (đun nóng):
      </text>

      {/* Toluene */}
      <HexRing cx={72} cy={cy1} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="72" y1={cy1 - r} x2="72" y2={cy1 - r - 18} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="77" y={cy1 - r - 24} textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11">3</tspan>
      </text>
      <text x="72" y={cy1 + r + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Toluene
      </text>

      {/* + 2KMnO4 */}
      <text x="174" y={cy1 + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 2KMnO<tspan dy="4" fontSize="12">4</tspan>
      </text>

      {/* Arrow 1 */}
      <ReactionArrow x1="242" x2="328" y={cy1} topLabel="t°" />

      {/* Potassium benzoate (ring bonded to C of COOK) */}
      <HexRing cx={396} cy={cy1} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="396" y1={cy1 - r} x2="396" y2={cy1 - r - 18} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="389" y={cy1 - r - 24} textAnchor="start" fontSize="15.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        COOK
      </text>
      <text x="396" y={cy1 + r + 20} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Potassium benzoate
      </text>

      {/* + 2MnO2↓ + KOH + H2O */}
      <text x="454" y={cy1 + 6} textAnchor="start" fontSize="16.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 2MnO<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">↓ + KOH + H</tspan><tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
      </text>

      {/* Subtle separator */}
      <line x1="18" y1="166" x2="752" y2="166" stroke="#E2E8F0" strokeWidth={1.3} strokeDasharray="5 4" />

      {/* Step 2 */}
      <text x="18" y="192" fontSize="13" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        Bước 2. Acid hóa muối potassium benzoate bằng dung dịch HCl:
      </text>

      {/* Potassium benzoate */}
      <HexRing cx={72} cy={cy2} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="72" y1={cy2 - r} x2="72" y2={cy2 - r - 18} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="65" y={cy2 - r - 24} textAnchor="start" fontSize="15.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        COOK
      </text>
      <text x="72" y={cy2 + r + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Potassium benzoate
      </text>

      {/* + HCl */}
      <text x="174" y={cy2 + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + HCl
      </text>

      {/* Arrow 2 */}
      <ReactionArrow x1="242" x2="328" y={cy2} />

      {/* Benzoic acid (ring bonded to C of COOH) */}
      <HexRing cx={396} cy={cy2} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1="396" y1={cy2 - r} x2="396" y2={cy2 - r - 18} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x="389" y={cy2 - r - 24} textAnchor="start" fontSize="15.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        COOH
      </text>
      <text x="396" y={cy2 + r + 20} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Benzoic acid
      </text>

      {/* + KCl */}
      <text x="466" y={cy2 + 6} textAnchor="start" fontSize="17" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + KCl
      </text>
    </svg>
  );
};

/* ============================================================================
 * 13. ĐIỀU CHẾ TRONG CÔNG NGHIỆP — REFORMING n-HEXANE VÀ n-HEPTANE (Trang 8)
 * ============================================================================ */

export const ReformingAreneSvg: React.FC<{ className?: string }> = ({ className }) => {
  const r = 34;
  const cxLeft = 108;
  const cxRight = 418;

  const cy1 = 80;
  const cy2 = 248;

  // Open-chain n-hexane: 6 vertices v0-v5-v4-v3-v2-v1 (NO bond between v0 and v1!)
  const hex1 = hexVertices(cxLeft, cy1, r);
  const openHexanePoints = [hex1[0], hex1[5], hex1[4], hex1[3], hex1[2], hex1[1]];

  // Open-chain n-heptane: 7 vertices vTop-v0-v5-v4-v3-v2-v1 (NO bond between v0 and v1!)
  const hex2 = hexVertices(cxLeft, cy2, r);
  const vTopHeptane: Point = { x: hex2[0].x, y: hex2[0].y - 30 };
  const openHeptanePoints = [vTopHeptane, hex2[0], hex2[5], hex2[4], hex2[3], hex2[2], hex2[1]];

  return (
    <svg
      viewBox="0 0 600 325"
      className={className}
      role="img"
      aria-label="Hai sơ đồ reforming trong công nghiệp: n-hexane mạch hở 6 carbon tạo benzene và 4 H2; n-heptane mạch hở 7 carbon tạo toluene và 4 H2, điều kiện xúc tác và đun nóng"
    >
      <rect width="600" height="325" fill="#FFFFFF" rx="10" />

      {/* Row 1: n-hexane -> benzene + 4H2 */}
      <polyline
        points={pointsAttr(openHexanePoints)}
        fill="none"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Highlight the 6 open-chain carbons subtly at both open ends */}
      <circle cx={hex1[0].x} cy={hex1[0].y} r={3.2} fill={ACCENT} />
      <circle cx={hex1[1].x} cy={hex1[1].y} r={3.2} fill={ACCENT} />
      <text x={cxLeft} y={cy1 + r + 24} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        n-hexane (6 C, mạch hở)
      </text>

      <ReactionArrow x1={184} x2={342} y={cy1} topLabel="xúc tác, t°" />

      <HexRing cx={cxRight} cy={cy1} r={r} styleType="kekule1" strokeWidth={2.2} />
      <text x={cxRight} y={cy1 + r + 24} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Benzene
      </text>
      <text x="510" y={cy1 + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 4H<tspan dy="4" fontSize="13">2</tspan>
      </text>

      {/* Divider */}
      <line x1="20" y1="158" x2="580" y2="158" stroke="#E2E8F0" strokeWidth={1.3} strokeDasharray="5 4" />

      {/* Row 2: n-heptane -> toluene + 4H2 */}
      <polyline
        points={pointsAttr(openHeptanePoints)}
        fill="none"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={vTopHeptane.x} cy={vTopHeptane.y} r={3.2} fill={ACCENT} />
      <circle cx={hex2[1].x} cy={hex2[1].y} r={3.2} fill={ACCENT} />
      <text x={cxLeft} y={cy2 + r + 24} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        n-heptane (7 C, mạch hở)
      </text>

      <ReactionArrow x1={184} x2={342} y={cy2} topLabel="xúc tác, t°" />

      <HexRing cx={cxRight} cy={cy2} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={cxRight} y1={cy2 - r} x2={cxRight} y2={cy2 - r - 20} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <text x={cxRight + 5} y={cy2 - r - 26} textAnchor="middle" fontSize="15" fontWeight="700" fill={ACCENT} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="11">3</tspan>
      </text>
      <text x={cxRight} y={cy2 + r + 24} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Toluene
      </text>
      <text x="510" y={cy2 + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        + 4H<tspan dy="4" fontSize="13">2</tspan>
      </text>
    </svg>
  );
};

/* ============================================================================
 * 14. ĐIỀU CHẾ ETHYLBENZENE VÀ STYRENE (Sơ đồ 2 bước, Trang 8)
 * ============================================================================ */

export const StyreneSynthesisSvg: React.FC<{ className?: string }> = ({ className }) => {
  const cy = 98;
  const r = 34;

  const cx1 = 72;
  const cx2 = 344;
  const cx3 = 640;

  const v2 = hexVertices(cx2, cy, r);
  const v3 = hexVertices(cx3, cy, r);

  return (
    <svg
      viewBox="0 0 785 180"
      className={className}
      role="img"
      aria-label="Sơ đồ hai bước điều chế styrene: benzene phản ứng với ethylene có xúc tác acid rắn zeolite (H+) tạo ethylbenzene, sau đó tách H2 khi đun nóng có xúc tác tạo styrene"
    >
      <rect width="785" height="180" fill="#FFFFFF" rx="10" />

      {/* Benzene */}
      <HexRing cx={cx1} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <text x={cx1} y="158" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={SUB_INK} fontFamily={FONT_FAMILY}>
        Benzene
      </text>

      {/* Arrow 1 */}
      <ReactionArrow
        x1={122}
        x2={292}
        y={cy}
        topLabel={
          <>
            + CH<tspan dy="3.5" fontSize="11">2</tspan>
            <tspan dy="-3.5">=CH</tspan>
            <tspan dy="3.5" fontSize="11">2</tspan>
            <tspan dy="-3.5">, H</tspan>
            <tspan dy="-4.5" fontSize="11">+</tspan>
          </>
        }
        bottomLabel="xúc tác acid rắn zeolite"
      />

      {/* Ethylbenzene (branch -CH2CH3 at pos 2 matching PDF p.8) */}
      <HexRing cx={cx2} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={v2[1].x} y1={v2[1].y} x2={v2[1].x + 16} y2={v2[1].y - 10} stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" />
      <text x={v2[1].x + 20} y={v2[1].y - 10} textAnchor="start" fontSize="14.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        CH<tspan dy="4" fontSize="10.5">2</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="10.5">3</tspan>
      </text>
      <text x={cx2} y="158" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Ethylbenzene
      </text>

      {/* Arrow 2 */}
      <ReactionArrow
        x1={448}
        x2={586}
        y={cy}
        topLabel="xúc tác, t°"
        bottomLabel={
          <>
            − H<tspan dy="3.5" fontSize="11">2</tspan>
          </>
        }
      />

      {/* Styrene (branch -CH=CH2 at pos 2 matching PDF p.8) */}
      <HexRing cx={cx3} cy={cy} r={r} styleType="kekule1" strokeWidth={2.2} />
      <line x1={v3[1].x} y1={v3[1].y} x2={v3[1].x + 16} y2={v3[1].y - 10} stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" />
      <text x={v3[1].x + 20} y={v3[1].y - 10} textAnchor="start" fontSize="14.5" fontWeight="800" fill={ACCENT} fontFamily={FONT_FAMILY}>
        CH=CH<tspan dy="4" fontSize="10.5">2</tspan>
      </text>
      <text x={cx3} y="158" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK} fontFamily={FONT_FAMILY}>
        Styrene
      </text>
    </svg>
  );
};
