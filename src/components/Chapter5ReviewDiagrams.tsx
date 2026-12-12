import React from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';

const INK = '#0F172A';
const SUB = '#475569';
const BLUE = '#1D4ED8'; // Nhóm –OH / nhóm chức đang xét (giữ đúng màu xanh dương Hình 1, 2 PDF)
const ORANGE = '#EA580C'; // Halogen (X, Cl, Br, I) hoặc nhóm rời
const PURPLE = '#7C3AED'; // Nguyên tử H tham gia tách hoặc thế
const GREEN = '#059669'; // Liên kết mới hoặc sản phẩm trọng tâm
const FONT = "'Plus Jakarta Sans', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif";

/**
 * Helper: Pointy-top regular benzene ring centered at (cx, cy) with radius r.
 * Vertices: 1=top, 2=top-right, 3=bottom-right, 4=bottom, 5=bottom-left, 6=top-left.
 */
interface BenzeneRingProps {
  cx: number;
  cy: number;
  r?: number;
  stroke?: string;
  strokeWidth?: number;
  highlightVertex?: number; // 1..6
  highlightColor?: string;
  numberedVertices?: number[]; // e.g. [1, 2, 4, 6]
}

const getRingVertex = (cx: number, cy: number, r: number, vertex: number) => {
  const angleDeg = -90 + (vertex - 1) * 60;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const BenzeneRing: React.FC<BenzeneRingProps> = ({
  cx,
  cy,
  r = 28,
  stroke = INK,
  strokeWidth = 2.1,
  highlightVertex,
  highlightColor = '#DBEAFE',
  numberedVertices = [],
}) => {
  const pts = [1, 2, 3, 4, 5, 6]
    .map((v) => {
      const p = getRingVertex(cx, cy, r, v);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const hlPos = highlightVertex ? getRingVertex(cx, cy, r, highlightVertex) : null;

  return (
    <g>
      <polygon points={pts} fill="#FFFFFF" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.56} fill="none" stroke={stroke} strokeWidth={1.65} />
      {hlPos && (
        <circle
          cx={hlPos.x}
          cy={hlPos.y}
          r={6.5}
          fill={highlightColor}
          stroke={BLUE}
          strokeWidth={1.6}
        />
      )}
      {numberedVertices.map((v) => {
        const p = getRingVertex(cx, cy, r * 0.77, v);
        return (
          <text
            key={v}
            x={p.x}
            y={p.y + 3.5}
            textAnchor="middle"
            fontFamily={FONT}
            fontSize="9.5"
            fontWeight="800"
            fill={v === 1 ? BLUE : SUB}
          >
            {v}
          </text>
        );
      })}
    </g>
  );
};

/**
 * Bảng quy ước màu chú thích thống nhất cho toàn bài Ôn tập chương 5
 */
export const ColorAnnotationLegend: React.FC = () => (
  <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 px-4 py-3.5 space-y-2">
    <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
      Quy ước màu chú thích cấu tạo trong bài
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-slate-700">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: BLUE }} />
        <span>
          <strong style={{ color: BLUE }}>Xanh dương:</strong> nhóm –OH hoặc nhóm chức đang xét
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: ORANGE }} />
        <span>
          <strong style={{ color: ORANGE }}>Đỏ cam:</strong> halogen (X, Cl, Br, I) hoặc nhóm rời
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: PURPLE }} />
        <span>
          <strong style={{ color: PURPLE }}>Tím:</strong> nguyên tử H tham gia tách hoặc thế
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: GREEN }} />
        <span>
          <strong style={{ color: GREEN }}>Xanh lá:</strong> liên kết mới hoặc sản phẩm trọng tâm
        </span>
      </div>
    </div>
    <p className="text-[11.5px] text-slate-500 leading-relaxed">
      Lưu ý: Màu chú thích dùng để nhận diện nhanh vị trí liên kết và tâm phản ứng trên công thức; không trùng với màu sắc thực tế của chất hay kết tủa trong thí nghiệm.
    </p>
  </div>
);

/**
 * Hình Mục I: So sánh 3 công thức cấu tạo (Ethanol, Phenol, Benzyl alcohol)
 * Nhấn rõ nguyên tử C gắn trực tiếp với nhóm –OH.
 */
export const ThreeOhCompoundsCompareSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 268"
    className="w-full max-w-[800px] h-auto mx-auto block"
    role="img"
    aria-label="So sánh công thức cấu tạo của ethanol, phenol và benzyl alcohol để phân biệt alcohol với phenol dựa trên vị trí liên kết của nhóm OH"
  >
    <rect width="820" height="268" rx="14" fill="#FFFFFF" />

    {/* Panel 1: Ethanol */}
    <rect x="14" y="14" width="252" height="202" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="140" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      1. Ethanol (Alcohol)
    </text>
    {/* Highlight box on C no */}
    <rect x="109" y="88" width="44" height="32" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    <text x="140" y="110" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={INK}>
      CH<tspan dy="4" fontSize="12.5">3</tspan>
      <tspan dy="-4">–</tspan>
      <tspan fill="#B45309">CH</tspan>
      <tspan dy="4" fontSize="12.5" fill="#B45309">2</tspan>
      <tspan dy="-4">–</tspan>
      <tspan fill={BLUE}>OH</tspan>
    </text>
    <text x="131" y="140" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#B45309">
      ↑ C no (liên kết đơn)
    </text>
    <text x="140" y="176" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      Nhóm –OH gắn vào nguyên tử C no
    </text>
    <text x="140" y="196" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={GREEN}>
      → Thuộc loại ALCOHOL
    </text>

    {/* Panel 2: Phenol */}
    <rect x="284" y="14" width="252" height="202" rx="14" fill="#F5F8FF" stroke="#BFDBFE" strokeWidth="1.3" />
    <text x="410" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>
      2. Phenol (Phenol)
    </text>
    <BenzeneRing cx={386} cy={126} r={30} highlightVertex={1} highlightColor="#DBEAFE" />
    <line x1="386" y1="96" x2="386" y2="75" stroke={INK} strokeWidth="2.1" />
    <text x="386" y="69" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <text x="430" y="102" textAnchor="start" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={BLUE}>
      ← C của vòng
    </text>
    <text x="430" y="117" textAnchor="start" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={BLUE}>
      benzene
    </text>
    <text x="410" y="176" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      Nhóm –OH gắn trực tiếp C vòng thơm
    </text>
    <text x="410" y="196" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={BLUE}>
      → Thuộc loại PHENOL
    </text>

    {/* Panel 3: Benzyl alcohol */}
    <rect x="554" y="14" width="252" height="202" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="680" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      3. Benzyl alcohol (Alcohol)
    </text>
    <BenzeneRing cx={616} cy={112} r={27} />
    {/* Bond from vertex 2 (top-right) to CH2-OH */}
    <line x1="639.4" y1="98.5" x2="664" y2="98.5" stroke={INK} strokeWidth="2.1" />
    <rect x="665" y="82" width="46" height="32" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    <text x="722" y="104" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      <tspan fill="#B45309">CH</tspan>
      <tspan dy="4" fontSize="11.5" fill="#B45309">2</tspan>
      <tspan dy="-4">–</tspan>
      <tspan fill={BLUE}>OH</tspan>
    </text>
    <text x="716" y="136" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill="#B45309">
      ↑ C no (nhánh ngoài vòng)
    </text>
    <text x="680" y="176" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      Có vòng benzene nhưng –OH gắn C no
    </text>
    <text x="680" y="196" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={GREEN}>
      → Thuộc ALCOHOL, không phải phenol
    </text>

    {/* Bottom takeaway strip */}
    <rect x="14" y="226" width="792" height="30" rx="9" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.2" />
    <text x="410" y="246" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill="#92400E">
      Ghi nhớ: Có vòng benzene chưa đủ để kết luận một chất là phenol — phải kiểm tra nhóm –OH gắn vào C vòng hay C no.
    </text>
  </svg>
);

/**
 * Hình Mục II: 3 đồng phân vị trí nhóm thế của methylphenol (o-, m-, p-cresol)
 */
export const CresolIsomersSvg: React.FC = () => (
  <svg
    viewBox="0 0 780 238"
    className="w-full max-w-[760px] h-auto mx-auto block"
    role="img"
    aria-label="Ba đồng phân vị trí nhóm thế của methylphenol gồm 2-methylphenol (o-cresol), 3-methylphenol (m-cresol) và 4-methylphenol (p-cresol)"
  >
    <rect width="780" height="238" rx="14" fill="#FFFFFF" />

    {/* 1. 2-methylphenol (o-cresol) */}
    <rect x="14" y="14" width="240" height="184" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <BenzeneRing cx={118} cy={104} r={30} numberedVertices={[1, 2]} />
    <line x1="118" y1="74" x2="118" y2="54" stroke={INK} strokeWidth="2.1" />
    <text x="118" y="48" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <line x1="144" y1="89" x2="162" y2="79" stroke={INK} strokeWidth="2.1" />
    <text x="166" y="81" textAnchor="start" fontFamily={FONT} fontSize="15" fontWeight="800" fill={GREEN}>
      CH<tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    <text x="134" y="164" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      2-methylphenol
    </text>
    <text x="134" y="183" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      (o-cresol • vị trí 1,2)
    </text>

    {/* 2. 3-methylphenol (m-cresol) */}
    <rect x="270" y="14" width="240" height="184" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <BenzeneRing cx={374} cy={104} r={30} numberedVertices={[1, 2, 3]} />
    <line x1="374" y1="74" x2="374" y2="54" stroke={INK} strokeWidth="2.1" />
    <text x="374" y="48" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <line x1="400" y1="119" x2="418" y2="129" stroke={INK} strokeWidth="2.1" />
    <text x="422" y="137" textAnchor="start" fontFamily={FONT} fontSize="15" fontWeight="800" fill={GREEN}>
      CH<tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    <text x="390" y="164" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      3-methylphenol
    </text>
    <text x="390" y="183" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      (m-cresol • vị trí 1,3)
    </text>

    {/* 3. 4-methylphenol (p-cresol) */}
    <rect x="526" y="14" width="240" height="184" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <BenzeneRing cx={646} cy={95} r={28} numberedVertices={[1, 2, 3, 4]} />
    <line x1="646" y1="67" x2="646" y2="49" stroke={INK} strokeWidth="2.1" />
    <text x="646" y="43" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <line x1="646" y1="123" x2="646" y2="140" stroke={INK} strokeWidth="2.1" />
    <text x="646" y="155" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={GREEN}>
      CH<tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    <text x="646" y="177" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      4-methylphenol
    </text>
    <text x="646" y="193" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      (p-cresol • vị trí 1,4)
    </text>

    <text x="390" y="222" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      Đánh số 1 tại nguyên tử carbon gắn nhóm –OH; nhóm –CH₃ nằm ở vị trí 2 (ortho), 3 (meta) hoặc 4 (para).
    </text>
  </svg>
);

/**
 * Hình Mục III: Liên kết hydrogen giữa các phân tử alcohol và giữa alcohol với nước (SGK trang 122)
 */
export const AlcoholHydrogenBondSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 245"
    className="w-full max-w-[800px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ liên kết hydrogen giữa các phân tử alcohol với nhau và giữa phân tử alcohol với phân tử nước"
  >
    <rect width="820" height="245" rx="14" fill="#FFFFFF" />

    {/* Left: Alcohol - Alcohol */}
    <rect x="14" y="14" width="388" height="178" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="208" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={INK}>
      1. Liên kết hydrogen giữa các phân tử alcohol
    </text>

    {/* Molecule 1 */}
    <text x="54" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>O</text>
    <text x="48" y="83" textAnchor="middle" fontFamily={FONT} fontSize="10.5" fontWeight="700" fill={BLUE}>δ−</text>
    <line x1="65" y1="97" x2="92" y2="97" stroke={INK} strokeWidth="2.1" />
    <text x="103" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={PURPLE}>H</text>
    <text x="103" y="83" textAnchor="middle" fontFamily={FONT} fontSize="10.5" fontWeight="700" fill={PURPLE}>δ+</text>
    <line x1="54" y1="110" x2="54" y2="134" stroke={INK} strokeWidth="2.1" />
    <text x="54" y="151" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={INK}>R</text>

    {/* H-bond 1 */}
    <line x1="117" y1="97" x2="173" y2="97" stroke="#0284C7" strokeWidth="2.3" strokeDasharray="5 4" />

    {/* Molecule 2 */}
    <text x="187" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>O</text>
    <text x="187" y="83" textAnchor="middle" fontFamily={FONT} fontSize="10.5" fontWeight="700" fill={BLUE}>δ−</text>
    <line x1="199" y1="97" x2="226" y2="97" stroke={INK} strokeWidth="2.1" />
    <text x="237" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={PURPLE}>H</text>
    <text x="237" y="83" textAnchor="middle" fontFamily={FONT} fontSize="10.5" fontWeight="700" fill={PURPLE}>δ+</text>
    <line x1="187" y1="110" x2="187" y2="134" stroke={INK} strokeWidth="2.1" />
    <text x="187" y="151" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={INK}>R</text>

    {/* H-bond 2 */}
    <line x1="251" y1="97" x2="307" y2="97" stroke="#0284C7" strokeWidth="2.3" strokeDasharray="5 4" />

    {/* Molecule 3 */}
    <text x="321" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>O</text>
    <text x="321" y="83" textAnchor="middle" fontFamily={FONT} fontSize="10.5" fontWeight="700" fill={BLUE}>δ−</text>
    <line x1="333" y1="97" x2="360" y2="97" stroke={INK} strokeWidth="2.1" />
    <text x="371" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={PURPLE}>H</text>
    <line x1="321" y1="110" x2="321" y2="134" stroke={INK} strokeWidth="2.1" />
    <text x="321" y="151" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={INK}>R</text>

    <text x="208" y="178" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      → Làm tăng mạnh nhiệt độ sôi của alcohol
    </text>

    {/* Right: Alcohol - Water */}
    <rect x="418" y="14" width="388" height="178" rx="14" fill="#F5F8FF" stroke="#BFDBFE" strokeWidth="1.2" />
    <text x="612" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={BLUE}>
      2. Liên kết hydrogen giữa alcohol và nước
    </text>

    {/* Alcohol */}
    <text x="462" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>O</text>
    <line x1="474" y1="97" x2="500" y2="97" stroke={INK} strokeWidth="2.1" />
    <text x="511" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={PURPLE}>H</text>
    <line x1="462" y1="110" x2="462" y2="134" stroke={INK} strokeWidth="2.1" />
    <text x="462" y="151" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="9.5">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="9.5">5</tspan>
    </text>

    {/* H-bond */}
    <line x1="525" y1="97" x2="579" y2="97" stroke="#0284C7" strokeWidth="2.3" strokeDasharray="5 4" />

    {/* Water molecule */}
    <text x="594" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill="#0284C7">O</text>
    <line x1="606" y1="97" x2="632" y2="97" stroke={INK} strokeWidth="2.1" />
    <text x="643" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={PURPLE}>H</text>
    <line x1="594" y1="110" x2="594" y2="134" stroke={INK} strokeWidth="2.1" />
    <text x="594" y="151" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>H</text>
    <text x="594" y="75" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill="#0284C7">
      H₂O
    </text>

    {/* H-bond */}
    <line x1="657" y1="97" x2="711" y2="97" stroke="#0284C7" strokeWidth="2.3" strokeDasharray="5 4" />

    {/* Alcohol 2 */}
    <text x="726" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>O</text>
    <line x1="738" y1="97" x2="764" y2="97" stroke={INK} strokeWidth="2.1" />
    <text x="775" y="102" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={PURPLE}>H</text>
    <line x1="726" y1="110" x2="726" y2="134" stroke={INK} strokeWidth="2.1" />
    <text x="726" y="151" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="9.5">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="9.5">5</tspan>
    </text>

    <text x="612" y="178" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      → Giúp alcohol mạch ngắn tan tốt trong nước
    </text>

    {/* Legend */}
    <line x1="158" y1="219" x2="196" y2="219" stroke={INK} strokeWidth="2.2" />
    <text x="204" y="223" fontFamily={FONT} fontSize="12" fontWeight="700" fill={INK}>
      Liên kết cộng hóa trị (nét liền)
    </text>
    <line x1="438" y1="219" x2="482" y2="219" stroke="#0284C7" strokeWidth="2.4" strokeDasharray="5 4" />
    <text x="490" y="223" fontFamily={FONT} fontSize="12" fontWeight="700" fill="#0284C7">
      Liên kết hydrogen (nét đứt)
    </text>
  </svg>
);

/**
 * Hình Mục IV.1: Minh họa quy tắc Zaitsev tách HX từ 2-bromobutane
 */
export const HalogenEliminationZaitsevSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 226"
    className="w-full max-w-[780px] h-auto mx-auto block"
    role="img"
    aria-label="Minh họa quy tắc Zaitsev khi tách HBr từ 2-bromobutane tạo sản phẩm chính but-2-ene và sản phẩm phụ but-1-ene"
  >
    <rect width="800" height="226" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-arr-ink" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
      <marker id="c5-arr-green" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={GREEN} />
      </marker>
    </defs>

    {/* Reactant: 2-bromobutane */}
    <rect x="14" y="54" width="234" height="106" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="131" y="76" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      2-bromobutane (+ NaOH)
    </text>
    <text x="131" y="110" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>
      <tspan fill={PURPLE}>H</tspan>–CH<tspan dy="3.5" fontSize="11">2</tspan>
      <tspan dy="-3.5">–CH–CH(</tspan>
      <tspan fill={PURPLE}>H</tspan>)–CH<tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    <line x1="120" y1="118" x2="120" y2="132" stroke={INK} strokeWidth="1.8" />
    <text x="120" y="148" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={ORANGE}>
      Br
    </text>

    {/* Condition label between arrows */}
    <text x="334" y="102" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={ORANGE}>
      NaOH / C₂H₅OH, t°
    </text>
    <text x="334" y="119" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill={SUB}>
      (tách HBr → NaBr + H₂O)
    </text>

    {/* Upper branch: Main product */}
    <path d="M 254 90 Q 332 52 422 52" fill="none" stroke={GREEN} strokeWidth="2.3" markerEnd="url(#c5-arr-green)" />
    <rect x="434" y="18" width="352" height="72" rx="14" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.4" />
    <text x="610" y="47" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">–CH</tspan>
      <tspan fill={GREEN}>=</tspan>CH–CH<tspan dy="3.5" fontSize="11">3</tspan>
      <tspan dy="-3.5" fontSize="13.5" fill={SUB}>  + NaBr + H₂O</tspan>
    </text>
    <text x="610" y="73" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={GREEN}>
      but-2-ene (Sản phẩm chính — tách H ở C bậc cao hơn)
    </text>

    {/* Lower branch: Minor product */}
    <path d="M 254 128 Q 332 166 422 166" fill="none" stroke={INK} strokeWidth="1.9" strokeDasharray="5 3" markerEnd="url(#c5-arr-ink)" />
    <rect x="434" y="128" width="352" height="68" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="610" y="156" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5" fill={SUB}>=</tspan>CH–CH<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">3</tspan>
      <tspan dy="-3.5" fontSize="13.5" fill={SUB}>  + NaBr + H₂O</tspan>
    </text>
    <text x="610" y="180" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      but-1-ene (Sản phẩm phụ — tách H ở C bậc thấp hơn)
    </text>

    <text x="400" y="216" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      Quy tắc Zaitsev: Nguyên tử halogen ưu tiên tách cùng nguyên tử H ở carbon bên cạnh có bậc cao hơn (ít H hơn).
    </text>
  </svg>
);

/**
 * Hình Mục IV.2: Tách nước alcohol bất đối xứng (pentan-2-ol) theo quy tắc Zaitsev
 */
export const AlcoholZaitsevPentan2olSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 218"
    className="w-full max-w-[780px] h-auto mx-auto block"
    role="img"
    aria-label="Phản ứng tách nước của pentan-2-ol theo quy tắc Zaitsev tạo sản phẩm chính pent-2-ene và sản phẩm phụ pent-1-ene"
  >
    <rect width="800" height="218" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-z2-green" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={GREEN} />
      </marker>
      <marker id="c5-z2-ink" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Reactant */}
    <rect x="14" y="50" width="246" height="106" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="137" y="72" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      pentan-2-ol
    </text>
    <text x="137" y="106" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">–CH–CH</tspan><tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    <line x1="94" y1="113" x2="94" y2="128" stroke={INK} strokeWidth="1.8" />
    <text x="94" y="144" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={BLUE}>
      OH
    </text>

    {/* Condition */}
    <text x="342" y="98" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={ORANGE}>
      H₂SO₄ đặc, t°
    </text>
    <text x="342" y="116" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="600" fill={SUB}>
      (tách H₂O)
    </text>

    {/* Main product */}
    <path d="M 266 86 Q 340 48 430 48" fill="none" stroke={GREEN} strokeWidth="2.3" markerEnd="url(#c5-z2-green)" />
    <rect x="442" y="16" width="344" height="68" rx="14" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.4" />
    <text x="614" y="45" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">–CH</tspan>
      <tspan fill={GREEN}>=</tspan>CH–CH<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">3</tspan>
      <tspan dy="-3.5" fontSize="13.5" fill={SUB}>  + H₂O</tspan>
    </text>
    <text x="614" y="70" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={GREEN}>
      pent-2-ene (Sản phẩm chính)
    </text>

    {/* Minor product */}
    <path d="M 266 122 Q 340 160 430 160" fill="none" stroke={INK} strokeWidth="1.9" strokeDasharray="5 3" markerEnd="url(#c5-z2-ink)" />
    <rect x="442" y="124" width="344" height="68" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="614" y="153" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5" fill={SUB}>=</tspan>CH–CH<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">3</tspan>
      <tspan dy="-3.5" fontSize="13.5" fill={SUB}>  + H₂O</tspan>
    </text>
    <text x="614" y="177" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      pent-1-ene (Sản phẩm phụ)
    </text>

    <text x="400" y="210" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      Điều kiện tách tạo alkene: Alcohol phải có nguyên tử H ở nguyên tử carbon liền kề carbon mang nhóm –OH.
    </text>
  </svg>
);

/**
 * Hình Mục IV.2: Oxi hóa không hoàn toàn alcohol bậc I và bậc II bằng CuO (vẽ rõ liên kết đôi C=O)
 */
export const AlcoholCuOEquationsSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 248"
    className="w-full max-w-[780px] h-auto mx-auto block"
    role="img"
    aria-label="Phương trình oxi hóa không hoàn toàn ethanol tạo ethanal và propan-2-ol tạo propanone bằng CuO đun nóng, vẽ rõ liên kết đôi C=O"
  >
    <rect width="800" height="248" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-cuo-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Row 1: Alcohol bậc I -> Aldehyde */}
    <rect x="14" y="14" width="772" height="104" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="30" y="37" fontFamily={FONT} fontSize="12" fontWeight="800" fill={BLUE}>
      1. Alcohol bậc I → Aldehyde (vẽ rõ nhóm C=O)
    </text>

    <text x="176" y="79" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11.5">3</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11.5">2</tspan>
      <tspan dy="-3.5">–</tspan><tspan fill={BLUE}>O</tspan><tspan fill={PURPLE}>H</tspan>
      <tspan>  +  CuO</tspan>
    </text>
    <text x="128" y="104" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      ethanol (bậc I)
    </text>
    <text x="247" y="104" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill={INK}>
      (rắn đen)
    </text>

    <text x="366" y="62" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={ORANGE}>
      t°
    </text>
    <line x1="316" y1="73" x2="416" y2="73" stroke={INK} strokeWidth="2.1" markerEnd="url(#c5-cuo-arr)" />

    {/* Product: CH3-CH=O with explicit C=O */}
    <text x="488" y="79" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11.5">3</tspan><tspan dy="-3.5">–C–H</tspan>
    </text>
    {/* Explicit vertical =O above C */}
    <line x1="497" y1="59" x2="497" y2="45" stroke={GREEN} strokeWidth="2" />
    <line x1="503" y1="59" x2="503" y2="45" stroke={GREEN} strokeWidth="2" />
    <text x="500" y="40" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={GREEN}>
      O
    </text>
    <text x="492" y="104" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={GREEN}>
      ethanal (aldehyde)
    </text>

    <text x="656" y="79" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      +  <tspan fill="#B45309">Cu</tspan>  +  H<tspan dy="3.5" fontSize="11.5">2</tspan><tspan dy="-3.5">O</tspan>
    </text>
    <text x="628" y="104" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill="#B45309">
      (rắn đỏ)
    </text>

    {/* Row 2: Alcohol bậc II -> Ketone */}
    <rect x="14" y="130" width="772" height="104" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="30" y="153" fontFamily={FONT} fontSize="12" fontWeight="800" fill={BLUE}>
      2. Alcohol bậc II → Ketone (vẽ rõ nhóm C=O)
    </text>

    <text x="176" y="195" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11.5">3</tspan><tspan dy="-3.5">–CH(</tspan>
      <tspan fill={BLUE}>O</tspan><tspan fill={PURPLE}>H</tspan>)–CH<tspan dy="3.5" fontSize="11.5">3</tspan>
      <tspan dy="-3.5"> + CuO</tspan>
    </text>
    <text x="128" y="220" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      propan-2-ol (bậc II)
    </text>

    <text x="366" y="178" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={ORANGE}>
      t°
    </text>
    <line x1="316" y1="189" x2="416" y2="189" stroke={INK} strokeWidth="2.1" markerEnd="url(#c5-cuo-arr)" />

    {/* Product: CH3-C(=O)-CH3 with explicit C=O */}
    <text x="502" y="195" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11.5">3</tspan><tspan dy="-3.5">–C–CH</tspan><tspan dy="3.5" fontSize="11.5">3</tspan>
    </text>
    <line x1="499" y1="175" x2="499" y2="161" stroke={GREEN} strokeWidth="2" />
    <line x1="505" y1="175" x2="505" y2="161" stroke={GREEN} strokeWidth="2" />
    <text x="502" y="156" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={GREEN}>
      O
    </text>
    <text x="502" y="220" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={GREEN}>
      propanone / acetone (ketone)
    </text>

    <text x="668" y="195" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      +  <tspan fill="#B45309">Cu</tspan>  +  H<tspan dy="3.5" fontSize="11.5">2</tspan><tspan dy="-3.5">O</tspan>
    </text>
  </svg>
);

/**
 * Hình Mục IV.2: Cấu tạo nhóm –OH liền kề của ethylene glycol và glycerol so với ethanol
 */
export const PolyalcoholAdjacentOhSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 182"
    className="w-full max-w-[780px] h-auto mx-auto block"
    role="img"
    aria-label="So sánh vị trí nhóm OH liền kề trong ethylene glycol và glycerol với một nhóm OH trong ethanol"
  >
    <rect width="800" height="182" rx="14" fill="#FFFFFF" />

    {/* Card 1: Ethylene glycol */}
    <rect x="14" y="14" width="244" height="154" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
    <text x="136" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={BLUE}>
      Ethylene glycol (2 –OH kề nhau)
    </text>
    <text x="98" y="76" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">2</tspan>
    </text>
    <line x1="120" y1="71" x2="152" y2="71" stroke={INK} strokeWidth="2" />
    <text x="174" y="76" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">2</tspan>
    </text>
    <line x1="98" y1="84" x2="98" y2="103" stroke={INK} strokeWidth="1.9" />
    <line x1="174" y1="84" x2="174" y2="103" stroke={INK} strokeWidth="1.9" />
    <rect x="76" y="105" width="120" height="27" rx="8" fill="#DBEAFE" stroke={BLUE} strokeWidth="1.2" strokeDasharray="4 3" />
    <text x="98" y="124" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <text x="174" y="124" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <text x="136" y="154" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={GREEN}>
      ✓ Hòa tan Cu(OH)₂ → xanh lam đậm
    </text>

    {/* Card 2: Glycerol */}
    <rect x="274" y="14" width="268" height="154" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
    <text x="408" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={BLUE}>
      Glycerol (3 –OH kề nhau)
    </text>
    <text x="334" y="76" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">2</tspan>
    </text>
    <line x1="355" y1="71" x2="385" y2="71" stroke={INK} strokeWidth="2" />
    <text x="408" y="76" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      CH
    </text>
    <line x1="429" y1="71" x2="459" y2="71" stroke={INK} strokeWidth="2" />
    <text x="482" y="76" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">2</tspan>
    </text>
    <line x1="334" y1="84" x2="334" y2="103" stroke={INK} strokeWidth="1.9" />
    <line x1="408" y1="84" x2="408" y2="103" stroke={INK} strokeWidth="1.9" />
    <line x1="482" y1="84" x2="482" y2="103" stroke={INK} strokeWidth="1.9" />
    <rect x="312" y="105" width="192" height="27" rx="8" fill="#DBEAFE" stroke={BLUE} strokeWidth="1.2" strokeDasharray="4 3" />
    <text x="334" y="124" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <text x="408" y="124" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <text x="482" y="124" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <text x="408" y="154" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={GREEN}>
      ✓ Hòa tan Cu(OH)₂ → xanh lam đậm
    </text>

    {/* Card 3: Ethanol */}
    <rect x="558" y="14" width="228" height="154" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="672" y="38" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={SUB}>
      Ethanol (chỉ 1 nhóm –OH)
    </text>
    <text x="672" y="98" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">–CH</tspan><tspan dy="3.5" fontSize="11">2</tspan>
      <tspan dy="-3.5">–</tspan><tspan fill={BLUE}>OH</tspan>
    </text>
    <text x="672" y="154" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={ORANGE}>
      ✗ Không hòa tan Cu(OH)₂
    </text>
  </svg>
);

/**
 * Hình Mục IV.3: Bốn phương trình thể hiện tính acid yếu của phenol (vòng benzene đầy đủ)
 */
export const PhenolAcidAllFourEqSvg: React.FC = () => (
  <svg
    viewBox="0 0 820 432"
    className="w-full max-w-[800px] h-auto mx-auto block"
    role="img"
    aria-label="Bốn phương trình thể hiện tính acid yếu của phenol với nước, kim loại Na, dung dịch NaOH và dung dịch Na2CO3"
  >
    <rect width="820" height="432" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-ph-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Eq 1: Phenol + H2O <=> Phenolate- + H3O+ */}
    <rect x="14" y="12" width="792" height="94" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="30" y="32" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={SUB}>
      1. Cân bằng phân li yếu trong nước
    </text>
    <BenzeneRing cx={96} cy={66} r={22} />
    <line x1="115" y1="55" x2="132" y2="55" stroke={INK} strokeWidth="1.9" />
    <text x="136" y="61" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      O<tspan fill={PURPLE}>H</tspan>
    </text>
    <text x="206" y="68" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  H<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">O</tspan>
    </text>
    {/* Reversible arrow ⇌ */}
    <line x1="274" y1="60" x2="342" y2="60" stroke={INK} strokeWidth="1.9" />
    <path d="M334,54 L343,60 L334,60 Z" fill={INK} />
    <line x1="274" y1="69" x2="342" y2="69" stroke={INK} strokeWidth="1.9" />
    <path d="M282,75 L273,69 L282,69 Z" fill={INK} />

    <BenzeneRing cx={412} cy={66} r={22} />
    <line x1="431" y1="55" x2="448" y2="55" stroke={INK} strokeWidth="1.9" />
    <text x="453" y="61" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      O<tspan dy="-6" fontSize="12">−</tspan>
    </text>
    <text x="530" y="68" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  H<tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">O</tspan><tspan dy="-6" fontSize="11">+</tspan>
    </text>
    <text x="692" y="68" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      (Kₐ ≈ 10⁻¹⁰, không đổi màu quỳ)
    </text>

    {/* Eq 2: 2 Phenol + 2 Na -> 2 Sodium phenolate + H2 */}
    <rect x="14" y="116" width="792" height="94" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="30" y="136" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={SUB}>
      2. Tác dụng với kim loại Na (giải phóng khí H₂)
    </text>
    <text x="62" y="176" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>2</text>
    <BenzeneRing cx={96} cy={170} r={22} />
    <line x1="115" y1="159" x2="132" y2="159" stroke={INK} strokeWidth="1.9" />
    <text x="136" y="165" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      O<tspan fill={PURPLE}>H</tspan>
    </text>
    <text x="208" y="172" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  2Na
    </text>
    <line x1="274" y1="167" x2="342" y2="167" stroke={INK} strokeWidth="2" markerEnd="url(#c5-ph-arr)" />

    <text x="378" y="176" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>2</text>
    <BenzeneRing cx={412} cy={170} r={22} />
    <line x1="431" y1="159" x2="448" y2="159" stroke={INK} strokeWidth="1.9" />
    <text x="453" y="165" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      ONa
    </text>
    <text x="546" y="172" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  <tspan fill={PURPLE}>H</tspan><tspan dy="3.5" fontSize="11" fill={PURPLE}>2</tspan><tspan dy="-3.5" fill={PURPLE}>↑</tspan>
    </text>
    <text x="692" y="172" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      sodium phenolate
    </text>

    {/* Eq 3: Phenol + NaOH -> Sodium phenolate + H2O */}
    <rect x="14" y="220" width="792" height="94" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
    <text x="30" y="240" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={BLUE}>
      3. Tác dụng với dung dịch kiềm NaOH (alcohol thông thường không có phản ứng này)
    </text>
    <BenzeneRing cx={96} cy={274} r={22} />
    <line x1="115" y1="263" x2="132" y2="263" stroke={INK} strokeWidth="1.9" />
    <text x="136" y="269" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      O<tspan fill={PURPLE}>H</tspan>
    </text>
    <text x="212" y="276" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  NaOH
    </text>
    <line x1="274" y1="271" x2="342" y2="271" stroke={INK} strokeWidth="2" markerEnd="url(#c5-ph-arr)" />

    <BenzeneRing cx={412} cy={274} r={22} />
    <line x1="431" y1="263" x2="448" y2="263" stroke={INK} strokeWidth="1.9" />
    <text x="453" y="269" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      ONa
    </text>
    <text x="546" y="276" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  H<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">O</tspan>
    </text>
    <text x="692" y="276" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={BLUE}>
      muối tan (dung dịch trong suốt)
    </text>

    {/* Eq 4: Phenol + Na2CO3 <=> Sodium phenolate + NaHCO3 */}
    <rect x="14" y="324" width="792" height="96" rx="14" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.3" />
    <text x="30" y="344" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill="#92400E">
      4. Tác dụng với dung dịch Na₂CO₃ (theo SGK — thuận nghịch, KHÔNG giải phóng khí CO₂)
    </text>
    <BenzeneRing cx={96} cy={378} r={22} />
    <line x1="115" y1="367" x2="132" y2="367" stroke={INK} strokeWidth="1.9" />
    <text x="136" y="373" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      O<tspan fill={PURPLE}>H</tspan>
    </text>
    <text x="214" y="380" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  Na<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">CO</tspan><tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    {/* Reversible arrow ⇌ */}
    <line x1="274" y1="372" x2="342" y2="372" stroke={INK} strokeWidth="1.9" />
    <path d="M334,366 L343,372 L334,372 Z" fill={INK} />
    <line x1="274" y1="381" x2="342" y2="381" stroke={INK} strokeWidth="1.9" />
    <path d="M282,387 L273,381 L282,381 Z" fill={INK} />

    <BenzeneRing cx={412} cy={378} r={22} />
    <line x1="431" y1="367" x2="448" y2="367" stroke={INK} strokeWidth="1.9" />
    <text x="453" y="373" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      ONa
    </text>
    <text x="560" y="380" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={INK}>
      +  <tspan fill="#B45309">NaHCO</tspan><tspan dy="3.5" fontSize="11" fill="#B45309">3</tspan>
    </text>
    <text x="706" y="380" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill="#B45309">
      Không sủi bọt khí CO₂
    </text>
  </svg>
);

/**
 * Hình 1 (theo PDF trang 9): Phản ứng bromine hóa phenol tạo 2,4,6-tribromophenol (kết tủa trắng)
 * Giữ nguyên nhóm –OH màu xanh dương ở cả chất đầu và sản phẩm; KHÔNG ghi FeBr₃ hay t°.
 */
export const PhenolBrominationFig1Svg: React.FC = () => (
  <svg
    viewBox="0 0 780 232"
    className="w-full max-w-[760px] h-auto mx-auto block"
    role="img"
    aria-label="Hình 1: Phản ứng giữa phenol và nước bromine ở điều kiện thường tạo kết tủa trắng 2,4,6-tribromophenol và 3 HBr"
  >
    <rect width="780" height="232" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-br-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Reactant: Phenol */}
    <BenzeneRing cx={116} cy={104} r={34} numberedVertices={[1, 2, 4, 6]} />
    <line x1="116" y1="70" x2="116" y2="47" stroke={INK} strokeWidth="2.2" />
    <text x="116" y="40" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <text x="116" y="168" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={INK}>
      phenol
    </text>

    {/* + 3 Br2 */}
    <text x="234" y="110" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={INK}>
      +  3<tspan fill={ORANGE}>Br</tspan><tspan dy="4" fontSize="12.5" fill={ORANGE}>2</tspan>
    </text>
    <text x="242" y="133" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB}>
      (nước bromine)
    </text>

    {/* Plain arrow (room temperature, NO catalyst, NO heat) */}
    <line x1="304" y1="104" x2="394" y2="104" stroke={INK} strokeWidth="2.2" markerEnd="url(#c5-br-arr)" />
    <text x="349" y="92" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      điều kiện thường
    </text>

    {/* Product: 2,4,6-tribromophenol */}
    <BenzeneRing cx={516} cy={104} r={34} numberedVertices={[1, 2, 4, 6]} />
    {/* 1-OH (BLUE) */}
    <line x1="516" y1="70" x2="516" y2="47" stroke={INK} strokeWidth="2.2" />
    <text x="516" y="40" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>
      OH
    </text>
    {/* 2-Br (top-right) */}
    <line x1="545.4" y1="87" x2="565" y2="76" stroke={INK} strokeWidth="2.2" />
    <text x="570" y="79" textAnchor="start" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={ORANGE}>
      Br
    </text>
    {/* 6-Br (top-left) */}
    <line x1="486.6" y1="87" x2="467" y2="76" stroke={INK} strokeWidth="2.2" />
    <text x="462" y="79" textAnchor="end" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={ORANGE}>
      Br
    </text>
    {/* 4-Br (bottom) */}
    <line x1="516" y1="138" x2="516" y2="157" stroke={INK} strokeWidth="2.2" />
    <text x="516" y="174" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={ORANGE}>
      Br
    </text>

    {/* + 3 HBr */}
    <text x="676" y="110" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={INK}>
      +  3H<tspan fill={ORANGE}>Br</tspan>
    </text>

    {/* Product name + white precipitate */}
    <text x="516" y="198" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      2,4,6-tribromophenol <tspan fill={SUB} fontWeight="700">(kết tủa trắng ↓)</tspan>
    </text>
    <text x="390" y="220" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      Nhóm –OH (xanh dương) định hướng thế đồng thời 3 nguyên tử Br vào các vị trí ortho (2, 6) và para (4), không cần xúc tác hay đun nóng.
    </text>
  </svg>
);

/**
 * Hình 2 (theo PDF trang 10): Phản ứng nitro hóa phenol tạo 2,4,6-trinitrophenol (picric acid)
 * Giữ nguyên nhóm –OH màu xanh dương; các nhóm –NO₂ liên kết qua nguyên tử N (O₂N– bên trái, –NO₂ bên phải và dưới).
 */
export const PhenolNitrationFig2Svg: React.FC = () => (
  <svg
    viewBox="0 0 800 242"
    className="w-full max-w-[780px] h-auto mx-auto block"
    role="img"
    aria-label="Hình 2: Phản ứng nitro hóa phenol bằng HNO3 đặc có xúc tác H2SO4 đặc đun nóng tạo tinh thể màu vàng 2,4,6-trinitrophenol (picric acid)"
  >
    <rect width="800" height="242" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-no2-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Reactant: Phenol */}
    <BenzeneRing cx={96} cy={104} r={34} numberedVertices={[1, 2, 4, 6]} />
    <line x1="96" y1="70" x2="96" y2="47" stroke={INK} strokeWidth="2.2" />
    <text x="96" y="40" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <text x="96" y="168" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={INK}>
      phenol
    </text>

    {/* + 3 HNO3 (đặc) */}
    <text x="218" y="109" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={INK}>
      +  3HNO<tspan dy="4" fontSize="12">3</tspan>
    </text>
    <text x="226" y="132" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      (đặc)
    </text>

    {/* Arrow with H2SO4 đặc, t° */}
    <text x="344" y="88" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={ORANGE}>
      H₂SO₄ đặc, t°
    </text>
    <line x1="292" y1="102" x2="396" y2="102" stroke={INK} strokeWidth="2.2" markerEnd="url(#c5-no2-arr)" />

    {/* Product: 2,4,6-trinitrophenol */}
    <BenzeneRing cx={526} cy={104} r={34} numberedVertices={[1, 2, 4, 6]} />
    {/* 1-OH (BLUE) */}
    <line x1="526" y1="70" x2="526" y2="47" stroke={INK} strokeWidth="2.2" />
    <text x="526" y="40" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>
      OH
    </text>
    {/* 6-O2N (top-left, bonded through N!) */}
    <line x1="496.6" y1="87" x2="478" y2="77" stroke={INK} strokeWidth="2.2" />
    <text x="473" y="80" textAnchor="end" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      O<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">N</tspan>
    </text>
    {/* 2-NO2 (top-right, bonded through N!) */}
    <line x1="555.4" y1="87" x2="574" y2="77" stroke={INK} strokeWidth="2.2" />
    <text x="579" y="80" textAnchor="start" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      NO<tspan dy="3.5" fontSize="11">2</tspan>
    </text>
    {/* 4-NO2 (bottom, bonded through N!) */}
    <line x1="526" y1="138" x2="526" y2="157" stroke={INK} strokeWidth="2.2" />
    <text x="526" y="174" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={GREEN}>
      NO<tspan dy="3.5" fontSize="11">2</tspan>
    </text>

    {/* + 3 H2O */}
    <text x="704" y="109" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={INK}>
      +  3H<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>

    {/* Caption */}
    <text x="526" y="202" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      2,4,6-trinitrophenol <tspan fill="#B45309">(picric acid — tinh thể màu vàng)</tspan>
    </text>
    <text x="400" y="226" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      Mỗi nhóm nitro liên kết với vòng benzene qua nguyên tử nitrogen (O₂N– ở bên trái; –NO₂ ở bên phải và phía dưới).
    </text>
  </svg>
);

/**
 * Hình Mục VI: Sơ đồ 3 bước điều chế glycerol từ propylene (lược bỏ sản phẩm phụ)
 */
export const GlycerolSchemeSvg: React.FC = () => (
  <svg
    viewBox="0 0 840 176"
    className="w-full max-w-[820px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ chuyển hóa ba bước điều chế glycerol từ propylene, lược bỏ sản phẩm phụ"
  >
    <rect width="840" height="176" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-gly-arr" markerWidth="7.5" markerHeight="7.5" refX="6.5" refY="3.5" orient="auto">
        <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill={INK} />
      </marker>
    </defs>

    {/* Step 0: Propylene */}
    <text x="68" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">=CH–CH</tspan><tspan dy="3" fontSize="10.5">3</tspan>
    </text>
    <text x="68" y="128" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="700" fill={SUB}>
      propylene
    </text>

    {/* Arrow 1 */}
    <text x="166" y="48" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={ORANGE}>
      Cl₂, 450 °C
    </text>
    <line x1="128" y1="64" x2="202" y2="64" stroke={INK} strokeWidth="2" markerEnd="url(#c5-gly-arr)" />

    {/* Step 1: Allyl chloride */}
    <text x="270" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">=CH–CH</tspan><tspan dy="3" fontSize="10.5">2</tspan>
    </text>
    <line x1="305" y1="77" x2="305" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="305" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={ORANGE}>Cl</text>

    {/* Arrow 2 */}
    <text x="370" y="48" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={BLUE}>
      Cl₂, H₂O
    </text>
    <line x1="336" y1="64" x2="402" y2="64" stroke={INK} strokeWidth="2" markerEnd="url(#c5-gly-arr)" />

    {/* Step 2: 1,3-dichloropropan-2-ol */}
    <text x="436" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="455" y1="64" x2="470" y2="64" stroke={INK} strokeWidth="1.8" />
    <text x="488" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>CH</text>
    <line x1="506" y1="64" x2="521" y2="64" stroke={INK} strokeWidth="1.8" />
    <text x="540" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="436" y1="77" x2="436" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="436" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={ORANGE}>Cl</text>
    <line x1="488" y1="77" x2="488" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="488" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="540" y1="77" x2="540" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="540" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={ORANGE}>Cl</text>

    {/* Arrow 3 */}
    <text x="606" y="48" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={GREEN}>
      NaOH
    </text>
    <line x1="572" y1="64" x2="638" y2="64" stroke={INK} strokeWidth="2" markerEnd="url(#c5-gly-arr)" />

    {/* Step 3: Glycerol */}
    <text x="674" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="693" y1="64" x2="708" y2="64" stroke={INK} strokeWidth="1.8" />
    <text x="726" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>CH</text>
    <line x1="744" y1="64" x2="759" y2="64" stroke={INK} strokeWidth="1.8" />
    <text x="778" y="70" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="674" y1="77" x2="674" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="674" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="726" y1="77" x2="726" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="726" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="778" y1="77" x2="778" y2="94" stroke={INK} strokeWidth="1.8" />
    <text x="778" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <text x="726" y="132" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={BLUE}>
      glycerol
    </text>

    <text x="420" y="162" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      Sơ đồ chuyển hóa, lược bỏ sản phẩm phụ (không phải phương trình hóa học đã cân bằng).
    </text>
  </svg>
);

/**
 * Hình Mục VI: Sơ đồ điều chế phenol và acetone từ cumene (vẽ rõ vòng benzene và C=O của acetone)
 */
export const CumeneToPhenolSchemeSvg: React.FC = () => (
  <svg
    viewBox="0 0 780 218"
    className="w-full max-w-[760px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ chuyển hóa từ cumene qua oxi hóa bằng O2 và thủy phân trong dung dịch H2SO4 tạo phenol và acetone"
  >
    <rect width="780" height="218" rx="14" fill="#FFFFFF" />
    <defs>
      <marker id="c5-cum-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Reactant: Cumene */}
    <BenzeneRing cx={94} cy={108} r={30} />
    <line x1="120" y1="93" x2="142" y2="93" stroke={INK} strokeWidth="2.1" />
    <text x="158" y="99" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>
      CH
    </text>
    {/* Two methyl groups on CH */}
    <line x1="168" y1="84" x2="184" y2="66" stroke={INK} strokeWidth="1.9" />
    <text x="206" y="65" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="10.5">3</tspan>
    </text>
    <line x1="168" y1="104" x2="184" y2="122" stroke={INK} strokeWidth="1.9" />
    <text x="206" y="132" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="10.5">3</tspan>
    </text>
    <text x="138" y="164" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB}>
      cumene (isopropylbenzene)
    </text>

    {/* 2-line condition arrow */}
    <text x="330" y="88" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={ORANGE}>
      1. O₂
    </text>
    <line x1="258" y1="102" x2="398" y2="102" stroke={INK} strokeWidth="2.2" markerEnd="url(#c5-cum-arr)" />
    <text x="330" y="122" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={BLUE}>
      2. Dung dịch H₂SO₄
    </text>

    {/* Product 1: Phenol */}
    <BenzeneRing cx={466} cy={108} r={30} />
    <line x1="466" y1="78" x2="466" y2="56" stroke={INK} strokeWidth="2.1" />
    <text x="466" y="49" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={BLUE}>
      OH
    </text>
    <text x="466" y="164" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={BLUE}>
      phenol
    </text>

    <text x="540" y="110" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={INK}>
      +
    </text>

    {/* Product 2: Acetone with explicit C=O */}
    <text x="656" y="114" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="3.5" fontSize="11">3</tspan><tspan dy="-3.5">–C–CH</tspan><tspan dy="3.5" fontSize="11">3</tspan>
    </text>
    <line x1="653" y1="94" x2="653" y2="78" stroke={GREEN} strokeWidth="2" />
    <line x1="659" y1="94" x2="659" y2="78" stroke={GREEN} strokeWidth="2" />
    <text x="656" y="72" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={GREEN}>
      O
    </text>
    <text x="656" y="164" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={GREEN}>
      acetone (propanone)
    </text>

    <text x="390" y="198" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB}>
      Sơ đồ chuyển hóa tổng hợp phenol và acetone trong công nghiệp từ cumene (không phải phương trình hóa học đầy đủ).
    </text>
  </svg>
);

/**
 * Mục VII: Sơ đồ hệ thống hóa kiến thức Chương 5 (SGK trang 134)
 * - Desktop: Sơ đồ nhánh trực quan theo 3 nhóm hợp chất; mỗi nhánh bấm được để nhảy tới thẻ phản ứng tương ứng ở Mục IV.
 * - Mobile: Chuyển sang các nhóm thẻ dọc rõ ràng, không thu nhỏ toàn sơ đồ gây khó đọc.
 */
interface SystematizationBranch {
  id: string;
  targetReactionId: string;
  condition: string;
  scope?: string;
  product: string;
  productNote: string;
  accent: 'orange' | 'blue' | 'emerald';
}

interface SystematizationGroup {
  family: string;
  subtitle: string;
  formula: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  branches: SystematizationBranch[];
}

const SYSTEMATIZATION_GROUPS: SystematizationGroup[] = [
  {
    family: 'Dẫn xuất halogen',
    subtitle: 'Liên kết C–X phân cực về phía X',
    formula: 'R–X (X = Cl, Br, I)',
    accentBg: 'bg-orange-50/80',
    accentBorder: 'border-orange-200',
    accentText: 'text-orange-800',
    branches: [
      {
        id: 'sys-hal-sub',
        targetReactionId: 'rxn-hal-sub',
        condition: 'dd NaOH, t°',
        scope: 'X gắn với C no',
        product: 'Alcohol (R–OH)',
        productNote: 'Phản ứng thế nguyên tử halogen bằng nhóm –OH',
        accent: 'orange',
      },
      {
        id: 'sys-hal-elim',
        targetReactionId: 'rxn-hal-elim',
        condition: 'NaOH / C₂H₅OH, t°',
        scope: 'R là alkyl từ C2, có H ở C kề',
        product: 'Alkene (C=C)',
        productNote: 'Phản ứng tách HX (ưu tiên quy tắc Zaitsev)',
        accent: 'orange',
      },
    ],
  },
  {
    family: 'Alcohol',
    subtitle: 'Nhóm –OH gắn vào nguyên tử C no',
    formula: 'R–OH / R(OH)ₙ',
    accentBg: 'bg-blue-50/80',
    accentBorder: 'border-blue-200',
    accentText: 'text-blue-800',
    branches: [
      {
        id: 'sys-alc-na',
        targetReactionId: 'rxn-alc-na',
        condition: 'Kim loại Na',
        scope: 'Phản ứng thế H của nhóm –OH',
        product: 'Alkoxide (R–ONa) + H₂↑',
        productNote: 'Không tác dụng với dung dịch NaOH',
        accent: 'blue',
      },
      {
        id: 'sys-alc-cuo',
        targetReactionId: 'rxn-alc-cuo',
        condition: 'CuO, t°',
        scope: 'Oxi hóa không hoàn toàn',
        product: 'Aldehyde (bậc I) / Ketone (bậc II)',
        productNote: 'Rắn CuO đen → Cu đỏ; bậc III không phản ứng với CuO',
        accent: 'blue',
      },
      {
        id: 'sys-alc-ether',
        targetReactionId: 'rxn-alc-ether',
        condition: 'H₂SO₄ đặc, 140 °C',
        scope: 'Tách nước giữa 2 phân tử',
        product: 'Ether (R–O–R)',
        productNote: 'Ví dụ: ethanol → diethyl ether + H₂O',
        accent: 'blue',
      },
      {
        id: 'sys-alc-alkene',
        targetReactionId: 'rxn-alc-alkene',
        condition: 'H₂SO₄ đặc, 180 °C (hoặc t°)',
        scope: 'Alcohol no, đơn chức, mạch hở từ C2, có H ở C kề',
        product: 'Alkene (C=C) + H₂O',
        productNote: 'Ví dụ: ethanol → ethylene; alcohol bất đối tuân theo Zaitsev',
        accent: 'blue',
      },
    ],
  },
  {
    family: 'Phenol',
    subtitle: 'Nhóm –OH gắn trực tiếp C vòng benzene',
    formula: 'C₆H₅–OH',
    accentBg: 'bg-emerald-50/80',
    accentBorder: 'border-emerald-200',
    accentText: 'text-emerald-800',
    branches: [
      {
        id: 'sys-phe-acid',
        targetReactionId: 'rxn-phe-acid',
        condition: 'dd NaOH hoặc dd Na₂CO₃',
        scope: 'Tính acid yếu (thế H của –OH)',
        product: 'Sodium phenolate (C₆H₅ONa)',
        productNote: 'Với Na₂CO₃ tạo NaHCO₃ (thuận nghịch, không tạo CO₂)',
        accent: 'emerald',
      },
      {
        id: 'sys-phe-br2',
        targetReactionId: 'rxn-phe-br2',
        condition: 'Nước bromine (Br₂)',
        scope: 'Điều kiện thường, thế vòng ở 2, 4, 6',
        product: '2,4,6-tribromophenol ↓ trắng',
        productNote: 'Mất màu nước bromine và xuất hiện kết tủa trắng',
        accent: 'emerald',
      },
      {
        id: 'sys-phe-no2',
        targetReactionId: 'rxn-phe-no2',
        condition: 'HNO₃ đặc, H₂SO₄ đặc, t°',
        scope: 'Thế vòng ở vị trí 2, 4, 6',
        product: '2,4,6-trinitrophenol (picric acid)',
        productNote: 'Tinh thể màu vàng (trình bày ở mức độ lý thuyết)',
        accent: 'emerald',
      },
    ],
  },
];

interface Chapter5SystematizationMapProps {
  onJumpToReaction: (reactionId: string) => void;
}

export const Chapter5SystematizationMap: React.FC<Chapter5SystematizationMapProps> = ({
  onJumpToReaction,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Sơ đồ tổng hợp theo <strong>SGK Hóa học 11 – Kết nối tri thức (trang 134)</strong>. Bấm vào từng nhánh chuyển hóa để nhảy nhanh đến thẻ phương trình chi tiết ở Mục IV.
        </span>
      </div>

      {/* Desktop interactive diagram (3 horizontal swimlanes with source hub -> condition arrow -> product card) */}
      <div className="hidden lg:block space-y-4">
        {SYSTEMATIZATION_GROUPS.map((group) => (
          <div
            key={group.family}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 grid grid-cols-[210px_1fr] gap-5 items-center"
          >
            {/* Source Node */}
            <div className={`rounded-2xl border p-4 h-full flex flex-col justify-center ${group.accentBg} ${group.accentBorder}`}>
              <div className={`text-base font-black ${group.accentText}`}>{group.family}</div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-800">{group.formula}</div>
              <div className="mt-1.5 text-xs text-slate-600 leading-relaxed">{group.subtitle}</div>
            </div>

            {/* Branches */}
            <div className="space-y-2.5">
              {group.branches.map((br) => (
                <button
                  key={br.id}
                  type="button"
                  onClick={() => onJumpToReaction(br.targetReactionId)}
                  className="w-full text-left group grid grid-cols-[210px_1fr] items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 px-3.5 py-2.5 transition-all"
                >
                  {/* Condition + arrow */}
                  <div className="flex items-center gap-2 pr-1">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-extrabold text-slate-800 group-hover:text-blue-700 leading-snug">
                        {br.condition}
                      </div>
                      {br.scope && (
                        <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{br.scope}</div>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>

                  {/* Product node */}
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-white border border-slate-200/80 group-hover:border-blue-200 px-3.5 py-2">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-extrabold text-slate-900 group-hover:text-blue-700">
                        {br.product}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5 leading-snug">{br.productNote}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 shrink-0 opacity-80 group-hover:opacity-100">
                      <span>Xem PT</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile / Tablet stacked grouped cards (no tiny zoomed-out chart) */}
      <div className="lg:hidden space-y-4">
        {SYSTEMATIZATION_GROUPS.map((group) => (
          <div key={group.family} className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
            <div className={`px-4 py-3 border-b ${group.accentBg} ${group.accentBorder}`}>
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <div className={`text-sm font-black ${group.accentText}`}>{group.family}</div>
                <div className="font-mono text-xs font-bold text-slate-700">{group.formula}</div>
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{group.subtitle}</div>
            </div>
            <div className="p-3 space-y-2.5">
              {group.branches.map((br) => (
                <button
                  key={br.id}
                  type="button"
                  onClick={() => onJumpToReaction(br.targetReactionId)}
                  className="w-full text-left rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 p-3 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-blue-700">
                      Tác nhân / điều kiện: {br.condition}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  </div>
                  {br.scope && <div className="text-[11.5px] text-slate-500">Phạm vi: {br.scope}</div>}
                  <div className="text-sm font-extrabold text-slate-900">→ {br.product}</div>
                  <div className="text-xs text-slate-600 leading-relaxed">{br.productNote}</div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
