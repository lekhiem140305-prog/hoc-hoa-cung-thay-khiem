import React from 'react';

/**
 * Sơ đồ so sánh trực quan Phenol (C6H5-OH) và Benzyl alcohol (C6H5-CH2-OH)
 * Giữ đúng hóa trị: vòng benzene 6 cạnh với 3 liên kết đôi xen kẽ, nhóm -OH gắn qua O (liên kết đơn C-O).
 */
export const PhenolVsBenzylAlcoholSvg: React.FC = () => {
  return (
    <svg
      viewBox="0 0 760 270"
      className="w-full min-w-[620px] h-auto select-none"
      role="img"
      aria-label="So sánh cấu tạo phenol (nhóm OH gắn trực tiếp với vòng benzene) và benzyl alcohol (nhóm OH gắn với nhóm CH2)"
    >
      {/* Left Card: Phenol */}
      <rect x="14" y="14" width="348" height="242" rx="18" fill="#F8FAFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="30" y="28" width="160" height="28" rx="8" fill="#DCFCE7" />
      <text x="110" y="47" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#166534" fontFamily="system-ui, sans-serif">
        ✓ THUỘC LOẠI PHENOL
      </text>

      {/* Phenol Benzene Ring (centered at x=122, y=145, R=44) */}
      <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Hexagon vertices: top(122,101), tr(160,123), br(160,167), bot(122,189), bl(84,167), tl(84,123) */}
        <polygon points="122,101 160,123 160,167 122,189 84,167 84,123" />
        {/* Alternating inner double bonds */}
        <line x1="122" y1="110" x2="152" y2="127" />
        <line x1="152" y1="163" x2="122" y2="180" />
        <line x1="92" y1="127" x2="92" y2="163" />
      </g>

      {/* Direct C-O single bond (highlighted) */}
      <line x1="160" y1="123" x2="212" y2="123" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
      {/* O-H group */}
      <text x="218" y="130" fontSize="22" fontWeight="800" fill="#DC2626" fontFamily="system-ui, sans-serif">
        OH
      </text>

      {/* Direct link callout arrow */}
      <path d="M 186 92 L 186 115" stroke="#2155FF" strokeWidth="2" markerEnd="url(#arrowBlue)" />
      <text x="242" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
        Gắn trực tiếp vào C vòng benzene
      </text>

      {/* Formula & Name */}
      <text x="188" y="218" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#0F172A" fontFamily="system-ui, sans-serif">
        Phenol (C₆H₅–OH)
      </text>
      <text x="188" y="239" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#475569" fontFamily="system-ui, sans-serif">
        Công thức phân tử: C₆H₆O
      </text>

      {/* Center VS Divider */}
      <circle cx="380" cy="135" r="19" fill="#E2E8F0" />
      <text x="380" y="140" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155" fontFamily="system-ui, sans-serif">
        VS
      </text>

      {/* Right Card: Benzyl alcohol */}
      <rect x="398" y="14" width="348" height="242" rx="18" fill="#FFFDF7" stroke="#FCD34D" strokeWidth="1.5" />
      <rect x="414" y="28" width="212" height="28" rx="8" fill="#FEF3C7" />
      <text x="520" y="47" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#92400E" fontFamily="system-ui, sans-serif">
        ✕ KHÔNG PHẢI PHENOL (ALCOHOL)
      </text>

      {/* Benzyl alcohol Benzene Ring (centered at x=478, y=145, R=44) */}
      <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polygon points="478,101 516,123 516,167 478,189 440,167 440,123" />
        <line x1="478" y1="110" x2="508" y2="127" />
        <line x1="508" y1="163" x2="478" y2="180" />
        <line x1="448" y1="127" x2="448" y2="163" />
      </g>

      {/* C(ring) - CH2 bond */}
      <line x1="516" y1="123" x2="554" y2="123" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

      {/* Highlighted -CH2- bridge box */}
      <rect x="556" y="103" width="60" height="38" rx="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
      <text x="586" y="129" textAnchor="middle" fontSize="18.5" fontWeight="800" fill="#92400E" fontFamily="system-ui, sans-serif">
        CH₂
      </text>

      {/* CH2 - OH single bond */}
      <line x1="616" y1="123" x2="646" y2="123" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" />
      <text x="652" y="130" fontSize="22" fontWeight="800" fill="#DC2626" fontFamily="system-ui, sans-serif">
        OH
      </text>

      {/* Bridge callout arrow */}
      <path d="M 586 86 L 586 100" stroke="#D97706" strokeWidth="2" markerEnd="url(#arrowAmber)" />
      <text x="606" y="79" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309" fontFamily="system-ui, sans-serif">
        Qua carbon no (–CH₂–)
      </text>

      {/* Formula & Name */}
      <text x="572" y="218" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#0F172A" fontFamily="system-ui, sans-serif">
        Benzyl alcohol (C₆H₅–CH₂–OH)
      </text>
      <text x="572" y="239" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#78350F" fontFamily="system-ui, sans-serif">
        Cùng CTPT C₇H₈O với các cresol nhưng khác loại
      </text>

      {/* Arrow markers */}
      <defs>
        <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="#2155FF" />
        </marker>
        <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="#D97706" />
        </marker>
      </defs>
    </svg>
  );
};

interface PhenolRingNumberingSvgProps {
  showNumbers: boolean;
}

/**
 * Sơ đồ tương tác đánh số nguyên tử carbon vòng benzene của phenol và các vị trí phản ứng ưu tiên
 * - Đỏ (#DC2626): Nhóm -OH (gắn ở C1)
 * - Xanh dương (#2155FF): Vị trí ưu tiên thế trên vòng thơm: 2, 6 (ortho) và 4 (para)
 * - Cam (#EA580C): Nguyên tử H tham gia phản ứng thế (H của -OH và H ở các vị trí 2, 4, 6)
 */
export const PhenolRingNumberingSvg: React.FC<PhenolRingNumberingSvgProps> = ({ showNumbers }) => {
  // Hexagon centered at (240, 210), R = 76
  // C1 (top): (240, 134)
  // C2 (top-right): (305.8, 172)
  // C3 (bottom-right): (305.8, 248)
  // C4 (bottom): (240, 286)
  // C5 (bottom-left): (174.2, 248)
  // C6 (top-left): (174.2, 172)

  return (
    <svg
      viewBox="0 0 760 365"
      className="w-full min-w-[600px] h-auto select-none"
      role="img"
      aria-label="Sơ đồ đánh số vòng benzene của phenol, vị trí nhóm OH (C1), các vị trí ưu tiên thế ortho (2, 6) và para (4)"
    >
      {/* Background panel */}
      <rect x="10" y="10" width="740" height="345" rx="18" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />

      {/* Subtle highlight circles for activated positions 2, 4, 6 */}
      <circle cx="305.8" cy="172" r="18" fill="#DBEAFE" stroke="#2155FF" strokeWidth="1.8" strokeDasharray="4 3" />
      <circle cx="240" cy="286" r="18" fill="#DBEAFE" stroke="#2155FF" strokeWidth="1.8" strokeDasharray="4 3" />
      <circle cx="174.2" cy="172" r="18" fill="#DBEAFE" stroke="#2155FF" strokeWidth="1.8" strokeDasharray="4 3" />

      {/* Subtle highlight for C1 */}
      <circle cx="240" cy="134" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.6" />

      {/* Benzene ring */}
      <g stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polygon points="240,134 305.8,172 305.8,248 240,286 174.2,248 174.2,172" />
        {/* Inner alternating double bonds */}
        <line x1="240" y1="147" x2="294.5" y2="178.5" />
        <line x1="294.5" y1="241.5" x2="240" y2="273" />
        <line x1="185.5" y1="178.5" x2="185.5" y2="241.5" />
      </g>

      {/* C1 - O - H bond */}
      <line x1="240" y1="134" x2="240" y2="85" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
      <text x="240" y="76" textAnchor="middle" fontSize="24" fontWeight="900" fill="#DC2626" fontFamily="system-ui, sans-serif">
        O
      </text>
      {/* Lone pair dots on O */}
      <circle cx="222" cy="61" r="2.3" fill="#DC2626" />
      <circle cx="222" cy="70" r="2.3" fill="#DC2626" />

      {/* O - H bond */}
      <line x1="254" y1="64" x2="292" y2="48" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
      <circle cx="305" cy="43" r="16" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.8" />
      <text x="305" y="49.5" textAnchor="middle" fontSize="20" fontWeight="900" fill="#EA580C" fontFamily="system-ui, sans-serif">
        H
      </text>

      {/* Reactive ring H atoms at 2, 4, 6 */}
      {/* H at C2 (ortho) */}
      <line x1="305.8" y1="172" x2="345" y2="152" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="357" cy="146" r="13.5" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.6" />
      <text x="357" y="151.5" textAnchor="middle" fontSize="16" fontWeight="900" fill="#EA580C" fontFamily="system-ui, sans-serif">
        H
      </text>

      {/* H at C6 (ortho) */}
      <line x1="174.2" y1="172" x2="135" y2="152" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="123" cy="146" r="13.5" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.6" />
      <text x="123" y="151.5" textAnchor="middle" fontSize="16" fontWeight="900" fill="#EA580C" fontFamily="system-ui, sans-serif">
        H
      </text>

      {/* H at C4 (para) */}
      <line x1="240" y1="286" x2="240" y2="318" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="240" cy="331" r="13.5" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.6" />
      <text x="240" y="336.5" textAnchor="middle" fontSize="16" fontWeight="900" fill="#EA580C" fontFamily="system-ui, sans-serif">
        H
      </text>

      {/* Position Labels (ortho / para) */}
      <text x="64" y="149" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
        ortho (o)
      </text>
      <text x="415" y="149" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
        ortho (o)
      </text>
      <text x="303" y="336" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
        para (p)
      </text>

      {/* Toggleable Carbon Numbers 1..6 */}
      {showNumbers && (
        <g fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="12.5">
          {/* C1 */}
          <circle cx="240" cy="134" r="11" fill="#DC2626" />
          <text x="240" y="138.5" textAnchor="middle" fill="#FFFFFF">1</text>

          {/* C2 */}
          <circle cx="305.8" cy="172" r="11" fill="#2155FF" />
          <text x="305.8" y="176.5" textAnchor="middle" fill="#FFFFFF">2</text>

          {/* C3 */}
          <circle cx="305.8" cy="248" r="10" fill="#64748B" />
          <text x="305.8" y="252.5" textAnchor="middle" fill="#FFFFFF">3</text>

          {/* C4 */}
          <circle cx="240" cy="286" r="11" fill="#2155FF" />
          <text x="240" y="290.5" textAnchor="middle" fill="#FFFFFF">4</text>

          {/* C5 */}
          <circle cx="174.2" cy="248" r="10" fill="#64748B" />
          <text x="174.2" y="252.5" textAnchor="middle" fill="#FFFFFF">5</text>

          {/* C6 */}
          <circle cx="174.2" cy="172" r="11" fill="#2155FF" />
          <text x="174.2" y="176.5" textAnchor="middle" fill="#FFFFFF">6</text>
        </g>
      )}

      {/* Right Explanatory Callout Panel */}
      <rect x="466" y="32" width="266" height="126" rx="14" fill="#FEF2F2" stroke="#FECACA" strokeWidth="1.4" />
      <text x="482" y="57" fontSize="13.5" fontWeight="800" fill="#B91C1C" fontFamily="system-ui, sans-serif">
        1. Trung tâm nhóm –OH (tại C1)
      </text>
      <text x="482" y="80" fontSize="12.5" fontWeight="500" fill="#334155" fontFamily="system-ui, sans-serif">
        • Vòng benzene làm liên kết O–H
      </text>
      <text x="492" y="98" fontSize="12.5" fontWeight="500" fill="#334155" fontFamily="system-ui, sans-serif">
        phân cực mạnh hơn alcohol.
      </text>
      <text x="482" y="121" fontSize="12.5" fontWeight="700" fill="#C2410C" fontFamily="system-ui, sans-serif">
        → Dễ thế nguyên tử H (tính acid yếu).
      </text>
      <text x="482" y="141" fontSize="12" fontWeight="600" fill="#64748B" fontFamily="system-ui, sans-serif">
        Tác chất: Na, dd NaOH, dd Na₂CO₃.
      </text>

      {/* Connector arrow 1 */}
      <path d="M 332 46 Q 402 46 460 72" fill="none" stroke="#DC2626" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#arrowRed)" />

      {/* Second Callout Box */}
      <rect x="466" y="182" width="266" height="148" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.4" />
      <text x="482" y="207" fontSize="13.5" fontWeight="800" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
        2. Vòng thơm (vị trí 2, 4, 6)
      </text>
      <text x="482" y="230" fontSize="12.5" fontWeight="500" fill="#334155" fontFamily="system-ui, sans-serif">
        • Nhóm –OH hoạt hóa vòng benzene,
      </text>
      <text x="492" y="248" fontSize="12.5" fontWeight="500" fill="#334155" fontFamily="system-ui, sans-serif">
        ưu tiên vị trí ortho (2, 6) và para (4).
      </text>
      <text x="482" y="272" fontSize="12.5" fontWeight="700" fill="#1D4ED8" fontFamily="system-ui, sans-serif">
        → Thế H trên vòng dễ hơn benzene.
      </text>
      <text x="482" y="294" fontSize="12" fontWeight="600" fill="#64748B" fontFamily="system-ui, sans-serif">
        Tác chất: nước Br₂; HNO₃ đặc/H₂SO₄ đặc.
      </text>
      <text x="482" y="314" fontSize="11.5" fontWeight="700" fill="#475569" fontFamily="system-ui, sans-serif">
        (Vị trí 3, 5 là meta – ít ưu tiên hơn)
      </text>

      {/* Connector arrow 2 */}
      <path d="M 380 184 Q 422 212 460 228" fill="none" stroke="#2155FF" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#arrowBlue2)" />

      <defs>
        <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="#DC2626" />
        </marker>
        <marker id="arrowBlue2" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="#2155FF" />
        </marker>
      </defs>
    </svg>
  );
};
