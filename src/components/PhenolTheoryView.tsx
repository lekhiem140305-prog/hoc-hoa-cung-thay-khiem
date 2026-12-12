import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Factory,
  FlaskConical,
  Hash,
  Layers,
  Lightbulb,
  Maximize2,
  Package,
  ShieldAlert,
  Sparkles,
  Thermometer,
  X,
} from 'lucide-react';
import { ChemEquationBlock, ChemFormula } from './ChemFormula';
import {
  PhenolRingNumberingSvg,
  PhenolVsBenzylAlcoholSvg,
} from './PhenolChemDiagrams';

interface PhenolTheoryViewProps {
  userId?: string;
}

interface TocItem {
  id: string;
  label: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'l21-sec-1', label: 'I. Khái niệm, đồng phân và danh pháp' },
  { id: 'l21-sec-2', label: 'II. Đặc điểm cấu tạo' },
  { id: 'l21-sec-3', label: 'III. Tính chất vật lí' },
  { id: 'l21-sec-4', label: 'IV. Tính chất hóa học' },
  { id: 'l21-sec-5', label: 'V. Ứng dụng' },
  { id: 'l21-sec-6', label: 'VI. Điều chế' },
];

interface ZoomItem {
  title: string;
  caption: string;
  content: React.ReactNode;
}

const NOMENCLATURE_ROWS = [
  {
    figNo: '(1)',
    commonName: 'phenol',
    iupacName: 'phenol (tên IUPAC được giữ lại)',
    structureNote: 'C₆H₅OH – một nhóm –OH liên kết trực tiếp với vòng benzene',
  },
  {
    figNo: '(2)',
    commonName: 'o-cresol',
    iupacName: '2-methylphenol',
    structureNote: 'C gắn –OH là vị trí 1; nhóm –CH₃ ở vị trí 2 (vị trí tương đối 1,2 – ortho)',
  },
  {
    figNo: '(3)',
    commonName: 'm-cresol',
    iupacName: '3-methylphenol',
    structureNote: 'C gắn –OH là vị trí 1; nhóm –CH₃ ở vị trí 3 (vị trí tương đối 1,3 – meta)',
  },
  {
    figNo: '(4)',
    commonName: 'p-cresol',
    iupacName: '4-methylphenol',
    structureNote: 'C gắn –OH là vị trí 1; nhóm –CH₃ ở vị trí 4 (vị trí tương đối 1,4 – para)',
  },
  {
    figNo: '(5)',
    commonName: 'hydroquinone',
    iupacName: 'benzene-1,4-diol',
    structureNote: 'Hai nhóm –OH liên kết trực tiếp với vòng benzene ở vị trí 1,4',
  },
];

const PHYSICAL_PROPERTIES_ROWS = [
  {
    property: 'Trạng thái ở điều kiện thường',
    value: 'Chất rắn, không màu.',
  },
  {
    property: 'Nhiệt độ nóng chảy và nhiệt độ sôi',
    value: 'Nhiệt độ nóng chảy: 43 °C; nhiệt độ sôi: 181,8 °C.',
  },
  {
    property: 'Độ tan trong nước',
    value:
      'Ít tan ở điều kiện thường: 8,42 g/100 g nước ở 25 °C. Tan nhiều khi đun nóng; theo tài liệu, tan vô hạn ở 66 °C.',
  },
  {
    property: 'Độ tan trong dung môi hữu cơ',
    value: 'Tan tốt trong ethanol, ether và acetone.',
  },
  {
    property: 'Tính độc và an toàn',
    value: 'Phenol độc và có thể gây bỏng khi tiếp xúc với da; phải cẩn thận khi sử dụng.',
  },
];

const REACTION_SUMMARY_ROWS = [
  {
    site: 'Thế nguyên tử H của nhóm –OH (tính acid yếu)',
    reagents: 'H₂O (phân li yếu), kim loại Na, dung dịch NaOH, dung dịch Na₂CO₃',
    productFeature:
      'Tạo ion phenolate (C₆H₅O⁻) hoặc muối sodium phenolate (C₆H₅ONa) tan trong nước; phản ứng với Na giải phóng H₂; với Na₂CO₃ tạo NaHCO₃ (không tạo CO₂).',
  },
  {
    site: 'Thế nguyên tử H của vòng thơm (ưu tiên vị trí 2, 4, 6)',
    reagents: 'Nước bromine (Br₂) ở điều kiện thường; HNO₃ đặc (xúc tác H₂SO₄ đặc, t°)',
    productFeature:
      'Nhóm –OH được giữ nguyên; thế đồng thời vào 3 vị trí ortho và para (2, 4, 6) tạo kết tủa trắng 2,4,6-tribromophenol hoặc tinh thể vàng 2,4,6-trinitrophenol (picric acid).',
  },
];

export const PhenolTheoryView: React.FC<PhenolTheoryViewProps> = ({ userId = 'guest' }) => {
  const storageKey = `hh11_lesson21_understood_${userId}`;

  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [showRingNumbers, setShowRingNumbers] = useState<boolean>(true);
  const [zoomItem, setZoomItem] = useState<ZoomItem | null>(null);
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
  const topContainerRef = useRef<HTMLDivElement | null>(null);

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
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const understoodCount = useMemo(
    () => TOC_ITEMS.filter((item) => understoodMap[item.id]).length,
    [understoodMap]
  );

  // Scroll spy: highlights exactly 1 section at a time
  useEffect(() => {
    const updateActiveOnScroll = () => {
      if (isProgrammaticScrollRef.current) return;
      const offset = 155;
      let current = TOC_ITEMS[0].id;
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = item.id;
        }
      }
      setActiveSectionId(current);
    };

    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
    updateActiveOnScroll();
    return () => window.removeEventListener('scroll', updateActiveOnScroll);
  }, []);

  // Close zoom lightbox with Escape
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

  const scrollToTopToc = () => {
    topContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.innerWidth < 1024) {
      setMobileTocOpen(true);
    }
  };

  const renderZoomFigure = ({
    title,
    caption,
    content,
    zoomContent,
    extraHeaderAction,
  }: {
    title: string;
    caption: string;
    content: React.ReactNode;
    zoomContent?: React.ReactNode;
    extraHeaderAction?: React.ReactNode;
  }) => (
    <figure className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs sm:text-[13px] font-bold text-slate-700">{title}</span>
        <div className="flex items-center gap-2 shrink-0">
          {extraHeaderAction}
          <button
            type="button"
            onClick={() =>
              setZoomItem({
                title,
                caption,
                content: zoomContent || content,
              })
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2155FF] text-xs font-bold transition-colors cursor-pointer"
            aria-label={`Phóng to hình: ${title}`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Phóng to</span>
          </button>
        </div>
      </div>
      <div
        role="button"
        tabIndex={0}
        onClick={() =>
          setZoomItem({
            title,
            caption,
            content: zoomContent || content,
          })
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoomItem({
              title,
              caption,
              content: zoomContent || content,
            });
          }
        }}
        className="overflow-x-auto rounded-xl bg-white cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-blue-500/40"
      >
        {content}
      </div>
      <figcaption className="mt-3 pt-2.5 border-t border-slate-100 text-[13px] sm:text-sm text-slate-600 leading-relaxed text-center">
        {caption}
      </figcaption>
    </figure>
  );

  const renderSectionFooter = (sectionIndex: number) => {
    const item = TOC_ITEMS[sectionIndex];
    const nextItem = TOC_ITEMS[sectionIndex + 1];
    const checked = !!understoodMap[item.id];

    return (
      <div className="pt-4 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={scrollToTopToc}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Quay lại mục lục</span>
          </button>
          {nextItem && (
            <button
              type="button"
              onClick={() => scrollToSection(nextItem.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF4FF] hover:bg-blue-100 text-[#1D4ED8] text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Mục tiếp theo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleUnderstood(item.id)}
          aria-pressed={checked}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            checked
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-[#EEF4FF] hover:text-[#2155FF]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{checked ? 'Đã hiểu mục này' : 'Đánh dấu đã hiểu mục này'}</span>
        </button>
      </div>
    );
  };

  const progressPercent = Math.round((understoodCount / TOC_ITEMS.length) * 100);

  return (
    <div
      ref={topContainerRef}
      className="bg-[#F5F8FF] -mx-2 sm:mx-0 px-2 sm:px-4 py-4 sm:py-5 rounded-[22px] border border-[#E2E8F0]"
    >
      {/* Mobile Sticky Collapsible TOC */}
      <div className="lg:hidden sticky top-2 z-30 mb-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            className="w-full min-h-11 flex items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer hover:bg-[#EFF6FF] transition-colors"
            aria-expanded={mobileTocOpen}
          >
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8] shrink-0">
                Mục lục bài học
              </span>
              <span className="text-xs font-semibold text-[#64748B] truncate">
                • {TOC_ITEMS.find((t) => t.id === activeSectionId)?.label}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold text-[#2563EB] tabular-nums">
                {understoodCount}/{TOC_ITEMS.length}
              </span>
              {mobileTocOpen ? (
                <ChevronUp className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              )}
            </div>
          </button>

          {mobileTocOpen && (
            <nav
              aria-label="Mục lục bài học trên điện thoại"
              className="px-3 pb-3 pt-1 border-t border-[#E2E8F0] space-y-1"
            >
              {TOC_ITEMS.map((item) => {
                const isActive = activeSectionId === item.id;
                const isDone = !!understoodMap[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full min-h-11 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-[13.5px] font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                        : 'text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    <span className="leading-snug">{item.label}</span>
                    {isDone && (
                      <Check
                        className="w-4 h-4 shrink-0 text-[#0D9488]"
                        aria-label="Đã hiểu"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout: Sticky Left TOC (272px) + Content Right */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Desktop Sticky TOC matching reference design */}
        <aside className="hidden lg:block w-[272px] shrink-0 sticky top-20">
          <div className="bg-white rounded-[20px] border border-[#E2E8F0] shadow-xs p-4">
            <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#E2E8F0]">
              <BookOpen className="w-4 h-4 text-[#2563EB]" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                Mục lục bài học
              </h3>
            </div>

            <nav aria-label="Mục lục bài học" className="space-y-1.5">
              {TOC_ITEMS.map((item) => {
                const isActive = activeSectionId === item.id;
                const isDone = !!understoodMap[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-[13.5px] font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] shadow-2xs'
                        : 'text-[#1E293B] border border-transparent hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    <span className="leading-snug">{item.label}</span>
                    {isDone && (
                      <Check
                        className="w-4 h-4 shrink-0 text-[#0D9488]"
                        aria-label="Đã hiểu"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Self-study Progress Bar */}
            <div className="mt-4 pt-3.5 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-[#64748B]">Tiến độ tự học</span>
                <span className="text-[#2563EB] tabular-nums">
                  {understoodCount}/{TOC_ITEMS.length} mục
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Content Column */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* ============================================================== */}
          {/* SECTION I: KHÁI NIỆM, ĐỒNG PHÂN VÀ DANH PHÁP                   */}
          {/* ============================================================== */}
          <section
            id="l21-sec-1"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2155FF] font-black text-base flex items-center justify-center shrink-0">
                I
              </span>
              <h3 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                Khái niệm, đồng phân và danh pháp
              </h3>
            </div>

            {/* 1. Khái niệm */}
            <div className="space-y-3">
              <h4 className="text-[17px] font-extrabold text-[#1E3A8A]">1. Khái niệm</h4>
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] text-[15.5px] sm:text-[16.5px] text-slate-800 leading-[1.7] space-y-2.5">
                <p>
                  <strong className="text-[#1D4ED8]">Phenol</strong> là những hợp chất hữu cơ trong phân tử có nhóm{' '}
                  <strong className="text-[#DC2626]">–OH</strong> liên kết <strong>trực tiếp</strong> với nguyên tử
                  carbon của vòng benzene.
                </p>
                <p>
                  Hợp chất phenol đơn giản nhất có công thức cấu tạo là{' '}
                  <strong className="text-slate-900">
                    <ChemFormula tex="\mathrm{C_6H_5\text{–}OH}" />
                  </strong>{' '}
                  (công thức phân tử{' '}
                  <strong className="text-slate-900">
                    <ChemFormula tex="\mathrm{C_6H_6O}" />
                  </strong>
                  ), có tên riêng là <strong className="text-[#1D4ED8]">phenol</strong>.
                </p>
              </div>
            </div>

            {/* So sánh phenol và benzyl alcohol */}
            <div className="space-y-3">
              <h4 className="text-[17px] font-extrabold text-[#1E3A8A]">
                2. Phân biệt phenol và benzyl alcohol
              </h4>
              <p className="text-[15.5px] sm:text-[16.5px] text-slate-700 leading-[1.7]">
                Khi nhận diện hợp chất phenol, cần quan sát vị trí liên kết của nhóm{' '}
                <strong className="text-[#DC2626]">–OH</strong>: ở phenol (
                <ChemFormula tex="\mathrm{C_6H_5\text{–}OH}" />
                ), nhóm <strong className="text-[#DC2626]">–OH</strong> gắn trực tiếp vào nguyên tử carbon của vòng
                benzene; còn ở <strong>benzyl alcohol</strong> (
                <ChemFormula tex="\mathrm{C_6H_5\text{–}CH_2\text{–}OH}" />
                ), nhóm –OH gắn với nguyên tử carbon no của nhóm –CH₂– nên thuộc loại <strong>alcohol</strong>.
              </p>

              {renderZoomFigure({
                title: 'So sánh cấu tạo: Phenol và Benzyl alcohol',
                caption:
                  'Nhóm –OH trong phenol liên kết trực tiếp với carbon của vòng benzene; trong benzyl alcohol, nhóm –OH liên kết với carbon của nhóm –CH₂–.',
                content: (
                  <div className="py-1 flex justify-center">
                    <PhenolVsBenzylAlcoholSvg />
                  </div>
                ),
              })}

              {/* Hộp Dễ nhầm bắt buộc */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[15px] sm:text-[15.5px] text-amber-950 leading-[1.68] space-y-1">
                  <div className="font-extrabold text-amber-900">Dễ nhầm</div>
                  <p>
                    Benzyl alcohol có –OH gắn với carbon của nhóm –CH₂– nên <strong>không thuộc nhóm phenol</strong>.
                    Benzyl alcohol và các cresol có cùng công thức phân tử{' '}
                    <strong>
                      <ChemFormula tex="\mathrm{C_7H_8O}" />
                    </strong>{' '}
                    nhưng thuộc các loại hợp chất khác nhau.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Đồng phân và danh pháp */}
            <div className="space-y-4">
              <h4 className="text-[17px] font-extrabold text-[#1E3A8A]">3. Đồng phân và danh pháp</h4>
              <p className="text-[15.5px] sm:text-[16.5px] text-slate-700 leading-[1.7]">
                Với các <strong>methylphenol</strong> (cresol), nguyên tử carbon của vòng benzene gắn nhóm{' '}
                <strong className="text-[#DC2626]">–OH</strong> được đánh số là vị trí <strong>1</strong>. Nhóm{' '}
                <ChemFormula tex="\mathrm{\text{–}CH_3}" /> ở các vị trí <strong>2, 3, 4</strong> lần lượt tương ứng
                với các tiền tố <em>o-</em> (<em>ortho</em>, vị trí tương đối 1,2), <em>m-</em> (<em>meta</em>, vị trí
                tương đối 1,3) và <em>p-</em> (<em>para</em>, vị trí tương đối 1,4). Hợp chất có hai nhóm –OH ở vị trí
                1,4 trên vòng benzene gọi là <strong>benzene-1,4-diol</strong> (tên thông thường:{' '}
                <strong>hydroquinone</strong>).
              </p>

              {/* Ảnh gốc 5 chất từ PDF trang 1 */}
              {renderZoomFigure({
                title: 'Hình 21.1. Công thức cấu tạo của một số hợp chất phenol thường gặp',
                caption:
                  '(1) phenol; (2) o-cresol (2-methylphenol); (3) m-cresol (3-methylphenol); (4) p-cresol (4-methylphenol); (5) hydroquinone (benzene-1,4-diol).',
                content: (
                  <div className="flex justify-center p-2">
                    <img
                      src="/images/phenol/fig1_phenol_isomers_5.jpg"
                      alt="Năm công thức cấu tạo của các hợp chất phenol: (1) phenol, (2) o-cresol, (3) m-cresol, (4) p-cresol và (5) hydroquinone"
                      className="w-full max-w-[780px] min-w-[540px] h-auto object-contain rounded-lg"
                    />
                  </div>
                ),
                zoomContent: (
                  <img
                    src="/images/phenol/fig1_phenol_isomers_5.jpg"
                    alt="Năm công thức cấu tạo của các hợp chất phenol: (1) phenol, (2) o-cresol, (3) m-cresol, (4) p-cresol và (5) hydroquinone"
                    className="w-full max-w-[1100px] h-auto object-contain mx-auto"
                  />
                ),
              })}

              {/* Bảng danh pháp tách rõ 4 cột theo chuẩn hóa học */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left border-collapse">
                    <thead>
                      <tr className="bg-[#EEF4FF] text-[#1E3A8A] text-[13.5px] font-extrabold border-b border-slate-200">
                        <th className="py-3 px-4 w-16 text-center">Hình</th>
                        <th className="py-3 px-4 w-40">Tên thông thường</th>
                        <th className="py-3 px-4 w-56">Tên gọi IUPAC / Tên thay thế</th>
                        <th className="py-3 px-4">Công thức / Đặc điểm cấu tạo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[14.5px] sm:text-[15px] text-slate-700">
                      {NOMENCLATURE_ROWS.map((row) => (
                        <tr key={row.figNo} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 text-center font-extrabold text-[#2155FF]">
                            {row.figNo}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900">{row.commonName}</td>
                          <td className="py-3 px-4 font-semibold text-[#1D4ED8]">{row.iupacName}</td>
                          <td className="py-3 px-4 leading-relaxed">{row.structureNote}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Hộp Ghi nhớ */}
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-[15px] sm:text-[15.5px] text-emerald-950 leading-[1.68]">
                  <strong className="text-emerald-900">Ghi nhớ: </strong>
                  Khi gọi tên dẫn xuất của phenol, luôn đánh số <strong>1</strong> tại nguyên tử carbon của vòng benzene
                  liên kết với nhóm <strong>–OH</strong>; các tiền tố <em>o-</em>, <em>m-</em>, <em>p-</em> lần lượt chỉ
                  vị trí tương đối <strong>1,2</strong>; <strong>1,3</strong>; <strong>1,4</strong>.
                </div>
              </div>
            </div>

            {renderSectionFooter(0)}
          </section>

          {/* ============================================================== */}
          {/* SECTION II: ĐẶC ĐIỂM CẤU TẠO                                   */}
          {/* ============================================================== */}
          <section
            id="l21-sec-2"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2155FF] font-black text-base flex items-center justify-center shrink-0">
                II
              </span>
              <h3 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                Đặc điểm cấu tạo
              </h3>
            </div>

            <p className="text-[15.5px] sm:text-[16.5px] text-slate-700 leading-[1.7]">
              Trong phân tử phenol, nhóm <strong className="text-[#DC2626]">–OH</strong> gắn trực tiếp với vòng benzene
              nên giữa chúng có <strong>ảnh hưởng qua lại</strong> rõ rệt. Chính đặc điểm cấu tạo này quyết định hai
              hướng phản ứng hóa học đặc trưng của phenol.
            </p>

            {/* Hình 2: Công thức cấu tạo và mô hình phân tử của phenol */}
            {renderZoomFigure({
              title: 'Hình 21.2. (a) Công thức cấu tạo và (b) mô hình phân tử của phenol',
              caption:
                'Chú thích màu mô hình phân tử (b): quả cầu đỏ là nguyên tử oxygen (O), xám đậm là nguyên tử carbon (C), xám nhạt / trắng là nguyên tử hydrogen (H).',
              content: (
                <div className="space-y-3 p-2">
                  <div className="flex justify-center">
                    <img
                      src="/images/phenol/fig2_phenol_structure_model.jpg"
                      alt="(a) Công thức cấu tạo và (b) mô hình phân tử dạng cầu-thanh của phenol với nguyên tử O màu đỏ, C màu xám đậm và H màu xám nhạt"
                      className="w-full max-w-[520px] h-auto object-contain rounded-lg"
                    />
                  </div>
                  {/* Chú thích màu rõ ràng đi kèm chữ */}
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-1 text-xs sm:text-[13px] font-bold text-slate-700">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-red-800/30 inline-block" />
                      <span>Đỏ: nguyên tử O</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-slate-600 border border-slate-800/30 inline-block" />
                      <span>Xám đậm: nguyên tử C</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-slate-200 border border-slate-400 inline-block" />
                      <span>Xám nhạt / trắng: nguyên tử H</span>
                    </span>
                  </div>
                </div>
              ),
              zoomContent: (
                <img
                  src="/images/phenol/fig2_phenol_structure_model.jpg"
                  alt="(a) Công thức cấu tạo và (b) mô hình phân tử của phenol"
                  className="w-full max-w-[780px] h-auto object-contain mx-auto"
                />
              ),
            })}

            {/* Hình 3: Sơ đồ 2 trung tâm phản ứng gốc từ PDF */}
            {renderZoomFigure({
              title: 'Hình 21.3. Ảnh hưởng qua lại và hai trung tâm phản ứng của phenol',
              caption:
                'Sơ đồ cho thấy cặp electron chưa liên kết của nguyên tử O tương tác với hệ vòng benzene, tạo nên hai hướng phản ứng chính: thế H (tính acid) và thế nguyên tử H của vòng benzene.',
              content: (
                <div className="flex justify-center p-2">
                  <img
                    src="/images/phenol/fig3_phenol_reaction_sites.png"
                    alt="Sơ đồ hai trung tâm phản ứng của phenol: thế H của nhóm OH (tính acid) và thế nguyên tử H của vòng benzene"
                    className="w-full max-w-[680px] min-w-[460px] h-auto object-contain rounded-lg"
                  />
                </div>
              ),
              zoomContent: (
                <img
                  src="/images/phenol/fig3_phenol_reaction_sites.png"
                  alt="Sơ đồ hai trung tâm phản ứng của phenol"
                  className="w-full max-w-[960px] h-auto object-contain mx-auto"
                />
              ),
            })}

            {/* Sơ đồ tương tác bật/tắt đánh số vòng benzene */}
            {renderZoomFigure({
              title: 'Sơ đồ tương tác: Đánh số nguyên tử carbon vòng benzene và vị trí ưu tiên thế',
              caption:
                'Bật hoặc tắt số thứ tự (1–6) để quan sát vị trí nhóm –OH tại C1 và ba vị trí ưu tiên thế ortho (2, 6) và para (4) trên vòng thơm.',
              extraHeaderAction: (
                <button
                  type="button"
                  onClick={() => setShowRingNumbers((prev) => !prev)}
                  aria-pressed={showRingNumbers}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    showRingNumbers
                      ? 'bg-[#2155FF] text-white hover:bg-[#1A46D8]'
                      : 'bg-slate-100 text-slate-700 hover:bg-[#EEF4FF] hover:text-[#2155FF]'
                  }`}
                >
                  <Hash className="w-3.5 h-3.5" />
                  <span>{showRingNumbers ? 'Ẩn đánh số C (1–6)' : 'Hiện đánh số C (1–6)'}</span>
                </button>
              ),
              content: (
                <div className="space-y-3 py-1">
                  <div className="flex justify-center">
                    <PhenolRingNumberingSvg showNumbers={showRingNumbers} />
                  </div>
                  {/* Bảng chú thích màu kèm nhãn chữ rõ ràng */}
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-[13px] font-bold text-slate-700">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#DC2626] inline-block" />
                      <span>Màu đỏ: Nhóm –OH (tại C1)</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#2155FF] inline-block" />
                      <span>Màu xanh dương: Vị trí 2, 6 (ortho) và 4 (para)</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm bg-[#EA580C] inline-block" />
                      <span>Màu cam: Nguyên tử H tham gia phản ứng thế</span>
                    </span>
                  </div>
                </div>
              ),
            })}

            {/* Hai khối ảnh hưởng qua lại */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200/80 space-y-2">
                <h4 className="text-[16px] font-extrabold text-rose-900">
                  1. Ảnh hưởng của vòng benzene lên nhóm –OH
                </h4>
                <p className="text-[15px] sm:text-[15.5px] text-slate-700 leading-[1.7]">
                  Do ảnh hưởng của vòng benzene, liên kết <strong>O–H</strong> trong phenol phân cực mạnh hơn so với
                  trong alcohol. Vì vậy, nguyên tử H của nhóm –OH linh động hơn và phenol thể hiện{' '}
                  <strong className="text-rose-800">tính acid yếu</strong> (dễ tham gia phản ứng thế nguyên tử H của
                  nhóm –OH).
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-2">
                <h4 className="text-[16px] font-extrabold text-[#1E3A8A]">
                  2. Ảnh hưởng của nhóm –OH lên vòng benzene
                </h4>
                <p className="text-[15px] sm:text-[15.5px] text-slate-700 leading-[1.7]">
                  Nhóm –OH làm tăng mật độ electron ở vòng benzene, đặc biệt tại các vị trí{' '}
                  <strong className="text-[#2155FF]">2, 6 (ortho)</strong> và{' '}
                  <strong className="text-[#2155FF]">4 (para)</strong>. Nhờ đó, phản ứng{' '}
                  <strong className="text-[#1D4ED8]">thế nguyên tử H của vòng benzene</strong> xảy ra dễ hơn nhiều so
                  với benzene và ưu tiên vào các vị trí 2, 4, 6.
                </p>
              </div>
            </div>

            {/* Hộp Ghi nhớ phân biệt 2 kiểu thế */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-[15px] sm:text-[15.5px] text-emerald-950 leading-[1.68]">
                <strong className="text-emerald-900">Ghi nhớ: </strong>
                Cần phân biệt rành mạch hai trung tâm phản ứng của phenol: <strong>thế H trong nhóm –OH</strong> (thể
                hiện tính acid yếu) và <strong>thế H trên vòng thơm</strong> (xảy ra ở các vị trí 2, 4, 6 trong khi
                nhóm –OH được giữ nguyên).
              </div>
            </div>

            {renderSectionFooter(1)}
          </section>

          {/* ============================================================== */}
          {/* SECTION III: TÍNH CHẤT VẬT LÍ                                  */}
          {/* ============================================================== */}
          <section
            id="l21-sec-3"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2155FF] font-black text-base flex items-center justify-center shrink-0">
                III
              </span>
              <h3 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                Tính chất vật lí
              </h3>
            </div>

            {/* Quick numeric highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Thermometer className="w-4 h-4 text-[#2155FF]" />
                  <span>Nhiệt độ nóng chảy</span>
                </div>
                <div className="text-xl font-black text-slate-900 tabular-nums">43 °C</div>
                <p className="text-xs text-slate-600">Chất rắn, không màu ở điều kiện thường</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Thermometer className="w-4 h-4 text-[#2155FF]" />
                  <span>Nhiệt độ sôi</span>
                </div>
                <div className="text-xl font-black text-slate-900 tabular-nums">181,8 °C</div>
                <p className="text-xs text-slate-600">Cao hơn nhiều so với nhiều arene tương ứng</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <FlaskConical className="w-4 h-4 text-[#2155FF]" />
                  <span>Độ tan trong nước (25 °C)</span>
                </div>
                <div className="text-xl font-black text-slate-900 tabular-nums">8,42 g/100 g nước</div>
                <p className="text-xs text-slate-600">Tan nhiều khi đun nóng; tan vô hạn ở 66 °C</p>
              </div>
            </div>

            {/* Bảng tổng hợp tính chất vật lí chính xác theo PDF */}
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#EEF4FF] text-[#1E3A8A] text-[13.5px] font-extrabold border-b border-slate-200">
                      <th className="py-3 px-4 w-64">Tính chất</th>
                      <th className="py-3 px-4">Nội dung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[15px] sm:text-[15.5px] text-slate-700">
                    {PHYSICAL_PROPERTIES_ROWS.map((row) => (
                      <tr key={row.property} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-slate-900 align-top">{row.property}</td>
                        <td className="py-3.5 px-4 leading-[1.68]">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cảnh báo an toàn nổi bật */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-[15px] sm:text-[15.5px] text-rose-950 leading-[1.68]">
                <strong className="text-rose-900">Cảnh báo an toàn: </strong>
                Phenol là chất <strong>độc</strong> và có thể <strong>gây bỏng khi tiếp xúc với da</strong>; cần tuân
                thủ nghiêm quy tắc an toàn và thao tác cẩn thận khi sử dụng trong phòng thí nghiệm.
              </div>
            </div>

            {renderSectionFooter(2)}
          </section>

          {/* ============================================================== */}
          {/* SECTION IV: TÍNH CHẤT HÓA HỌC                                  */}
          {/* ============================================================== */}
          <section
            id="l21-sec-4"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2155FF] font-black text-base flex items-center justify-center shrink-0">
                IV
              </span>
              <h3 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                Tính chất hóa học
              </h3>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* A. Thế H của nhóm -OH và tính acid yếu                         */}
            {/* -------------------------------------------------------------- */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs font-extrabold">
                  A
                </span>
                <h4 className="text-lg font-extrabold text-slate-900">
                  Phản ứng thế nguyên tử H của nhóm –OH (tính acid yếu)
                </h4>
              </div>

              {/* Phản ứng 1: Phân li trong nước */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3">
                <div className="text-[16px] font-extrabold text-[#1E3A8A]">
                  1. Phản ứng phân li trong nước
                </div>
                <ChemEquationBlock
                  tex="\mathrm{C_6H_5OH} + \mathrm{H_2O} \rightleftharpoons \mathrm{C_6H_5O^-} + \mathrm{H_3O^+}"
                  tone="highlight"
                  caption="Phản ứng thuận nghịch tạo ion phenolate (C₆H₅O⁻) và ion hydronium (H₃O⁺)."
                />
                <div className="text-[15px] sm:text-[15.5px] text-slate-700 leading-[1.7] space-y-1.5">
                  <p>
                    <strong>Giải thích:</strong> Trong nước, phenol phân li rất yếu thành ion{' '}
                    <strong className="text-slate-900">phenolate</strong> (
                    <ChemFormula tex="\mathrm{C_6H_5O^-}" />) và{' '}
                    <ChemFormula tex="\mathrm{H_3O^+}" />. Vì tính acid rất yếu nên dung dịch phenol{' '}
                    <strong>không làm quỳ tím hóa đỏ</strong>.
                  </p>
                  <p className="text-emerald-900 bg-emerald-50/80 border border-emerald-200/70 rounded-xl px-3.5 py-2.5">
                    <strong>Ghi nhớ:</strong> Dùng mũi tên thuận nghịch (⇌). Việc không làm đổi màu quỳ tím{' '}
                    <strong>không có nghĩa là phenol không có tính acid</strong>.
                  </p>
                </div>
              </div>

              {/* Phản ứng 2: Tác dụng với Na */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3">
                <div className="text-[16px] font-extrabold text-[#1E3A8A]">
                  2. Phản ứng với kim loại sodium (Na)
                </div>
                <ChemEquationBlock
                  tex="2\mathrm{C_6H_5OH} + 2\mathrm{Na} \longrightarrow 2\mathrm{C_6H_5ONa} + \mathrm{H_2}\uparrow"
                  tone="default"
                  caption="Tạo muối sodium phenolate (C₆H₅ONa) và giải phóng khí hydrogen (H₂)."
                />
                <div className="text-[15px] sm:text-[15.5px] text-slate-700 leading-[1.7] space-y-1.5">
                  <p>
                    <strong>Hiện tượng:</strong> Có bọt khí không màu (
                    <ChemFormula tex="\mathrm{H_2}" />) thoát ra.
                  </p>
                  <p>
                    <strong>Giải thích:</strong> Nguyên tử H của nhóm –OH bị thế bởi nguyên tử Na tạo thành{' '}
                    <strong>sodium phenolate</strong> (
                    <ChemFormula tex="\mathrm{C_6H_5ONa}" />
                    ).
                  </p>
                </div>
              </div>

              {/* Phản ứng 3: Tác dụng với dung dịch NaOH */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3">
                <div className="text-[16px] font-extrabold text-[#1E3A8A]">
                  3. Phản ứng với dung dịch NaOH
                </div>
                <ChemEquationBlock
                  tex="\mathrm{C_6H_5OH} + \mathrm{NaOH} \longrightarrow \mathrm{C_6H_5ONa} + \mathrm{H_2O}"
                  tone="highlight"
                  caption="Phenol tác dụng với dung dịch kiềm NaOH tạo muối sodium phenolate tan trong nước."
                />
                <div className="text-[15px] sm:text-[15.5px] text-slate-700 leading-[1.7] space-y-1.5">
                  <p>
                    <strong>Hiện tượng:</strong> Hỗn hợp phenol trắng đục trong nước chuyển thành{' '}
                    <strong>dung dịch trong suốt</strong> khi thêm dung dịch NaOH và lắc đều.
                  </p>
                  <p>
                    <strong>Giải thích &amp; Ghi nhớ:</strong> Do tạo muối sodium phenolate tan tốt trong nước. Đây là
                    điểm khác biệt quan trọng giúp phân biệt phenol với alcohol: <strong>phenol phản ứng với dung dịch NaOH</strong>,
                    trong khi <strong>ethanol không phản ứng</strong> trong điều kiện này.
                  </p>
                </div>
              </div>

              {/* Phản ứng 4: Tác dụng với dung dịch Na2CO3 */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3">
                <div className="text-[16px] font-extrabold text-[#1E3A8A]">
                  4. Phản ứng với dung dịch Na₂CO₃
                </div>
                <ChemEquationBlock
                  tex="\mathrm{C_6H_5OH} + \mathrm{Na_2CO_3} \rightleftharpoons \mathrm{C_6H_5ONa} + \mathrm{NaHCO_3}"
                  tone="amber"
                  caption="Phản ứng thuận nghịch tạo sodium phenolate và sodium hydrogencarbonate (NaHCO₃)."
                />
                <div className="text-[15px] sm:text-[15.5px] text-slate-700 leading-[1.7] space-y-2">
                  <p>
                    <strong>Hiện tượng:</strong> Hỗn hợp phenol trắng đục chuyển thành{' '}
                    <strong>dung dịch trong suốt</strong> khi thêm dung dịch{' '}
                    <ChemFormula tex="\mathrm{Na_2CO_3}" /> và lắc đều (không có khí thoát ra).
                  </p>
                  <p>
                    <strong>Giải thích:</strong> Phenol có tính acid mạnh hơn nấc 2 của carbonic acid nên phản ứng được
                    với dung dịch <ChemFormula tex="\mathrm{Na_2CO_3}" /> tạo ra{' '}
                    <ChemFormula tex="\mathrm{C_6H_5ONa}" /> (tan trong nước) và{' '}
                    <ChemFormula tex="\mathrm{NaHCO_3}" />.
                  </p>

                  {/* Hộp Dễ nhầm bắt buộc cho Na2CO3 */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50 border border-amber-200/90 flex items-start gap-2.5 text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
                    <div>
                      <strong>Dễ nhầm:</strong> Sản phẩm của phản ứng giữa phenol và dung dịch{' '}
                      <ChemFormula tex="\mathrm{Na_2CO_3}" /> là <strong><ChemFormula tex="\mathrm{NaHCO_3}" /></strong>,
                      tuyệt đối <strong>không viết giải phóng khí CO₂</strong> và dùng mũi tên thuận nghịch (⇌). Đồng
                      thời, không nhầm lẫn giữa <ChemFormula tex="\mathrm{Na_2CO_3}" /> và{' '}
                      <ChemFormula tex="\mathrm{NaHCO_3}" /> (phenol không tác dụng với dung dịch{' '}
                      <ChemFormula tex="\mathrm{NaHCO_3}" />).
                    </div>
                  </div>
                </div>
              </div>

              {/* Tóm tắt hiện tượng thí nghiệm SGK */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] flex items-start gap-3">
                <FlaskConical className="w-5 h-5 text-[#2155FF] shrink-0 mt-0.5" />
                <div className="text-[15px] sm:text-[15.5px] text-slate-800 leading-[1.7]">
                  <strong className="text-[#1D4ED8]">Hiện tượng thí nghiệm minh họa: </strong>
                  Ở điều kiện thường, phenol ít tan trong nước tạo hỗn hợp <strong>trắng đục</strong>. Khi thêm dung
                  dịch <ChemFormula tex="\mathrm{NaOH}" /> hoặc dung dịch <ChemFormula tex="\mathrm{Na_2CO_3}" /> rồi
                  lắc đều, hỗn hợp chuyển thành <strong>dung dịch trong suốt</strong> do tạo thành muối{' '}
                  <strong>sodium phenolate</strong> (<ChemFormula tex="\mathrm{C_6H_5ONa}" />) tan tốt trong nước.
                </div>
              </div>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* B. Phản ứng thế ở vòng thơm                                    */}
            {/* -------------------------------------------------------------- */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-[#1D4ED8] text-xs font-extrabold">
                  B
                </span>
                <h4 className="text-lg font-extrabold text-slate-900">
                  Phản ứng thế nguyên tử H của vòng thơm
                </h4>
              </div>

              {/* 1. Phản ứng bromine hóa */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-4">
                <div className="text-[16px] font-extrabold text-[#1E3A8A]">
                  1. Phản ứng bromine hóa (với nước bromine)
                </div>

                {renderZoomFigure({
                  title: 'Phương trình phản ứng giữa phenol và nước bromine',
                  caption:
                    'Phenol tác dụng với nước bromine tạo kết tủa trắng 2,4,6-tribromophenol và 3HBr (nhóm –OH được giữ nguyên; 3 nguyên tử Br thế vào các vị trí 2, 4, 6).',
                  content: (
                    <div className="flex justify-center p-2">
                      <img
                        src="/images/phenol/fig4_phenol_bromination.jpg"
                        alt="Phương trình cấu tạo: phenol cộng 3Br2 tạo thành 2,4,6-tribromophenol kết tủa trắng và 3HBr"
                        className="w-full max-w-[740px] min-w-[520px] h-auto object-contain rounded-lg"
                      />
                    </div>
                  ),
                  zoomContent: (
                    <img
                      src="/images/phenol/fig4_phenol_bromination.jpg"
                      alt="Phương trình phản ứng bromine hóa phenol"
                      className="w-full max-w-[1050px] h-auto object-contain mx-auto"
                    />
                  ),
                })}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[15px] leading-[1.68]">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                      Điều kiện phản ứng
                    </div>
                    <p className="text-slate-800">
                      Xảy ra ngay ở <strong>điều kiện thường</strong> với nước bromine,{' '}
                      <strong>không cần xúc tác <ChemFormula tex="\mathrm{FeBr_3}" /></strong> (dễ hơn benzene rất nhiều).
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                      Hiện tượng quan sát
                    </div>
                    <p className="text-slate-800">
                      Nước bromine <strong>mất màu</strong> và xuất hiện <strong>kết tủa trắng</strong> của{' '}
                      <strong>2,4,6-tribromophenol</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-[15px] text-emerald-950 leading-[1.68]">
                  <strong>Giải thích &amp; Ghi nhớ:</strong> Nhóm –OH hoạt hóa vòng benzene nên 3 nguyên tử Br thế đồng
                  thời vào các vị trí <strong>2, 4, 6</strong> (<em>ortho</em> và <em>para</em>), nhóm –OH vẫn giữ nguyên.
                  Phản ứng này thường được dùng để <strong>nhận biết phenol</strong>.
                </div>
              </div>

              {/* 2. Phản ứng nitro hóa */}
              <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-4">
                <div className="text-[16px] font-extrabold text-[#1E3A8A]">
                  2. Phản ứng nitro hóa (với dung dịch HNO₃ đặc)
                </div>

                {renderZoomFigure({
                  title: 'Phương trình phản ứng nitro hóa phenol',
                  caption:
                    'Phenol tác dụng với dung dịch HNO₃ đặc (xúc tác H₂SO₄ đặc, đun nóng) tạo thành 2,4,6-trinitrophenol (picric acid) và 3H₂O.',
                  content: (
                    <div className="flex justify-center p-2">
                      <img
                        src="/images/phenol/fig5_phenol_nitration.jpg"
                        alt="Phương trình cấu tạo: phenol cộng 3HNO3 đặc với xúc tác H2SO4 đặc, đun nóng tạo thành 2,4,6-trinitrophenol (picric acid) và 3H2O"
                        className="w-full max-w-[760px] min-w-[540px] h-auto object-contain rounded-lg"
                      />
                    </div>
                  ),
                  zoomContent: (
                    <img
                      src="/images/phenol/fig5_phenol_nitration.jpg"
                      alt="Phương trình phản ứng nitro hóa phenol"
                      className="w-full max-w-[1080px] h-auto object-contain mx-auto"
                    />
                  ),
                })}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[15px] leading-[1.68]">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                      Điều kiện phản ứng
                    </div>
                    <p className="text-slate-800">
                      Dung dịch <strong><ChemFormula tex="\mathrm{HNO_3}" /> đặc</strong>, xúc tác{' '}
                      <strong><ChemFormula tex="\mathrm{H_2SO_4}" /> đặc</strong>, đun nóng (<strong>t°</strong>).
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1">
                      Sản phẩm &amp; Hiện tượng
                    </div>
                    <p className="text-slate-800">
                      Sản phẩm là <strong>2,4,6-trinitrophenol</strong> (tên thông thường:{' '}
                      <strong>picric acid</strong>); sau khi làm lạnh và pha loãng thu được{' '}
                      <strong>tinh thể màu vàng</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-[15px] text-emerald-950 leading-[1.68]">
                  <strong>Ghi nhớ cấu tạo:</strong> Ba nhóm nitro (<ChemFormula tex="\mathrm{\text{–}NO_2}" />) liên
                  kết trực tiếp qua nguyên tử <strong>N</strong> vào các vị trí <strong>2, 4, 6</strong> của vòng
                  benzene; nhóm <strong>–OH</strong> vẫn giữ nguyên.
                </div>
              </div>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* C. Bảng hệ thống hóa hai kiểu phản ứng                         */}
            {/* -------------------------------------------------------------- */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 text-xs font-extrabold">
                  C
                </span>
                <h4 className="text-lg font-extrabold text-slate-900">
                  Hệ thống hóa hai kiểu phản ứng của phenol
                </h4>
              </div>

              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left border-collapse">
                    <thead>
                      <tr className="bg-[#EEF4FF] text-[#1E3A8A] text-[13.5px] font-extrabold border-b border-slate-200">
                        <th className="py-3 px-4 w-56">Vị trí xảy ra phản ứng</th>
                        <th className="py-3 px-4 w-56">Tác chất tiêu biểu</th>
                        <th className="py-3 px-4">Đặc điểm sản phẩm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[14.5px] sm:text-[15px] text-slate-700">
                      {REACTION_SUMMARY_ROWS.map((row) => (
                        <tr key={row.site} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-slate-900 align-top">{row.site}</td>
                          <td className="py-3.5 px-4 font-semibold text-[#1D4ED8] align-top">{row.reagents}</td>
                          <td className="py-3.5 px-4 leading-[1.68]">{row.productFeature}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {renderSectionFooter(3)}
          </section>

          {/* ============================================================== */}
          {/* SECTION V: ỨNG DỤNG                                            */}
          {/* ============================================================== */}
          <section
            id="l21-sec-5"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2155FF] font-black text-base flex items-center justify-center shrink-0">
                V
              </span>
              <h3 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                Ứng dụng
              </h3>
            </div>

            <p className="text-[15.5px] sm:text-[16.5px] text-slate-700 leading-[1.7]">
              Trong công nghiệp hóa chất, phenol là một <strong>nguyên liệu tổng hợp</strong> quan trọng để sản xuất
              nhiều loại vật liệu polymer, tơ sợi và hóa chất phục vụ đời sống:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: Chất dẻo & polymer */}
              <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] text-[#2155FF] flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h4 className="text-[16px] font-extrabold text-slate-900">
                  Chất dẻo &amp; vật liệu polymer
                </h4>
                <p className="text-[14.5px] sm:text-[15px] text-slate-700 leading-[1.68]">
                  Là <strong>nguyên liệu tổng hợp bisphenol A</strong> dùng để sản xuất nhựa{' '}
                  <strong>polycarbonate</strong>; ngoài ra còn dùng để sản xuất{' '}
                  <strong>nhựa phenol–formaldehyde</strong>.
                </p>
              </div>

              {/* Card 2: Tơ sợi */}
              <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <h4 className="text-[16px] font-extrabold text-slate-900">Tơ sợi</h4>
                <p className="text-[14.5px] sm:text-[15px] text-slate-700 leading-[1.68]">
                  Là <strong>nguyên liệu tổng hợp cyclohexanol</strong>, phục vụ cho quá trình sản xuất tơ{' '}
                  <strong>nylon-6,6</strong>.
                </p>
              </div>

              {/* Card 3: Các lĩnh vực khác */}
              <div className="p-5 rounded-2xl bg-[#F8FAFF] border border-slate-200/90 space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="text-[16px] font-extrabold text-slate-900">Các lĩnh vực khác</h4>
                <p className="text-[14.5px] sm:text-[15px] text-slate-700 leading-[1.68]">
                  Là <strong>nguyên liệu tổng hợp</strong> để sản xuất <strong>mĩ phẩm</strong>,{' '}
                  <strong>phẩm nhuộm</strong>, <strong>dược phẩm</strong>, <strong>thuốc sát trùng</strong> và{' '}
                  <strong>thuốc diệt cỏ</strong>.
                </p>
              </div>
            </div>

            {/* Lưu ý an toàn rõ ràng */}
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-[15px] sm:text-[15.5px] text-amber-950 leading-[1.68]">
                <strong>Lưu ý quan trọng: </strong>
                Phenol chỉ đóng vai trò là <strong>nguyên liệu hóa học</strong> để tổng hợp các sản phẩm trên.{' '}
                <strong>Phenol nguyên chất độc và gây bỏng da</strong>, không dùng trực tiếp lên da.
              </div>
            </div>

            {renderSectionFooter(4)}
          </section>

          {/* ============================================================== */}
          {/* SECTION VI: ĐIỀU CHẾ                                           */}
          {/* ============================================================== */}
          <section
            id="l21-sec-6"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2155FF] font-black text-base flex items-center justify-center shrink-0">
                VI
              </span>
              <h3 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                Điều chế
              </h3>
            </div>

            {/* 1. Từ cumene */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Factory className="w-5 h-5 text-[#2155FF] shrink-0" />
                <h4 className="text-[17px] font-extrabold text-[#1E3A8A]">
                  1. Điều chế phenol trong công nghiệp từ cumene
                </h4>
              </div>

              <p className="text-[15.5px] sm:text-[16.5px] text-slate-700 leading-[1.7]">
                Trong công nghiệp, phần lớn phenol được điều chế từ <strong>cumene</strong> (isopropylbenzene, chứa
                nhánh <ChemFormula tex="\mathrm{\text{–}CH(CH_3)_2}" />) qua hai giai đoạn kế tiếp nhau:
              </p>

              {/* Hai giai đoạn đánh số rõ ràng, không gộp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[15px]">
                <div className="p-3.5 rounded-xl bg-[#F5F8FF] border border-[#C7D8FF] flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#2155FF] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div className="text-slate-800 leading-relaxed">
                    <strong>Giai đoạn 1:</strong> Oxi hóa cumene bằng <ChemFormula tex="\mathrm{O_2}" /> (không khí).
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F5F8FF] border border-[#C7D8FF] flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#2155FF] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div className="text-slate-800 leading-relaxed">
                    <strong>Giai đoạn 2:</strong> Phân hủy sản phẩm trung gian trong{' '}
                    <strong>dung dịch <ChemFormula tex="\mathrm{H_2SO_4}" /></strong>, thu được đồng thời{' '}
                    <strong>phenol</strong> và <strong>acetone</strong> (<ChemFormula tex="\mathrm{CH_3\text{–}CO\text{–}CH_3}" />).
                  </div>
                </div>
              </div>

              {renderZoomFigure({
                title: 'Hình 21.4. Sơ đồ điều chế phenol từ cumene trong công nghiệp',
                caption:
                  'Sơ đồ chuyển hóa nhiều giai đoạn: (1) O₂; (2) Dung dịch H₂SO₄ biến đổi cumene thành phenol và acetone (có nhóm C=O).',
                content: (
                  <div className="flex justify-center p-2">
                    <img
                      src="/images/phenol/fig6_cumene_synthesis.jpg"
                      alt="Sơ đồ điều chế phenol từ cumene: qua bước 1 dùng O2 và bước 2 dùng dung dịch H2SO4 tạo thành phenol và acetone"
                      className="w-full max-w-[740px] min-w-[520px] h-auto object-contain rounded-lg"
                    />
                  </div>
                ),
                zoomContent: (
                  <img
                    src="/images/phenol/fig6_cumene_synthesis.jpg"
                    alt="Sơ đồ điều chế phenol từ cumene"
                    className="w-full max-w-[1080px] h-auto object-contain mx-auto"
                  />
                ),
              })}

              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-[15px] sm:text-[15.5px] text-emerald-950 leading-[1.68]">
                  <strong className="text-emerald-900">Ghi nhớ: </strong>
                  Trên đây là <strong>sơ đồ chuyển hóa gồm hai giai đoạn liên tiếp</strong> (1.{' '}
                  <ChemFormula tex="\mathrm{O_2}" />; 2. Dung dịch <ChemFormula tex="\mathrm{H_2SO_4}" />), không phải
                  một phương trình phản ứng sơ cấp đơn lẻ. Ưu điểm lớn của phương pháp cumene là thu được đồng thời hai
                  hóa chất công nghiệp quan trọng: <strong>phenol</strong> và <strong>acetone</strong>.
                </div>
              </div>
            </div>

            {/* 2. Từ nhựa than đá */}
            <div className="space-y-2.5 pt-2">
              <h4 className="text-[17px] font-extrabold text-[#1E3A8A]">2. Điều chế từ nhựa than đá</h4>
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-[15.5px] sm:text-[16.5px] text-slate-700 leading-[1.7]">
                Ngoài phương pháp sản xuất từ cumene, phenol còn được điều chế từ <strong>nhựa than đá</strong>.
              </div>
            </div>

            {renderSectionFooter(5)}
          </section>
        </div>
      </div>

      {/* ================================================================== */}
      {/* ZOOM LIGHTBOX MODAL                                                */}
      {/* ================================================================== */}
      {zoomItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={zoomItem.title}
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">{zoomItem.title}</h4>
              <button
                type="button"
                onClick={() => setZoomItem(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                aria-label="Đóng cửa sổ phóng to"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-auto bg-white flex-1">{zoomItem.content}</div>
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 text-xs sm:text-sm text-slate-600 text-center leading-relaxed">
              {zoomItem.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
