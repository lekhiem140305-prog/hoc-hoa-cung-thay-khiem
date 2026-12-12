import React from 'react';
import { ChemEquationBlock } from './ChemFormula';
import { CopperEthyleneGlycolComplexSvg } from './AlcoholChemDiagrams';

/**
 * Phương trình cấu tạo thủy phân bromoethane (HĐ 1):
 * Nhấn mạnh nguyên tử Br bị thay thế (màu cam) và nhóm -OH thay vào (màu đỏ), điều kiện t° trên mũi tên.
 */
export const BromoethaneHydrolysisEqSvg: React.FC = () => (
  <div className="space-y-2.5">
    <div className="rounded-2xl border border-[#C7D8FF] bg-[#F5F8FF] px-4 py-3.5 sm:px-5 sm:py-4 space-y-2">
      <div className="text-xs font-bold text-[#172B4D]/80">
        1. Phản ứng thủy phân bromoethane trong dung dịch kiềm (NaOH dạng dung dịch nước):
      </div>
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 740 86"
          className="w-full min-w-[580px] max-w-[740px] h-auto mx-auto select-none"
          role="img"
          aria-label="CH3-CH2-Br cộng dung dịch NaOH đun nóng tạo thành CH3-CH2-OH cộng NaBr"
        >
          {/* CH3-CH2-Br */}
          <text x="16" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            CH
          </text>
          <text x="45" y="60" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            3
          </text>
          <text x="55" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            –CH
          </text>
          <text x="98" y="60" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            2
          </text>
          <text x="108" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            –
          </text>
          {/* Highlighted Br */}
          <rect x="122" y="29" width="38" height="34" rx="8" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.5" />
          <text x="141" y="53" textAnchor="middle" fontSize="20" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
            Br
          </text>

          {/* + NaOH (dd) */}
          <text x="174" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            + Na
          </text>
          <rect x="223" y="29" width="44" height="34" rx="8" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.5" />
          <text x="245" y="53" textAnchor="middle" fontSize="20" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
            OH
          </text>
          <text x="272" y="54" fontSize="14" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            (dd)
          </text>

          {/* Arrow with t° above */}
          <text x="355" y="34" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
            t°
          </text>
          <line x1="312" y1="47" x2="394" y2="47" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="392,41 404,47 392,53" fill="#0F172A" />

          {/* CH3-CH2-OH */}
          <text x="418" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            CH
          </text>
          <text x="447" y="60" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            3
          </text>
          <text x="457" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            –CH
          </text>
          <text x="500" y="60" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            2
          </text>
          <text x="510" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            –
          </text>
          <rect x="524" y="29" width="44" height="34" rx="8" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.5" />
          <text x="546" y="53" textAnchor="middle" fontSize="20" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
            OH
          </text>

          {/* + NaBr */}
          <text x="580" y="54" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            + Na
          </text>
          <rect x="630" y="29" width="38" height="34" rx="8" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.5" />
          <text x="649" y="53" textAnchor="middle" fontSize="20" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
            Br
          </text>

          {/* Names underneath */}
          <text x="86" y="78" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            bromoethane
          </text>
          <text x="492" y="78" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            ethanol
          </text>
        </svg>
      </div>
      {/* Color + text legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-700 pt-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#EA580C] inline-block" />
          <span>Màu cam: Nguyên tử Br bị thay thế</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#DC2626] inline-block" />
          <span>Màu đỏ: Nhóm –OH thay vào</span>
        </span>
      </div>
    </div>

    <ChemEquationBlock
      label="2. Phản ứng nhận biết ion bromide (sau khi đã trung hòa NaOH dư bằng HNO₃):"
      tex="\mathrm{NaBr} + \mathrm{AgNO_3} \longrightarrow \mathrm{AgBr}\downarrow + \mathrm{NaNO_3}"
      caption="AgBr là kết tủa màu vàng nhạt."
      tone="default"
    />
  </div>
);

/**
 * Helper: vẽ vòng benzene tâm (cx, cy), bán kính R=32 (đỉnh C1 ở trên cùng)
 */
const BenzeneHexagon: React.FC<{ cx: number; cy: number; highlight246?: boolean }> = ({
  cx,
  cy,
  highlight246 = false,
}) => {
  const r = 32;
  const dx = r * 0.866; // ~27.7
  const dy = r * 0.5;   // 16
  // Vertices: C1(top), C2(tr), C3(br), C4(bot), C5(bl), C6(tl)
  const pts = [
    [cx, cy - r],
    [cx + dx, cy - dy],
    [cx + dx, cy + dy],
    [cx, cy + r],
    [cx - dx, cy + dy],
    [cx - dx, cy - dy],
  ];
  const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  return (
    <g>
      {highlight246 && (
        <>
          <circle cx={pts[1][0]} cy={pts[1][1]} r="7.5" fill="#DBEAFE" stroke="#2155FF" strokeWidth="1.5" />
          <circle cx={pts[3][0]} cy={pts[3][1]} r="7.5" fill="#DBEAFE" stroke="#2155FF" strokeWidth="1.5" />
          <circle cx={pts[5][0]} cy={pts[5][1]} r="7.5" fill="#DBEAFE" stroke="#2155FF" strokeWidth="1.5" />
        </>
      )}
      <polygon
        points={poly}
        fill="none"
        stroke="#0F172A"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {/* Alternating inner double bonds */}
      <line x1={cx} y1={cy - r + 7} x2={cx + dx - 6} y2={cy - dy + 3.5} stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
      <line x1={cx + dx - 6} y1={cy + dy - 3.5} x2={cx} y2={cy + r - 7} stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
      <line x1={cx - dx + 6} y1={cy - dy + 3.5} x2={cx - dx + 6} y2={cy + dy - 3.5} stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
    </g>
  );
};

/**
 * HĐ 4 — Phương trình cấu tạo vòng benzene: Phenol + NaOH và Phenol + Na2CO3 (mũi tên thuận nghịch ⇌)
 */
export const PhenolBaseEquationsSvg: React.FC = () => (
  <div className="space-y-3">
    {/* Nhánh A: Phenol + NaOH */}
    <div className="rounded-2xl border border-[#C7D8FF] bg-white px-4 py-3.5 sm:px-5 space-y-2">
      <div className="text-xs font-extrabold text-[#1E3A8A]">
        Nhánh A — Phenol tác dụng với dung dịch NaOH:
      </div>
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 640 132"
          className="w-full min-w-[500px] max-w-[640px] h-auto mx-auto select-none"
          role="img"
          aria-label="Phương trình cấu tạo vòng benzene: phenol cộng NaOH tạo thành sodium phenolate cộng H2O"
        >
          {/* Phenol */}
          <BenzeneHexagon cx={76} cy={78} />
          <line x1="76" y1="46" x2="76" y2="29" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <text x="76" y="23" textAnchor="middle" fontSize="18" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
            OH
          </text>
          <text x="76" y="125" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            phenol
          </text>

          {/* + NaOH */}
          <text x="155" y="84" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            + NaOH
          </text>

          {/* One-way arrow */}
          <line x1="215" y1="77" x2="292" y2="77" stroke="#0F172A" strokeWidth="2.3" strokeLinecap="round" />
          <polygon points="290,71 302,77 290,83" fill="#0F172A" />

          {/* Sodium phenolate */}
          <BenzeneHexagon cx={366} cy={78} />
          <line x1="366" y1="46" x2="366" y2="29" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <text x="366" y="23" textAnchor="middle" fontSize="18" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
            ONa
          </text>
          <text x="366" y="125" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            sodium phenolate (tan)
          </text>

          {/* + H2O */}
          <text x="454" y="84" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            + H
          </text>
          <text x="488" y="90" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            2
          </text>
          <text x="498" y="84" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            O
          </text>
        </svg>
      </div>
    </div>

    {/* Nhánh B: Phenol + Na2CO3 (mũi tên thuận nghịch ⇌) */}
    <div className="rounded-2xl border border-amber-200 bg-white px-4 py-3.5 sm:px-5 space-y-2">
      <div className="text-xs font-extrabold text-amber-900">
        Nhánh B — Phenol tác dụng với dung dịch Na₂CO₃ (phản ứng thuận nghịch, tạo NaHCO₃):
      </div>
      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 680 132"
          className="w-full min-w-[520px] max-w-[680px] h-auto mx-auto select-none"
          role="img"
          aria-label="Phương trình cấu tạo vòng benzene: phenol cộng Na2CO3 thuận nghịch tạo thành sodium phenolate cộng NaHCO3"
        >
          {/* Phenol */}
          <BenzeneHexagon cx={76} cy={78} />
          <line x1="76" y1="46" x2="76" y2="29" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <text x="76" y="23" textAnchor="middle" fontSize="18" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
            OH
          </text>
          <text x="76" y="125" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            phenol
          </text>

          {/* + Na2CO3 */}
          <text x="122" y="84" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            + Na
          </text>
          <text x="168" y="90" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            2
          </text>
          <text x="178" y="84" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            CO
          </text>
          <text x="208" y="90" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            3
          </text>

          {/* Equilibrium double harpoon ⇌ */}
          <g stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" fill="none">
            <line x1="234" y1="73" x2="314" y2="73" />
            <polyline points="303,67 314,73" />
            <line x1="234" y1="81" x2="314" y2="81" />
            <polyline points="245,87 234,81" />
          </g>

          {/* Sodium phenolate */}
          <BenzeneHexagon cx={380} cy={78} />
          <line x1="380" y1="46" x2="380" y2="29" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <text x="380" y="23" textAnchor="middle" fontSize="18" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
            ONa
          </text>
          <text x="380" y="125" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
            sodium phenolate (tan)
          </text>

          {/* + NaHCO3 */}
          <text x="454" y="84" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            + NaHCO
          </text>
          <text x="545" y="90" fontSize="14" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
            3
          </text>
          <text x="515" y="125" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309" fontFamily="system-ui, sans-serif">
            (Không tạo khí CO₂)
          </text>
        </svg>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-700">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#DC2626] inline-block" />
          <span>Màu đỏ: Nhóm –OH bị thế H tạo nhóm –ONa</span>
        </span>
      </div>
    </div>
  </div>
);

/**
 * HĐ 5 — Phương trình cấu tạo vòng benzene: Phenol + 3Br2 -> 2,4,6-tribromophenol↓ + 3HBr
 * Không ghi xúc tác FeBr3 hay t°. Có đánh dấu màu + chữ: -OH (đỏ, vị trí 1), vị trí 2,4,6 (xanh dương), Br thế vào (cam).
 */
export const PhenolBrominationEqSvg: React.FC = () => (
  <div className="rounded-2xl border border-[#C7D8FF] bg-white px-4 py-4 sm:px-5 space-y-3">
    <div className="overflow-x-auto pb-1">
      <svg
        viewBox="0 0 720 190"
        className="w-full min-w-[560px] max-w-[720px] h-auto mx-auto select-none"
        role="img"
        aria-label="Phương trình cấu tạo: phenol cộng 3Br2 tạo thành 2,4,6-tribromophenol kết tủa trắng và 3HBr"
      >
        {/* Phenol reactant */}
        <BenzeneHexagon cx={80} cy={88} />
        <line x1="80" y1="56" x2="80" y2="36" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        <text x="80" y="30" textAnchor="middle" fontSize="19" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
          OH
        </text>
        <text x="80" y="146" textAnchor="middle" fontSize="13" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
          phenol
        </text>

        {/* + 3Br2 */}
        <text x="150" y="94" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          + 3
        </text>
        <text x="180" y="94" fontSize="20" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
          Br
        </text>
        <text x="203" y="100" fontSize="14" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
          2
        </text>

        {/* Arrow (no catalyst, no heat!) */}
        <line x1="236" y1="88" x2="322" y2="88" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="320,82 332,88 320,94" fill="#0F172A" />

        {/* 2,4,6-tribromophenol product */}
        <BenzeneHexagon cx={434} cy={88} highlight246={true} />
        {/* C1 - OH */}
        <line x1="434" y1="56" x2="434" y2="36" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        <text x="434" y="30" textAnchor="middle" fontSize="19" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
          OH
        </text>
        <text x="454" y="53" fontSize="11.5" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
          1
        </text>

        {/* C2 (top-right) - Br */}
        <line x1="461.7" y1="72" x2="484" y2="59" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <text x="488" y="61" fontSize="18.5" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
          Br
        </text>
        <text x="472" y="83" fontSize="11.5" fontWeight="900" fill="#2155FF" fontFamily="system-ui, sans-serif">
          2
        </text>

        {/* C6 (top-left) - Br */}
        <line x1="406.3" y1="72" x2="384" y2="59" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <text x="360" y="61" fontSize="18.5" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
          Br
        </text>
        <text x="387" y="83" fontSize="11.5" fontWeight="900" fill="#2155FF" fontFamily="system-ui, sans-serif">
          6
        </text>

        {/* C4 (bottom) - Br */}
        <line x1="434" y1="120" x2="434" y2="140" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <text x="434" y="157" textAnchor="middle" fontSize="18.5" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
          Br
        </text>
        <text x="448" y="131" fontSize="11.5" fontWeight="900" fill="#2155FF" fontFamily="system-ui, sans-serif">
          4
        </text>

        {/* Down arrow precipitate symbol + label underneath */}
        <text x="434" y="180" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0F172A" fontFamily="system-ui, sans-serif">
          2,4,6-tribromophenol — kết tủa trắng
        </text>

        {/* + 3HBr */}
        <text x="562" y="94" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          + 3H
        </text>
        <text x="610" y="94" fontSize="20" fontWeight="900" fill="#C2410C" fontFamily="system-ui, sans-serif">
          Br
        </text>
      </svg>
    </div>

    {/* Color + Text Legend */}
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-1 text-xs font-semibold text-slate-700 border-t border-slate-100">
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-[#DC2626] inline-block" />
        <span>Đỏ: Nhóm –OH ở vị trí số 1</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-[#2155FF] inline-block" />
        <span>Xanh dương: Vị trí 2, 4, 6 trên vòng benzene</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-[#EA580C] inline-block" />
        <span>Cam: Ba nguyên tử Br thế vào vòng</span>
      </span>
    </div>
  </div>
);

/**
 * HĐ 6 — Phương trình cấu tạo vòng benzene: Phenol + 3HNO3 đặc —(H2SO4 đặc, t°)→ 2,4,6-trinitrophenol + 3H2O
 * Nhóm -NO2 liên kết qua nguyên tử N (O2N- bên trái, -NO2 bên phải và dưới).
 */
export const PhenolNitrationEqSvg: React.FC = () => (
  <div className="rounded-2xl border border-[#C7D8FF] bg-white px-4 py-4 sm:px-5 space-y-3">
    <div className="overflow-x-auto pb-1">
      <svg
        viewBox="0 0 760 198"
        className="w-full min-w-[600px] max-w-[760px] h-auto mx-auto select-none"
        role="img"
        aria-label="Phương trình cấu tạo: phenol cộng 3HNO3 đặc với xúc tác H2SO4 đặc, đun nóng tạo thành 2,4,6-trinitrophenol (picric acid) và 3H2O"
      >
        {/* Phenol reactant */}
        <BenzeneHexagon cx={66} cy={92} />
        <line x1="66" y1="60" x2="66" y2="40" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        <text x="66" y="34" textAnchor="middle" fontSize="19" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
          OH
        </text>
        <text x="66" y="150" textAnchor="middle" fontSize="13" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
          phenol
        </text>

        {/* + 3HNO3 đặc */}
        <text x="114" y="98" fontSize="19" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          + 3HNO
        </text>
        <text x="187" y="104" fontSize="13.5" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          3
        </text>
        <text x="198" y="98" fontSize="14.5" fontWeight="700" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          (đặc)
        </text>

        {/* Arrow with H2SO4 đặc, t° above */}
        <text x="315" y="76" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          H₂SO₄ đặc, t°
        </text>
        <line x1="248" y1="92" x2="374" y2="92" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="372,86 384,92 372,98" fill="#0F172A" />

        {/* 2,4,6-trinitrophenol (picric acid) product */}
        <BenzeneHexagon cx={484} cy={92} highlight246={true} />
        {/* C1 - OH */}
        <line x1="484" y1="60" x2="484" y2="40" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        <text x="484" y="34" textAnchor="middle" fontSize="19" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
          OH
        </text>
        <text x="504" y="57" fontSize="11.5" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
          1
        </text>

        {/* C2 (top-right) - NO2 (bonded via N) */}
        <line x1="511.7" y1="76" x2="533" y2="63" stroke="#2155FF" strokeWidth="2.3" strokeLinecap="round" />
        <text x="537" y="65" fontSize="17" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          NO
        </text>
        <text x="564" y="71" fontSize="12.5" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          2
        </text>
        <text x="522" y="88" fontSize="11.5" fontWeight="900" fill="#2155FF" fontFamily="system-ui, sans-serif">
          2
        </text>

        {/* C6 (top-left) - O2N (bonded via N!) */}
        <line x1="456.3" y1="76" x2="435" y2="63" stroke="#2155FF" strokeWidth="2.3" strokeLinecap="round" />
        <text x="396" y="65" fontSize="17" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          O
        </text>
        <text x="410" y="71" fontSize="12.5" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          2
        </text>
        <text x="419" y="65" fontSize="17" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          N
        </text>
        <text x="437" y="88" fontSize="11.5" fontWeight="900" fill="#2155FF" fontFamily="system-ui, sans-serif">
          6
        </text>

        {/* C4 (bottom) - NO2 (bonded via N) */}
        <line x1="484" y1="124" x2="484" y2="143" stroke="#2155FF" strokeWidth="2.3" strokeLinecap="round" />
        <text x="481" y="160" textAnchor="middle" fontSize="17" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          NO
        </text>
        <text x="498" y="166" fontSize="12.5" fontWeight="900" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
          2
        </text>
        <text x="498" y="135" fontSize="11.5" fontWeight="900" fill="#2155FF" fontFamily="system-ui, sans-serif">
          4
        </text>

        {/* Product name */}
        <text x="484" y="186" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#0F172A" fontFamily="system-ui, sans-serif">
          2,4,6-trinitrophenol (picric acid) — tinh thể màu vàng
        </text>

        {/* + 3H2O */}
        <text x="614" y="98" fontSize="19" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          + 3H
        </text>
        <text x="659" y="104" fontSize="13.5" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          2
        </text>
        <text x="668" y="98" fontSize="19" fontWeight="700" fill="#0F172A" fontFamily="system-ui, sans-serif">
          O
        </text>
      </svg>
    </div>

    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-1 text-xs font-semibold text-slate-700 border-t border-slate-100">
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-[#DC2626] inline-block" />
        <span>Đỏ: Nhóm –OH ở vị trí số 1</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-xs bg-[#2155FF] inline-block" />
        <span>Xanh dương: Vị trí 2, 4, 6 và nhóm –NO₂ liên kết qua nguyên tử N</span>
      </span>
    </div>
  </div>
);

/**
 * Render khối phương trình chuẩn theo từng hoạt động Chương 5
 */
export const Chapter5ActivityEquations: React.FC<{ activityId: string }> = ({ activityId }) => {
  switch (activityId) {
    case 'ch5-exp-1':
      return <BromoethaneHydrolysisEqSvg />;
    case 'ch5-exp-2':
      return (
        <ChemEquationBlock
          label="Phương trình phản ứng cháy của ethanol:"
          tex="\mathrm{CH_3\text{–}CH_2\text{–}OH} + 3\mathrm{O_2} \xrightarrow{t^\circ} 2\mathrm{CO_2} + 3\mathrm{H_2O}"
          caption="Phản ứng tỏa nhiệt; đặt điều kiện t° trên mũi tên."
          tone="highlight"
        />
      );
    case 'ch5-exp-3':
      return (
        <div className="space-y-3">
          <ChemEquationBlock
            label="Phương trình tạo kết tủa copper(II) hydroxide:"
            tex="\mathrm{CuSO_4} + 2\mathrm{NaOH} \longrightarrow \mathrm{Cu(OH)_2}\downarrow + \mathrm{Na_2SO_4}"
            caption="Cu(OH)₂ là kết tủa màu xanh."
            tone="highlight"
          />

          {/* Mục kiến thức liên hệ tách biệt hoàn toàn theo yêu cầu đặc biệt */}
          <div className="rounded-2xl border border-indigo-200/90 bg-indigo-50/50 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-indigo-950">
              Kiến thức liên hệ (phần lý thuyết SGK trang 125 — minh họa bằng ethylene glycol):
            </div>
            <p className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed">
              Trong phần lý thuyết, SGK minh họa cấu tạo phức xanh lam đậm của <strong>ethylene glycol</strong> (không
              phải glycerol) với <strong className="text-slate-900">Cu(OH)₂</strong> như sơ đồ dưới đây. Glycerol cũng
              có các nhóm –OH liền kề nên có phản ứng tương tự tạo phức tan màu xanh lam đậm:
            </p>
            <div className="rounded-xl bg-white border border-indigo-100 p-3 overflow-x-auto">
              <CopperEthyleneGlycolComplexSvg />
            </div>
            <p className="text-[11.5px] text-indigo-900 font-semibold text-center">
              Sơ đồ minh họa phương trình cấu tạo của ethylene glycol với Cu(OH)₂ (SGK Hóa học 11 KNTT, trang 125).
            </p>
          </div>
        </div>
      );
    case 'ch5-exp-4':
      return <PhenolBaseEquationsSvg />;
    case 'ch5-exp-5':
      return <PhenolBrominationEqSvg />;
    case 'ch5-exp-6':
      return <PhenolNitrationEqSvg />;
    default:
      return null;
  }
};
