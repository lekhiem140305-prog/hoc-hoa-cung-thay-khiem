import React from 'react';
import { HexRing } from './AreneChemDiagrams';

const BLACK = '#0F172A';
const BLUE = '#1D4ED8';
const RED = '#DC2626';
const SUB = '#475569';
const FONT = "'Plus Jakarta Sans', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif";

/* ============================================================================
 * 1. BROMOBENZENE (Trang 1 — Ví dụ khái niệm)
 * ============================================================================ */

export const BromobenzeneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 130 140"
    className={className}
    role="img"
    aria-label="Công thức cấu tạo của bromobenzene: vòng benzene có ba liên kết đôi xen kẽ gắn nguyên tử Br"
  >
    <rect width="130" height="140" fill="#FFFFFF" rx="8" />
    <HexRing cx={65} cy={86} r={34} styleType="kekule1" strokeWidth={2} />
    <line x1="65" y1="52" x2="65" y2="30" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
    <text
      x="65"
      y="23"
      textAnchor="middle"
      fontSize="16"
      fontWeight="700"
      fill={BLACK}
      fontFamily={FONT}
    >
      Br
    </text>
  </svg>
);

/* ============================================================================
 * 2. CÁC CÔNG THỨC CÓ NHÁNH TRONG BẢNG DANH PHÁP THAY THẾ (Trang 1)
 * Giữ màu đỏ đúng cho Cl và Br như PDF gốc
 * ============================================================================ */

export const Nomenclature2ChlorobutaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 260 88"
    className={className}
    role="img"
    aria-label="Công thức cấu tạo 2-chlorobutane với nguyên tử Cl màu đỏ gắn nhánh xuống dưới từ nguyên tử CH thứ hai"
  >
    <rect width="260" height="88" fill="#FFFFFF" rx="6" />
    <g fontFamily={FONT} fontSize="17" fontWeight="600" fill={BLACK}>
      <text x="34" y="34" textAnchor="middle">
        CH<tspan dy="4" fontSize="12">3</tspan>
      </text>
      <line x1="58" y1="28" x2="76" y2="28" stroke={BLACK} strokeWidth={1.8} />
      <text x="94" y="34" textAnchor="middle">CH</text>
      <line x1="112" y1="28" x2="130" y2="28" stroke={BLACK} strokeWidth={1.8} />
      <text x="152" y="34" textAnchor="middle">
        CH<tspan dy="4" fontSize="12">2</tspan>
      </text>
      <line x1="176" y1="28" x2="194" y2="28" stroke={BLACK} strokeWidth={1.8} />
      <text x="218" y="34" textAnchor="middle">
        CH<tspan dy="4" fontSize="12">3</tspan>
      </text>

      {/* Vertical bond down to red Cl */}
      <line x1="94" y1="40" x2="94" y2="57" stroke={BLACK} strokeWidth={1.8} />
      <text x="94" y="75" textAnchor="middle" fill={RED} fontWeight="700">
        Cl
      </text>
    </g>
  </svg>
);

export const Nomenclature12DibromoethaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 190 88"
    className={className}
    role="img"
    aria-label="Công thức cấu tạo 1,2-dibromoethane với hai nguyên tử Br màu đỏ gắn nhánh xuống dưới ở hai nhóm CH2"
  >
    <rect width="190" height="88" fill="#FFFFFF" rx="6" />
    <g fontFamily={FONT} fontSize="17" fontWeight="600" fill={BLACK}>
      <text x="56" y="34" textAnchor="middle">
        CH<tspan dy="4" fontSize="12">2</tspan>
      </text>
      <line x1="80" y1="28" x2="108" y2="28" stroke={BLACK} strokeWidth={1.8} />
      <text x="132" y="34" textAnchor="middle">
        CH<tspan dy="4" fontSize="12">2</tspan>
      </text>

      {/* Two vertical bonds down to red Br */}
      <line x1="54" y1="41" x2="54" y2="58" stroke={BLACK} strokeWidth={1.8} />
      <text x="54" y="76" textAnchor="middle" fill={RED} fontWeight="700">
        Br
      </text>

      <line x1="130" y1="41" x2="130" y2="58" stroke={BLACK} strokeWidth={1.8} />
      <text x="130" y="76" textAnchor="middle" fill={RED} fontWeight="700">
        Br
      </text>
    </g>
  </svg>
);

/* ============================================================================
 * 3. BỐN ĐỒNG PHÂN CẤU TẠO CỦA C4H9Cl (Trang 2 — Giữ nguyên màu đen theo PDF)
 * ============================================================================ */

export const Isomer1ChlorobutaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 285 48" className={className} role="img" aria-label="1-chlorobutane: CH3–CH2–CH2–CH2–Cl">
    <rect width="285" height="48" fill="#FFFFFF" rx="6" />
    <g fontFamily={FONT} fontSize="16.5" fontWeight="600" fill={BLACK}>
      <text x="28" y="29" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      <line x1="49" y1="24" x2="64" y2="24" stroke={BLACK} strokeWidth={1.7} />
      <text x="86" y="29" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
      <line x1="108" y1="24" x2="123" y2="24" stroke={BLACK} strokeWidth={1.7} />
      <text x="145" y="29" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
      <line x1="167" y1="24" x2="182" y2="24" stroke={BLACK} strokeWidth={1.7} />
      <text x="204" y="29" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
      <line x1="226" y1="24" x2="242" y2="24" stroke={BLACK} strokeWidth={1.7} />
      <text x="259" y="29" textAnchor="middle">Cl</text>
    </g>
  </svg>
);

export const Isomer2ChlorobutaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 250 86" className={className} role="img" aria-label="2-chlorobutane: CH3–CH(Cl)–CH2–CH3">
    <rect width="250" height="86" fill="#FFFFFF" rx="6" />
    <g fontFamily={FONT} fontSize="16.5" fontWeight="600" fill={BLACK}>
      <text x="32" y="32" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      <line x1="54" y1="27" x2="72" y2="27" stroke={BLACK} strokeWidth={1.7} />
      <text x="90" y="32" textAnchor="middle">CH</text>
      <line x1="108" y1="27" x2="126" y2="27" stroke={BLACK} strokeWidth={1.7} />
      <text x="148" y="32" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
      <line x1="170" y1="27" x2="188" y2="27" stroke={BLACK} strokeWidth={1.7} />
      <text x="210" y="32" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      <line x1="90" y1="38" x2="90" y2="56" stroke={BLACK} strokeWidth={1.7} />
      <text x="90" y="74" textAnchor="middle">Cl</text>
    </g>
  </svg>
);

export const Isomer1Chloro2MethylpropaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 240 86" className={className} role="img" aria-label="1-chloro-2-methylpropane: CH3–CH(CH3)–CH2–Cl">
    <rect width="240" height="86" fill="#FFFFFF" rx="6" />
    <g fontFamily={FONT} fontSize="16.5" fontWeight="600" fill={BLACK}>
      <text x="32" y="32" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      <line x1="54" y1="27" x2="72" y2="27" stroke={BLACK} strokeWidth={1.7} />
      <text x="90" y="32" textAnchor="middle">CH</text>
      <line x1="108" y1="27" x2="126" y2="27" stroke={BLACK} strokeWidth={1.7} />
      <text x="148" y="32" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
      <line x1="170" y1="27" x2="188" y2="27" stroke={BLACK} strokeWidth={1.7} />
      <text x="206" y="32" textAnchor="middle">Cl</text>
      <line x1="90" y1="38" x2="90" y2="56" stroke={BLACK} strokeWidth={1.7} />
      <text x="95" y="74" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
    </g>
  </svg>
);

export const Isomer2Chloro2MethylpropaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 210 120" className={className} role="img" aria-label="2-chloro-2-methylpropane: CH3–C(CH3)2–Cl">
    <rect width="210" height="120" fill="#FFFFFF" rx="6" />
    <g fontFamily={FONT} fontSize="16.5" fontWeight="600" fill={BLACK}>
      {/* Top CH3 */}
      <text x="109" y="25" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      <line x1="104" y1="33" x2="104" y2="49" stroke={BLACK} strokeWidth={1.7} />

      {/* Middle row: CH3 - C - Cl */}
      <text x="44" y="67" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      <line x1="68" y1="62" x2="90" y2="62" stroke={BLACK} strokeWidth={1.7} />
      <text x="104" y="67" textAnchor="middle">C</text>
      <line x1="118" y1="62" x2="140" y2="62" stroke={BLACK} strokeWidth={1.7} />
      <text x="158" y="67" textAnchor="middle">Cl</text>

      {/* Bottom CH3 */}
      <line x1="104" y1="74" x2="104" y2="90" stroke={BLACK} strokeWidth={1.7} />
      <text x="109" y="108" textAnchor="middle">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
    </g>
  </svg>
);

/** Combined 4-isomer overview SVG for zoomable lightbox */
export const AllFourC4H9ClIsomersSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 680 350"
    className={className}
    role="img"
    aria-label="Bốn đồng phân cấu tạo của C4H9Cl: 1-chlorobutane, 2-chlorobutane, 1-chloro-2-methylpropane và 2-chloro-2-methylpropane"
  >
    <rect width="680" height="350" fill="#FFFFFF" rx="10" />
    <g fontFamily={FONT} fill={BLACK}>
      {/* Card 1 */}
      <rect x="14" y="14" width="318" height="150" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
      <g transform="translate(30, 44)">
        <text x="28" y="29" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
        <line x1="49" y1="24" x2="64" y2="24" stroke={BLACK} strokeWidth={1.7} />
        <text x="86" y="29" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
        <line x1="108" y1="24" x2="123" y2="24" stroke={BLACK} strokeWidth={1.7} />
        <text x="145" y="29" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
        <line x1="167" y1="24" x2="182" y2="24" stroke={BLACK} strokeWidth={1.7} />
        <text x="204" y="29" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
        <line x1="226" y1="24" x2="242" y2="24" stroke={BLACK} strokeWidth={1.7} />
        <text x="259" y="29" textAnchor="middle" fontSize="16.5" fontWeight="600">Cl</text>
      </g>
      <text x="173" y="146" textAnchor="middle" fontSize="14.5" fontWeight="700">1-chlorobutane</text>

      {/* Card 2 */}
      <rect x="348" y="14" width="318" height="150" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
      <g transform="translate(382, 34)">
        <text x="32" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
        <line x1="54" y1="27" x2="72" y2="27" stroke={BLACK} strokeWidth={1.7} />
        <text x="90" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH</text>
        <line x1="108" y1="27" x2="126" y2="27" stroke={BLACK} strokeWidth={1.7} />
        <text x="148" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
        <line x1="170" y1="27" x2="188" y2="27" stroke={BLACK} strokeWidth={1.7} />
        <text x="210" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
        <line x1="90" y1="38" x2="90" y2="56" stroke={BLACK} strokeWidth={1.7} />
        <text x="90" y="74" textAnchor="middle" fontSize="16.5" fontWeight="600">Cl</text>
      </g>
      <text x="507" y="146" textAnchor="middle" fontSize="14.5" fontWeight="700">2-chlorobutane</text>

      {/* Card 3 */}
      <rect x="14" y="180" width="318" height="156" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
      <g transform="translate(52, 202)">
        <text x="32" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
        <line x1="54" y1="27" x2="72" y2="27" stroke={BLACK} strokeWidth={1.7} />
        <text x="90" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH</text>
        <line x1="108" y1="27" x2="126" y2="27" stroke={BLACK} strokeWidth={1.7} />
        <text x="148" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">2</tspan></text>
        <line x1="170" y1="27" x2="188" y2="27" stroke={BLACK} strokeWidth={1.7} />
        <text x="206" y="32" textAnchor="middle" fontSize="16.5" fontWeight="600">Cl</text>
        <line x1="90" y1="38" x2="90" y2="56" stroke={BLACK} strokeWidth={1.7} />
        <text x="95" y="74" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      </g>
      <text x="173" y="318" textAnchor="middle" fontSize="14.5" fontWeight="700">1-chloro-2-methylpropane</text>

      {/* Card 4 */}
      <rect x="348" y="180" width="318" height="156" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
      <g transform="translate(402, 186)">
        <text x="109" y="25" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
        <line x1="104" y1="33" x2="104" y2="49" stroke={BLACK} strokeWidth={1.7} />
        <text x="44" y="67" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
        <line x1="68" y1="62" x2="90" y2="62" stroke={BLACK} strokeWidth={1.7} />
        <text x="104" y="67" textAnchor="middle" fontSize="16.5" fontWeight="600">C</text>
        <line x1="118" y1="62" x2="140" y2="62" stroke={BLACK} strokeWidth={1.7} />
        <text x="158" y="67" textAnchor="middle" fontSize="16.5" fontWeight="600">Cl</text>
        <line x1="104" y1="74" x2="104" y2="90" stroke={BLACK} strokeWidth={1.7} />
        <text x="109" y="108" textAnchor="middle" fontSize="16.5" fontWeight="600">CH<tspan dy="4" fontSize="11.5">3</tspan></text>
      </g>
      <text x="507" y="318" textAnchor="middle" fontSize="14.5" fontWeight="700">2-chloro-2-methylpropane</text>
    </g>
  </svg>
);

/* ============================================================================
 * 4. HÌNH PHÂN CỰC LIÊN KẾT C–X (Trang 3)
 * MÀU CỤC BỘ BẮT BUỘC THEO TRANG 3 PDF:
 *   - R: ĐỎ (#DC2626)
 *   - X: XANH DƯƠNG (#1D4ED8)
 *   - δ+, δ− và mũi tên phân cực trên liên kết: ĐEN (#0F172A)
 * ============================================================================ */

export const BondPolarityCXSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 320 120"
    className={className}
    role="img"
    aria-label="Biểu diễn sự phân cực liên kết R–X: R màu đỏ mang một phần điện tích dương delta cộng, X màu xanh dương mang một phần điện tích âm delta trừ, mũi tên trên liên kết hướng về phía X"
  >
    <rect width="320" height="120" fill="#FFFFFF" rx="10" />
    <g fontFamily={FONT}>
      {/* δ+ over R */}
      <text x="92" y="38" textAnchor="middle" fontSize="22" fontWeight="600" fill={BLACK}>
        δ<tspan dy="-8" fontSize="16">+</tspan>
      </text>
      {/* δ− over X */}
      <text x="228" y="38" textAnchor="middle" fontSize="22" fontWeight="600" fill={BLACK}>
        δ<tspan dy="-8" fontSize="16">−</tspan>
      </text>

      {/* R (RED) */}
      <text x="92" y="88" textAnchor="middle" fontSize="34" fontWeight="700" fill={RED}>
        R
      </text>

      {/* Polarized bond line with centered arrowhead pointing right toward X */}
      <line x1="118" y1="75" x2="202" y2="75" stroke={BLACK} strokeWidth={2.6} strokeLinecap="round" />
      <polygon points="175,75 152,65 157,75 152,85" fill={BLACK} />

      {/* X (BLUE) */}
      <text x="228" y="88" textAnchor="middle" fontSize="34" fontWeight="700" fill={BLUE}>
        X
      </text>
    </g>
  </svg>
);

/* ============================================================================
 * 5. SƠ ĐỒ TỔNG QUÁT TÁCH HX (Trang 4)
 * MÀU CỤC BỘ BẮT BUỘC THEO TRANG 4 PDF:
 *   - H bị tách: XANH DƯƠNG (#1D4ED8)
 *   - X bị tách: ĐỎ (#DC2626)
 *   - Liên kết đôi C=C mới hình thành: ĐỎ (#DC2626)
 *   - Trong sản phẩm + HX: H XANH DƯƠNG, X ĐỎ
 *   - Khung C và các nét còn lại: ĐEN (#0F172A)
 * ============================================================================ */

export const GeneralEliminationHXSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 650 138"
    className={className}
    role="img"
    aria-label="Sơ đồ tổng quát phản ứng tách hydrogen halide HX: nguyên tử H màu xanh dương và nguyên tử X màu đỏ ở hai carbon kề nhau tách ra dưới tác dụng của NaOH trong C2H5OH đun nóng tạo liên kết đôi C=C màu đỏ và phân tử HX với H xanh dương, X đỏ"
  >
    <rect width="650" height="138" fill="#FFFFFF" rx="10" />
    <g fontFamily={FONT}>
      {/* Left reactant: -C(H) - C(X)- */}
      {/* C1 left bonds */}
      <line x1="56" y1="42" x2="80" y2="62" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <line x1="56" y1="68" x2="80" y2="68" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      {/* Bond down-left to H (blue) */}
      <line x1="82" y1="78" x2="62" y2="96" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <text x="52" y="114" textAnchor="middle" fontSize="18" fontWeight="800" fill={BLUE}>
        H
      </text>

      {/* C1 — C2 */}
      <text x="92" y="74" textAnchor="middle" fontSize="19" fontWeight="700" fill={BLACK}>
        C
      </text>
      <line x1="106" y1="68" x2="136" y2="68" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <text x="150" y="74" textAnchor="middle" fontSize="19" fontWeight="700" fill={BLACK}>
        C
      </text>

      {/* C2 right bonds */}
      <line x1="162" y1="62" x2="186" y2="42" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <line x1="162" y1="68" x2="186" y2="68" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      {/* Bond down-right to X (red) */}
      <line x1="160" y1="78" x2="180" y2="96" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <text x="190" y="114" textAnchor="middle" fontSize="18" fontWeight="800" fill={RED}>
        X
      </text>

      {/* Reaction arrow */}
      <text x="292" y="54" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={BLACK}>
        NaOH / C<tspan dy="3.5" fontSize="11.5">2</tspan><tspan dy="-3.5">H</tspan><tspan dy="3.5" fontSize="11.5">5</tspan><tspan dy="-3.5">OH, t°</tspan>
      </text>
      <line x1="210" y1="68" x2="366" y2="68" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <polygon points="374,68 363,63 365.5,68 363,73" fill={BLACK} />

      {/* Product alkene: >C=C< with RED double bond */}
      <line x1="402" y1="44" x2="426" y2="62" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <line x1="402" y1="96" x2="426" y2="78" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <text x="438" y="75" textAnchor="middle" fontSize="19" fontWeight="700" fill={BLACK}>
        C
      </text>
      {/* RED double bond */}
      <line x1="454" y1="64" x2="486" y2="64" stroke={RED} strokeWidth={2.5} strokeLinecap="round" />
      <line x1="454" y1="72" x2="486" y2="72" stroke={RED} strokeWidth={2.5} strokeLinecap="round" />
      <text x="502" y="75" textAnchor="middle" fontSize="19" fontWeight="700" fill={BLACK}>
        C
      </text>
      <line x1="514" y1="62" x2="538" y2="44" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <line x1="514" y1="78" x2="538" y2="96" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />

      {/* + H(blue)X(red) */}
      <text x="572" y="75" textAnchor="middle" fontSize="19" fontWeight="700" fill={BLACK}>
        +
      </text>
      <text x="606" y="75" textAnchor="middle" fontSize="19" fontWeight="800">
        <tspan fill={BLUE}>H</tspan>
        <tspan fill={RED}>X</tspan>
      </text>
    </g>
  </svg>
);

/* ============================================================================
 * 6. SƠ ĐỒ TÁCH HBr & PHƯƠNG TRÌNH ĐẦY ĐỦ CỦA BROMOETHANE (Trang 4)
 * ============================================================================ */

export const BromoethaneEliminationSchemeSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 600 94"
    className={className}
    role="img"
    aria-label="Sơ đồ tách HBr của bromoethane: CH3CH2Br dưới điều kiện NaOH trong C2H5OH đun nóng tạo CH2=CH2 và HBr"
  >
    <rect width="600" height="94" fill="#FFFFFF" rx="10" />
    <g fontFamily={FONT} fill={BLACK}>
      <text x="92" y="60" textAnchor="middle" fontSize="18" fontWeight="700">
        CH<tspan dy="4" fontSize="12.5">3</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="12.5">2</tspan><tspan dy="-4">Br</tspan>
      </text>

      {/* Arrow */}
      <text x="272" y="40" textAnchor="middle" fontSize="15" fontWeight="700">
        NaOH / C<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">H</tspan><tspan dy="3.5" fontSize="11">5</tspan><tspan dy="-3.5">OH, t°</tspan>
      </text>
      <line x1="176" y1="54" x2="360" y2="54" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <polygon points="368,54 357,49 359.5,54 357,59" fill={BLACK} />

      <text x="480" y="60" textAnchor="middle" fontSize="18" fontWeight="700">
        CH<tspan dy="4" fontSize="12.5">2</tspan><tspan dy="-4">=CH</tspan><tspan dy="4" fontSize="12.5">2</tspan><tspan dy="-4"> + HBr</tspan>
      </text>
    </g>
  </svg>
);

export const BromoethaneEliminationFullSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 740 94"
    className={className}
    role="img"
    aria-label="Phương trình đầy đủ phản ứng tách bromoethane với NaOH trong ethanol đun nóng tạo ethylene, NaBr và nước"
  >
    <rect width="740" height="94" fill="#FFFFFF" rx="10" />
    <g fontFamily={FONT} fill={BLACK}>
      <text x="116" y="60" textAnchor="middle" fontSize="17.5" fontWeight="700">
        CH<tspan dy="4" fontSize="12">3</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">Br + NaOH</tspan>
      </text>

      {/* Arrow (matching PDF p.4) */}
      <text x="336" y="40" textAnchor="middle" fontSize="15" fontWeight="700">
        NaOH / C<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">H</tspan><tspan dy="3.5" fontSize="11">5</tspan><tspan dy="-3.5">OH, t°</tspan>
      </text>
      <line x1="238" y1="54" x2="426" y2="54" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <polygon points="434,54 423,49 425.5,54 423,59" fill={BLACK} />

      <text x="588" y="60" textAnchor="middle" fontSize="17.5" fontWeight="700">
        CH<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">=CH</tspan><tspan dy="4" fontSize="12">2</tspan><tspan dy="-4"> + NaBr + H</tspan><tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
      </text>
    </g>
  </svg>
);

/* ============================================================================
 * 7. SƠ ĐỒ QUY TẮC ZAITSEV — TÁCH HBr TỪ 2-BROMOBUTANE (Trang 4)
 * ============================================================================ */

export const Zaitsev2BromobutaneSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 700 225"
    className={className}
    role="img"
    aria-label="Sơ đồ quy tắc Zaitsev khi tách HBr từ 2-bromobutane trong NaOH trên C2H5OH đun nóng: nhánh trên tạo but-2-ene (sản phẩm chính), nhánh dưới tạo but-1-ene (sản phẩm phụ)"
  >
    <rect width="700" height="225" fill="#FFFFFF" rx="10" />
    <g fontFamily={FONT} fill={BLACK}>
      {/* Left reactant: CH2(H) - CH(Br) - CH(H) - CH3 */}
      <text x="40" y="108" textAnchor="middle" fontSize="17" fontWeight="700">
        CH<tspan dy="4" fontSize="12">2</tspan>
      </text>
      <line x1="60" y1="102" x2="72" y2="102" stroke={BLACK} strokeWidth={1.8} />
      <text x="89" y="108" textAnchor="middle" fontSize="17" fontWeight="700">CH</text>
      <line x1="106" y1="102" x2="118" y2="102" stroke={BLACK} strokeWidth={1.8} />
      <text x="135" y="108" textAnchor="middle" fontSize="17" fontWeight="700">CH</text>
      <line x1="152" y1="102" x2="164" y2="102" stroke={BLACK} strokeWidth={1.8} />
      <text x="188" y="108" textAnchor="middle" fontSize="17" fontWeight="700">
        CH<tspan dy="4" fontSize="12">3</tspan>
      </text>

      {/* Vertical bonds down to H, Br, H */}
      <line x1="38" y1="115" x2="38" y2="134" stroke={BLACK} strokeWidth={1.8} />
      <text x="38" y="152" textAnchor="middle" fontSize="16.5" fontWeight="700">H</text>

      <line x1="89" y1="115" x2="89" y2="134" stroke={BLACK} strokeWidth={1.8} />
      <text x="89" y="152" textAnchor="middle" fontSize="16.5" fontWeight="700">Br</text>

      <line x1="135" y1="115" x2="135" y2="134" stroke={BLACK} strokeWidth={1.8} />
      <text x="135" y="152" textAnchor="middle" fontSize="16.5" fontWeight="700">H</text>

      <text x="114" y="180" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={SUB}>
        2-bromobutane
      </text>

      {/* Main horizontal stem + labels */}
      <text x="318" y="88" textAnchor="middle" fontSize="15" fontWeight="700">
        NaOH / C<tspan dy="3.5" fontSize="11">2</tspan><tspan dy="-3.5">H</tspan><tspan dy="3.5" fontSize="11">5</tspan><tspan dy="-3.5">OH, t°</tspan>
      </text>
      <line x1="224" y1="102" x2="416" y2="102" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <text x="318" y="126" textAnchor="middle" fontSize="15" fontWeight="700" fill={SUB}>
        −HBr
      </text>

      {/* Two diagonal branches (matching PDF p.4) */}
      <line x1="416" y1="102" x2="444" y2="54" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <line x1="444" y1="54" x2="492" y2="54" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <polygon points="500,54 489,49 491.5,54 489,59" fill={BLACK} />

      <line x1="416" y1="102" x2="444" y2="154" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <line x1="444" y1="154" x2="492" y2="154" stroke={BLACK} strokeWidth={2} strokeLinecap="round" />
      <polygon points="500,154 489,149 491.5,154 489,159" fill={BLACK} />

      {/* Top product: but-2-ene (sản phẩm chính) */}
      <text x="592" y="59" textAnchor="middle" fontSize="17.5" fontWeight="700">
        CH<tspan dy="4" fontSize="12">3</tspan><tspan dy="-4">CH=CHCH</tspan><tspan dy="4" fontSize="12">3</tspan>
      </text>
      <text x="592" y="82" textAnchor="middle" fontSize="14" fontWeight="700" fill={BLACK}>
        but-2-ene (sản phẩm chính)
      </text>

      {/* Bottom product: but-1-ene (sản phẩm phụ) */}
      <text x="592" y="159" textAnchor="middle" fontSize="17.5" fontWeight="700">
        CH<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">=CHCH</tspan><tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="12">3</tspan>
      </text>
      <text x="592" y="182" textAnchor="middle" fontSize="14" fontWeight="600" fill={SUB}>
        but-1-ene (sản phẩm phụ)
      </text>
    </g>
  </svg>
);
