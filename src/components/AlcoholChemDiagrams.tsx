import React from 'react';
import { HexRing } from './AreneChemDiagrams';

const INK = '#0F172A';
const SUB_INK = '#475569';
const BLUE = '#1D4ED8';
const RED = '#DC2626';
const ORANGE_RED = '#EA580C';
const EMERALD = '#047857';
const COPPER_BLUE = '#1E40AF';
const FONT = "'Plus Jakarta Sans', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif";

/**
 * 1. Cấu tạo đặc trưng của alcohol (PDF trang 1)
 * Nguyên tử carbon no (ĐỎ) liên kết trực tiếp với nhóm chức hydroxy –OH (XANH DƯƠNG)
 */
export const AlcoholFunctionalGroupSvg: React.FC = () => (
  <svg
    viewBox="0 0 640 210"
    className="w-full max-w-[600px] h-auto mx-auto block"
    role="img"
    aria-label="Cấu tạo nhóm chức của alcohol: nguyên tử carbon no màu đỏ liên kết trực tiếp với nhóm chức hydroxy màu xanh dương"
  >
    <rect x="0" y="0" width="640" height="210" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="alc-arrow-red" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
        <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill={RED} />
      </marker>
      <marker id="alc-arrow-blue" markerWidth="8" markerHeight="8" refX="6.5" refY="3.5" orient="auto">
        <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill={BLUE} />
      </marker>
    </defs>

    {/* 3 single bonds on saturated carbon C */}
    <line x1="292" y1="64" x2="292" y2="90" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    <line x1="246" y1="110" x2="274" y2="110" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    <line x1="292" y1="130" x2="292" y2="156" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />

    {/* Saturated carbon C in RED */}
    <text x="292" y="119" textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" fill={RED}>
      C
    </text>

    {/* Bond C–OH */}
    <line x1="312" y1="110" x2="356" y2="110" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />

    {/* Hydroxy group OH in BLUE */}
    <text x="388" y="119" textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" fill={BLUE}>
      OH
    </text>

    {/* Curved arrow & label: nguyên tử carbon no (RED) */}
    <path d="M 192 50 Q 245 48 279 90" fill="none" stroke={RED} strokeWidth="2" markerEnd="url(#alc-arrow-red)" />
    <text x="184" y="45" textAnchor="end" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={RED}>
      nguyên tử carbon no
    </text>
    <text x="184" y="63" textAnchor="end" fontFamily={FONT} fontSize="12" fontWeight="500" fill={SUB_INK}>
      (chỉ tạo liên kết đơn)
    </text>

    {/* Curved arrow & label: nhóm chức hydroxy (BLUE) */}
    <path d="M 470 52 Q 426 50 398 88" fill="none" stroke={BLUE} strokeWidth="2" markerEnd="url(#alc-arrow-blue)" />
    <text x="478" y="45" textAnchor="start" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={BLUE}>
      nhóm chức hydroxy
    </text>
    <text x="478" y="63" textAnchor="start" fontFamily={FONT} fontSize="12" fontWeight="500" fill={SUB_INK}>
      (nhóm –OH)
    </text>

    {/* Accessible non-color-only legend */}
    <text x="320" y="190" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB_INK}>
      Trong hình này: màu đỏ biểu thị nguyên tử carbon no (C); màu xanh dương biểu thị nhóm chức hydroxy (OH).
    </text>
  </svg>
);

/**
 * 2. Ba ví dụ alcohol đơn chức và đa chức (PDF trang 1)
 * Ethanol, Ethylene glycol (liên kết dọc xuống OH), Glycerol (liên kết dọc xuống OH)
 */
export const ThreeAlcoholExamplesSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 198"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Công thức cấu tạo của ethanol, ethylene glycol và glycerol"
  >
    <rect x="0" y="0" width="760" height="198" fill="#FFFFFF" rx="12" />

    {/* Card 1: Ethanol */}
    <rect x="14" y="16" width="222" height="166" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="125" y="42" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      Alcohol đơn chức (1 nhóm –OH)
    </text>
    <text x="125" y="102" textAnchor="middle" fontFamily={FONT} fontSize="18.5" fontWeight="700" fill={INK}>
      CH<tspan dy="5" fontSize="13">3</tspan>
      <tspan dy="-5">–CH</tspan>
      <tspan dy="5" fontSize="13">2</tspan>
      <tspan dy="-5">–</tspan>
      <tspan fill={BLUE}>OH</tspan>
    </text>
    <text x="125" y="160" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      Ethanol
    </text>

    {/* Card 2: Ethylene glycol (exact vertical | OH layout per PDF p.1) */}
    <rect x="252" y="16" width="234" height="166" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="369" y="42" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      Alcohol đa chức (2 nhóm –OH)
    </text>
    <text x="328" y="84" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="12">2</tspan>
    </text>
    <line x1="352" y1="79" x2="386" y2="79" stroke={INK} strokeWidth="2" />
    <text x="410" y="84" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="12">2</tspan>
    </text>
    <line x1="328" y1="92" x2="328" y2="112" stroke={INK} strokeWidth="2" />
    <line x1="410" y1="92" x2="410" y2="112" stroke={INK} strokeWidth="2" />
    <text x="328" y="131" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>OH</text>
    <text x="410" y="131" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>OH</text>
    <text x="369" y="160" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      Ethylene glycol
    </text>

    {/* Card 3: Glycerol */}
    <rect x="502" y="16" width="244" height="166" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="624" y="42" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      Alcohol đa chức (3 nhóm –OH)
    </text>
    <text x="556" y="84" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="12">2</tspan>
    </text>
    <line x1="579" y1="79" x2="602" y2="79" stroke={INK} strokeWidth="2" />
    <text x="624" y="84" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>CH</text>
    <line x1="646" y1="79" x2="669" y2="79" stroke={INK} strokeWidth="2" />
    <text x="692" y="84" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="12">2</tspan>
    </text>
    <line x1="556" y1="92" x2="556" y2="112" stroke={INK} strokeWidth="2" />
    <line x1="624" y1="92" x2="624" y2="112" stroke={INK} strokeWidth="2" />
    <line x1="692" y1="92" x2="692" y2="112" stroke={INK} strokeWidth="2" />
    <text x="556" y="131" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>OH</text>
    <text x="624" y="131" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>OH</text>
    <text x="692" y="131" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>OH</text>
    <text x="624" y="160" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="800" fill={INK}>
      Glycerol
    </text>
  </svg>
);

/**
 * 3. Các công thức cho Bảng bậc của alcohol (PDF trang 2)
 * Carbon trung tâm màu ĐỎ; gốc R, R', R'' màu XANH DƯƠNG
 */
export const DegreeGeneralISvg: React.FC = () => (
  <svg viewBox="0 0 180 120" className="w-[155px] h-auto mx-auto block" role="img" aria-label="Công thức chung alcohol bậc I: R-CH2-OH">
    <rect width="180" height="120" fill="#FFFFFF" />
    <text x="34" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="800" fill={BLUE}>R</text>
    <line x1="48" y1="60" x2="72" y2="60" stroke={INK} strokeWidth="2" />
    <text x="86" y="66" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="800" fill={RED}>C</text>
    <line x1="86" y1="28" x2="86" y2="46" stroke={INK} strokeWidth="2" />
    <text x="86" y="22" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>H</text>
    <line x1="86" y1="74" x2="86" y2="92" stroke={INK} strokeWidth="2" />
    <text x="86" y="110" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>H</text>
    <line x1="100" y1="60" x2="124" y2="60" stroke={INK} strokeWidth="2" />
    <text x="147" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="700" fill={INK}>OH</text>
  </svg>
);

export const DegreeGeneralIISvg: React.FC = () => (
  <svg viewBox="0 0 180 120" className="w-[155px] h-auto mx-auto block" role="img" aria-label="Công thức chung alcohol bậc II: R-CH(R')-OH">
    <rect width="180" height="120" fill="#FFFFFF" />
    <text x="34" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="800" fill={BLUE}>R</text>
    <line x1="48" y1="60" x2="72" y2="60" stroke={INK} strokeWidth="2" />
    <text x="86" y="66" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="800" fill={RED}>C</text>
    <line x1="86" y1="28" x2="86" y2="46" stroke={INK} strokeWidth="2" />
    <text x="88" y="22" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={BLUE}>R&apos;</text>
    <line x1="86" y1="74" x2="86" y2="92" stroke={INK} strokeWidth="2" />
    <text x="86" y="110" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>H</text>
    <line x1="100" y1="60" x2="124" y2="60" stroke={INK} strokeWidth="2" />
    <text x="147" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="700" fill={INK}>OH</text>
  </svg>
);

export const DegreeGeneralIIISvg: React.FC = () => (
  <svg viewBox="0 0 180 120" className="w-[155px] h-auto mx-auto block" role="img" aria-label="Công thức chung alcohol bậc III: R-C(R')(R'')-OH">
    <rect width="180" height="120" fill="#FFFFFF" />
    <text x="34" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="800" fill={BLUE}>R</text>
    <line x1="48" y1="60" x2="72" y2="60" stroke={INK} strokeWidth="2" />
    <text x="86" y="66" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="800" fill={RED}>C</text>
    <line x1="86" y1="28" x2="86" y2="46" stroke={INK} strokeWidth="2" />
    <text x="88" y="22" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={BLUE}>R&apos;</text>
    <line x1="86" y1="74" x2="86" y2="92" stroke={INK} strokeWidth="2" />
    <text x="90" y="110" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={BLUE}>R&apos;&apos;</text>
    <line x1="100" y1="60" x2="124" y2="60" stroke={INK} strokeWidth="2" />
    <text x="147" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="700" fill={INK}>OH</text>
  </svg>
);

export const DegreeExamplesISvg: React.FC = () => (
  <svg viewBox="0 0 360 112" className="w-full max-w-[330px] h-auto mx-auto block" role="img" aria-label="Ví dụ alcohol bậc I: ethanol và benzyl alcohol">
    <rect width="360" height="112" fill="#FFFFFF" />
    {/* Ethanol */}
    <text x="82" y="54" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11.5">3</tspan><tspan dy="-4">–</tspan>
      <tspan fill={RED}>C</tspan>H<tspan dy="4" fontSize="11.5">2</tspan><tspan dy="-4">–OH</tspan>
    </text>
    <text x="82" y="96" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill={SUB_INK}>
      ethanol
    </text>

    <line x1="168" y1="18" x2="168" y2="96" stroke="#E2E8F0" strokeWidth="1.2" />

    {/* Benzyl alcohol */}
    <HexRing cx={214} cy={48} r={24} styleType="kekule1" strokeWidth={1.8} />
    <line x1="235" y1="36" x2="255" y2="28" stroke={INK} strokeWidth="1.9" />
    <text x="298" y="32" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      <tspan fill={RED}>C</tspan>H<tspan dy="4" fontSize="11">2</tspan><tspan dy="-4">OH</tspan>
    </text>
    <text x="266" y="96" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill={SUB_INK}>
      benzyl alcohol
    </text>
  </svg>
);

export const DegreeExamplesIISvg: React.FC = () => (
  <svg viewBox="0 0 360 122" className="w-full max-w-[330px] h-auto mx-auto block" role="img" aria-label="Ví dụ alcohol bậc II: propan-2-ol và cyclohexanol">
    <rect width="360" height="122" fill="#FFFFFF" />
    {/* Propan-2-ol drawn per PDF p.2: CH3-C(top:CH3, bottom:H)-OH */}
    <text x="36" y="61" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="58" y1="56" x2="77" y2="56" stroke={INK} strokeWidth="1.8" />
    <text x="90" y="62" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={RED}>C</text>
    <line x1="90" y1="28" x2="90" y2="44" stroke={INK} strokeWidth="1.8" />
    <text x="92" y="22" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">3</tspan>
    </text>
    <line x1="90" y1="68" x2="90" y2="83" stroke={INK} strokeWidth="1.8" />
    <text x="90" y="97" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>H</text>
    <line x1="103" y1="56" x2="122" y2="56" stroke={INK} strokeWidth="1.8" />
    <text x="142" y="62" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>OH</text>
    <text x="90" y="116" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill={SUB_INK}>
      propan-2-ol
    </text>

    <line x1="184" y1="16" x2="184" y2="106" stroke="#E2E8F0" strokeWidth="1.2" />

    {/* Cyclohexanol */}
    <HexRing cx={240} cy={56} r={24} styleType="single" strokeWidth={1.8} />
    <line x1="261" y1="44" x2="282" y2="36" stroke={INK} strokeWidth="1.9" />
    <text x="303" y="40" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>OH</text>
    <text x="272" y="116" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill={SUB_INK}>
      cyclohexanol
    </text>
  </svg>
);

export const DegreeExamplesIIISvg: React.FC = () => (
  <svg viewBox="0 0 280 122" className="w-full max-w-[260px] h-auto mx-auto block" role="img" aria-label="Ví dụ alcohol bậc III: 2-methylpropan-2-ol">
    <rect width="280" height="122" fill="#FFFFFF" />
    <text x="64" y="60" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="86" y1="55" x2="112" y2="55" stroke={INK} strokeWidth="1.8" />
    <text x="126" y="61" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" fill={RED}>C</text>
    <line x1="126" y1="28" x2="126" y2="43" stroke={INK} strokeWidth="1.8" />
    <text x="128" y="22" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="126" y1="67" x2="126" y2="83" stroke={INK} strokeWidth="1.8" />
    <text x="128" y="98" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="140" y1="55" x2="168" y2="55" stroke={INK} strokeWidth="1.8" />
    <text x="190" y="61" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>OH</text>
    <text x="140" y="116" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill={SUB_INK}>
      2-methylpropan-2-ol
    </text>
  </svg>
);

/**
 * 4. Sơ đồ gọi tên thay thế alcohol đơn chức: butan-2-ol (PDF trang 2)
 */
export const MonoalcoholNomenclatureSvg: React.FC = () => (
  <svg
    viewBox="0 0 740 250"
    className="w-full max-w-[720px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ gọi tên thay thế của alcohol đơn chức với ví dụ butan-2-ol"
  >
    <rect width="740" height="250" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="nom1-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0.5 L6.5,3.5 L0,6.5 Z" fill="#475569" />
      </marker>
    </defs>

    <rect x="28" y="20" width="265" height="52" rx="10" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
    <text x="160" y="42" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>
      Tên hydrocarbon
    </text>
    <text x="160" y="61" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={BLUE}>
      (bỏ e ở cuối)
    </text>

    <text x="309" y="52" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill={INK}>–</text>

    <rect x="325" y="20" width="248" height="52" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
    <text x="449" y="50" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      vị trí nhóm –OH
    </text>

    <text x="589" y="52" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill={INK}>–</text>

    <rect x="605" y="20" width="106" height="52" rx="10" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.5" />
    <text x="658" y="51" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={ORANGE_RED}>
      ol
    </text>

    <line x1="160" y1="72" x2="298" y2="112" stroke="#475569" strokeWidth="1.6" markerEnd="url(#nom1-arrow)" />
    <line x1="449" y1="72" x2="386" y2="112" stroke="#475569" strokeWidth="1.6" markerEnd="url(#nom1-arrow)" />
    <line x1="658" y1="72" x2="438" y2="112" stroke="#475569" strokeWidth="1.6" markerEnd="url(#nom1-arrow)" />

    <text x="370" y="138" textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="800">
      <tspan fill={BLUE}>butan</tspan>
      <tspan fill={INK}>-2-</tspan>
      <tspan fill={ORANGE_RED}>ol</tspan>
    </text>

    {/* Numbered structural formula matching PDF p.2 */}
    <rect x="175" y="156" width="390" height="80" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="242" y="175" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={INK}>1</text>
    <text x="322" y="175" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={INK}>2</text>
    <text x="404" y="175" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={INK}>3</text>
    <text x="488" y="175" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={INK}>4</text>

    <text x="242" y="198" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="12">3</tspan>
    </text>
    <line x1="268" y1="193" x2="296" y2="193" stroke={INK} strokeWidth="2" />
    <text x="322" y="198" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={BLUE}>CH</text>
    <line x1="344" y1="193" x2="374" y2="193" stroke={INK} strokeWidth="2" />
    <text x="404" y="198" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="12">2</tspan>
    </text>
    <line x1="432" y1="193" x2="460" y2="193" stroke={INK} strokeWidth="2" />
    <text x="488" y="198" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="12">3</tspan>
    </text>

    <line x1="322" y1="204" x2="322" y2="217" stroke={INK} strokeWidth="2" />
    <text x="322" y="232" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={ORANGE_RED}>OH</text>
  </svg>
);

/**
 * 5. Sơ đồ gọi tên thay thế alcohol đa chức (ethane-1,2-diol) & 4 ví dụ tô màu (PDF trang 3)
 */
export const PolyalcoholNomenclatureSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 442"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ gọi tên thay thế polyalcohol ethane-1,2-diol và bốn ví dụ ethanol, prop-2-en-1-ol, 3-methylbutan-2-ol, propane-1,2-diol"
  >
    <rect width="760" height="442" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="nom2-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0.5 L6.5,3.5 L0,6.5 Z" fill="#475569" />
      </marker>
    </defs>

    {/* Top 4-part nomenclature boxes matching PDF p.3 */}
    <rect x="20" y="16" width="194" height="52" rx="10" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
    <text x="117" y="39" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>
      Tên hydrocarbon
    </text>
    <text x="117" y="57" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={BLUE}>
      (giữ nguyên chữ e)
    </text>

    <text x="228" y="48" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="800" fill={INK}>–</text>

    <rect x="242" y="16" width="196" height="52" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
    <text x="340" y="46" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={INK}>
      vị trí nhóm –OH
    </text>

    <text x="452" y="48" textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="800" fill={INK}>–</text>

    <rect x="466" y="16" width="190" height="52" rx="10" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.5" />
    <text x="561" y="39" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={ORANGE_RED}>
      độ bội nhóm –OH
    </text>
    <text x="561" y="57" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="700" fill={ORANGE_RED}>
      (di, tri, ...)
    </text>

    <rect x="668" y="16" width="72" height="52" rx="10" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.5" />
    <text x="704" y="47" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={RED}>
      ol
    </text>

    {/* Arrows to ethane-1,2-diol */}
    <line x1="117" y1="68" x2="328" y2="112" stroke="#475569" strokeWidth="1.5" markerEnd="url(#nom2-arrow)" />
    <line x1="340" y1="68" x2="404" y2="112" stroke="#475569" strokeWidth="1.5" markerEnd="url(#nom2-arrow)" />
    <line x1="561" y1="68" x2="444" y2="112" stroke="#475569" strokeWidth="1.5" markerEnd="url(#nom2-arrow)" />
    <line x1="704" y1="68" x2="472" y2="112" stroke="#475569" strokeWidth="1.5" markerEnd="url(#nom2-arrow)" />

    {/* Left: numbered structural formula of ethane-1,2-diol */}
    <text x="64" y="114" fontFamily={FONT} fontSize="13" fontWeight="700" fill={SUB_INK}>Ví dụ:</text>
    <text x="136" y="102" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>1</text>
    <text x="206" y="102" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>2</text>
    <text x="136" y="122" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="158" y1="117" x2="184" y2="117" stroke={INK} strokeWidth="1.9" />
    <text x="206" y="122" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="136" y1="128" x2="136" y2="144" stroke={INK} strokeWidth="1.9" />
    <line x1="206" y1="128" x2="206" y2="144" stroke={INK} strokeWidth="1.9" />
    <text x="136" y="160" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={ORANGE_RED}>OH</text>
    <text x="206" y="160" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={ORANGE_RED}>OH</text>

    {/* Name ethane-1,2-diol */}
    <text x="415" y="138" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800">
      <tspan fill={BLUE}>ethane</tspan>
      <tspan fill={INK}>-1,2-</tspan>
      <tspan fill={ORANGE_RED}>di</tspan>
      <tspan fill={RED}>ol</tspan>
    </text>

    {/* Divider */}
    <line x1="24" y1="180" x2="736" y2="180" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="380" y="202" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={SUB_INK}>
      Bốn ví dụ áp dụng quy tắc danh pháp thay thế (PDF trang 3)
    </text>

    {/* Example 1: ethanol */}
    <rect x="24" y="216" width="346" height="92" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="197" y="256" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      <tspan fill={BLUE}>CH</tspan><tspan dy="4" fontSize="12" fill={BLUE}>3</tspan>
      <tspan dy="-4" fill={BLUE}>–CH</tspan><tspan dy="4" fontSize="12" fill={BLUE}>2</tspan>
      <tspan dy="-4">–</tspan><tspan fill={ORANGE_RED}>OH</tspan>
    </text>
    <text x="197" y="292" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800">
      <tspan fill={BLUE}>ethan</tspan><tspan fill={ORANGE_RED}>ol</tspan>
    </text>

    {/* Example 2: prop-2-en-1-ol */}
    <rect x="390" y="216" width="346" height="92" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="488" y="236" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>3</text>
    <text x="546" y="236" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>2</text>
    <text x="604" y="236" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>1</text>
    <text x="563" y="258" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      <tspan fill={BLUE}>CH</tspan><tspan dy="4" fontSize="12" fill={BLUE}>2</tspan>
      <tspan dy="-4" fill={BLUE}>=CH–CH</tspan><tspan dy="4" fontSize="12" fill={BLUE}>2</tspan>
      <tspan dy="-4">–</tspan><tspan fill={ORANGE_RED}>OH</tspan>
    </text>
    <text x="563" y="292" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800">
      <tspan fill={BLUE}>prop-2-en</tspan><tspan fill={INK}>-1-</tspan><tspan fill={ORANGE_RED}>ol</tspan>
    </text>

    {/* Example 3: 3-methylbutan-2-ol (exact 1 2 3 4 left-to-right per PDF p.3) */}
    <rect x="24" y="320" width="346" height="108" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="98" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>1</text>
    <text x="164" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>2</text>
    <text x="230" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>3</text>
    <text x="296" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>4</text>

    <text x="98" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="120" y1="353" x2="144" y2="353" stroke={INK} strokeWidth="1.8" />
    <text x="164" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>CH</text>
    <line x1="184" y1="353" x2="210" y2="353" stroke={INK} strokeWidth="1.8" />
    <text x="230" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>CH</text>
    <line x1="250" y1="353" x2="274" y2="353" stroke={INK} strokeWidth="1.8" />
    <text x="296" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="164" y1="364" x2="164" y2="376" stroke={INK} strokeWidth="1.8" />
    <text x="164" y="391" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={ORANGE_RED}>OH</text>
    <line x1="230" y1="364" x2="230" y2="376" stroke={INK} strokeWidth="1.8" />
    <text x="230" y="391" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={BLUE}>
      CH<tspan dy="3" fontSize="10">3</tspan>
    </text>
    <text x="197" y="416" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800">
      <tspan fill={BLUE}>3-methylbutan</tspan><tspan fill={INK}>-2-</tspan><tspan fill={ORANGE_RED}>ol</tspan>
    </text>

    {/* Example 4: propane-1,2-diol (exact 1 2 left-to-right per PDF p.3) */}
    <rect x="390" y="320" width="346" height="108" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="488" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>1</text>
    <text x="562" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={INK}>2</text>
    <text x="636" y="338" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="800" fill={SUB_INK}>3</text>

    <text x="488" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="512" y1="353" x2="540" y2="353" stroke={INK} strokeWidth="1.8" />
    <text x="562" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>CH</text>
    <line x1="584" y1="353" x2="612" y2="353" stroke={INK} strokeWidth="1.8" />
    <text x="636" y="358" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="488" y1="364" x2="488" y2="376" stroke={INK} strokeWidth="1.8" />
    <text x="488" y="391" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={ORANGE_RED}>OH</text>
    <line x1="562" y1="364" x2="562" y2="376" stroke={INK} strokeWidth="1.8" />
    <text x="562" y="391" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={ORANGE_RED}>OH</text>
    <text x="563" y="416" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800">
      <tspan fill={BLUE}>propane</tspan><tspan fill={INK}>-1,2-</tspan><tspan fill={ORANGE_RED}>diol</tspan>
    </text>
  </svg>
);

/**
 * 6. Bốn đồng phân cấu tạo của alcohol C4H9OH (PDF trang 4) — bản riêng cho từng hàng bảng & bản gộp
 */
export const IsomerButan1OlSvg: React.FC = () => (
  <svg viewBox="0 0 280 42" className="w-[248px] h-auto block" role="img" aria-label="Công thức cấu tạo butan-1-ol">
    <rect width="280" height="42" fill="#FFFFFF" />
    <text x="6" y="26" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">3</tspan><tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="10.5">2</tspan>
      <tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="10.5">2</tspan>
      <tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="10.5">2</tspan>
      <tspan dy="-4">–</tspan><tspan fill={BLUE}>OH</tspan>
    </text>
  </svg>
);

export const IsomerButan2OlSvg: React.FC = () => (
  <svg viewBox="0 0 250 74" className="w-[225px] h-auto block" role="img" aria-label="Công thức cấu tạo butan-2-ol">
    <rect width="250" height="74" fill="#FFFFFF" />
    <text x="26" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">3</tspan>
    </text>
    <line x1="48" y1="19" x2="66" y2="19" stroke={INK} strokeWidth="1.8" />
    <text x="84" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>CH</text>
    <line x1="102" y1="19" x2="120" y2="19" stroke={INK} strokeWidth="1.8" />
    <text x="142" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">2</tspan>
    </text>
    <line x1="164" y1="19" x2="182" y2="19" stroke={INK} strokeWidth="1.8" />
    <text x="204" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">3</tspan>
    </text>
    <line x1="84" y1="30" x2="84" y2="46" stroke={INK} strokeWidth="1.8" />
    <text x="84" y="62" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
  </svg>
);

export const Isomer2Methylpropan1OlSvg: React.FC = () => (
  <svg viewBox="0 0 250 76" className="w-[225px] h-auto block" role="img" aria-label="Công thức cấu tạo 2-methylpropan-1-ol">
    <rect width="250" height="76" fill="#FFFFFF" />
    <text x="26" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">3</tspan>
    </text>
    <line x1="48" y1="19" x2="66" y2="19" stroke={INK} strokeWidth="1.8" />
    <text x="84" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>CH</text>
    <line x1="102" y1="19" x2="122" y2="19" stroke={INK} strokeWidth="1.8" />
    <text x="144" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">2</tspan>
    </text>
    <line x1="166" y1="19" x2="186" y2="19" stroke={INK} strokeWidth="1.8" />
    <text x="206" y="24" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="84" y1="30" x2="84" y2="46" stroke={INK} strokeWidth="1.8" />
    <text x="86" y="63" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">3</tspan>
    </text>
  </svg>
);

export const Isomer2Methylpropan2OlSvg: React.FC = () => (
  <svg viewBox="0 0 220 98" className="w-[195px] h-auto block" role="img" aria-label="Công thức cấu tạo 2-methylpropan-2-ol">
    <rect width="220" height="98" fill="#FFFFFF" />
    <text x="36" y="54" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="10.5">3</tspan>
    </text>
    <line x1="58" y1="49" x2="80" y2="49" stroke={INK} strokeWidth="1.8" />
    <text x="94" y="55" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>C</text>
    <line x1="94" y1="24" x2="94" y2="38" stroke={INK} strokeWidth="1.8" />
    <text x="96" y="19" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10">3</tspan>
    </text>
    <line x1="94" y1="60" x2="94" y2="74" stroke={INK} strokeWidth="1.8" />
    <text x="96" y="89" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10">3</tspan>
    </text>
    <line x1="108" y1="49" x2="132" y2="49" stroke={INK} strokeWidth="1.8" />
    <text x="152" y="55" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>OH</text>
  </svg>
);

export const AllFourC4H9OHIsomersSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 280"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Bốn đồng phân cấu tạo của alcohol C4H9OH: butan-1-ol, butan-2-ol, 2-methylpropan-1-ol và 2-methylpropan-2-ol"
  >
    <rect width="760" height="280" fill="#FFFFFF" rx="12" />

    {/* 1: butan-1-ol */}
    <rect x="16" y="16" width="356" height="114" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="194" y="64" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11.5">3</tspan><tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
      <tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
      <tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
      <tspan dy="-4">–</tspan><tspan fill={BLUE}>OH</tspan>
    </text>
    <text x="194" y="108" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      butan-1-ol <tspan fontWeight="600" fill={SUB_INK}>(bậc I)</tspan>
    </text>

    {/* 2: butan-2-ol */}
    <rect x="388" y="16" width="356" height="114" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="456" y="54" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="480" y1="49" x2="504" y2="49" stroke={INK} strokeWidth="1.8" />
    <text x="524" y="54" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>CH</text>
    <line x1="544" y1="49" x2="568" y2="49" stroke={INK} strokeWidth="1.8" />
    <text x="592" y="54" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="616" y1="49" x2="640" y2="49" stroke={INK} strokeWidth="1.8" />
    <text x="664" y="54" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="524" y1="60" x2="524" y2="74" stroke={INK} strokeWidth="1.8" />
    <text x="524" y="88" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="800" fill={BLUE}>OH</text>
    <text x="566" y="114" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      butan-2-ol <tspan fontWeight="600" fill={SUB_INK}>(bậc II)</tspan>
    </text>

    {/* 3: 2-methylpropan-1-ol */}
    <rect x="16" y="146" width="356" height="118" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="90" y="186" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="114" y1="181" x2="138" y2="181" stroke={INK} strokeWidth="1.8" />
    <text x="158" y="186" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>CH</text>
    <line x1="178" y1="181" x2="204" y2="181" stroke={INK} strokeWidth="1.8" />
    <text x="230" y="186" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="254" y1="181" x2="278" y2="181" stroke={INK} strokeWidth="1.8" />
    <text x="300" y="186" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="158" y1="192" x2="158" y2="206" stroke={INK} strokeWidth="1.8" />
    <text x="158" y="222" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <text x="194" y="250" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      2-methylpropan-1-ol <tspan fontWeight="600" fill={SUB_INK}>(bậc I)</tspan>
    </text>

    {/* 4: 2-methylpropan-2-ol */}
    <rect x="388" y="146" width="356" height="118" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="488" y="196" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <line x1="512" y1="191" x2="540" y2="191" stroke={INK} strokeWidth="1.8" />
    <text x="556" y="197" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>C</text>
    <line x1="556" y1="168" x2="556" y2="180" stroke={INK} strokeWidth="1.8" />
    <text x="558" y="162" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">3</tspan>
    </text>
    <line x1="556" y1="202" x2="556" y2="215" stroke={INK} strokeWidth="1.8" />
    <text x="558" y="230" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">3</tspan>
    </text>
    <line x1="572" y1="191" x2="600" y2="191" stroke={INK} strokeWidth="1.8" />
    <text x="622" y="197" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={BLUE}>OH</text>
    <text x="566" y="253" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={INK}>
      2-methylpropan-2-ol <tspan fontWeight="600" fill={SUB_INK}>(bậc III)</tspan>
    </text>
  </svg>
);

/**
 * 7. Sơ đồ phân cực liên kết C–O và O–H trong phân tử alcohol (PDF trang 4)
 */
export const AlcoholBondPolaritySvg: React.FC = () => (
  <svg
    viewBox="0 0 600 156"
    className="w-full max-w-[540px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ phân cực liên kết R mang điện tích dương một phần, O mang điện tích âm một phần, H mang điện tích dương một phần"
  >
    <rect width="600" height="156" fill="#FFFFFF" rx="12" />

    <text x="150" y="42" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>δ+</text>
    <text x="300" y="42" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={RED}>δ−</text>
    <text x="450" y="42" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>δ+</text>

    <text x="150" y="88" textAnchor="middle" fontFamily={FONT} fontSize="30" fontWeight="800" fill={INK}>R</text>
    <text x="300" y="88" textAnchor="middle" fontFamily={FONT} fontSize="30" fontWeight="800" fill={INK}>O</text>
    <text x="450" y="88" textAnchor="middle" fontFamily={FONT} fontSize="30" fontWeight="800" fill={INK}>H</text>

    {/* Bond R -> O */}
    <line x1="176" y1="78" x2="274" y2="78" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M 222 70 L 238 78 L 222 86 Z" fill={INK} />

    {/* Bond O <- H */}
    <line x1="326" y1="78" x2="424" y2="78" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M 378 70 L 362 78 L 378 86 Z" fill={INK} />

    <text x="225" y="120" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      Liên kết C–O phân cực
    </text>
    <text x="375" y="120" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      Liên kết O–H phân cực
    </text>
    <text x="300" y="143" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB_INK}>
      Cặp electron dùng chung lệch về phía nguyên tử oxygen có độ âm điện lớn hơn
    </text>
  </svg>
);

/**
 * 8. Hình 20.2: Liên kết hydrogen giữa các phân tử ethanol (a) và giữa ethanol với nước (b) (PDF trang 5)
 * ĐÚNG MÀU & HÌNH DÁNG ZIGZAG SGK TRANG 122: nét liền ĐEN = cộng hóa trị; nét chấm ĐỎ = liên kết hydrogen
 */
export const HydrogenBondingEthanolSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 250"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Hình 20.2. Liên kết hydrogen bằng nét chấm đỏ giữa các phân tử ethanol (a) và giữa ethanol với nước (b)"
  >
    <rect width="760" height="250" fill="#FFFFFF" rx="12" />

    {/* Panel a */}
    <rect x="14" y="14" width="336" height="176" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    {/* Trailing left red dots */}
    <line x1="34" y1="72" x2="54" y2="85" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Mol 1 */}
    <text x="66" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>O</text>
    <line x1="66" y1="102" x2="66" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="66" y="138" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="10.5">5</tspan>
    </text>
    <line x1="78" y1="84" x2="100" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="110" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>H</text>
    {/* Red dotted H-bond 1 */}
    <line x1="122" y1="70" x2="150" y2="86" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Mol 2 */}
    <text x="164" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>O</text>
    <line x1="164" y1="102" x2="164" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="164" y="138" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="10.5">5</tspan>
    </text>
    <line x1="176" y1="84" x2="198" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="208" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>H</text>
    {/* Red dotted H-bond 2 */}
    <line x1="220" y1="70" x2="248" y2="86" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Mol 3 */}
    <text x="262" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>O</text>
    <line x1="262" y1="102" x2="262" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="262" y="138" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="10.5">5</tspan>
    </text>
    <line x1="274" y1="84" x2="296" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="306" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>H</text>
    {/* Trailing right red dots */}
    <line x1="318" y1="70" x2="338" y2="83" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />

    <text x="182" y="174" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={BLUE}>
      a) Giữa các phân tử ethanol
    </text>

    {/* Panel b */}
    <rect x="366" y="14" width="380" height="176" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    {/* Trailing left red dots */}
    <line x1="382" y1="72" x2="400" y2="85" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Ethanol 1 */}
    <text x="412" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>O</text>
    <line x1="412" y1="102" x2="412" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="412" y="138" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="10">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="10">5</tspan>
    </text>
    <line x1="423" y1="84" x2="443" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="453" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>H</text>
    {/* Red dotted */}
    <line x1="464" y1="70" x2="488" y2="86" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Water 1 */}
    <text x="500" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>O</text>
    <line x1="500" y1="102" x2="500" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="500" y="138" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={BLUE}>H</text>
    <line x1="511" y1="84" x2="531" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="541" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>H</text>
    {/* Red dotted */}
    <line x1="552" y1="70" x2="576" y2="86" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Ethanol 2 */}
    <text x="588" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>O</text>
    <line x1="588" y1="102" x2="588" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="588" y="138" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      C<tspan dy="3" fontSize="10">2</tspan><tspan dy="-3">H</tspan><tspan dy="3" fontSize="10">5</tspan>
    </text>
    <line x1="599" y1="84" x2="619" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="629" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={INK}>H</text>
    {/* Red dotted */}
    <line x1="640" y1="70" x2="664" y2="86" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    {/* Water 2 */}
    <text x="676" y="96" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>O</text>
    <line x1="676" y1="102" x2="676" y2="120" stroke={INK} strokeWidth="2.1" />
    <text x="676" y="138" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={BLUE}>H</text>
    <line x1="687" y1="84" x2="707" y2="70" stroke={INK} strokeWidth="2.1" />
    <text x="717" y="70" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={BLUE}>H</text>
    <line x1="726" y1="73" x2="738" y2="83" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />

    <text x="556" y="174" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="800" fill={BLUE}>
      b) Giữa ethanol và nước
    </text>

    {/* Explicit legend bar */}
    <line x1="126" y1="222" x2="170" y2="222" stroke={INK} strokeWidth="2.4" />
    <text x="180" y="227" fontFamily={FONT} fontSize="13" fontWeight="700" fill={INK}>
      Nét liền đen: liên kết cộng hóa trị
    </text>
    <line x1="454" y1="222" x2="500" y2="222" stroke={RED} strokeWidth="3.2" strokeDasharray="1 7" strokeLinecap="round" />
    <text x="510" y="227" fontFamily={FONT} fontSize="13" fontWeight="700" fill={RED}>
      Nét chấm đỏ: liên kết hydrogen
    </text>
  </svg>
);

/**
 * 9. Phản ứng tách nước tạo ether ở 140 °C (PDF trang 7)
 */
export const EtherFormationSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 132"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Phản ứng tách nước tạo diethyl ether từ hai phân tử ethanol với H2SO4 đặc ở 140 độ C"
  >
    <rect width="760" height="132" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="ether-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Reactants matching PDF p.7: C2H5OH + HOC2H5 */}
    <text x="164" y="72" textAnchor="middle" fontFamily={FONT} fontSize="18.5" fontWeight="700" fill={INK}>
      C<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="13">5</tspan>
      <tspan dy="-4">OH  +  HOC</tspan><tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="13">5</tspan>
    </text>

    {/* Arrow + condition */}
    <text x="382" y="48" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={BLUE}>
      H<tspan dy="3" fontSize="10">2</tspan><tspan dy="-3">SO</tspan><tspan dy="3" fontSize="10">4</tspan><tspan dy="-3"> đặc, 140 °C</tspan>
    </text>
    <line x1="304" y1="66" x2="458" y2="66" stroke={INK} strokeWidth="2.2" markerEnd="url(#ether-arr)" />

    {/* Products showing C-O-C clearly */}
    <text x="614" y="72" textAnchor="middle" fontFamily={FONT} fontSize="18.5" fontWeight="700" fill={INK}>
      C<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="13">5</tspan>
      <tspan dy="-4" fill={BLUE}>–O–</tspan>C<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="13">5</tspan>
      <tspan dy="-4">  +  H</tspan><tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">O</tspan>
    </text>

    <text x="164" y="108" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="600" fill={SUB_INK}>
      2 phân tử ethanol
    </text>
    <text x="562" y="108" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="700" fill={BLUE}>
      diethyl ether (liên kết C–O–C)
    </text>
  </svg>
);

/**
 * 10. Sơ đồ tổng quát tách nước tạo alkene (PDF trang 7)
 * ĐÚNG MÀU TÀI LIỆU: H màu XANH DƯƠNG, OH màu ĐỎ, nối đôi C=C mới tạo màu ĐỎ, H(xanh)—(đỏ)OH(đỏ)
 */
export const AlkeneDehydrationGeneralSvg: React.FC = () => (
  <svg
    viewBox="0 0 740 185"
    className="w-full max-w-[710px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ tách nước nội phân tử tạo alkene: nguyên tử H màu xanh dương và nhóm OH màu đỏ tách ra tạo liên kết đôi màu đỏ và phân tử nước"
  >
    <rect width="740" height="185" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="alkene-gen-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    <line x1="126" y1="30" x2="126" y2="54" stroke={INK} strokeWidth="2.1" />
    <line x1="214" y1="30" x2="214" y2="54" stroke={INK} strokeWidth="2.1" />
    <line x1="84" y1="72" x2="108" y2="72" stroke={INK} strokeWidth="2.1" />
    <line x1="232" y1="72" x2="256" y2="72" stroke={INK} strokeWidth="2.1" />
    <line x1="144" y1="72" x2="196" y2="72" stroke={INK} strokeWidth="2.2" />
    <text x="126" y="80" textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="800" fill={INK}>C</text>
    <text x="214" y="80" textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="800" fill={INK}>C</text>

    {/* Downward bonds to BLUE H & RED OH */}
    <line x1="126" y1="88" x2="126" y2="114" stroke={INK} strokeWidth="2.1" />
    <text x="126" y="138" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill={BLUE}>H</text>
    <line x1="214" y1="88" x2="214" y2="114" stroke={INK} strokeWidth="2.1" />
    <text x="214" y="138" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill={RED}>OH</text>

    <text x="352" y="54" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      xúc tác, t°
    </text>
    <line x1="286" y1="72" x2="414" y2="72" stroke={INK} strokeWidth="2.2" markerEnd="url(#alkene-gen-arr)" />

    <line x1="454" y1="46" x2="474" y2="62" stroke={INK} strokeWidth="2.1" />
    <line x1="454" y1="98" x2="474" y2="82" stroke={INK} strokeWidth="2.1" />
    <text x="486" y="80" textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="800" fill={INK}>C</text>

    {/* RED C=C double bond */}
    <line x1="502" y1="67" x2="544" y2="67" stroke={RED} strokeWidth="2.6" />
    <line x1="502" y1="77" x2="544" y2="77" stroke={RED} strokeWidth="2.6" />

    <text x="560" y="80" textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="800" fill={INK}>C</text>
    <line x1="574" y1="62" x2="594" y2="46" stroke={INK} strokeWidth="2.1" />
    <line x1="574" y1="82" x2="594" y2="98" stroke={INK} strokeWidth="2.1" />

    {/* + H(blue)—(red)OH(red) */}
    <text x="618" y="80" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="700" fill={INK}>+</text>
    <text x="646" y="80" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill={BLUE}>H</text>
    <line x1="658" y1="72" x2="676" y2="72" stroke={RED} strokeWidth="2.4" />
    <text x="702" y="80" textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="800" fill={RED}>OH</text>

    <text x="370" y="169" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB_INK}>
      Trong hình này: màu xanh dương biểu thị H bị tách; màu đỏ biểu thị nhóm OH bị tách và liên kết đôi C=C mới tạo thành.
    </text>
  </svg>
);

/**
 * 11. Ví dụ tách nước ethanol ở 180 °C tạo ethylene (PDF trang 7)
 */
export const EthanolDehydrationAlkeneSvg: React.FC = () => (
  <svg
    viewBox="0 0 720 116"
    className="w-full max-w-[700px] h-auto mx-auto block"
    role="img"
    aria-label="Phản ứng tách nước ethanol với H2SO4 đặc ở 180 độ C tạo ethylene và nước"
  >
    <rect width="720" height="116" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="eth-alk-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    <text x="150" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="700" fill={INK}>
      C<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="13">5</tspan>
      <tspan dy="-4">OH</tspan>
    </text>
    <text x="150" y="96" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="600" fill={SUB_INK}>
      ethanol
    </text>

    <text x="358" y="44" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={RED}>
      H<tspan dy="3" fontSize="10">2</tspan><tspan dy="-3">SO</tspan><tspan dy="3" fontSize="10">4</tspan><tspan dy="-3"> đặc, 180 °C</tspan>
    </text>
    <line x1="258" y1="60" x2="454" y2="60" stroke={INK} strokeWidth="2.2" markerEnd="url(#eth-alk-arr)" />

    <text x="582" y="66" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4" fill={RED}>=</tspan>CH<tspan dy="4" fontSize="13">2</tspan>
      <tspan dy="-4">  +  H</tspan><tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">O</tspan>
    </text>
    <text x="540" y="96" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="700" fill={EMERALD}>
      ethylene
    </text>
  </svg>
);

/**
 * 12. Quy tắc Zaitsev: Tách nước từ pentan-2-ol (PDF trang 8)
 * Giữ nguyên bố cục PDF trang 8: CH3CH2CH2CH(OH)CH3 → H2SO4 đặc, 180 °C / −H2O → pent-2-ene (chính) & pent-1-ene (phụ)
 */
export const ZaitsevPentan2OlSvg: React.FC = () => (
  <svg
    viewBox="0 0 780 226"
    className="w-full max-w-[760px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ quy tắc Zaitsev tách nước pentan-2-ol với H2SO4 đặc ở 180 độ C tạo sản phẩm chính pent-2-ene và sản phẩm phụ pent-1-ene"
  >
    <rect width="780" height="226" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="zait-arr-main" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={EMERALD} />
      </marker>
      <marker id="zait-arr-sub" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill="#64748B" />
      </marker>
    </defs>

    {/* Reactant matching PDF p.8: CH3CH2CH2CH(OH)CH3 */}
    <text x="48" y="106" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>
    <text x="98" y="106" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <text x="150" y="106" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={BLUE}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <text x="198" y="106" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>CH</text>
    <text x="246" y="106" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">3</tspan>
    </text>

    {/* Subtle carbon numbering 5-4-3-2-1 */}
    <text x="150" y="84" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="800" fill={BLUE}>C3 (bậc II)</text>
    <text x="198" y="84" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="800" fill={RED}>C2</text>
    <text x="246" y="84" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="700" fill={SUB_INK}>C1 (bậc I)</text>

    {/* OH vertical bond at C2 */}
    <line x1="198" y1="112" x2="198" y2="132" stroke={RED} strokeWidth="2" />
    <text x="198" y="150" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="800" fill={RED}>OH</text>
    <text x="150" y="178" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={INK}>
      pentan-2-ol
    </text>
    <text x="150" y="196" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={BLUE}>
      Ưu tiên tách H ở C3 (bậc cao hơn C1)
    </text>

    {/* Arrow conditions matching PDF p.8 */}
    <text x="348" y="86" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={RED}>
      H<tspan dy="3" fontSize="9.5">2</tspan><tspan dy="-3">SO</tspan><tspan dy="3" fontSize="9.5">4</tspan><tspan dy="-3"> đặc, 180 °C</tspan>
    </text>
    <text x="348" y="128" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      −H<tspan dy="3" fontSize="9.5">2</tspan><tspan dy="-3">O</tspan>
    </text>

    <line x1="278" y1="103" x2="404" y2="103" stroke={INK} strokeWidth="2.1" />
    <path d="M 404 103 L 434 58 L 466 58" fill="none" stroke={EMERALD} strokeWidth="2.3" markerEnd="url(#zait-arr-main)" />
    <path d="M 404 103 L 434 156 L 466 156" fill="none" stroke="#64748B" strokeWidth="2" markerEnd="url(#zait-arr-sub)" />

    {/* Top: pent-2-ene (sản phẩm chính) */}
    <rect x="476" y="20" width="286" height="76" rx="12" fill="#ECFDF5" stroke="#6EE7B7" strokeWidth="1.4" />
    <text x="619" y="54" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={INK}>
      CH<tspan dy="4" fontSize="11.5">3</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
      <tspan dy="-4">CH</tspan><tspan fill={RED}>=</tspan>CHCH<tspan dy="4" fontSize="11.5">3</tspan>
    </text>
    <text x="619" y="81" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={EMERALD}>
      pent-2-ene (sản phẩm chính)
    </text>

    {/* Bottom: pent-1-ene (sản phẩm phụ) */}
    <rect x="476" y="118" width="286" height="76" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.3" />
    <text x="619" y="152" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11.5">3</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
      <tspan dy="-4">CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
      <tspan dy="-4">CH=CH</tspan><tspan dy="4" fontSize="11.5">2</tspan>
    </text>
    <text x="619" y="179" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={SUB_INK}>
      pent-1-ene (sản phẩm phụ)
    </text>
  </svg>
);

/**
 * 13. Oxi hóa không hoàn toàn tổng quát bằng CuO (PDF trang 8)
 * Giữ cấu tạo phân nhánh R và R' cho alcohol bậc II và ketone
 */
export const CuOOxidationGeneralSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 245"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Phương trình tổng quát oxi hóa alcohol bậc I thành aldehyde và alcohol bậc II có nhánh R, R' thành ketone bằng CuO đun nóng"
  >
    <rect width="760" height="245" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="cuo-gen-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Row 1: Alcohol bậc I */}
    <rect x="16" y="14" width="728" height="92" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="176" y="60" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="700" fill={INK}>
      R–CH<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">–OH  +  CuO</tspan>
    </text>
    <text x="136" y="90" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      alcohol bậc I
    </text>

    <text x="364" y="42" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={RED}>t°</text>
    <line x1="312" y1="56" x2="412" y2="56" stroke={INK} strokeWidth="2.1" markerEnd="url(#cuo-gen-arr)" />

    <text x="580" y="60" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="700" fill={INK}>
      <tspan fill={BLUE}>R–CH=O</tspan>  +  Cu  +  H<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>
    <text x="514" y="90" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={BLUE}>
      aldehyde
    </text>

    {/* Row 2: Alcohol bậc II with branched R and R' matching PDF p.8 */}
    <rect x="16" y="120" width="728" height="112" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="72" y="149" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={BLUE}>R</text>
    <line x1="84" y1="150" x2="108" y2="165" stroke={INK} strokeWidth="1.9" />
    <text x="72" y="198" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={BLUE}>R&apos;</text>
    <line x1="86" y1="186" x2="108" y2="173" stroke={INK} strokeWidth="1.9" />
    <text x="148" y="175" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>CH–OH</text>
    <text x="242" y="175" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>+  CuO</text>
    <text x="136" y="218" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      alcohol bậc II
    </text>

    <text x="364" y="156" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={RED}>t°</text>
    <line x1="312" y1="170" x2="412" y2="170" stroke={INK} strokeWidth="2.1" markerEnd="url(#cuo-gen-arr)" />

    {/* Product Ketone with branched R and R' */}
    <text x="454" y="149" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={BLUE}>R</text>
    <line x1="466" y1="150" x2="490" y2="165" stroke={EMERALD} strokeWidth="1.9" />
    <text x="454" y="198" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={BLUE}>R&apos;</text>
    <line x1="468" y1="186" x2="490" y2="173" stroke={EMERALD} strokeWidth="1.9" />
    <text x="518" y="175" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={EMERALD}>C=O</text>

    <text x="646" y="175" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="700" fill={INK}>
      +  Cu  +  H<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>
    <text x="514" y="218" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={EMERALD}>
      ketone
    </text>
  </svg>
);

/**
 * 14. Ví dụ oxi hóa ethanol & propan-2-ol bằng CuO (PDF trang 9 — ĐÃ HIỆU CHỈNH LỖI LIÊN KẾT!)
 * Propan-2-ol dùng LIÊN KẾT ĐƠN C–OH; sản phẩm propanone dùng LIÊN KẾT ĐÔI C=O.
 */
export const CuOOxidationExamplesSvg: React.FC = () => (
  <svg
    viewBox="0 0 760 278"
    className="w-full max-w-[740px] h-auto mx-auto block"
    role="img"
    aria-label="Ví dụ oxi hóa ethanol thành ethanal và propan-2-ol có liên kết đơn C-OH thành propanone có liên kết đôi C=O bằng CuO đun nóng"
  >
    <rect width="760" height="278" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="cuo-ex-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Example 1: Ethanol -> Ethanal */}
    <rect x="16" y="14" width="728" height="104" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="152" y="64" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="12">3</tspan><tspan dy="-4">CH</tspan><tspan dy="4" fontSize="12">2</tspan>
      <tspan dy="-4">OH  +  CuO</tspan>
    </text>
    <text x="104" y="96" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>ethanol</text>
    <text x="234" y="96" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="#334155">(màu đen)</text>

    <text x="352" y="45" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={RED}>t°</text>
    <line x1="306" y1="59" x2="394" y2="59" stroke={INK} strokeWidth="2.1" markerEnd="url(#cuo-ex-arr)" />

    <text x="568" y="64" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      <tspan fill={BLUE}>CH</tspan><tspan dy="4" fontSize="12" fill={BLUE}>3</tspan>
      <tspan dy="-4" fill={BLUE}>CH=O</tspan>  +  <tspan fill="#B45309">Cu</tspan>  +  H<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>
    <text x="492" y="96" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={BLUE}>ethanal</text>
    <text x="594" y="96" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="#B45309">(màu đỏ)</text>

    {/* Example 2: Propan-2-ol (SINGLE BOND C-OH!) -> Propanone (DOUBLE BOND C=O!) */}
    <rect x="16" y="132" width="728" height="132" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />

    <text x="64" y="182" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11.5">3</tspan>
    </text>
    <line x1="86" y1="176" x2="100" y2="176" stroke={INK} strokeWidth="1.9" />
    <text x="118" y="182" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={INK}>CH</text>
    <line x1="136" y1="176" x2="150" y2="176" stroke={INK} strokeWidth="1.9" />
    <text x="172" y="182" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11.5">3</tspan>
    </text>
    {/* SINGLE vertical bond C–OH */}
    <line x1="118" y1="188" x2="118" y2="207" stroke={RED} strokeWidth="2.2" />
    <text x="118" y="226" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={RED}>OH</text>
    <text x="118" y="250" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>propan-2-ol (liên kết đơn C–OH)</text>

    <text x="242" y="182" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>+  CuO</text>
    <text x="252" y="206" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="#334155">(màu đen)</text>

    <text x="352" y="162" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="700" fill={RED}>t°</text>
    <line x1="306" y1="176" x2="394" y2="176" stroke={INK} strokeWidth="2.1" markerEnd="url(#cuo-ex-arr)" />

    {/* Propanone: CH3-C(=O)-CH3 */}
    <text x="444" y="182" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={EMERALD}>
      CH<tspan dy="4" fontSize="11.5">3</tspan>
    </text>
    <line x1="466" y1="176" x2="484" y2="176" stroke={EMERALD} strokeWidth="1.9" />
    <text x="498" y="182" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill={EMERALD}>C</text>
    <line x1="512" y1="176" x2="530" y2="176" stroke={EMERALD} strokeWidth="1.9" />
    <text x="552" y="182" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="700" fill={EMERALD}>
      CH<tspan dy="4" fontSize="11.5">3</tspan>
    </text>
    {/* DOUBLE vertical bond C=O */}
    <line x1="494" y1="188" x2="494" y2="207" stroke={EMERALD} strokeWidth="2.1" />
    <line x1="502" y1="188" x2="502" y2="207" stroke={EMERALD} strokeWidth="2.1" />
    <text x="498" y="226" textAnchor="middle" fontFamily={FONT} fontSize="16.5" fontWeight="800" fill={EMERALD}>O</text>
    <text x="498" y="250" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={EMERALD}>propanone / acetone (liên kết đôi C=O)</text>

    <text x="656" y="182" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" fill={INK}>
      +  <tspan fill="#B45309">Cu</tspan>  +  H<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>
    <text x="626" y="206" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill="#B45309">(màu đỏ)</text>
  </svg>
);

/**
 * 15. Phản ứng tạo phức đồng(II) xanh lam giữa ethylene glycol và Cu(OH)2 (PDF trang 9 / SGK trang 125)
 * Đúng bố trí SGK: top-left O(H)→Cu, bottom-right O(H)→Cu; bottom-left O–Cu, top-right O–Cu
 */
export const CopperEthyleneGlycolComplexSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 232"
    className="w-full max-w-[780px] h-auto mx-auto block"
    role="img"
    aria-label="Phương trình cấu tạo phản ứng giữa hai phân tử ethylene glycol và Cu(OH)2 tạo phức chất đồng(II) màu xanh lam đậm và hai phân tử nước"
  >
    <rect width="800" height="232" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="cu-rxn-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
      <marker id="coord-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,0.5 L6.5,3.5 L0,6.5 Z" fill={COPPER_BLUE} />
      </marker>
    </defs>

    {/* Left: 2 CH2(OH)-CH2(OH) */}
    <text x="24" y="112" fontFamily={FONT} fontSize="20" fontWeight="800" fill={INK}>2</text>

    <text x="72" y="82" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="72" y1="90" x2="72" y2="118" stroke={INK} strokeWidth="2" />
    <text x="72" y="138" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="11">2</tspan>
    </text>
    <line x1="92" y1="77" x2="112" y2="77" stroke={INK} strokeWidth="2" />
    <text x="132" y="82" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>OH</text>
    <line x1="92" y1="132" x2="112" y2="132" stroke={INK} strokeWidth="2" />
    <text x="132" y="138" textAnchor="middle" fontFamily={FONT} fontSize="15.5" fontWeight="700" fill={BLUE}>OH</text>

    <text x="174" y="112" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="700" fill={INK}>+</text>
    <text x="234" y="112" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={COPPER_BLUE}>
      Cu(OH)<tspan dy="4" fontSize="12">2</tspan>
    </text>

    <line x1="286" y1="106" x2="340" y2="106" stroke={INK} strokeWidth="2.2" markerEnd="url(#cu-rxn-arr)" />

    {/* Complex backdrop highlight */}
    <rect x="356" y="24" width="328" height="156" rx="14" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />

    {/* Left ring */}
    <text x="394" y="80" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan>
    </text>
    <line x1="394" y1="88" x2="394" y2="118" stroke={INK} strokeWidth="2" />
    <text x="394" y="138" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan>
    </text>

    {/* Top-left O with H above & coordinate arrow to Cu (matches SGK p.125) */}
    <line x1="414" y1="75" x2="440" y2="75" stroke={INK} strokeWidth="2" />
    <text x="454" y="81" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={COPPER_BLUE}>O</text>
    <line x1="460" y1="64" x2="472" y2="52" stroke={INK} strokeWidth="1.8" />
    <text x="480" y="49" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>H</text>
    <line x1="467" y1="82" x2="503" y2="99" stroke={COPPER_BLUE} strokeWidth="2.1" markerEnd="url(#coord-arr)" />

    {/* Bottom-left O covalent to Cu */}
    <line x1="414" y1="133" x2="440" y2="133" stroke={INK} strokeWidth="2" />
    <text x="454" y="139" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>O</text>
    <line x1="467" y1="130" x2="505" y2="112" stroke={INK} strokeWidth="2.1" />

    {/* Central Cu */}
    <text x="520" y="113" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="900" fill={COPPER_BLUE}>Cu</text>

    {/* Top-right O covalent to Cu */}
    <line x1="573" y1="82" x2="535" y2="100" stroke={INK} strokeWidth="2.1" />
    <text x="586" y="81" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={INK}>O</text>
    <line x1="598" y1="75" x2="626" y2="75" stroke={INK} strokeWidth="2" />

    {/* Bottom-right O with H below & coordinate arrow to Cu (matches SGK p.125) */}
    <line x1="573" y1="130" x2="537" y2="113" stroke={COPPER_BLUE} strokeWidth="2.1" markerEnd="url(#coord-arr)" />
    <text x="586" y="139" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill={COPPER_BLUE}>O</text>
    <line x1="578" y1="145" x2="566" y2="157" stroke={INK} strokeWidth="1.8" />
    <text x="556" y="169" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>H</text>
    <line x1="598" y1="133" x2="626" y2="133" stroke={INK} strokeWidth="2" />

    {/* Right ring */}
    <text x="646" y="80" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan>
    </text>
    <line x1="646" y1="88" x2="646" y2="118" stroke={INK} strokeWidth="2" />
    <text x="646" y="138" textAnchor="middle" fontFamily={FONT} fontSize="15" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan>
    </text>

    {/* + 2H2O */}
    <text x="742" y="112" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="700" fill={INK}>
      + 2H<tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>

    {/* Captions */}
    <text x="520" y="200" textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="800" fill={COPPER_BLUE}>
      Phức chất đồng(II)–ethylene glycol (dung dịch màu xanh lam đậm)
    </text>
    <text x="400" y="220" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB_INK}>
      Giữ nguyên biểu diễn cấu tạo phức chất SGK trang 125: nét liền O–Cu (cộng hóa trị) và mũi tên xanh O→Cu (cho–nhận).
    </text>
  </svg>
);

/**
 * 16. Hydrate hóa ethylene ĐÃ HIỆU CHỈNH (PDF trang 10)
 * CH2=CH2 + H2O —(H3PO4, t°)→ CH3–CH2–OH
 */
export const HydrationEthyleneCorrectedSvg: React.FC = () => (
  <svg
    viewBox="0 0 700 112"
    className="w-full max-w-[680px] h-auto mx-auto block"
    role="img"
    aria-label="Phương trình điều chế ethanol bằng phản ứng hydrate hóa ethylene: CH2=CH2 cộng H2O xúc tác H3PO4 đun nóng tạo CH3-CH2-OH"
  >
    <rect width="700" height="112" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="hyd-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    <text x="158" y="64" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="700" fill={INK}>
      CH<tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">=CH</tspan><tspan dy="4" fontSize="13">2</tspan>
      <tspan dy="-4">  +  </tspan><tspan fill={BLUE}>H</tspan><tspan dy="4" fontSize="13" fill={BLUE}>2</tspan><tspan dy="-4" fill={BLUE}>O</tspan>
    </text>
    <text x="116" y="94" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="600" fill={SUB_INK}>
      ethylene
    </text>

    <text x="358" y="42" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={RED}>
      H<tspan dy="3" fontSize="10">3</tspan><tspan dy="-3">PO</tspan><tspan dy="3" fontSize="10">4</tspan><tspan dy="-3">, t°</tspan>
    </text>
    <line x1="280" y1="58" x2="434" y2="58" stroke={INK} strokeWidth="2.2" markerEnd="url(#hyd-arr)" />

    <text x="562" y="64" textAnchor="middle" fontFamily={FONT} fontSize="19" fontWeight="800" fill={BLUE}>
      CH<tspan dy="4" fontSize="13">3</tspan><tspan dy="-4">–CH</tspan><tspan dy="4" fontSize="13">2</tspan><tspan dy="-4">–OH</tspan>
    </text>
    <text x="562" y="94" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={BLUE}>
      ethanol
    </text>
  </svg>
);

/**
 * 17. Sơ đồ điều chế ethanol bằng phương pháp sinh hóa (PDF trang 10)
 * Giữ hai phương trình, điều kiện enzyme trên mũi tên, chú thích tên chất dưới công thức
 */
export const EthanolFermentationSvg: React.FC = () => (
  <svg
    viewBox="0 0 740 206"
    className="w-full max-w-[720px] h-auto mx-auto block"
    role="img"
    aria-label="Hai phương trình điều chế ethanol bằng phương pháp sinh hóa: thủy phân tinh bột nhờ enzyme tạo glucose và lên men glucose nhờ enzyme tạo ethanol và khí CO2"
  >
    <rect width="740" height="206" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="ferm-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7.5,4 L0,7 Z" fill={INK} />
      </marker>
    </defs>

    {/* Step 1: Tinh bột -> glucose */}
    <rect x="16" y="14" width="708" height="82" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="176" y="54" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="700" fill={INK}>
      (C<tspan dy="4" fontSize="12">6</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="12">10</tspan>
      <tspan dy="-4">O</tspan><tspan dy="4" fontSize="12">5</tspan><tspan dy="-4">)</tspan><tspan dy="4" fontSize="12">n</tspan>
      <tspan dy="-4">  +  nH</tspan><tspan dy="4" fontSize="12">2</tspan><tspan dy="-4">O</tspan>
    </text>
    <text x="128" y="82" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      tinh bột
    </text>

    <text x="386" y="36" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={EMERALD}>
      enzyme
    </text>
    <line x1="322" y1="49" x2="446" y2="49" stroke={INK} strokeWidth="2.1" markerEnd="url(#ferm-arr)" />

    <text x="562" y="54" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={BLUE}>
      nC<tspan dy="4" fontSize="12">6</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="12">12</tspan>
      <tspan dy="-4">O</tspan><tspan dy="4" fontSize="12">6</tspan>
    </text>
    <text x="562" y="82" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={BLUE}>
      glucose
    </text>

    {/* Step 2: Glucose -> ethanol + CO2 */}
    <rect x="16" y="110" width="708" height="82" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />
    <text x="176" y="150" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="700" fill={INK}>
      C<tspan dy="4" fontSize="12">6</tspan><tspan dy="-4">H</tspan><tspan dy="4" fontSize="12">12</tspan>
      <tspan dy="-4">O</tspan><tspan dy="4" fontSize="12">6</tspan>
    </text>
    <text x="176" y="178" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={SUB_INK}>
      glucose
    </text>

    <text x="386" y="132" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={EMERALD}>
      enzyme
    </text>
    <line x1="322" y1="145" x2="446" y2="145" stroke={INK} strokeWidth="2.1" markerEnd="url(#ferm-arr)" />

    <text x="576" y="150" textAnchor="middle" fontFamily={FONT} fontSize="17.5" fontWeight="800" fill={INK}>
      <tspan fill={BLUE}>2C</tspan><tspan dy="4" fontSize="12" fill={BLUE}>2</tspan>
      <tspan dy="-4" fill={BLUE}>H</tspan><tspan dy="4" fontSize="12" fill={BLUE}>5</tspan>
      <tspan dy="-4" fill={BLUE}>OH</tspan>  +  2CO<tspan dy="4" fontSize="12">2</tspan>
    </text>
    <text x="530" y="178" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="700" fill={BLUE}>
      ethanol
    </text>
  </svg>
);

/**
 * 18. Sơ đồ 3 bước điều chế glycerol từ propylene (PDF trang 11 / SGK trang 127)
 * Dựng cấu tạo có nhóm Cl và OH gắn đúng carbon theo bố trí dọc của tài liệu;
 * Điều kiện nhiệt độ 450 °C đặt đúng trên mũi tên bước 1: Cl₂, 450 °C.
 */
export const GlycerolSynthesisSchemeSvg: React.FC = () => (
  <svg
    viewBox="0 0 860 175"
    className="w-full max-w-[840px] h-auto mx-auto block"
    role="img"
    aria-label="Sơ đồ chuyển hóa ba bước tổng hợp glycerol từ propylene qua các tác chất Cl2 ở 450 độ C, Cl2 cùng H2O và NaOH"
  >
    <rect width="860" height="175" fill="#FFFFFF" rx="12" />
    <defs>
      <marker id="gly-arr" markerWidth="7.5" markerHeight="7.5" refX="6.5" refY="3.5" orient="auto">
        <path d="M0,0.5 L7,3.5 L0,6.5 Z" fill={INK} />
      </marker>
    </defs>

    {/* 0. Propylene */}
    <text x="68" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">=CHCH</tspan><tspan dy="3" fontSize="10.5">3</tspan>
    </text>
    <text x="68" y="128" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="600" fill={SUB_INK}>
      propylene
    </text>

    {/* Arrow 1: Cl2, 450 °C */}
    <text x="166" y="50" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={RED}>
      Cl<tspan dy="2.5" fontSize="9">2</tspan><tspan dy="-2.5">, 450 °C</tspan>
    </text>
    <line x1="126" y1="66" x2="202" y2="66" stroke={INK} strokeWidth="2" markerEnd="url(#gly-arr)" />

    {/* 1. CH2=CH-CH2(Cl) */}
    <text x="272" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14.5" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10.5">2</tspan><tspan dy="-3">=CH–CH</tspan><tspan dy="3" fontSize="10.5">2</tspan>
    </text>
    <line x1="306" y1="79" x2="306" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="306" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={RED}>Cl</text>

    {/* Arrow 2: Cl2, H2O */}
    <text x="372" y="50" textAnchor="middle" fontFamily={FONT} fontSize="12" fontWeight="800" fill={BLUE}>
      Cl<tspan dy="2.5" fontSize="9">2</tspan><tspan dy="-2.5">, H</tspan><tspan dy="2.5" fontSize="9">2</tspan><tspan dy="-2.5">O</tspan>
    </text>
    <line x1="336" y1="66" x2="404" y2="66" stroke={INK} strokeWidth="2" markerEnd="url(#gly-arr)" />

    {/* 2. CH2(Cl)-CH(OH)-CH2(Cl) */}
    <text x="438" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="458" y1="66" x2="474" y2="66" stroke={INK} strokeWidth="1.8" />
    <text x="492" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>CH</text>
    <line x1="510" y1="66" x2="526" y2="66" stroke={INK} strokeWidth="1.8" />
    <text x="546" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="438" y1="79" x2="438" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="438" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={RED}>Cl</text>
    <line x1="492" y1="79" x2="492" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="492" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="546" y1="79" x2="546" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="546" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={RED}>Cl</text>

    {/* Arrow 3: NaOH */}
    <text x="614" y="50" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={EMERALD}>
      NaOH
    </text>
    <line x1="580" y1="66" x2="646" y2="66" stroke={INK} strokeWidth="2" markerEnd="url(#gly-arr)" />

    {/* 3. CH2(OH)-CH(OH)-CH2(OH) */}
    <text x="682" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="702" y1="66" x2="718" y2="66" stroke={INK} strokeWidth="1.8" />
    <text x="736" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>CH</text>
    <line x1="754" y1="66" x2="770" y2="66" stroke={INK} strokeWidth="1.8" />
    <text x="790" y="72" textAnchor="middle" fontFamily={FONT} fontSize="14" fontWeight="700" fill={INK}>
      CH<tspan dy="3" fontSize="10">2</tspan>
    </text>
    <line x1="682" y1="79" x2="682" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="682" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="736" y1="79" x2="736" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="736" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <line x1="790" y1="79" x2="790" y2="95" stroke={INK} strokeWidth="1.8" />
    <text x="790" y="110" textAnchor="middle" fontFamily={FONT} fontSize="13.5" fontWeight="800" fill={BLUE}>OH</text>
    <text x="736" y="132" textAnchor="middle" fontFamily={FONT} fontSize="12.5" fontWeight="800" fill={BLUE}>
      glycerol
    </text>

    {/* Footnote explicitly distinguishing transformation scheme vs balanced equation */}
    <text x="430" y="160" textAnchor="middle" fontFamily={FONT} fontSize="11.5" fontWeight="600" fill={SUB_INK}>
      Sơ đồ chuyển hóa ba bước (không phải phương trình hóa học đã cân bằng đầy đủ sản phẩm phụ).
    </text>
  </svg>
);
