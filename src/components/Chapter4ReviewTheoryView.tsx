import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Maximize2,
  X,
} from 'lucide-react';
import { HexRing } from './AreneChemDiagrams';
import { ChemFormula } from './ChemFormula';

interface Chapter4ReviewTheoryViewProps {
  userId?: string;
  onOpenExperimentsTab?: () => void;
}

type HydrocarbonFilter = 'all' | 'alkane' | 'alkene' | 'alkyne' | 'arene';

interface TocItem {
  id: string;
  label: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'l18-sec-1', label: 'I. Hệ thống hoá kiến thức 4 họ Hydrocarbon' },
  { id: 'l18-sec-2', label: 'II. Hệ thống hoá phương pháp điều chế' },
  { id: 'l18-sec-3', label: 'III. Tóm lược so sánh & ôn tập nhanh' },
];

const HYDROCARBON_COLUMNS: {
  id: Exclude<HydrocarbonFilter, 'all'>;
  name: string;
  generalFormula: string;
  condition: string;
  formulaPrefix?: string;
  structurePoints: string[];
  hasBenzeneRing?: boolean;
  chemicalPoints: string[];
  applicationPoints: string[];
}[] = [
  {
    id: 'alkane',
    name: 'Alkane',
    generalFormula: 'CₙH₂ₙ₊₂',
    condition: '(n ≥ 1)',
    structurePoints: ['Mạch hở, chỉ có liên kết đơn', 'Có đồng phân mạch carbon'],
    chemicalPoints: [
      'Phản ứng thế halogen',
      'Phản ứng cracking',
      'Phản ứng reforming',
      'Phản ứng oxi hoá',
    ],
    applicationPoints: [
      'Nhiên liệu: xăng, diesel, nhiên liệu phản lực',
      'Nguyên liệu: vaseline, nến, sáp, sản xuất hoá chất',
    ],
  },
  {
    id: 'alkene',
    name: 'Alkene',
    generalFormula: 'CₙH₂ₙ',
    condition: '(n ≥ 2)',
    structurePoints: [
      'Mạch hở, có 1 liên kết đôi',
      'Có đồng phân: mạch carbon, vị trí liên kết đôi, đồng phân hình học',
    ],
    chemicalPoints: [
      'Phản ứng cộng (H₂, Br₂, HX, H₂O)',
      'Phản ứng trùng hợp',
      'Phản ứng oxi hoá',
    ],
    applicationPoints: [
      'Tổng hợp polymer',
      'Ethylene: kích thích quả mau chín',
      'Nguyên liệu sản xuất hoá chất',
    ],
  },
  {
    id: 'alkyne',
    name: 'Alkyne',
    generalFormula: 'CₙH₂ₙ₋₂',
    condition: '(n ≥ 2)',
    structurePoints: [
      'Mạch hở, có 1 liên kết ba',
      'Có đồng phân: mạch carbon, vị trí liên kết ba',
    ],
    chemicalPoints: [
      'Phản ứng cộng (H₂, Br₂, HX, H₂O)',
      'Phản ứng alk-1-yne với AgNO₃/NH₃',
      'Phản ứng oxi hoá',
    ],
    applicationPoints: ['Đèn xì oxygen – acetylene', 'Nguyên liệu sản xuất hoá chất'],
  },
  {
    id: 'arene',
    name: 'Arene',
    formulaPrefix: 'Đồng đẳng của benzene',
    generalFormula: 'CₙH₂ₙ₋₆',
    condition: '(n ≥ 6)',
    structurePoints: [
      'Có vòng benzene:',
      'Có đồng phân mạch carbon của alkyl, vị trí các nhóm alkyl,...',
    ],
    hasBenzeneRing: true,
    chemicalPoints: [
      'Phản ứng thế (halogen hoá, nitro hoá)',
      'Phản ứng cộng (Cl₂, H₂)',
      'Phản ứng oxi hoá',
    ],
    applicationPoints: [
      'Tổng hợp polymer',
      'Toluene: sản xuất thuốc nổ',
      'Nguyên liệu sản xuất hoá chất',
    ],
  },
];

const BenzeneMiniSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 110 92"
    className={className}
    role="img"
    aria-label="Cấu tạo vòng benzene gồm 6 nguyên tử carbon tạo lục giác đều với ba liên kết đôi xen kẽ"
  >
    <rect width="110" height="92" fill="#FFFFFF" rx="8" />
    <HexRing cx={55} cy={46} r={34} styleType="kekule1" strokeWidth={2.2} />
  </svg>
);

const PreparationOverviewSvg: React.FC<{ className?: string }> = ({ className }) => {
  const font = "'Plus Jakarta Sans', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif";
  const ink = '#0F172A';
  const accent = '#2155FF';
  const sub = '#475569';

  const drawArrow = (x1: number, x2: number, y: number, label: string) => {
    const mid = (x1 + x2) / 2;
    return (
      <g>
        <line x1={x1} y1={y} x2={x2 - 8} y2={y} stroke={ink} strokeWidth={1.9} strokeLinecap="round" />
        <polygon points={`${x2},${y} ${x2 - 10},${y - 4.5} ${x2 - 7.5},${y} ${x2 - 10},${y + 4.5}`} fill={ink} />
        <text x={mid} y={y - 9} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={accent} fontFamily={font}>
          {label}
        </text>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 760 415"
      className={className}
      role="img"
      aria-label="Sơ đồ tổng hợp các phương pháp điều chế Alkane, Alkene, Alkyne và Arene trong Chương 4"
    >
      <rect width="760" height="415" fill="#FFFFFF" rx="12" />

      {/* Title band */}
      <rect x="14" y="12" width="732" height="36" rx="10" fill="#EEF4FF" stroke="#D4E2FF" strokeWidth="1" />
      <text x="380" y="35" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={accent} fontFamily={font}>
        TỔNG HỢP PHƯƠNG PHÁP ĐIỀU CHẾ HYDROCARBON
      </text>

      {/* Row 1: Alkane */}
      <rect x="14" y="60" width="732" height="74" rx="12" fill="#FAFBFD" stroke="#E2E8F0" strokeWidth="1.2" />
      <text x="30" y="84" fontSize="14" fontWeight="800" fill={accent} fontFamily={font}>
        Alkane
      </text>
      <text x="122" y="88" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        Dầu mỏ
      </text>
      {drawArrow(192, 378, 84, 'chưng cất phân đoạn')}
      <text x="392" y="88" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        các sản phẩm alkane khác nhau
      </text>
      <text x="122" y="118" fontSize="13.5" fontWeight="600" fill={sub} fontFamily={font}>
        • Khai thác từ khí thiên nhiên
      </text>

      {/* Row 2: Alkene */}
      <rect x="14" y="146" width="732" height="84" rx="12" fill="#FAFBFD" stroke="#E2E8F0" strokeWidth="1.2" />
      <text x="30" y="170" fontSize="14" fontWeight="800" fill={accent} fontFamily={font}>
        Alkene
      </text>
      <text x="122" y="172" fontSize="13.5" fontWeight="600" fill={ink} fontFamily={font}>
        • Phòng thí nghiệm: ethylene điều chế từ phản ứng dehydrate ethanol.
      </text>
      <text x="122" y="210" fontSize="13.5" fontWeight="600" fill={sub} fontFamily={font}>
        • Công nghiệp:
      </text>
      <text x="234" y="210" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        Alkane
      </text>
      {drawArrow(296, 412, 206, 'cracking')}
      <text x="426" y="210" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        alkene
      </text>

      {/* Row 3 Left: Alkyne */}
      <rect x="14" y="242" width="358" height="158" rx="12" fill="#FAFBFD" stroke="#E2E8F0" strokeWidth="1.2" />
      <text x="30" y="268" fontSize="14" fontWeight="800" fill={accent} fontFamily={font}>
        Alkyne
      </text>
      <text x="30" y="296" fontSize="13" fontWeight="600" fill={ink} fontFamily={font}>
        • Acetylene điều chế từ phản ứng giữa
      </text>
      <text x="40" y="316" fontSize="13" fontWeight="600" fill={ink} fontFamily={font}>
        calcium carbide với nước.
      </text>
      <text x="30" y="368" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        Methane
      </text>
      {drawArrow(104, 214, 364, '1500 °C')}
      <text x="226" y="368" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        Acetylene
      </text>

      {/* Row 3 Right: Arene */}
      <rect x="386" y="242" width="360" height="158" rx="12" fill="#FAFBFD" stroke="#E2E8F0" strokeWidth="1.2" />
      <text x="402" y="268" fontSize="14" fontWeight="800" fill={accent} fontFamily={font}>
        Arene
      </text>
      <text x="402" y="312" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        Alkane
      </text>
      {drawArrow(462, 560, 308, 'reforming')}
      <text x="570" y="312" fontSize="13.5" fontWeight="700" fill={ink} fontFamily={font}>
        Benzene, toluene,
      </text>
      <text x="570" y="330" fontSize="13.5" fontWeight="700" fill={ink} fontFamily={font}>
        xylene
      </text>

      <text x="402" y="374" fontSize="13.5" fontWeight="700" fill={ink} fontFamily={font}>
        Nhựa than đá
      </text>
      {drawArrow(504, 600, 370, 'chưng cất')}
      <text x="610" y="374" fontSize="14" fontWeight="700" fill={ink} fontFamily={font}>
        Naphthalene
      </text>
    </svg>
  );
};

export const Chapter4ReviewTheoryView: React.FC<Chapter4ReviewTheoryViewProps> = ({
  userId = 'guest',
  onOpenExperimentsTab,
}) => {
  const storageKey = `hh11_lesson18_understood_${userId}`;

  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [selectedFamily, setSelectedFamily] = useState<HydrocarbonFilter>('all');
  const [zoomContent, setZoomContent] = useState<{
    title: string;
    caption: string;
    node: React.ReactNode;
  } | null>(null);
  const [understoodMap, setUnderstoodMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setUnderstoodMap(raw ? JSON.parse(raw) : {});
    } catch {
      setUnderstoodMap({});
    }
  }, [storageKey]);

  const toggleUnderstood = (sectionId: string) => {
    setUnderstoodMap((prev) => {
      const next = { ...prev, [sectionId]: !prev[sectionId] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const understoodCount = useMemo(
    () => TOC_ITEMS.filter((t) => understoodMap[t.id]).length,
    [understoodMap]
  );

  useEffect(() => {
    const onScroll = () => {
      if (isProgrammaticScrollRef.current) return;
      let current = TOC_ITEMS[0].id;
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 155) {
          current = item.id;
        }
      }
      setActiveSectionId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!zoomContent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomContent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomContent]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSectionId(id);
    setMobileTocOpen(false);
    isProgrammaticScrollRef.current = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 650);
  };

  const isHighlighted = (id: Exclude<HydrocarbonFilter, 'all'>) =>
    selectedFamily === 'all' || selectedFamily === id;

  const renderUnderstoodFooter = (sectionId: string) => {
    const done = Boolean(understoodMap[sectionId]);
    return (
      <div className="pt-4 mt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-[13px] text-slate-500">
          {done
            ? 'Bạn đã hoàn thành ôn tập mục này (nhấn lại nếu muốn bỏ đánh dấu).'
            : 'Đánh dấu khi bạn đã nắm vững phần hệ thống hoá này:'}
        </span>
        <button
          type="button"
          onClick={() => toggleUnderstood(sectionId)}
          aria-pressed={done}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
            done
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              : 'bg-[#F5F8FF] text-[#2155FF] border border-[#CFE0FF] hover:bg-[#E7F0FF]'
          }`}
        >
          {done ? <CheckCircle2 className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{done ? 'Đã hiểu mục này' : 'Đánh dấu đã hiểu mục này'}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="rounded-[22px] bg-[#F5F8FF] border border-[#E2E8F0] p-3 sm:p-5 md:p-6 text-[#1E293B] text-[16px] leading-[1.65]">
      {/* Mobile Collapsible TOC */}
      <div className="lg:hidden mb-4">
        <div className="rounded-[18px] bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            aria-expanded={mobileTocOpen}
            className="w-full min-h-11 px-4 py-3.5 flex items-center justify-between gap-3 text-left font-bold text-[#2563EB] hover:bg-[#EFF6FF] transition-colors"
          >
            <span className="flex items-center gap-2 text-sm tracking-wide">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>MỤC LỤC BÀI HỌC</span>
              <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                · {understoodCount}/{TOC_ITEMS.length} mục
              </span>
            </span>
            {mobileTocOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {mobileTocOpen && (
            <nav aria-label="Mục lục bài học" className="px-3 pb-3 pt-1 border-t border-[#E2E8F0] space-y-1">
              {TOC_ITEMS.map((item) => {
                const isActive = activeSectionId === item.id;
                const isDone = Boolean(understoodMap[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full text-left min-h-11 px-3.5 py-2.5 rounded-xl text-[14px] font-bold transition-colors flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                        : 'text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    <span className="leading-snug">{item.label}</span>
                    {isDone && (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 text-[#0D9488]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Desktop Sticky Left TOC */}
        <aside className="hidden lg:block w-[272px] shrink-0 lg:sticky lg:top-20">
          <div className="rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2 text-[#2563EB] font-extrabold text-sm tracking-wide">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>MỤC LỤC BÀI HỌC</span>
              </div>
              <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                {understoodCount}/{TOC_ITEMS.length}
              </span>
            </div>

            <nav aria-label="Mục lục bài học" className="space-y-1.5">
              {TOC_ITEMS.map((item) => {
                const isActive = activeSectionId === item.id;
                const isDone = Boolean(understoodMap[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full text-left min-h-[44px] px-3.5 py-2.5 rounded-xl text-[14.5px] font-bold transition-colors flex items-start justify-between gap-2 ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] shadow-2xs'
                        : 'text-[#1E293B] border border-transparent hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    <span className="leading-snug">{item.label}</span>
                    {isDone && (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5 text-[#0D9488]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Tiến độ ôn tập</span>
                <span className="font-bold text-[#2563EB] tabular-nums">
                  {Math.round((understoodCount / TOC_ITEMS.length) * 100)}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                  style={{ width: `${(understoodCount / TOC_ITEMS.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* ==============================================================
           * I. HỆ THỐNG HOÁ KIẾN THỨC (Trang 1 PDF)
           * ============================================================== */}
          <section
            id="l18-sec-1"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-5"
          >
            <header className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                  I. Hệ thống hoá kiến thức
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  So sánh toàn diện 4 họ Hydrocarbon: Alkane, Alkene, Alkyne và Arene.
                </p>
              </div>

              {/* Interactive column highlight filter */}
              <div
                role="group"
                aria-label="Lọc nổi bật theo họ hydrocarbon"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F7FC] border border-slate-200"
              >
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'alkane', label: 'Alkane' },
                    { id: 'alkene', label: 'Alkene' },
                    { id: 'alkyne', label: 'Alkyne' },
                    { id: 'arene', label: 'Arene' },
                  ] as { id: HydrocarbonFilter; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedFamily(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      selectedFamily === opt.id
                        ? 'bg-[#2155FF] text-white'
                        : 'text-slate-600 hover:bg-white hover:text-[#2155FF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </header>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
              <table className="w-full min-w-[740px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="bg-[#2155FF] text-white">
                    <th colSpan={5} className="py-2.5 px-4 text-center font-extrabold tracking-wide text-sm">
                      HYDROCARBON
                    </th>
                  </tr>
                  <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                    <th className="py-3 px-4 font-extrabold w-40 border-r border-[#D4E2FF]">Nội dung</th>
                    {HYDROCARBON_COLUMNS.map((col) => (
                      <th
                        key={col.id}
                        className={`py-3 px-4 font-extrabold text-center border-r last:border-r-0 border-[#D4E2FF] transition-opacity ${
                          selectedFamily === col.id
                            ? 'bg-[#DCE8FF] text-[#2155FF]'
                            : isHighlighted(col.id)
                            ? ''
                            : 'opacity-45'
                        }`}
                      >
                        {col.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {/* Row 1: Công thức tổng quát */}
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-[#0F172A] bg-[#FAFBFD] border-r border-slate-200/80 align-top">
                      Công thức tổng quát
                    </td>
                    {HYDROCARBON_COLUMNS.map((col) => (
                      <td
                        key={col.id}
                        className={`py-3.5 px-4 text-center border-r last:border-r-0 border-slate-200/80 align-top transition-opacity ${
                          selectedFamily === col.id
                            ? 'bg-[#F5F8FF]'
                            : isHighlighted(col.id)
                            ? ''
                            : 'opacity-40'
                        }`}
                      >
                        {col.formulaPrefix && (
                          <div className="text-xs font-semibold text-slate-600 mb-1">
                            {col.formulaPrefix}
                          </div>
                        )}
                        <div className="font-extrabold text-[#2155FF] text-base">{col.generalFormula}</div>
                        <div className="text-xs font-semibold text-slate-600 mt-0.5 tabular-nums">
                          {col.condition}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Row 2: Đặc điểm cấu tạo phân tử */}
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-[#0F172A] bg-[#FAFBFD] border-r border-slate-200/80 align-top">
                      Đặc điểm cấu tạo phân tử
                    </td>
                    {HYDROCARBON_COLUMNS.map((col) => (
                      <td
                        key={col.id}
                        className={`py-3.5 px-4 border-r last:border-r-0 border-slate-200/80 align-top transition-opacity ${
                          selectedFamily === col.id
                            ? 'bg-[#F5F8FF]'
                            : isHighlighted(col.id)
                            ? ''
                            : 'opacity-40'
                        }`}
                      >
                        <ul className="space-y-1.5 text-[14.5px] text-slate-700 list-disc pl-4">
                          {col.structurePoints.map((pt, i) => (
                            <li key={i}>
                              <span>{pt}</span>
                              {col.hasBenzeneRing && i === 0 && (
                                <div className="my-2 flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setZoomContent({
                                        title: 'Vòng benzene',
                                        caption:
                                          'Hình. Cấu tạo vòng benzene (6 nguyên tử carbon tạo lục giác đều với ba liên kết đôi xen kẽ).',
                                        node: <BenzeneMiniSvg className="w-full max-w-[260px] mx-auto" />,
                                      })
                                    }
                                    className="cursor-zoom-in rounded-xl border border-slate-200 bg-white p-1.5 hover:border-[#2155FF] transition-colors"
                                    title="Nhấn để phóng to vòng benzene"
                                  >
                                    <BenzeneMiniSvg className="w-[82px] h-auto" />
                                  </button>
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Row 3: Tính chất hoá học */}
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-[#0F172A] bg-[#FAFBFD] border-r border-slate-200/80 align-top">
                      Tính chất hoá học
                    </td>
                    {HYDROCARBON_COLUMNS.map((col) => (
                      <td
                        key={col.id}
                        className={`py-3.5 px-4 border-r last:border-r-0 border-slate-200/80 align-top transition-opacity ${
                          selectedFamily === col.id
                            ? 'bg-[#F5F8FF]'
                            : isHighlighted(col.id)
                            ? ''
                            : 'opacity-40'
                        }`}
                      >
                        <ul className="space-y-1.5 text-[14.5px] text-slate-700 list-disc pl-4">
                          {col.chemicalPoints.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Row 4: Ứng dụng */}
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-[#0F172A] bg-[#FAFBFD] border-r border-slate-200/80 align-top">
                      Ứng dụng
                    </td>
                    {HYDROCARBON_COLUMNS.map((col) => (
                      <td
                        key={col.id}
                        className={`py-3.5 px-4 border-r last:border-r-0 border-slate-200/80 align-top transition-opacity ${
                          selectedFamily === col.id
                            ? 'bg-[#F5F8FF]'
                            : isHighlighted(col.id)
                            ? ''
                            : 'opacity-40'
                        }`}
                      >
                        <ul className="space-y-1.5 text-[14.5px] text-slate-700 list-disc pl-4">
                          {col.applicationPoints.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {renderUnderstoodFooter('l18-sec-1')}
          </section>

          {/* ==============================================================
           * II. HỆ THỐNG HOÁ PHƯƠNG PHÁP ĐIỀU CHẾ (Trang 2 PDF)
           * ============================================================== */}
          <section
            id="l18-sec-2"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                II. Hệ thống hoá phương pháp điều chế
              </h3>
              <p className="text-sm text-slate-500 mt-0.5">
                Tổng hợp các hướng điều chế chính của Alkane, Alkene, Alkyne và Arene trong phòng thí nghiệm và
                công nghiệp.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Alkane */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-3">
                <h4 className="font-extrabold text-[#2155FF] text-base">1. Điều chế Alkane</h4>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
                  <ChemFormula
                    tex={String.raw`\text{Dầu mỏ} \xrightarrow{\text{chưng cất phân đoạn}} \text{các sản phẩm alkane khác nhau}`}
                  />
                </div>
                <p className="text-[15px] text-slate-700">• Khai thác từ <strong>khí thiên nhiên</strong>.</p>
              </div>

              {/* Alkene */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-3">
                <h4 className="font-extrabold text-[#2155FF] text-base">2. Điều chế Alkene</h4>
                <p className="text-[15px] text-slate-700">
                  • <strong>Trong phòng thí nghiệm:</strong> ethylene được điều chế từ phản ứng{' '}
                  <strong>dehydrate ethanol</strong>.
                </p>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-500">Trong công nghiệp:</div>
                  <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
                    <ChemFormula tex={String.raw`\text{Alkane} \xrightarrow{\text{cracking}} \text{alkene}`} />
                  </div>
                </div>
              </div>

              {/* Alkyne */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-3">
                <h4 className="font-extrabold text-[#2155FF] text-base">3. Điều chế Alkyne</h4>
                <p className="text-[15px] text-slate-700">
                  • <strong>Acetylene</strong> được điều chế từ phản ứng giữa{' '}
                  <strong>calcium carbide với nước</strong>.
                </p>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
                  <ChemFormula tex={String.raw`\text{Methane} \xrightarrow{1500\,^\circ\text{C}} \text{Acetylene}`} />
                </div>
              </div>

              {/* Arene */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-3">
                <h4 className="font-extrabold text-[#2155FF] text-base">4. Điều chế Arene</h4>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
                  <ChemFormula
                    tex={String.raw`\text{Alkane} \xrightarrow{\text{reforming}} \text{Benzene, toluene, xylene}`}
                  />
                </div>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
                  <ChemFormula
                    tex={String.raw`\text{Nhựa than đá} \xrightarrow{\text{chưng cất}} \text{Naphthalene}`}
                  />
                </div>
              </div>
            </div>

            {/* Zoomable full preparation overview diagram */}
            <figure className="rounded-2xl bg-white border border-[#E2E8F0] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-[13px] font-semibold text-slate-500">
                  Sơ đồ tổng hợp điều chế Chương 4
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setZoomContent({
                      title: 'Sơ đồ tổng hợp phương pháp điều chế Hydrocarbon',
                      caption: 'Hình. Hệ thống hoá các con đường điều chế Alkane, Alkene, Alkyne và Arene.',
                      node: <PreparationOverviewSvg className="w-full max-w-[820px] mx-auto" />,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Phóng to</span>
                </button>
              </div>
              <div
                onClick={() =>
                  setZoomContent({
                    title: 'Sơ đồ tổng hợp phương pháp điều chế Hydrocarbon',
                    caption: 'Hình. Hệ thống hoá các con đường điều chế Alkane, Alkene, Alkyne và Arene.',
                    node: <PreparationOverviewSvg className="w-full max-w-[820px] mx-auto" />,
                  })
                }
                className="overflow-x-auto cursor-zoom-in rounded-xl border border-slate-100 p-2 flex justify-center"
              >
                <PreparationOverviewSvg className="w-full min-w-[580px] max-w-[740px] mx-auto" />
              </div>
              <figcaption className="text-[13.5px] text-slate-600 text-center">
                Hình. Tóm lược sơ đồ điều chế bốn họ hydrocarbon theo tài liệu ôn tập Chương 4.
              </figcaption>
            </figure>

            {renderUnderstoodFooter('l18-sec-2')}
          </section>

          {/* ==============================================================
           * III. TÓM LƯỢC SO SÁNH & LIÊN KẾT BẢNG THÍ NGHIỆM
           * ============================================================== */}
          <section
            id="l18-sec-3"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-5"
          >
            <header className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                III. Tóm lược so sánh &amp; ôn tập nhanh
              </h3>
              {onOpenExperimentsTab && (
                <button
                  type="button"
                  onClick={onOpenExperimentsTab}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Mở bảng so sánh hiện tượng thí nghiệm</span>
                </button>
              )}
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-2">
                <div className="text-sm font-extrabold text-[#2155FF]">Điểm chốt về công thức &amp; cấu tạo</div>
                <ul className="space-y-1.5 text-[14.5px] text-slate-800 list-disc pl-5">
                  <li>
                    <strong>Alkane</strong> (C<sub>n</sub>H<sub>2n+2</sub>): chỉ có liên kết đơn, chỉ có đồng
                    phân mạch carbon.
                  </li>
                  <li>
                    <strong>Alkene</strong> (C<sub>n</sub>H<sub>2n</sub>): có 1 nối đôi C=C, có thể có đồng phân
                    hình học <em>cis–trans</em>.
                  </li>
                  <li>
                    <strong>Alkyne</strong> (C<sub>n</sub>H<sub>2n−2</sub>): có 1 nối ba C≡C, không có đồng phân
                    hình học.
                  </li>
                  <li>
                    <strong>Arene</strong>: công thức C<sub>n</sub>H<sub>2n−6</sub> (n ≥ 6) áp dụng cho{' '}
                    <strong>đồng đẳng của benzene</strong>.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] p-4 space-y-2">
                <div className="text-sm font-extrabold text-[#0F172A]">Điểm chốt về phản ứng đặc trưng</div>
                <ul className="space-y-1.5 text-[14.5px] text-slate-700 list-disc pl-5">
                  <li>
                    <strong>Alk-1-yne</strong> có phản ứng riêng với dung dịch <strong>AgNO<sub>3</sub>/NH<sub>3</sub></strong>.
                  </li>
                  <li>
                    <strong>Alkene và Alkyne</strong> đều dễ tham gia phản ứng cộng (H<sub>2</sub>, Br<sub>2</sub>,
                    HX, H<sub>2</sub>O).
                  </li>
                  <li>
                    <strong>Arene</strong> đặc trưng bởi phản ứng thế vào vòng (halogen hoá, nitro hoá), cộng khó
                    hơn (Cl<sub>2</sub>, H<sub>2</sub>) và phản ứng oxi hoá.
                  </li>
                  <li>
                    <strong>Alkane</strong> đặc trưng bởi phản ứng thế halogen, cracking, reforming và cháy toả
                    nhiệt.
                  </li>
                </ul>
              </div>
            </div>

            {renderUnderstoodFooter('l18-sec-3')}
          </section>
        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem phóng to: ${zoomContent.title}`}
          onClick={() => setZoomContent(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-7 space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A]">{zoomContent.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">Nhấn phím Esc hoặc nút Đóng để quay lại bài học</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomContent(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>
            <div className="overflow-x-auto rounded-2xl bg-white border border-slate-100 p-3 sm:p-5 flex justify-center">
              <div className="w-full flex justify-center">{zoomContent.node}</div>
            </div>
            <p className="text-sm text-slate-700 text-center leading-relaxed">{zoomContent.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};
