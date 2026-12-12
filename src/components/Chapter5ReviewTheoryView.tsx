import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Factory,
  FlaskConical,
  GitBranch,
  Layers,
  Maximize2,
  Scale,
  ShieldAlert,
  Thermometer,
  X,
} from 'lucide-react';
import { ChemEquationBlock, ChemFormula } from './ChemFormula';
import { CopperEthyleneGlycolComplexSvg } from './AlcoholChemDiagrams';
import {
  AlcoholCuOEquationsSvg,
  AlcoholHydrogenBondSvg,
  AlcoholZaitsevPentan2olSvg,
  Chapter5SystematizationMap,
  ColorAnnotationLegend,
  CresolIsomersSvg,
  CumeneToPhenolSchemeSvg,
  GlycerolSchemeSvg,
  HalogenEliminationZaitsevSvg,
  PhenolAcidAllFourEqSvg,
  PhenolBrominationFig1Svg,
  PhenolNitrationFig2Svg,
  PolyalcoholAdjacentOhSvg,
  ThreeOhCompoundsCompareSvg,
} from './Chapter5ReviewDiagrams';

interface Chapter5ReviewTheoryViewProps {
  userId?: string;
}

interface TocItem {
  id: string;
  label: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'l22-sec-1', label: 'I. Khái niệm và đặc điểm cấu tạo' },
  { id: 'l22-sec-2', label: 'II. Đồng phân và danh pháp' },
  { id: 'l22-sec-3', label: 'III. Tính chất vật lí' },
  { id: 'l22-sec-4', label: 'IV. Tính chất hóa học' },
  { id: 'l22-sec-5', label: 'V. Nhận biết và phân biệt' },
  { id: 'l22-sec-6', label: 'VI. Điều chế và ứng dụng' },
  { id: 'l22-sec-7', label: 'VII. Sơ đồ hệ thống hóa' },
  { id: 'l22-sec-8', label: 'VIII. Những điểm dễ nhầm' },
];

interface ZoomItem {
  title: string;
  caption: string;
  content: React.ReactNode;
}

interface ReactionCardProps {
  id: string;
  indexLabel: string;
  title: string;
  scope: string;
  conditions: string;
  explanation: string;
  phenomenon?: string;
  takeaway: string;
  isHighlighted: boolean;
  children: React.ReactNode;
}

const ReactionCard: React.FC<ReactionCardProps> = ({
  id,
  indexLabel,
  title,
  scope,
  conditions,
  explanation,
  phenomenon,
  takeaway,
  isHighlighted,
  children,
}) => (
  <article
    id={id}
    className={`scroll-mt-24 rounded-2xl border bg-white p-5 md:p-6 space-y-4 transition-all duration-300 ${
      isHighlighted
        ? 'border-blue-500 ring-4 ring-blue-500/20 shadow-md'
        : 'border-slate-200/90 shadow-xs'
    }`}
  >
    <div className="space-y-1">
      <div className="text-[11.5px] font-bold uppercase tracking-wider text-blue-700">
        {indexLabel}
      </div>
      <h4 className="text-base md:text-lg font-extrabold text-slate-900 leading-snug">{title}</h4>
    </div>

    {/* Phạm vi & Điều kiện */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
        <span className="font-bold text-slate-800">Phạm vi áp dụng: </span>
        <span className="text-slate-700 leading-relaxed">{scope}</span>
      </div>
      <div className="rounded-xl bg-blue-50/60 border border-blue-100 px-3.5 py-2.5">
        <span className="font-bold text-blue-900">Điều kiện phản ứng: </span>
        <span className="text-blue-900/90 leading-relaxed">{conditions}</span>
      </div>
    </div>

    {/* Phương trình / Sơ đồ */}
    <div className="space-y-3">{children}</div>

    {/* Giải thích & Hiện tượng */}
    <div className={`grid grid-cols-1 ${phenomenon ? 'md:grid-cols-2' : ''} gap-3 text-sm`}>
      <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 px-4 py-3 space-y-1">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Giải thích theo cấu tạo
        </div>
        <p className="text-slate-700 leading-relaxed">{explanation}</p>
      </div>
      {phenomenon && (
        <div className="rounded-xl bg-amber-50/75 border border-amber-200/80 px-4 py-3 space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
            Hiện tượng quan sát
          </div>
          <p className="text-amber-950 leading-relaxed">{phenomenon}</p>
        </div>
      )}
    </div>

    {/* Kết luận cần nhớ */}
    <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 px-4 py-2.5 flex items-start gap-2.5 text-sm text-emerald-950">
      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong className="font-bold">Kết luận cần nhớ: </strong>
        {takeaway}
      </p>
    </div>
  </article>
);

const MISCONCEPTION_CARDS = [
  {
    number: '01',
    title: 'Alcohol khác phenol ở vị trí liên kết của nhóm –OH',
    wrong: 'Hễ phân tử có vòng benzene và nhóm –OH thì gọi là phenol.',
    right:
      'Chỉ khi nhóm –OH gắn trực tiếp vào nguyên tử carbon của vòng benzene mới là phenol. Benzyl alcohol (C₆H₅–CH₂–OH) có vòng benzene nhưng –OH gắn vào C no nên thuộc loại alcohol.',
  },
  {
    number: '02',
    title: 'Bậc của alcohol khác số nhóm –OH',
    wrong: 'Glycerol có 3 nhóm –OH nên là alcohol bậc III.',
    right:
      'Số nhóm –OH dùng để phân loại alcohol đơn chức hay đa chức (polyalcohol). Bậc của alcohol là bậc của nguyên tử carbon no liên kết trực tiếp với nhóm –OH.',
  },
  {
    number: '03',
    title: 'NaOH trong nước khác NaOH trong ethanol',
    wrong: 'Đun nóng dẫn xuất halogen với NaOH luôn chỉ thu được alcohol.',
    right:
      'Với dẫn xuất halogen có X gắn C no: NaOH trong dung dịch nước, đun nóng ưu tiên phản ứng thế tạo alcohol; NaOH trong ethanol, đun nóng ưu tiên phản ứng tách HX tạo alkene (khi có H ở C kề).',
  },
  {
    number: '04',
    title: 'Ethanol tách nước ở 140 °C khác ở 180 °C',
    wrong: 'Đun ethanol với H₂SO₄ đặc ở nhiệt độ nào cũng tạo ethylene.',
    right:
      'Với xúc tác H₂SO₄ đặc: ở khoảng 140 °C hai phân tử ethanol tách 1 phân tử H₂O tạo diethyl ether; ở khoảng 180 °C xảy ra tách nước nội phân tử tạo alkene (ethylene).',
  },
  {
    number: '05',
    title: 'Oxi hóa không hoàn toàn bằng CuO khác phản ứng cháy',
    wrong: 'Mọi phản ứng oxi hóa alcohol đều sinh ra CO₂ và H₂O.',
    right:
      'Phản ứng cháy (oxi hóa hoàn toàn bằng O₂) tạo CO₂ và H₂O. Phản ứng với CuO đun nóng là oxi hóa không hoàn toàn: alcohol bậc I tạo aldehyde, alcohol bậc II tạo ketone (và rắn Cu đỏ + H₂O).',
  },
  {
    number: '06',
    title: 'Polyalcohol phản ứng với Cu(OH)₂ cần các nhóm –OH liền kề',
    wrong: 'Mọi alcohol đa chức đều hòa tan được Cu(OH)₂ tạo dung dịch xanh lam đậm.',
    right:
      'Cần có từ hai nhóm –OH gắn vào các nguyên tử carbon liền kề nhau (như ethylene glycol, glycerol). Không kết luận mọi polyalcohol đều có phản ứng này.',
  },
  {
    number: '07',
    title: 'Phenol có phản ứng với dung dịch Na₂CO₃ theo SGK',
    wrong: 'Phenol có tính acid rất yếu nên không tác dụng với Na₂CO₃, hoặc tác dụng tạo khí CO₂.',
    right:
      'Theo SGK Hóa học 11 (KNTT), phenol phản ứng thuận nghịch với dung dịch Na₂CO₃ tạo sodium phenolate và NaHCO₃ — KHÔNG giải phóng khí CO₂.',
  },
  {
    number: '08',
    title: 'Nhận biết phenol bằng nước bromine cần xét đủ hai dấu hiệu',
    wrong: 'Chỉ cần thấy mất màu nước bromine là kết luận ngay mẫu thử là phenol.',
    right:
      'Nhiều chất khác (như alkene, alkyne) cũng làm mất màu nước bromine. Với phenol, phải ghi nhận đồng thời: làm mất màu nước bromine và xuất hiện kết tủa trắng 2,4,6-tribromophenol.',
  },
];

const IDENTIFICATION_ROWS = [
  {
    reagent: 'Cu(OH)₂ mới tạo (điều kiện thường)',
    substances: 'Ethylene glycol, glycerol so với ethanol',
    phenomenon:
      'Ethylene glycol và glycerol hòa tan kết tủa xanh lam Cu(OH)₂ tạo dung dịch màu xanh lam đậm; ethanol không hòa tan Cu(OH)₂.',
    conclusion:
      'Phân biệt polyalcohol có các nhóm –OH liền kề với alcohol đơn chức (như ethanol). Giới hạn: không áp dụng cho polyalcohol không có nhóm –OH liền kề; một số hợp chất hữu cơ khác có nhiều –OH kề nhau (ví dụ glucose) cũng có hiện tượng tương tự.',
  },
  {
    reagent: 'CuO đun nóng (t°)',
    substances: 'Alcohol bậc I, bậc II so với alcohol bậc III',
    phenomenon:
      'Với alcohol bậc I, bậc II: chất rắn CuO màu đen chuyển dần sang màu đỏ (Cu), có hơi nước ngưng tụ; alcohol bậc III không có hiện tượng này trong điều kiện đang xét.',
    conclusion:
      'Phân biệt nhóm alcohol bậc I/II với alcohol bậc III (bằng sản phẩm hữu cơ đặc trưng tiếp theo mới phân biệt riêng bậc I tạo aldehyde và bậc II tạo ketone). Giới hạn: nhiều chất khử hữu cơ khác cũng khử được CuO khi đun nóng.',
  },
  {
    reagent: 'Kim loại Sodium (Na)',
    substances: 'Alcohol hoặc phenol (mẫu khan) so với hydrocarbon, dẫn xuất halogen, ether',
    phenomenon: 'Có bọt khí không màu (H₂) thoát ra khi Na tác dụng với nhóm –OH.',
    conclusion:
      'Nhận ra sự có mặt của nguyên tử H linh động (nhóm –OH của alcohol hoặc phenol). Giới hạn: KHÔNG dùng riêng Na để phân biệt alcohol với phenol hay với nước, carboxylic acid vì đều giải phóng H₂.',
  },
  {
    reagent: 'Nước bromine (Br₂)',
    substances: 'Phenol so với alcohol (ethanol, glycerol...)',
    phenomenon:
      'Phenol làm mất màu nước bromine và xuất hiện kết tủa trắng 2,4,6-tribromophenol; ethanol và glycerol không có hiện tượng này.',
    conclusion:
      'Phân biệt nhanh phenol với các alcohol thông thường. Giới hạn: cần xét đồng thời cả hiện tượng mất màu và kết tủa trắng (alkene chỉ làm mất màu, không tạo kết tủa trắng; aniline cũng tạo kết tủa trắng với nước bromine nếu có mặt trong hỗn hợp mở rộng).',
  },
];

export const Chapter5ReviewTheoryView: React.FC<Chapter5ReviewTheoryViewProps> = ({
  userId = 'guest',
}) => {
  const storageKey = `hh11_lesson22_understood_${userId}`;

  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [zoomItem, setZoomItem] = useState<ZoomItem | null>(null);
  const [highlightedReactionId, setHighlightedReactionId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const [understoodMap, setUnderstoodMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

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
        // ignore storage quota errors
      }
      return next;
    });
  };

  const completedCount = useMemo(
    () => TOC_ITEMS.filter((item) => understoodMap[item.id]).length,
    [understoodMap],
  );

  // Scroll spy for 8 sections
  useEffect(() => {
    const elements = TOC_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -60% 0px', threshold: 0.05 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Close zoom lightbox on Escape
  useEffect(() => {
    if (!zoomItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomItem]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToReaction = (reactionId: string) => {
    setActiveSectionId('l22-sec-4');
    setHighlightedReactionId(reactionId);
    const el = document.getElementById(reactionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedReactionId(null);
    }, 2600);
  };

  const renderSectionCheckbox = (sectionId: string) => {
    const checked = Boolean(understoodMap[sectionId]);
    return (
      <button
        type="button"
        onClick={() => toggleUnderstood(sectionId)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
          checked
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
        }`}
      >
        <Check className={`w-3.5 h-3.5 ${checked ? 'text-emerald-600' : 'text-slate-400'}`} />
        <span>{checked ? 'Đã ôn xong' : 'Đánh dấu đã hiểu'}</span>
      </button>
    );
  };

  const renderZoomableFigure = (
    title: string,
    caption: string,
    node: React.ReactNode,
    figureLabel?: string,
  ) => (
    <figure className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50/90 border-b border-slate-200/70">
        <div className="text-xs font-bold text-slate-700">
          {figureLabel ? `${figureLabel} · ${title}` : title}
        </div>
        <button
          type="button"
          onClick={() => setZoomItem({ title, caption, content: node })}
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800 px-2.5 py-1 rounded-lg hover:bg-blue-50 transition-colors shrink-0"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Phóng to</span>
        </button>
      </div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setZoomItem({ title, caption, content: node })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoomItem({ title, caption, content: node });
          }
        }}
        className="p-3 sm:p-4 overflow-x-auto cursor-zoom-in"
        title="Bấm để phóng to hình"
      >
        {node}
      </div>
      <figcaption className="px-4 py-2.5 bg-slate-50/60 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
        {caption}
      </figcaption>
    </figure>
  );

  return (
    <div className="animate-in fade-in rounded-[22px] bg-[#F5F8FF] border border-[#E2E8F0] p-3 sm:p-5 lg:p-6">
      {/* Mobile Collapsible TOC */}
      <div className="lg:hidden mb-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          className="w-full min-h-11 flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#EFF6FF] transition-colors"
        >
          <div className="flex items-center gap-2 text-[#1D4ED8] font-extrabold text-sm">
            <BookOpen className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <span>Mục lục bài ôn tập ({completedCount}/{TOC_ITEMS.length} phần)</span>
          </div>
          {mobileTocOpen ? (
            <ChevronUp className="w-4 h-4 text-[#64748B]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          )}
        </button>
        {mobileTocOpen && (
          <nav aria-label="Mục lục Bài 22" className="px-3 pb-3 pt-1 border-t border-[#E2E8F0] space-y-1">
            {TOC_ITEMS.map((item) => {
              const active = activeSectionId === item.id;
              const done = Boolean(understoodMap[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`w-full min-h-11 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-sm font-bold transition-colors ${
                    active
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                      : 'text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                  }`}
                >
                  <span className="leading-snug">{item.label}</span>
                  {done && (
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

      {/* Main 2-column layout: Sticky Left TOC on Desktop + Content on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)] gap-6 items-start">
        {/* Desktop Sticky TOC Sidebar */}
        <aside className="hidden lg:block sticky top-20">
          <div className="rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-4 space-y-3">
            <div className="flex items-center gap-2 px-2 pb-2.5 border-b border-[#E2E8F0]">
              <BookOpen className="w-4 h-4 text-[#2563EB]" />
              <span className="text-xs font-black uppercase tracking-wider text-[#1D4ED8]">
                Mục lục bài học
              </span>
            </div>

            <nav aria-label="Mục lục Bài 22" className="space-y-1.5">
              {TOC_ITEMS.map((item) => {
                const active = activeSectionId === item.id;
                const done = Boolean(understoodMap[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-[13.5px] font-bold transition-all ${
                      active
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] shadow-2xs'
                        : 'text-[#1E293B] border border-transparent hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    <span className="leading-snug">{item.label}</span>
                    {done && (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 text-[#0D9488]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-2.5 border-t border-[#E2E8F0] px-2 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
                <span>Tiến độ ôn tập</span>
                <span className="text-[#2563EB] tabular-nums">
                  {completedCount}/{TOC_ITEMS.length} phần
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                  style={{ width: `${Math.round((completedCount / TOC_ITEMS.length) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Content Column */}
        <div className="space-y-6 min-w-0">
          {/* Unified Color Legend Banner */}
          <ColorAnnotationLegend />

          {/* ============================================================== */}
          {/* SECTION I: KHÁI NIỆM VÀ ĐẶC ĐIỂM CẤU TẠO                       */}
          {/* ============================================================== */}
          <section
            id="l22-sec-1"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Phần I • Nền tảng cấu tạo
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    I. Khái niệm và đặc điểm cấu tạo
                  </h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-1')}
            </div>

            <p className="text-[15px] text-slate-700 leading-relaxed">
              Ba nhóm hợp chất của Chương 5 đều có nguyên tử có độ âm điện lớn (halogen hoặc oxygen) liên kết với nguyên tử carbon. Sự khác nhau về <strong>bản chất nguyên tử gắn vào carbon</strong> và <strong>vị trí liên kết (carbon no hay vòng benzene)</strong> quyết định toàn bộ sự khác biệt về tính chất hóa học.
            </p>

            {/* 3-group comparison table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200/90">
              <table className="w-full min-w-[680px] text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                    <th className="p-3.5 font-extrabold w-[170px]">Tiêu chí so sánh</th>
                    <th className="p-3.5 font-extrabold text-orange-800">Dẫn xuất halogen</th>
                    <th className="p-3.5 font-extrabold text-blue-800">Alcohol</th>
                    <th className="p-3.5 font-extrabold text-emerald-800">Phenol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-slate-700 align-top">
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 bg-slate-50/50">Khái niệm</td>
                    <td className="p-3.5 leading-relaxed">
                      Hợp chất thu được khi thay thế một hay nhiều nguyên tử H trong hydrocarbon bằng nguyên tử halogen (F, Cl, Br, I).
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Hợp chất hữu cơ có nhóm hydroxy (<strong className="text-blue-700">–OH</strong>) liên kết trực tiếp với <strong>nguyên tử carbon no</strong>.
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Hợp chất hữu cơ có nhóm <strong className="text-blue-700">–OH</strong> liên kết trực tiếp với <strong>nguyên tử carbon của vòng benzene</strong>.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 bg-slate-50/50">
                      Công thức đặc trưng
                    </td>
                    <td className="p-3.5 leading-relaxed space-y-1.5">
                      <div>
                        Tổng quát: <ChemFormula tex="\mathrm{RX}_n" /> (<ChemFormula tex="\mathrm{X = F, Cl, Br, I}" />)
                      </div>
                      <div>
                        Dẫn xuất monohalogen: <ChemFormula tex="\mathrm{R{-}X}" />
                      </div>
                    </td>
                    <td className="p-3.5 leading-relaxed space-y-1.5">
                      <div>
                        Alcohol no, đơn chức, mạch hở:{' '}
                        <strong className="text-blue-800">
                          <ChemFormula tex="\mathrm{C}_n\mathrm{H}_{2n+1}\mathrm{OH}\ (n \ge 1)" />
                        </strong>
                      </div>
                      <p className="text-xs text-slate-500">
                        Lưu ý: Công thức này chỉ áp dụng cho alcohol no, đơn chức, mạch hở — không đại diện cho mọi alcohol (như alcohol đa chức, không no hay có vòng thơm).
                      </p>
                    </td>
                    <td className="p-3.5 leading-relaxed space-y-1.5">
                      <div>
                        Phenol đơn giản nhất:{' '}
                        <strong className="text-emerald-800">
                          <ChemFormula tex="\mathrm{C}_6\mathrm{H}_5\mathrm{OH}" />
                        </strong>
                      </div>
                      <p className="text-xs text-slate-500">
                        (Gồm 1 vòng benzene gắn trực tiếp 1 nhóm –OH).
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 bg-slate-50/50">
                      Đặc điểm liên kết &amp; ảnh hưởng qua lại
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Liên kết <strong className="text-orange-700">C–X</strong> phân cực về phía nguyên tử halogen X (do X có độ âm điện lớn hơn C) → dễ tham gia phản ứng thế halogen hoặc tách HX.
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Liên kết <strong>C–O</strong> và <strong className="text-blue-700">O–H</strong> phân cực về phía nguyên tử oxygen → dễ xảy ra phản ứng thế H của nhóm –OH (với Na) hoặc tách nhóm –OH.
                    </td>
                    <td className="p-3.5 leading-relaxed space-y-1.5">
                      <div>
                        • <strong>Vòng benzene hút electron</strong> → làm liên kết O–H phân cực mạnh hơn so với alcohol → phenol có <strong>tính acid yếu</strong>.
                      </div>
                      <div>
                        • <strong>Nhóm –OH đẩy electron vào vòng</strong> → tăng mật độ electron ở các vị trí <strong>ortho (2, 6) và para (4)</strong> → phản ứng thế H ở vòng dễ hơn benzene.
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 3-compound SVG comparison */}
            {renderZoomableFigure(
              'Phân biệt alcohol và phenol qua vị trí liên kết của nhóm –OH',
              'Cả phenol và benzyl alcohol đều có vòng benzene, nhưng benzyl alcohol có nhóm –OH gắn vào nguyên tử carbon no của nhóm –CH₂– nên là alcohol, không phải phenol.',
              <ThreeOhCompoundsCompareSvg />,
              'Sơ đồ 1',
            )}

            {/* Phân loại alcohol: Đơn chức / Đa chức vs Bậc alcohol */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 space-y-3">
              <h4 className="text-base font-extrabold text-slate-900">
                Phân loại alcohol: không nhầm “số nhóm –OH” với “bậc của alcohol”
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-white border border-slate-200/80 p-4 space-y-2">
                  <div className="font-extrabold text-blue-800">
                    1. Theo số lượng nhóm –OH trong phân tử
                  </div>
                  <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                    <li>
                      • <strong>Alcohol đơn chức (monoalcohol):</strong> có 1 nhóm –OH (ví dụ: <ChemFormula tex="\mathrm{CH_3OH}" />, <ChemFormula tex="\mathrm{C_2H_5OH}" />).
                    </li>
                    <li>
                      • <strong>Alcohol đa chức (polyalcohol):</strong> có từ 2 nhóm –OH trở lên (ví dụ: ethylene glycol có 2 nhóm –OH, glycerol có 3 nhóm –OH).
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl bg-white border border-slate-200/80 p-4 space-y-2">
                  <div className="font-extrabold text-emerald-800">
                    2. Theo bậc của nguyên tử carbon no gắn nhóm –OH
                  </div>
                  <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                    <li>
                      • <strong>Alcohol bậc I:</strong> –OH gắn vào C bậc I (như <ChemFormula tex="\mathrm{CH_3{-}CH_2{-}OH}" />).
                    </li>
                    <li>
                      • <strong>Alcohol bậc II:</strong> –OH gắn vào C bậc II (như <ChemFormula tex="\mathrm{CH_3{-}CH(OH){-}CH_3}" />).
                    </li>
                    <li>
                      • <strong>Alcohol bậc III:</strong> –OH gắn vào C bậc III (như <ChemFormula tex="\mathrm{(CH_3)_3C{-}OH}" />).
                    </li>
                  </ul>
                </div>
              </div>
              <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3.5 py-2">
                Điểm cốt lõi: Glycerol có 3 nhóm –OH là alcohol đa chức (triol), không phải “alcohol bậc III”.
              </p>
            </div>
          </section>

          {/* ============================================================== */}
          {/* SECTION II: ĐỒNG PHÂN VÀ DANH PHÁP                             */}
          {/* ============================================================== */}
          <section
            id="l22-sec-2"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Phần II • Gọi tên &amp; viết đồng phân
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    II. Đồng phân và danh pháp
                  </h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-2')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-sm">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                <div className="font-extrabold text-slate-900">1. Đồng phân mạch carbon</div>
                <p className="text-slate-700 leading-relaxed">
                  Mạch không nhánh hoặc có nhánh (từ 4 nguyên tử carbon trở lên đối với dẫn xuất halogen và alcohol no, đơn chức, mạch hở).
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                <div className="font-extrabold text-slate-900">2. Đồng phân vị trí nhóm thế / chức</div>
                <p className="text-slate-700 leading-relaxed">
                  Thay đổi vị trí nguyên tử halogen X hoặc nhóm –OH trên mạch chính (xuất hiện từ 3 nguyên tử carbon trở lên).
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                <div className="font-extrabold text-slate-900">3. Đồng phân vị trí trên vòng phenol</div>
                <p className="text-slate-700 leading-relaxed">
                  Thay đổi vị trí tương đối giữa nhóm thế (như –CH₃) với nhóm –OH trên vòng benzene: ortho (1,2), meta (1,3), para (1,4).
                </p>
              </div>
            </div>

            {/* Nomenclature Examples Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200/90">
              <table className="w-full min-w-[640px] text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                    <th className="p-3.5 font-extrabold">Nhóm chất</th>
                    <th className="p-3.5 font-extrabold">Công thức cấu tạo thu gọn</th>
                    <th className="p-3.5 font-extrabold">Tên thay thế (IUPAC)</th>
                    <th className="p-3.5 font-extrabold">Tên thông thường / Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-bold text-orange-800">Dẫn xuất halogen</td>
                    <td className="p-3.5 font-semibold text-slate-900">
                      <ChemFormula tex="\mathrm{CH_3{-}CH(Cl){-}CH_2{-}CH_3}" />
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">2-chlorobutane</td>
                    <td className="p-3.5">Đánh số từ đầu gần nguyên tử Cl hơn (số chỉ vị trí là 2).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-blue-800">Alcohol đơn chức</td>
                    <td className="p-3.5 font-semibold text-slate-900">
                      <ChemFormula tex="\mathrm{CH_3{-}CH(OH){-}CH_3}" />
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">propan-2-ol</td>
                    <td className="p-3.5">Mạch chính 3C, nhóm –OH ở vị trí C2 (bậc II).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-blue-800">Alcohol đa chức</td>
                    <td className="p-3.5 font-semibold text-slate-900">
                      <ChemFormula tex="\mathrm{HO{-}CH_2{-}CH_2{-}OH}" />
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">ethane-1,2-diol</td>
                    <td className="p-3.5">Tên thông thường: <strong>ethylene glycol</strong> (giữ nguyên hậu tố “-e” trước “diol”).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-blue-800">Alcohol đa chức</td>
                    <td className="p-3.5 font-semibold text-slate-900">
                      <ChemFormula tex="\mathrm{HO{-}CH_2{-}CH(OH){-}CH_2{-}OH}" />
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">propane-1,2,3-triol</td>
                    <td className="p-3.5">Tên thông thường: <strong>glycerol</strong> (3 nhóm –OH liền kề).</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 3 methylphenol isomers SVG */}
            {renderZoomableFigure(
              'Ba đồng phân vị trí nhóm thế của methylphenol (o-, m-, p-cresol)',
              'Các đồng phân của methylphenol đều đánh số 1 tại nguyên tử carbon vòng benzene mang nhóm –OH; nhóm –CH₃ nằm ở vị trí 2, 3 hoặc 4.',
              <CresolIsomersSvg />,
              'Sơ đồ 2',
            )}

            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 leading-relaxed">
              <strong>Lưu ý phạm vi:</strong> Cách đánh số và gọi tên trên được áp dụng trong phạm vi các dẫn xuất halogen, alcohol và phenol đã học ở Chương 5; khi sang các hợp chất hữu cơ đa nhóm chức khác cần xét thứ tự ưu tiên nhóm chức theo danh pháp IUPAC.
            </p>
          </section>

          {/* ============================================================== */}
          {/* SECTION III: TÍNH CHẤT VẬT LÍ                                  */}
          {/* ============================================================== */}
          <section
            id="l22-sec-3"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <Thermometer className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                    Phần III • Liên kết hydrogen &amp; độ tan
                  </div>
                  <h3 className="text-xl font-black text-slate-900">III. Tính chất vật lí</h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-3')}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/90">
              <table className="w-full min-w-[660px] text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                    <th className="p-3.5 font-extrabold w-[160px]">Tính chất</th>
                    <th className="p-3.5 font-extrabold text-orange-800">Dẫn xuất halogen</th>
                    <th className="p-3.5 font-extrabold text-blue-800">Alcohol</th>
                    <th className="p-3.5 font-extrabold text-emerald-800">Phenol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-slate-700 align-top">
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 bg-slate-50/50">
                      Trạng thái ở điều kiện thường
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Khí (như <ChemFormula tex="\mathrm{CH_3Cl}" />, <ChemFormula tex="\mathrm{CH_3Br}" />), lỏng hoặc rắn tùy khối lượng phân tử.
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Chất lỏng hoặc rắn (không có alcohol ở thể khí ở điều kiện thường).
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Chất rắn, không màu (để lâu ngoài không khí có thể chuyển màu hồng do bị oxi hóa chậm).
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 bg-slate-50/50">
                      Nhiệt độ nóng chảy &amp; nhiệt độ sôi
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Cao hơn hydrocarbon có khối lượng phân tử tương đương (do phân tử phân cực); không tạo liên kết hydrogen giữa các phân tử với nhau.
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Cao hơn hydrocarbon và dẫn xuất halogen có khối lượng phân tử tương đương nhờ <strong>liên kết hydrogen giữa các phân tử</strong> (ví dụ: ethanol sôi ở <strong>78,3 °C</strong>).
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      Nhiệt độ nóng chảy: <strong>43 °C</strong>; nhiệt độ sôi: <strong>181,8 °C</strong> (cao do có liên kết hydrogen và khối lượng phân tử lớn).
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 bg-slate-50/50">Độ tan</td>
                    <td className="p-3.5 leading-relaxed">
                      Hầu như <strong>không tan trong nước</strong>; tan tốt trong các dung môi hữu cơ (hydrocarbon, ether, alcohol…).
                    </td>
                    <td className="p-3.5 leading-relaxed space-y-1">
                      <div>
                        Methanol, ethanol, propan-1-ol, ethylene glycol, glycerol <strong>tan vô hạn trong nước</strong> (tạo liên kết hydrogen với nước).
                      </div>
                      <div className="text-xs text-slate-500">
                        Trong dãy alcohol no, đơn chức, mạch hở: độ tan trong nước giảm dần khi mạch carbon dài hơn (phần gốc hydrocarbon kị nước tăng).
                      </div>
                    </td>
                    <td className="p-3.5 leading-relaxed">
                      <strong>Ít tan trong nước ở điều kiện thường</strong>, tan nhiều hơn khi đun nóng (tan vô hạn ở 66 °C); tan tốt trong ethanol, ether và acetone.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {renderZoomableFigure(
              'Liên kết hydrogen của alcohol (giữa các phân tử alcohol và giữa alcohol với nước)',
              'Phân biệt rõ: nét liền biểu diễn liên kết cộng hóa trị trong phân tử; nét đứt (···) biểu diễn liên kết hydrogen giữa các phân tử.',
              <AlcoholHydrogenBondSvg />,
              'Sơ đồ 3',
            )}
          </section>

          {/* ============================================================== */}
          {/* SECTION IV: TÍNH CHẤT HÓA HỌC                                  */}
          {/* ============================================================== */}
          <section
            id="l22-sec-4"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Phần IV • Trọng tâm chương 5
                  </div>
                  <h3 className="text-xl font-black text-slate-900">IV. Tính chất hóa học</h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-4')}
            </div>

            {/* Quick jump buttons inside Section IV */}
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <a
                href="#c5-sub-halogen"
                className="px-3.5 py-2 rounded-xl bg-orange-50 text-orange-800 border border-orange-200/80 hover:bg-orange-100 transition-colors"
              >
                4.1. Dẫn xuất halogen (2 phản ứng)
              </a>
              <a
                href="#c5-sub-alcohol"
                className="px-3.5 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200/80 hover:bg-blue-100 transition-colors"
              >
                4.2. Alcohol (6 phản ứng)
              </a>
              <a
                href="#c5-sub-phenol"
                className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100 transition-colors"
              >
                4.3. Phenol (3 nhóm phản ứng)
              </a>
            </div>

            {/* ---------- 4.1 DẪN XUẤT HALOGEN ---------- */}
            <div id="c5-sub-halogen" className="scroll-mt-24 space-y-4">
              <div className="flex items-center gap-2.5 pt-2">
                <span className="w-7 h-7 rounded-xl bg-orange-100 text-orange-800 font-black text-xs flex items-center justify-center">
                  4.1
                </span>
                <h4 className="text-lg font-black text-slate-900">Dẫn xuất halogen</h4>
              </div>

              <ReactionCard
                id="rxn-hal-sub"
                indexLabel="4.1.a • Dẫn xuất halogen"
                title="Phản ứng thế nguyên tử halogen bằng nhóm –OH (thủy phân)"
                scope="Dẫn xuất halogen có X = Cl, Br, I liên kết trực tiếp với nguyên tử carbon no."
                conditions="Đun nóng với dung dịch kiềm loãng (dung dịch NaOH hoặc KOH trong nước)."
                explanation="Liên kết C–X phân cực về phía halogen X làm nguyên tử C mang một phần điện tích dương (δ+), dễ bị ion OH⁻ tấn công thay thế nguyên tử X."
                takeaway="Đun nóng dẫn xuất halogen (X gắn C no) với dung dịch NaOH trong nước tạo thành alcohol tương ứng."
                isHighlighted={highlightedReactionId === 'rxn-hal-sub'}
              >
                <ChemEquationBlock
                  label="Phương trình ion tổng quát:"
                  tex="\mathrm{R{-}\color{#EA580C}{X} + \color{#1D4ED8}{OH}^- \xrightarrow{t^\circ} R{-}\color{#1D4ED8}{OH} + \color{#EA580C}{X}^-}"
                />
                <ChemEquationBlock
                  label="Ví dụ minh họa (1-chloropropane → propan-1-ol):"
                  tex="\mathrm{CH_3{-}CH_2{-}CH_2{-}\color{#EA580C}{Cl} + Na\color{#1D4ED8}{OH}\ (dd) \xrightarrow{t^\circ} CH_3{-}CH_2{-}CH_2{-}\color{#1D4ED8}{OH} + Na\color{#EA580C}{Cl}}"
                  tone="highlight"
                />
              </ReactionCard>

              <ReactionCard
                id="rxn-hal-elim"
                indexLabel="4.1.b • Dẫn xuất halogen"
                title="Phản ứng tách hydrogen halide (HX) tạo alkene"
                scope="Dẫn xuất monohalogen của alkane (từ C2 trở lên) có nguyên tử H ở nguyên tử carbon liền kề carbon mang halogen."
                conditions="Base mạnh (NaOH hoặc KOH) hòa tan trong alcohol (C₂H₅OH), đun nóng."
                explanation="Nguyên tử halogen X và nguyên tử H ở carbon bên cạnh cùng tách ra, hình thành liên kết đôi C=C. Nếu phân tử bất đối xứng, sản phẩm chính tuân theo quy tắc Zaitsev (tách H ở carbon bậc cao hơn, có ít H hơn)."
                takeaway="Không viết gộp NaOH ở vế trái với HBr ở vế phải; trong môi trường kiềm, HBr bị trung hòa tạo muối NaBr và H₂O."
                isHighlighted={highlightedReactionId === 'rxn-hal-elim'}
              >
                <ChemEquationBlock
                  label="Phương trình hóa học đầy đủ (bromoethane + NaOH trong ethanol):"
                  tex="\mathrm{CH_3{-}CH_2{-}\color{#EA580C}{Br} + NaOH \xrightarrow{C_2H_5OH,\ t^\circ} CH_2\color{#059669}{=}CH_2 + Na\color{#EA580C}{Br} + H_2O}"
                  tone="highlight"
                />
                <ChemEquationBlock
                  label="Sơ đồ biểu diễn sự tách HBr (chú ý: trong dung dịch kiềm, HBr tiếp tục phản ứng với NaOH tạo NaBr và H₂O):"
                  tex="\mathrm{CH_3{-}CH_2{-}\color{#EA580C}{Br} \xrightarrow{NaOH/C_2H_5OH,\ t^\circ} CH_2\color{#059669}{=}CH_2 + \color{#7C3AED}{H}\color{#EA580C}{Br}}"
                  tone="amber"
                />
                {renderZoomableFigure(
                  'Minh họa quy tắc Zaitsev khi tách HBr từ 2-bromobutane',
                  'Tách H ở C3 (bậc II, ít H hơn) cho sản phẩm chính but-2-ene; tách H ở C1 (bậc I, nhiều H hơn) cho sản phẩm phụ but-1-ene.',
                  <HalogenEliminationZaitsevSvg />,
                  'Sơ đồ 4',
                )}
              </ReactionCard>

              {/* Highlighted 2-column comparison box: NaOH in water vs NaOH in ethanol */}
              <div className="rounded-2xl border border-blue-200 bg-[#F5F8FF] p-4 sm:p-5 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-blue-800">
                  So sánh bắt buộc nhớ: Vai trò của dung môi khi dùng NaOH với dẫn xuất halogen
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                  <div className="rounded-xl bg-white border border-blue-200/80 p-4 space-y-1.5">
                    <div className="font-extrabold text-blue-800">
                      1. NaOH trong nước, đun nóng
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Ưu tiên xảy ra <strong>phản ứng thế</strong> nguyên tử halogen bằng nhóm –OH → tạo <strong>alcohol</strong>.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-orange-200/80 p-4 space-y-1.5">
                    <div className="font-extrabold text-orange-800">
                      2. NaOH trong ethanol, đun nóng
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Ưu tiên xảy ra <strong>phản ứng tách HX</strong> → tạo <strong>alkene</strong> (ưu tiên sản phẩm chính theo quy tắc Zaitsev).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ---------- 4.2 ALCOHOL ---------- */}
            <div id="c5-sub-alcohol" className="scroll-mt-24 space-y-4 pt-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-blue-100 text-blue-800 font-black text-xs flex items-center justify-center">
                  4.2
                </span>
                <h4 className="text-lg font-black text-slate-900">Alcohol</h4>
              </div>

              <ReactionCard
                id="rxn-alc-na"
                indexLabel="4.2.a • Alcohol"
                title="Phản ứng thế nguyên tử H của nhóm –OH (tác dụng với kim loại Na)"
                scope="Các alcohol đơn chức và đa chức (mẫu khan)."
                conditions="Điều kiện thường (tiếp xúc trực tiếp với kim loại Na)."
                explanation="Liên kết O–H phân cực về phía oxygen nên nguyên tử H của nhóm –OH có độ linh động nhất định, bị kim loại kiềm (Na, K) đẩy ra tạo khí H₂."
                phenomenon="Mẩu Na tan dần, có bọt khí không màu (H₂) thoát ra."
                takeaway="Alcohol tác dụng với kim loại Na nhưng KHÔNG tác dụng với dung dịch NaOH."
                isHighlighted={highlightedReactionId === 'rxn-alc-na'}
              >
                <ChemEquationBlock
                  label="Phương trình tổng quát (alcohol đơn chức):"
                  tex="\mathrm{2R{-}\color{#1D4ED8}{O}\color{#7C3AED}{H} + 2Na \longrightarrow 2R{-}\color{#059669}{ONa} + \color{#7C3AED}{H}_2\uparrow}"
                />
                <ChemEquationBlock
                  label="Ví dụ minh họa (ethanol + Na):"
                  tex="\mathrm{2CH_3{-}CH_2{-}\color{#1D4ED8}{O}\color{#7C3AED}{H} + 2Na \longrightarrow 2CH_3{-}CH_2{-}\color{#059669}{ONa} + \color{#7C3AED}{H}_2\uparrow}"
                  caption="Sản phẩm hữu cơ: sodium ethoxide"
                  tone="highlight"
                />
              </ReactionCard>

              <ReactionCard
                id="rxn-alc-ether"
                indexLabel="4.2.b • Alcohol"
                title="Phản ứng tách nước giữa hai phân tử alcohol tạo ether"
                scope="Alcohol đơn chức (điển hình là ethanol)."
                conditions="Xúc tác H₂SO₄ đặc, đun nóng ở khoảng 140 °C."
                explanation="Hai phân tử alcohol tách 1 phân tử nước (một phân tử mất nhóm –OH, phân tử kia mất nguyên tử H của nhóm –OH), hình thành cầu nối –O– của ether."
                takeaway="Nhiệt độ quyết định hướng phản ứng của ethanol với H₂SO₄ đặc: 140 °C tạo diethyl ether."
                isHighlighted={highlightedReactionId === 'rxn-alc-ether'}
              >
                <ChemEquationBlock
                  label="Ví dụ đặc trưng (ethanol → diethyl ether):"
                  tex="\mathrm{2CH_3{-}CH_2{-}\color{#1D4ED8}{OH} \xrightarrow{H_2SO_4\text{ đặc},\ 140\,^\circ\mathrm{C}} CH_3{-}CH_2{-}\color{#059669}{O}{-}CH_2{-}CH_3 + H_2O}"
                  caption="Sản phẩm chính: diethyl ether"
                  tone="highlight"
                />
              </ReactionCard>

              <ReactionCard
                id="rxn-alc-alkene"
                indexLabel="4.2.c • Alcohol"
                title="Phản ứng tách nước nội phân tử tạo alkene"
                scope="Alcohol no, đơn chức, mạch hở từ C2 trở lên có nguyên tử H ở nguyên tử carbon liền kề carbon mang nhóm –OH."
                conditions="Xúc tác H₂SO₄ đặc (hoặc Al₂O₃), đun nóng (với ethanol là 180 °C)."
                explanation="Nhóm –OH tách cùng nguyên tử H ở carbon kề bên tạo liên kết đôi C=C và H₂O. Với alcohol bất đối xứng, sản phẩm chính tuân theo quy tắc Zaitsev."
                takeaway="Methanol (CH₃OH) không có carbon kề nên không tách nước tạo alkene; ethanol tách nước ở 180 °C tạo ethylene."
                isHighlighted={highlightedReactionId === 'rxn-alc-alkene'}
              >
                <ChemEquationBlock
                  label="Ví dụ đặc trưng (ethanol → ethylene):"
                  tex="\mathrm{CH_3{-}CH_2{-}\color{#1D4ED8}{OH} \xrightarrow{H_2SO_4\text{ đặc},\ 180\,^\circ\mathrm{C}} CH_2\color{#059669}{=}CH_2 + H_2O}"
                  tone="highlight"
                />
                {renderZoomableFigure(
                  'Quy tắc Zaitsev khi tách nước alcohol bất đối xứng (pentan-2-ol)',
                  'Tách –OH cùng H ở carbon C3 (bậc II) tạo sản phẩm chính pent-2-ene; tách cùng H ở C1 tạo sản phẩm phụ pent-1-ene.',
                  <AlcoholZaitsevPentan2olSvg />,
                  'Sơ đồ 5',
                )}
              </ReactionCard>

              <ReactionCard
                id="rxn-alc-cuo"
                indexLabel="4.2.d • Alcohol"
                title="Phản ứng oxi hóa không hoàn toàn bằng CuO"
                scope="Alcohol bậc I và alcohol bậc II (có ít nhất 1 nguyên tử H gắn vào carbon mang nhóm –OH). Alcohol bậc III không bị oxi hóa bởi CuO trong điều kiện đang xét."
                conditions="Đun nóng với CuO (t°)."
                explanation="Nguyên tử H của nhóm –OH và 1 nguyên tử H trên carbon gắn –OH bị tách ra kết hợp với O của CuO tạo H₂O, đồng thời hình thành nhóm carbonyl C=O."
                phenomenon="Chất rắn CuO màu đen chuyển dần sang chất rắn màu đỏ (Cu), xuất hiện hơi nước."
                takeaway="Với CuO (t°): Alcohol bậc I → Aldehyde; Alcohol bậc II → Ketone; Alcohol bậc III không phản ứng với CuO (không suy rộng sang mọi tác nhân oxi hóa khác)."
                isHighlighted={highlightedReactionId === 'rxn-alc-cuo'}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <ChemEquationBlock
                    label="Tổng quát alcohol bậc I → aldehyde:"
                    tex="\mathrm{R{-}CH_2{-}OH + CuO \xrightarrow{t^\circ} R{-}CHO + Cu + H_2O}"
                  />
                  <ChemEquationBlock
                    label="Tổng quát alcohol bậc II → ketone:"
                    tex="\mathrm{R{-}CH(OH){-}R' + CuO \xrightarrow{t^\circ} R{-}CO{-}R' + Cu + H_2O}"
                  />
                </div>
                {renderZoomableFigure(
                  'Ví dụ oxi hóa ethanol và propan-2-ol bằng CuO (vẽ rõ liên kết đôi C=O)',
                  'Liên kết đôi C=O được vẽ tường minh giúp phân biệt nhóm aldehyde (–CH=O) với nhóm ketone (>C=O).',
                  <AlcoholCuOEquationsSvg />,
                  'Sơ đồ 6',
                )}
              </ReactionCard>

              <ReactionCard
                id="rxn-alc-burn"
                indexLabel="4.2.e • Alcohol"
                title="Phản ứng cháy (oxi hóa hoàn toàn)"
                scope="Alcohol no, đơn chức, mạch hở có công thức CₙH₂ₙ₊₁OH (n ≥ 1)."
                conditions="Đốt cháy trong khí oxygen (t°)."
                explanation="Alcohol cháy tỏa nhiều nhiệt, tạo CO₂ và H₂O; ethanol cháy với ngọn lửa màu xanh lam nhạt."
                phenomenon="Cháy tỏa nhiệt mạnh, tạo ngọn lửa màu xanh lam nhạt (đối với ethanol)."
                takeaway="Hệ quả n(H₂O) − n(CO₂) = n(alcohol) CHỈ áp dụng cho alcohol no, đơn chức, mạch hở (và tổng quát là alcohol no, mạch hở); không áp dụng cho alcohol không no hoặc có vòng thơm."
                isHighlighted={highlightedReactionId === 'rxn-alc-burn'}
              >
                <ChemEquationBlock
                  label="Phương trình cháy tổng quát (alcohol no, đơn chức, mạch hở, n ≥ 1):"
                  tex="\mathrm{C}_n\mathrm{H}_{2n+1}\mathrm{OH} + \frac{3n}{2}\mathrm{O}_2 \xrightarrow{t^\circ} n\mathrm{CO}_2 + (n+1)\mathrm{H}_2\mathrm{O}"
                />
                <ChemEquationBlock
                  label="Ví dụ minh họa (đốt cháy ethanol):"
                  tex="\mathrm{CH_3{-}CH_2{-}OH + 3O_2 \xrightarrow{t^\circ} 2CO_2 + 3H_2O}"
                  caption="Hệ quả trong phạm vi công thức trên: n(H₂O) > n(CO₂) và n(H₂O) − n(CO₂) = n(alcohol)"
                  tone="highlight"
                />
              </ReactionCard>

              <ReactionCard
                id="rxn-alc-cuoh2"
                indexLabel="4.2.f • Polyalcohol có nhóm –OH liền kề"
                title="Phản ứng riêng của polyalcohol có các nhóm –OH liền kề với Cu(OH)₂"
                scope="Các alcohol đa chức có ít nhất hai nhóm –OH gắn vào nguyên tử carbon liền kề nhau (như ethylene glycol, glycerol). Không kết luận mọi polyalcohol đều phản ứng."
                conditions="Điều kiện thường, dùng kết tủa Cu(OH)₂ mới tạo."
                explanation="Hai nhóm –OH kề nhau phối trí tạo vòng phức chất bền với ion Cu²⁺ tan tốt trong nước; ethanol chỉ có một nhóm –OH nên không tạo được phức này."
                phenomenon="Kết tủa Cu(OH)₂ màu xanh lam bị hòa tan, tạo thành dung dịch phức chất màu xanh lam đậm."
                takeaway="Phản ứng với Cu(OH)₂ dùng để phân biệt ethylene glycol, glycerol với ethanol (hoặc alcohol đơn chức)."
                isHighlighted={highlightedReactionId === 'rxn-alc-cuoh2'}
              >
                {renderZoomableFigure(
                  'So sánh vị trí nhóm –OH liền kề của ethylene glycol, glycerol với ethanol',
                  'Ethylene glycol và glycerol đều có các nhóm –OH gắn ở những nguyên tử C kề nhau nên hòa tan được Cu(OH)₂.',
                  <PolyalcoholAdjacentOhSvg />,
                  'Sơ đồ 7',
                )}
                {renderZoomableFigure(
                  'Phương trình tạo phức xanh lam đậm giữa ethylene glycol và Cu(OH)₂ (SGK trang 125)',
                  'Tỉ lệ mol phản ứng: 2 mol ethylene glycol (hoặc glycerol) hòa tan 1 mol Cu(OH)₂ tạo phức chất tan màu xanh lam đậm và 2 mol H₂O.',
                  <CopperEthyleneGlycolComplexSvg />,
                  'Sơ đồ 8',
                )}
              </ReactionCard>
            </div>

            {/* ---------- 4.3 PHENOL ---------- */}
            <div id="c5-sub-phenol" className="scroll-mt-24 space-y-4 pt-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center">
                  4.3
                </span>
                <h4 className="text-lg font-black text-slate-900">Phenol</h4>
              </div>

              <ReactionCard
                id="rxn-phe-acid"
                indexLabel="4.3.a • Phenol — Nhóm –OH"
                title="Tính acid yếu (phản ứng thế nguyên tử H của nhóm –OH)"
                scope="Phenol (C₆H₅OH) và các dẫn xuất phenol."
                conditions="Điều kiện thường trong nước hoặc dung dịch kiềm / muối carbonate."
                explanation="Vòng benzene hút electron làm liên kết O–H phân cực mạnh hơn nhiều so với alcohol, giúp phenol thể hiện tính acid yếu (phân li yếu trong nước, tác dụng với Na, NaOH và dung dịch Na₂CO₃)."
                phenomenon="Huyền phù phenol ít tan trong nước chuyển thành dung dịch trong suốt khi thêm dung dịch NaOH hoặc Na₂CO₃ (không có bọt khí CO₂ thoát ra với Na₂CO₃). Dung dịch phenol không làm đổi màu quỳ tím."
                takeaway="Phenol tác dụng với dung dịch NaOH và Na₂CO₃ (tạo NaHCO₃, thuận nghịch, không tạo CO₂), nhưng quá yếu nên không làm đổi màu quỳ tím. Alcohol thông thường như ethanol không phản ứng với dung dịch NaOH."
                isHighlighted={highlightedReactionId === 'rxn-phe-acid'}
              >
                {renderZoomableFigure(
                  'Bốn phương trình thể hiện tính acid yếu của phenol',
                  'Lưu ý dấu mũi tên thuận nghịch (⇌) ở cân bằng phân li trong nước và phản ứng với dung dịch Na₂CO₃ tạo NaHCO₃ (không giải phóng CO₂).',
                  <PhenolAcidAllFourEqSvg />,
                  'Sơ đồ 9',
                )}
              </ReactionCard>

              <ReactionCard
                id="rxn-phe-br2"
                indexLabel="4.3.b • Phenol — Vòng benzene"
                title="Phản ứng thế nguyên tử H của vòng thơm với nước bromine (bromine hóa)"
                scope="Phenol (C₆H₅OH) trong dung dịch nước."
                conditions="Điều kiện thường (KHÔNG cần xúc tác FeBr₃, KHÔNG cần đun nóng)."
                explanation="Nhóm –OH đẩy electron vào vòng benzene, làm tăng mạnh mật độ electron ở các vị trí ortho (2, 6) và para (4) khiến phản ứng thế xảy ra rất dễ, đồng thời vào cả 3 vị trí."
                phenomenon="Nước bromine bị mất màu và xuất hiện ngay kết tủa trắng 2,4,6-tribromophenol."
                takeaway="Phản ứng với nước bromine chứng minh vòng benzene trong phenol dễ thế hơn nhiều so với benzene và dùng để nhận biết phenol (xét đủ cả mất màu + kết tủa trắng)."
                isHighlighted={highlightedReactionId === 'rxn-phe-br2'}
              >
                {renderZoomableFigure(
                  'Phản ứng bromine hóa phenol tạo 2,4,6-tribromophenol',
                  'Hình 1 (theo tài liệu Bài 22): Giữ nguyên nhóm –OH màu xanh dương ở vị trí 1; 3 nguyên tử Br thế vào các vị trí 2, 4, 6 tạo kết tủa trắng 2,4,6-tribromophenol.',
                  <PhenolBrominationFig1Svg />,
                  'Hình 1',
                )}
              </ReactionCard>

              <ReactionCard
                id="rxn-phe-no2"
                indexLabel="4.3.c • Phenol — Vòng benzene"
                title="Phản ứng thế nguyên tử H của vòng thơm với HNO₃ đặc (nitro hóa)"
                scope="Phenol (C₆H₅OH) — trình bày ở mức độ kiến thức lý thuyết theo SGK."
                conditions="Dung dịch HNO₃ đặc, có xúc tác H₂SO₄ đặc, đun nóng (t°)."
                explanation="Nhóm –OH định hướng thế ưu tiên vào 3 vị trí ortho và para (2, 4, 6), tạo 2,4,6-trinitrophenol (picric acid); mỗi nhóm nitro liên kết với vòng qua nguyên tử nitrogen (N)."
                phenomenon="Tạo thành 2,4,6-trinitrophenol (picric acid) là chất rắn kết tinh màu vàng."
                takeaway="Nhóm –OH vẫn giữ nguyên; cả 3 nhóm nitro gắn ở vị trí 2, 4, 6 qua nguyên tử N (O₂N– bên trái và –NO₂ bên phải, phía dưới)."
                isHighlighted={highlightedReactionId === 'rxn-phe-no2'}
              >
                {renderZoomableFigure(
                  'Phản ứng nitro hóa phenol tạo 2,4,6-trinitrophenol (picric acid)',
                  'Hình 2 (theo tài liệu Bài 22): Giữ nguyên nhóm –OH màu xanh dương; phản ứng dùng HNO₃ đặc, xúc tác H₂SO₄ đặc, t° tạo tinh thể màu vàng 2,4,6-trinitrophenol.',
                  <PhenolNitrationFig2Svg />,
                  'Hình 2',
                )}
              </ReactionCard>
            </div>
          </section>

          {/* ============================================================== */}
          {/* SECTION V: NHẬN BIẾT VÀ PHÂN BIỆT                              */}
          {/* ============================================================== */}
          <section
            id="l22-sec-5"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center shrink-0">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-violet-700">
                    Phần V • Thực hành phân tích
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    V. Nhận biết và phân biệt
                  </h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-5')}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/90">
              <table className="w-full min-w-[680px] text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                    <th className="p-3.5 font-extrabold w-[170px]">Thuốc thử</th>
                    <th className="p-3.5 font-extrabold w-[175px]">Chất xét</th>
                    <th className="p-3.5 font-extrabold w-[220px]">Hiện tượng</th>
                    <th className="p-3.5 font-extrabold">Kết luận và giới hạn áp dụng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-slate-700 align-top">
                  {IDENTIFICATION_ROWS.map((row) => (
                    <tr key={row.reagent}>
                      <td className="p-3.5 font-extrabold text-slate-900 bg-slate-50/40">
                        {row.reagent}
                      </td>
                      <td className="p-3.5 font-semibold text-slate-800">{row.substances}</td>
                      <td className="p-3.5 leading-relaxed">{row.phenomenon}</td>
                      <td className="p-3.5 leading-relaxed">{row.conclusion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-4 py-3.5 flex items-start gap-2.5 text-sm text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Nguyên tắc quan trọng khi chọn thuốc thử:</strong> Không khẳng định một thuốc thử có thể nhận biết duy nhất một chất trong mọi hỗn hợp bất kì. Luôn đặt kết luận trong đúng danh sách các mẫu thử cần phân biệt và ghi nhận đầy đủ dấu hiệu (như màu dung dịch, kết tủa, khí).
              </p>
            </div>
          </section>

          {/* ============================================================== */}
          {/* SECTION VI: ĐIỀU CHẾ VÀ ỨNG DỤNG                               */}
          {/* ============================================================== */}
          <section
            id="l22-sec-6"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Factory className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Phần VI • Công nghiệp &amp; Đời sống
                  </div>
                  <h3 className="text-xl font-black text-slate-900">VI. Điều chế và ứng dụng</h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-6')}
            </div>

            {/* 6.1 Điều chế */}
            <div className="space-y-5">
              <h4 className="text-base font-black text-slate-900">1. Phương pháp điều chế chính</h4>

              {/* Ethanol */}
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 space-y-3">
                <div className="text-sm font-extrabold text-blue-800">
                  a) Điều chế ethanol (CH₃–CH₂–OH)
                </div>
                <ChemEquationBlock
                  label="Phương pháp tổng hợp (hydrate hóa ethylene trong công nghiệp):"
                  tex="\mathrm{CH_2{=}CH_2 + H_2O \xrightarrow{H_3PO_4,\ t^\circ} CH_3{-}CH_2{-}\color{#1D4ED8}{OH}}"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <ChemEquationBlock
                    label="Phương pháp sinh hóa — Bước 1 (thủy phân tinh bột):"
                    tex="\mathrm{(C_6H_{10}O_5)_n + nH_2O \xrightarrow{\text{enzyme}} nC_6H_{12}O_6}"
                  />
                  <ChemEquationBlock
                    label="Phương pháp sinh hóa — Bước 2 (lên men glucose):"
                    tex="\mathrm{C_6H_{12}O_6 \xrightarrow{\text{enzyme}} 2CH_3{-}CH_2{-}\color{#1D4ED8}{OH} + 2CO_2}"
                  />
                </div>
              </div>

              {/* Glycerol */}
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 space-y-3">
                <div className="text-sm font-extrabold text-blue-800">
                  b) Điều chế glycerol
                </div>
                {renderZoomableFigure(
                  'Tổng hợp glycerol từ propylene (3 giai đoạn)',
                  'Đây là sơ đồ chuyển hóa, lược bỏ sản phẩm phụ (không phải phương trình hóa học đã cân bằng). Ngoài ra, glycerol còn thu được từ quá trình thủy phân chất béo trong sản xuất xà phòng.',
                  <GlycerolSchemeSvg />,
                  'Sơ đồ 10',
                )}
              </div>

              {/* Phenol */}
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 space-y-3">
                <div className="text-sm font-extrabold text-emerald-800">
                  c) Điều chế phenol
                </div>
                {renderZoomableFigure(
                  'Điều chế phenol và acetone từ cumene trong công nghiệp',
                  'Sơ đồ chuyển hóa từ cumene (isopropylbenzene) qua 2 bước (1. O₂; 2. Dung dịch H₂SO₄) cho đồng thời phenol và acetone. Ngoài ra, phenol còn được tách từ nhựa than đá.',
                  <CumeneToPhenolSchemeSvg />,
                  'Sơ đồ 11',
                )}
              </div>
            </div>

            {/* 6.2 Ứng dụng */}
            <div className="space-y-4">
              <h4 className="text-base font-black text-slate-900">2. Ứng dụng tiêu biểu</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="rounded-2xl border border-orange-200/80 bg-orange-50/40 p-4 space-y-2">
                  <div className="font-extrabold text-orange-900">Dẫn xuất halogen</div>
                  <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                    <li>• Nguyên liệu sản xuất polymer (như PVC từ vinyl chloride, teflon từ tetrafluoroethylene).</li>
                    <li>• Làm dung môi hữu cơ, chất gây mê (trước đây), chất làm lạnh (cần kiểm soát hợp chất CFC gây suy giảm tầng ozone).</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4 space-y-2">
                  <div className="font-extrabold text-blue-900">Alcohol</div>
                  <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                    <li>• <strong>Ethanol:</strong> dung môi, sát khuẩn y tế, sản xuất đồ uống có cồn, nhiên liệu sinh học (xăng E5).</li>
                    <li>• <strong>Glycerol:</strong> chất giữ ẩm trong mỹ phẩm, dược phẩm, thực phẩm; sản xuất chất dẻo và thuốc nổ nitroglycerin.</li>
                    <li>• <strong>Methanol:</strong> dung môi công nghiệp, nguyên liệu tổng hợp hữu cơ.</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-2">
                  <div className="font-extrabold text-emerald-900">Phenol</div>
                  <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                    <li>• Nguyên liệu sản xuất nhựa phenol-formaldehyde (nhựa bakelite), chất kết dính.</li>
                    <li>• Sản xuất phẩm nhuộm, dược phẩm (như aspirin), chất diệt nấm mốc và hóa chất công nghiệp.</li>
                  </ul>
                </div>
              </div>

              {/* Short safety note on methanol & phenol */}
              <div className="rounded-2xl bg-rose-50/75 border border-rose-200 px-4 py-3.5 flex items-start gap-2.5 text-sm text-rose-950">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Lưu ý an toàn hóa chất (không đồng nhất ứng dụng với độ an toàn):</strong>{' '}
                  <strong>Methanol</strong> rất độc (uống nhầm có thể gây mù lòa hoặc tử vong, tuyệt đối không dùng làm đồ uống); <strong>phenol</strong> độc và gây bỏng nặng khi tiếp xúc với da, cần thao tác cẩn trọng và tuân thủ quy tắc an toàn phòng thí nghiệm.
                </p>
              </div>
            </div>
          </section>

          {/* ============================================================== */}
          {/* SECTION VII: SƠ ĐỒ HỆ THỐNG HÓA (SGK TRANG 134)                */}
          {/* ============================================================== */}
          <section
            id="l22-sec-7"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <GitBranch className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Phần VII • Liên kết toàn chương (SGK trang 134)
                  </div>
                  <h3 className="text-xl font-black text-slate-900">VII. Sơ đồ hệ thống hóa</h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-7')}
            </div>

            <Chapter5SystematizationMap onJumpToReaction={handleJumpToReaction} />
          </section>

          {/* ============================================================== */}
          {/* SECTION VIII: NHỮNG ĐIỂM DỄ NHẦM                               */}
          {/* ============================================================== */}
          <section
            id="l22-sec-8"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Phần VIII • Chốt kiến thức tránh sai sót
                  </div>
                  <h3 className="text-xl font-black text-slate-900">VIII. Những điểm dễ nhầm</h3>
                </div>
              </div>
              {renderSectionCheckbox('l22-sec-8')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MISCONCEPTION_CARDS.map((card) => (
                <div
                  key={card.number}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 space-y-3 flex flex-col"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-200/80 rounded-lg px-2 py-0.5 shrink-0 mt-0.5">
                      {card.number}
                    </span>
                    <h4 className="text-[15px] font-extrabold text-slate-900 leading-snug">
                      {card.title}
                    </h4>
                  </div>

                  <div className="rounded-xl bg-rose-50/70 border border-rose-200/70 px-3.5 py-2.5 text-xs sm:text-[13px] text-rose-950 leading-relaxed">
                    <strong className="font-extrabold text-rose-800">Hay nhầm: </strong>
                    {card.wrong}
                  </div>

                  <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/80 px-3.5 py-2.5 text-xs sm:text-[13px] text-emerald-950 leading-relaxed flex-1">
                    <strong className="font-extrabold text-emerald-800">Phân biệt đúng: </strong>
                    {card.right}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer back-to-top button */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => scrollToSection('l22-sec-1')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Về đầu bài ôn tập</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Lightbox Zoom Modal for complex SVGs */}
      {zoomItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomItem.title}
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setZoomItem(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div className="text-sm sm:text-base font-extrabold text-slate-900">
                {zoomItem.title}
              </div>
              <button
                type="button"
                onClick={() => setZoomItem(null)}
                aria-label="Đóng cửa sổ phóng to"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-auto bg-white flex-1">
              <div className="min-w-[640px]">{zoomItem.content}</div>
            </div>
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {zoomItem.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
