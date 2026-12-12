import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Info,
  Maximize2,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  BenzeneRepresentationsSvg,
  BenzeneStructureSvg,
  BrominationBenzeneSvg,
  BrominationTolueneSvg,
  C8H10IsomersSvg,
  ChlorinationAdditionSvg,
  CombustionTolueneSvg,
  HydrogenationAdditionSvg,
  NaphthaleneStructureSvg,
  NitrationBenzeneSvg,
  NitrationTolueneSvg,
  OxidationAlkylTolueneSvg,
  PhenylBenzylSvg,
  PositionHighlight,
  ReformingAreneSvg,
  StyreneStructureSvg,
  StyreneSynthesisSvg,
  TolueneStructureSvg,
} from './AreneChemDiagrams';

interface AreneTheoryViewProps {
  userId?: string;
  onOpenExperimentCard?: (cardId: string) => void;
}

interface TocItem {
  id: string;
  shortLabel: string;
  title: string;
}

const TOC_ITEMS: TocItem[] = [
  {
    id: 'l17-sec-1',
    shortLabel: 'I. Khái niệm, đồng phân và danh pháp',
    title: 'I. Khái niệm, đồng phân và danh pháp',
  },
  {
    id: 'l17-sec-2',
    shortLabel: 'II. Đặc điểm cấu tạo',
    title: 'II. Đặc điểm cấu tạo',
  },
  {
    id: 'l17-sec-3',
    shortLabel: 'III. Tính chất vật lí và trạng thái tự nhiên',
    title: 'III. Tính chất vật lí và trạng thái tự nhiên',
  },
  {
    id: 'l17-sec-4',
    shortLabel: 'IV. Tính chất hóa học',
    title: 'IV. Tính chất hóa học',
  },
  {
    id: 'l17-sec-5',
    shortLabel: 'V. Ứng dụng',
    title: 'V. Ứng dụng',
  },
  {
    id: 'l17-sec-6',
    shortLabel: 'VI. Điều chế trong công nghiệp',
    title: 'VI. Điều chế trong công nghiệp',
  },
];

interface ZoomItem {
  title: string;
  caption: string;
  content: React.ReactNode;
}

interface PhysicalPropertyRow {
  name: string;
  meltingPoint: string;
  boilingPoint: string;
  densityLines: string[];
  highlightHeavy?: boolean;
}

const PHYSICAL_PROPERTIES_TABLE: PhysicalPropertyRow[] = [
  { name: 'Benzene', meltingPoint: '5,5', boilingPoint: '80,1', densityLines: ['0,878'] },
  { name: 'Toluene', meltingPoint: '−95,0', boilingPoint: '110,6', densityLines: ['0,867'] },
  { name: 'o-Xylene', meltingPoint: '−25,2', boilingPoint: '144', densityLines: ['0,880'] },
  { name: 'm-Xylene', meltingPoint: '−47,4', boilingPoint: '139', densityLines: ['0,864'] },
  { name: 'p-Xylene', meltingPoint: '13,3', boilingPoint: '138', densityLines: ['0,861'] },
  { name: 'Styrene', meltingPoint: '−30,0', boilingPoint: '145', densityLines: ['0,909'] },
  {
    name: 'Naphthalene',
    meltingPoint: '80,26',
    boilingPoint: '218',
    densityLines: ['1,0253 (20 °C)', '0,9625 (100 °C)'],
    highlightHeavy: true,
  },
];

const APPLICATION_ROWS = [
  {
    name: 'Benzene',
    formula: 'C₆H₆',
    details:
      'Nguyên liệu sản xuất styrene để tổng hợp polymer; sản xuất cumene, từ đó thu được acetone và phenol.',
  },
  {
    name: 'Toluene',
    formula: 'C₆H₅–CH₃',
    details: 'Nguyên liệu sản xuất nhiều hóa chất công nghiệp, làm dung môi và sản xuất thuốc nổ.',
  },
  {
    name: 'Xylene',
    formula: 'C₆H₄(CH₃)₂',
    details:
      'Nguyên liệu sản xuất hóa chất và vật liệu polymer. Riêng p-xylene liên quan đến quá trình chuyển hóa thành terephthalic acid để sản xuất nhựa PET.',
  },
  {
    name: 'Naphthalene',
    formula: 'C₁₀H₈',
    details:
      'Nguyên liệu sản xuất hóa chất; được đề cập trong SGK với ứng dụng diệt gián, côn trùng.',
  },
];

export const AreneTheoryView: React.FC<AreneTheoryViewProps> = ({
  userId = 'guest',
  onOpenExperimentCard,
}) => {
  const storageKey = `hh11_lesson17_understood_${userId}`;

  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [positionHighlight, setPositionHighlight] = useState<PositionHighlight>('all');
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

  // Sync understood progress when userId changes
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

  // Scroll spy: always highlights exactly 1 active section
  useEffect(() => {
    const updateActiveOnScroll = () => {
      if (isProgrammaticScrollRef.current) return;
      const offset = 150;
      let current = TOC_ITEMS[0].id;
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = item.id;
        }
      }
      setActiveSectionId(current);
    };

    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
    updateActiveOnScroll();
    return () => {
      window.removeEventListener('scroll', updateActiveOnScroll);
    };
  }, []);

  // Close zoom modal on Escape key
  useEffect(() => {
    if (!zoomItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomItem]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSectionId(id);
    setMobileTocOpen(false);
    isProgrammaticScrollRef.current = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (scrollTimerRef.current) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 650);
  };

  const renderZoomFigure = ({
    title,
    caption,
    diagram,
    zoomDiagram,
    maxWidthClass = 'max-w-full',
    minWidthClass = '',
  }: {
    title: string;
    caption: string;
    diagram: React.ReactNode;
    zoomDiagram?: React.ReactNode;
    maxWidthClass?: string;
    minWidthClass?: string;
  }) => (
    <figure className="rounded-2xl bg-white border border-[#E2E8F0] p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-[13px] font-semibold text-slate-500">{title}</span>
        <button
          type="button"
          onClick={() =>
            setZoomItem({
              title,
              caption,
              content: zoomDiagram ?? diagram,
            })
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2155FF]"
          aria-label={`Phóng to: ${title}`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Phóng to</span>
        </button>
      </div>
      <div
        onClick={() =>
          setZoomItem({
            title,
            caption,
            content: zoomDiagram ?? diagram,
          })
        }
        className="overflow-x-auto cursor-zoom-in rounded-xl border border-slate-100 bg-white p-2 sm:p-3 flex justify-center"
        title="Nhấn để phóng to"
      >
        <div className={`w-full ${maxWidthClass} ${minWidthClass}`}>{diagram}</div>
      </div>
      <figcaption className="text-[13.5px] sm:text-[14px] text-slate-600 leading-relaxed text-center">
        {caption}
      </figcaption>
    </figure>
  );

  const renderUnderstoodFooter = (sectionId: string) => {
    const done = Boolean(understoodMap[sectionId]);
    return (
      <div className="pt-4 mt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-[13px] text-slate-500">
          {done
            ? 'Bạn đã đánh dấu hoàn thành đọc hiểu mục này (có thể nhấn lại để bỏ đánh dấu).'
            : 'Sau khi đọc kỹ kiến thức và sơ đồ trên, đánh dấu tiến độ học của bạn:'}
        </span>
        <button
          type="button"
          onClick={() => toggleUnderstood(sectionId)}
          aria-pressed={done}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2155FF] ${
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
    <div className="rounded-[22px] bg-[#F4F7FC] p-3 sm:p-5 md:p-6 text-[#0F172A] text-[16px] leading-[1.65]">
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
            {mobileTocOpen ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" />
            )}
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
                    <span className="leading-snug">{item.shortLabel}</span>
                    {isDone && (
                      <CheckCircle2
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

      {/* Main 2-Column Layout: Sticky Left TOC (260–290px) + Right Content */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Desktop Sticky Left TOC */}
        <aside className="hidden lg:block w-[276px] shrink-0 lg:sticky lg:top-20">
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
                    <span className="leading-snug">{item.shortLabel}</span>
                    {isDone && (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5 text-[#0D9488]"
                        aria-label="Đã hiểu"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quiet Reading Progress Bar */}
            <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>Tiến độ đọc hiểu</span>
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

        {/* Right Column: 6 Content Sections */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* ================================================================
           * I. KHÁI NIỆM, ĐỒNG PHÂN VÀ DANH PHÁP
           * ================================================================ */}
          <section
            id="l17-sec-1"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                I. Khái niệm, đồng phân và danh pháp
              </h3>
            </header>

            {/* 1. Khái niệm và dãy đồng đẳng */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">1. Khái niệm và dãy đồng đẳng</h4>
              <p className="text-slate-700">
                <strong>Arene</strong> (hydrocarbon thơm) là những hydrocarbon trong phân tử có chứa{' '}
                <strong>một hay nhiều vòng benzene</strong>. <strong>Benzene</strong> (
                <span className="font-semibold">
                  C<sub>6</sub>H<sub>6</sub>
                </span>
                ) là arene đơn giản và điển hình nhất.
              </p>

              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-2">
                <div className="text-sm font-bold text-[#2155FF] flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Công thức chung và giới hạn áp dụng</span>
                </div>
                <p className="text-[15.5px] text-slate-800">
                  <strong>Benzene và các đồng đẳng của benzene</strong> (alkylbenzene) có công thức chung là{' '}
                  <strong className="text-[#2155FF]">
                    C<sub>n</sub>H<sub>2n−6</sub> (n ≥ 6)
                  </strong>
                  , trong đó một hay nhiều nguyên tử H trên vòng benzene được thay bằng nhóm alkyl.
                </p>
                <p className="text-[15px] text-slate-700">
                  <strong>Lưu ý tránh nhầm lẫn:</strong> Công thức C<sub>n</sub>H<sub>2n−6</sub> (n ≥ 6){' '}
                  <strong>không áp dụng cho mọi arene</strong>. Ví dụ, <strong>styrene</strong> (C<sub>8</sub>H
                  <sub>8</sub>) và <strong>naphthalene</strong> (C<sub>10</sub>H<sub>8</sub>) đều là arene
                  nhưng <strong>nằm ngoài dãy đồng đẳng benzene</strong>.
                </p>
              </div>
            </div>

            {/* 2. Các chất thường gặp */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">2. Một số arene thường gặp</h4>
              <p className="text-slate-700">
                Bốn arene tiêu biểu thường gặp trong chương trình Hóa học 11 (bấm vào hình hoặc nút{' '}
                <strong>Phóng to</strong> để quan sát rõ công thức cấu tạo):
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Benzene */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-[#0F172A] text-base">Benzene</div>
                      <div className="text-xs text-slate-500">
                        C<sub>6</sub>H<sub>6</sub> · Tên khác: —
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomItem({
                          title: 'Benzene (C₆H₆)',
                          caption: 'Hình. Công thức cấu tạo của benzene — arene đơn giản và điển hình nhất.',
                          content: <BenzeneStructureSvg className="w-full max-w-[340px] mx-auto" />,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Phóng to</span>
                    </button>
                  </div>
                  <div
                    onClick={() =>
                      setZoomItem({
                        title: 'Benzene (C₆H₆)',
                        caption: 'Hình. Công thức cấu tạo của benzene — arene đơn giản và điển hình nhất.',
                        content: <BenzeneStructureSvg className="w-full max-w-[340px] mx-auto" />,
                      })
                    }
                    className="cursor-zoom-in flex justify-center py-1"
                  >
                    <BenzeneStructureSvg className="w-full max-w-[180px]" />
                  </div>
                  <p className="text-[13.5px] text-slate-600 text-center">
                    Một vòng benzene; chất đầu dãy đồng đẳng C<sub>n</sub>H<sub>2n−6</sub>.
                  </p>
                </div>

                {/* Toluene */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-[#0F172A] text-base">Toluene</div>
                      <div className="text-xs text-slate-500">
                        C<sub>6</sub>H<sub>5</sub>–CH<sub>3</sub> · Methylbenzene
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomItem({
                          title: 'Toluene / Methylbenzene (C₆H₅–CH₃)',
                          caption: 'Hình. Công thức cấu tạo của toluene (methylbenzene) thuộc dãy đồng đẳng benzene.',
                          content: <TolueneStructureSvg className="w-full max-w-[340px] mx-auto" />,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Phóng to</span>
                    </button>
                  </div>
                  <div
                    onClick={() =>
                      setZoomItem({
                        title: 'Toluene / Methylbenzene (C₆H₅–CH₃)',
                        caption: 'Hình. Công thức cấu tạo của toluene (methylbenzene) thuộc dãy đồng đẳng benzene.',
                        content: <TolueneStructureSvg className="w-full max-w-[340px] mx-auto" />,
                      })
                    }
                    className="cursor-zoom-in flex justify-center py-1"
                  >
                    <TolueneStructureSvg className="w-full max-w-[180px]" />
                  </div>
                  <p className="text-[13.5px] text-slate-600 text-center">
                    Vòng benzene gắn 1 nhóm methyl (–CH<sub>3</sub>); thuộc dãy đồng đẳng benzene.
                  </p>
                </div>

                {/* Styrene */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-[#0F172A] text-base">Styrene</div>
                      <div className="text-xs text-slate-500">
                        C<sub>6</sub>H<sub>5</sub>–CH=CH<sub>2</sub> · Vinylbenzene
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomItem({
                          title: 'Styrene / Vinylbenzene (C₆H₅–CH=CH₂)',
                          caption:
                            'Hình. Công thức cấu tạo của styrene (vinylbenzene) — arene nằm ngoài dãy đồng đẳng benzene.',
                          content: <StyreneStructureSvg className="w-full max-w-[360px] mx-auto" />,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Phóng to</span>
                    </button>
                  </div>
                  <div
                    onClick={() =>
                      setZoomItem({
                        title: 'Styrene / Vinylbenzene (C₆H₅–CH=CH₂)',
                        caption:
                          'Hình. Công thức cấu tạo của styrene (vinylbenzene) — arene nằm ngoài dãy đồng đẳng benzene.',
                        content: <StyreneStructureSvg className="w-full max-w-[360px] mx-auto" />,
                      })
                    }
                    className="cursor-zoom-in flex justify-center py-1"
                  >
                    <StyreneStructureSvg className="w-full max-w-[205px]" />
                  </div>
                  <p className="text-[13.5px] text-slate-600 text-center">
                    Gắn nhóm vinyl (–CH=CH<sub>2</sub>); công thức C<sub>8</sub>H<sub>8</sub> (ngoài dãy đồng đẳng benzene).
                  </p>
                </div>

                {/* Naphthalene */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-[#0F172A] text-base">Naphthalene</div>
                      <div className="text-xs text-slate-500">
                        C<sub>10</sub>H<sub>8</sub> · Tên khác: —
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomItem({
                          title: 'Naphthalene (C₁₀H₈)',
                          caption:
                            'Hình. Công thức cấu tạo của naphthalene — hai vòng benzene ngưng tụ, nằm ngoài dãy đồng đẳng benzene.',
                          content: <NaphthaleneStructureSvg className="w-full max-w-[400px] mx-auto" />,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Phóng to</span>
                    </button>
                  </div>
                  <div
                    onClick={() =>
                      setZoomItem({
                        title: 'Naphthalene (C₁₀H₈)',
                        caption:
                          'Hình. Công thức cấu tạo của naphthalene — hai vòng benzene ngưng tụ, nằm ngoài dãy đồng đẳng benzene.',
                        content: <NaphthaleneStructureSvg className="w-full max-w-[400px] mx-auto" />,
                      })
                    }
                    className="cursor-zoom-in flex justify-center py-1"
                  >
                    <NaphthaleneStructureSvg className="w-full max-w-[235px]" />
                  </div>
                  <p className="text-[13.5px] text-slate-600 text-center">
                    Hai vòng benzene ngưng tụ chung 2 C kề nhau; công thức C<sub>10</sub>H<sub>8</sub>.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Gốc phenyl và gốc benzyl */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">3. Phân biệt gốc phenyl và gốc benzyl</h4>
              <p className="text-slate-700">
                Hai gốc hydrocarbon thơm thường gặp rất dễ bị nhầm lẫn khi gọi tên dẫn xuất:
              </p>
              <ul className="space-y-1.5 pl-5 list-disc text-slate-700">
                <li>
                  <strong>Gốc phenyl</strong> (C<sub>6</sub>H<sub>5</sub>–): vị trí liên kết{' '}
                  <strong>nằm trực tiếp trên nguyên tử carbon của vòng benzene</strong>.
                </li>
                <li>
                  <strong>Gốc benzyl</strong> (C<sub>6</sub>H<sub>5</sub>–CH<sub>2</sub>–): có thêm nhóm{' '}
                  <strong>–CH<sub>2</sub>–</strong> nằm giữa vòng benzene và vị trí liên kết tiếp theo.
                </li>
              </ul>

              {renderZoomFigure({
                title: 'So sánh gốc phenyl và gốc benzyl',
                caption: 'Hình. Công thức cấu tạo gốc phenyl (C₆H₅–) và gốc benzyl (C₆H₅–CH₂–).',
                diagram: <PhenylBenzylSvg className="w-full max-w-[560px] mx-auto" />,
                zoomDiagram: <PhenylBenzylSvg className="w-full max-w-[680px] mx-auto" />,
              })}
            </div>

            {/* 4. Danh pháp và đồng phân */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">4. Danh pháp và đồng phân</h4>
              <ul className="space-y-2 pl-5 list-disc text-slate-700">
                <li>
                  <strong>Cách gọi tên alkylbenzene:</strong> Tên nhánh alkyl + <em>benzene</em>. Nếu trên
                  vòng có nhiều nhánh, đánh số các nguyên tử carbon trên vòng sao cho{' '}
                  <strong>bộ số chỉ vị trí các nhánh là nhỏ nhất</strong>.
                </li>
                <li>
                  <strong>Kí hiệu vị trí khi có hai nhóm thế trên vòng:</strong> vị trí <strong>1,2</strong>{' '}
                  gọi là <em>ortho</em> (<strong>o-</strong>); vị trí <strong>1,3</strong> gọi là{' '}
                  <em>meta</em> (<strong>m-</strong>); vị trí <strong>1,4</strong> gọi là <em>para</em> (
                  <strong>p-</strong>).
                </li>
                <li>
                  <strong>Đồng phân cấu tạo:</strong> Các alkylbenzene có thể khác nhau về cấu tạo nhánh
                  alkyl và vị trí tương đối của các nhánh trên vòng. Ví dụ, công thức phân tử{' '}
                  <strong>
                    C<sub>8</sub>H<sub>10</sub>
                  </strong>{' '}
                  có <strong>bốn đồng phân arene</strong> (ba đồng phân dimethylbenzene có tên thường lần lượt
                  là <em>o-xylene</em>, <em>m-xylene</em> và <em>p-xylene</em>).
                </li>
              </ul>

              {/* Interactive ortho / meta / para selector */}
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-[13.5px] font-bold text-slate-700">
                    Chọn nhanh vị trí tương đối để làm nổi bật trên vòng:
                  </span>
                  <div
                    role="group"
                    aria-label="Làm nổi bật vị trí ortho, meta, para"
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-slate-200"
                  >
                    {(
                      [
                        { id: 'all', label: 'Tất cả (4 đồng phân)' },
                        { id: 'ortho', label: 'ortho (1,2)' },
                        { id: 'meta', label: 'meta (1,3)' },
                        { id: 'para', label: 'para (1,4)' },
                      ] as { id: PositionHighlight; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPositionHighlight(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          positionHighlight === opt.id
                            ? 'bg-[#2155FF] text-white'
                            : 'text-slate-600 hover:bg-[#EEF4FF] hover:text-[#2155FF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {renderZoomFigure({
                  title: 'Bốn đồng phân arene của C₈H₁₀',
                  caption:
                    'Hình. Bốn đồng phân arene có công thức phân tử C₈H₁₀: ethylbenzene, 1,2-dimethylbenzene (o-xylene), 1,3-dimethylbenzene (m-xylene) và 1,4-dimethylbenzene (p-xylene).',
                  diagram: (
                    <C8H10IsomersSvg
                      highlight={positionHighlight}
                      className="w-full min-w-[640px] max-w-[825px] mx-auto"
                    />
                  ),
                  zoomDiagram: (
                    <C8H10IsomersSvg
                      highlight={positionHighlight}
                      className="w-full max-w-[900px] mx-auto"
                    />
                  ),
                })}
              </div>
            </div>

            {renderUnderstoodFooter('l17-sec-1')}
          </section>

          {/* ================================================================
           * II. ĐẶC ĐIỂM CẤU TẠO
           * ================================================================ */}
          <section
            id="l17-sec-2"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                II. Đặc điểm cấu tạo
              </h3>
            </header>

            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">1. Cấu tạo phân tử benzene</h4>
              <ul className="space-y-2 pl-5 list-disc text-slate-700">
                <li>
                  Sáu nguyên tử carbon trong phân tử benzene tạo thành một <strong>hình lục giác đều</strong>.
                </li>
                <li>
                  Cả <strong>sáu nguyên tử C và sáu nguyên tử H nằm trên cùng một mặt phẳng</strong> (cấu trúc
                  phẳng).
                </li>
                <li>
                  Tất cả các <strong>góc liên kết đều bằng 120°</strong>; các{' '}
                  <strong>liên kết C–C có cùng độ dài 139 pm</strong> (trung gian giữa liên kết đơn và liên kết
                  đôi).
                </li>
                <li>
                  Vòng benzene có thể được biểu diễn bằng hình lục giác có ba liên kết đôi xen kẽ hoặc hình lục
                  giác có vòng tròn bên trong.
                </li>
              </ul>

              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 text-[15px] text-slate-800">
                <strong>Lưu ý bản chất vòng thơm:</strong> Các liên kết C–C trong benzene hoàn toàn tương đương
                nhau (cùng độ dài 139 pm). Vì vậy, <strong>không xem vòng benzene như một alkene thông thường</strong>{' '}
                có ba liên kết đôi độc lập, và các liên kết đôi không “chạy” hay xoay chuyển cơ học giữa hai công
                thức biểu diễn.
              </div>
            </div>

            {/* Các cách biểu diễn vòng benzene (static SVG) */}
            {renderZoomFigure({
              title: 'Các cách biểu diễn vòng benzene',
              caption:
                'Hình. Các cách biểu diễn vòng benzene trong SGK: hình lục giác với ba liên kết đôi xen kẽ hoặc hình lục giác có vòng tròn bên trong.',
              diagram: <BenzeneRepresentationsSvg className="w-full max-w-[540px] mx-auto" />,
              zoomDiagram: <BenzeneRepresentationsSvg className="w-full max-w-[660px] mx-auto" />,
            })}

            {/* Hình 17.1 extracted from PDF */}
            {renderZoomFigure({
              title: 'Hình 17.1 — Công thức cấu tạo và mô hình phân tử benzene',
              caption:
                'Hình 17.1. Công thức cấu tạo (a) và mô hình phân tử dạng cầu – thanh (b) của benzene (Nguồn: SGK Hóa học 11 Kết nối tri thức với cuộc sống).',
              diagram: (
                <img
                  src="/images/arene/hinh-17-1-benzene-model.png"
                  alt="Hình 17.1: Công thức cấu tạo (a) cho thấy 6 nguyên tử C và 6 nguyên tử H phẳng theo hình lục giác đều và mô hình phân tử (b) của benzene"
                  className="w-full max-w-[440px] mx-auto h-auto object-contain rounded-lg"
                />
              ),
              zoomDiagram: (
                <img
                  src="/images/arene/hinh-17-1-benzene-model.png"
                  alt="Hình 17.1 phóng to: Công thức cấu tạo (a) và mô hình phân tử (b) của benzene"
                  className="w-full max-w-[640px] mx-auto h-auto object-contain rounded-lg"
                />
              ),
            })}

            {/* Đặc điểm cấu tạo của các arene khác */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">2. Đặc điểm cấu tạo một số arene khác</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">Toluene &amp; alkylbenzene</div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    Có một hay nhiều <strong>nhóm alkyl</strong> (như –CH<sub>3</sub>, –C<sub>2</sub>H<sub>5</sub>)
                    gắn trực tiếp với vòng benzene.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">Styrene (vinylbenzene)</div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    Có nhóm <strong>vinyl (–CH=CH<sub>2</sub>)</strong> gắn với vòng benzene, nên phân tử có thêm
                    liên kết đôi C=C ở mạch nhánh.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-1.5">
                  <div className="font-bold text-[#0F172A]">Naphthalene</div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    Gồm <strong>hai vòng benzene ngưng tụ</strong>, dùng chung hai nguyên tử carbon kề nhau (C
                    <sub>10</sub>H<sub>8</sub>).
                  </p>
                </div>
              </div>
            </div>

            {renderUnderstoodFooter('l17-sec-2')}
          </section>

          {/* ================================================================
           * III. TÍNH CHẤT VẬT LÍ VÀ TRẠNG THÁI TỰ NHIÊN
           * ================================================================ */}
          <section
            id="l17-sec-3"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                III. Tính chất vật lí và trạng thái tự nhiên
              </h3>
            </header>

            <div className="space-y-3 text-slate-700">
              <ul className="space-y-2 pl-5 list-disc">
                <li>
                  <strong>Trạng thái, màu sắc, mùi:</strong> Ở điều kiện thường, benzene, toluene, xylene và
                  styrene là những <strong>chất lỏng không màu, trong suốt, dễ cháy, có mùi đặc trưng</strong>.
                  Riêng <strong>naphthalene là chất rắn kết tinh màu trắng</strong>, có mùi đặc trưng.
                </li>
                <li>
                  <strong>Tính phân cực và độ tan:</strong> Arene là chất <strong>không phân cực hoặc kém phân cực</strong>,
                  nên <strong>không tan trong nước</strong> nhưng tan tốt trong các dung môi hữu cơ.
                </li>
                <li>
                  <strong>Khối lượng riêng:</strong> Các arene lỏng thường nhẹ hơn nước (D &lt; 1 g/cm³). Tuy
                  nhiên, <strong>không phải tất cả arene đều nhẹ hơn nước</strong>: ở 20 °C, naphthalene rắn có
                  khối lượng riêng <strong>1,0253 g/cm³</strong> (lớn hơn khối lượng riêng của nước).
                </li>
              </ul>
            </div>

            {/* HTML Table 17.1 */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-[#0F172A]">
                Bảng 17.1. Một số hằng số vật lí của các arene tiêu biểu
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                      <th className="py-3 px-4 font-extrabold">Arene</th>
                      <th className="py-3 px-4 font-extrabold text-right whitespace-nowrap">
                        Nhiệt độ nóng chảy (°C)
                      </th>
                      <th className="py-3 px-4 font-extrabold text-right whitespace-nowrap">
                        Nhiệt độ sôi (°C)
                      </th>
                      <th className="py-3 px-4 font-extrabold text-right whitespace-nowrap">
                        Khối lượng riêng (g/cm³)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PHYSICAL_PROPERTIES_TABLE.map((row) => (
                      <tr
                        key={row.name}
                        className={row.highlightHeavy ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'}
                      >
                        <td className="py-3 px-4 font-bold text-[#0F172A]">{row.name}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-slate-700">
                          {row.meltingPoint}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-slate-700">
                          {row.boilingPoint}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-slate-800">
                          {row.densityLines.map((line, i) => (
                            <div
                              key={i}
                              className={
                                row.highlightHeavy && i === 0 ? 'font-bold text-amber-800' : ''
                              }
                            >
                              {line}
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[13px] italic text-slate-500">
                Số liệu theo Bảng 17.1, SGK Hóa học 11 Kết nối tri thức trang 103. Lưu ý naphthalene ở 20 °C có
                khối lượng riêng 1,0253 g/cm³ (&gt; 1 g/cm³).
              </p>
            </div>

            {/* Trạng thái tự nhiên */}
            <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-1.5">
              <div className="text-sm font-bold text-[#2155FF]">Trạng thái tự nhiên</div>
              <p className="text-[15.5px] text-slate-800">
                <strong>Benzene, toluene và xylene (nhóm BTX)</strong> có trong dầu mỏ với hàm lượng thấp.{' '}
                <strong>Naphthalene và các arene đa vòng khác</strong> có trong dầu mỏ và nhựa than đá.
              </p>
            </div>

            {renderUnderstoodFooter('l17-sec-3')}
          </section>

          {/* ================================================================
           * IV. TÍNH CHẤT HÓA HỌC
           * ================================================================ */}
          <section
            id="l17-sec-4"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-8"
          >
            <header className="border-b border-slate-100 pb-3 space-y-1">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                IV. Tính chất hóa học
              </h3>
              <p className="text-[15px] text-slate-600">
                Phân biệt rõ ba nhóm phản ứng: <strong>thế nguyên tử H trên vòng benzene</strong>,{' '}
                <strong>cộng vào vòng benzene</strong> (phá vỡ tính thơm) và{' '}
                <strong>oxi hóa</strong> (cháy hoàn toàn hoặc oxi hóa nhóm alkyl mạch nhánh).
              </p>
            </header>

            {/* ---------- 1. Phản ứng thế vào vòng benzene ---------- */}
            <div className="space-y-5">
              <h4 className="text-lg font-extrabold text-[#0F172A]">1. Phản ứng thế vào vòng benzene</h4>
              <p className="text-slate-700">
                Nguyên tử hydrogen gắn trên vòng benzene có thể bị thay thế bởi nguyên tử halogen hoặc nhóm
                nitro (–NO<sub>2</sub>).
              </p>

              {/* Quy tắc thế */}
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-1.5">
                <div className="text-sm font-bold text-[#2155FF]">Quy tắc thế trên vòng benzene</div>
                <p className="text-[15.5px] text-slate-800">
                  Khi vòng benzene có sẵn <strong>nhóm alkyl</strong> (như –CH<sub>3</sub>, –C<sub>2</sub>H
                  <sub>5</sub>), phản ứng thế nguyên tử H trên vòng xảy ra{' '}
                  <strong>dễ dàng hơn so với benzene</strong> và ưu tiên thế vào các vị trí{' '}
                  <strong>ortho (vị trí 2)</strong> và <strong>para (vị trí 4)</strong> so với nhóm alkyl (vị trí 1).
                </p>
              </div>

              {/* a. Halogen hóa */}
              <div className="space-y-4">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">a) Phản ứng halogen hóa</h5>
                <p className="text-slate-700">
                  <strong>Benzene</strong> tác dụng với bromine khi có xúc tác <strong>FeBr<sub>3</sub></strong>{' '}
                  và đun nóng, tạo thành <strong>bromobenzene</strong> và khí HBr.
                </p>

                {renderZoomFigure({
                  title: 'Phương trình bromine hóa benzene',
                  caption:
                    'Hình. Phản ứng bromine hóa benzene với xúc tác FeBr₃ và đun nóng tạo bromobenzene và HBr.',
                  diagram: (
                    <BrominationBenzeneSvg className="w-full min-w-[460px] max-w-[600px] mx-auto" />
                  ),
                  zoomDiagram: <BrominationBenzeneSvg className="w-full max-w-[740px] mx-auto" />,
                })}

                <p className="text-slate-700">
                  <strong>Toluene</strong> tác dụng với bromine trong cùng điều kiện (FeBr<sub>3</sub>, t°),
                  phản ứng xảy ra dễ hơn và ưu tiên tạo hai sản phẩm chính là{' '}
                  <strong>o-bromotoluene</strong> (Br ở vị trí 2) và <strong>p-bromotoluene</strong> (Br ở vị
                  trí 4) so với nhóm –CH<sub>3</sub> ở vị trí 1. Sơ đồ hai nhánh dưới đây biểu diễn{' '}
                  <strong>hai hướng phản ứng song song</strong> (không phải một phân tử toluene tạo đồng thời cả
                  hai sản phẩm):
                </p>

                {renderZoomFigure({
                  title: 'Sơ đồ hai nhánh bromine hóa toluene',
                  caption:
                    'Hình. Phản ứng bromine hóa toluene ưu tiên ở vị trí ortho (o-bromotoluene) và para (p-bromotoluene). Mỗi nhánh mô tả một hướng tạo sản phẩm.',
                  diagram: (
                    <BrominationTolueneSvg className="w-full min-w-[520px] max-w-[660px] mx-auto" />
                  ),
                  zoomDiagram: <BrominationTolueneSvg className="w-full max-w-[780px] mx-auto" />,
                })}

                <p className="text-[14.5px] text-slate-600 bg-slate-50 rounded-xl border border-slate-200/80 px-4 py-2.5">
                  <strong>Lưu ý phân biệt:</strong> Phản ứng thế halogen vào vòng thơm cần{' '}
                  <strong>xúc tác muối sắt (FeBr<sub>3</sub>)</strong>, khác với phản ứng cộng chlorine vào
                  vòng benzene cần <strong>ánh sáng tử ngoại (UV)</strong>.
                </p>
              </div>

              {/* b. Nitro hóa */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="text-[16.5px] font-bold text-[#0F172A]">b) Phản ứng nitro hóa</h5>
                  {onOpenExperimentCard && (
                    <button
                      type="button"
                      onClick={() => onOpenExperimentCard('exp-17-6')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Xem thí nghiệm nitro hóa benzene</span>
                    </button>
                  )}
                </div>

                <p className="text-slate-700">
                  Phản ứng nitro hóa thay thế một hay nhiều nguyên tử H trên vòng benzene bằng nhóm{' '}
                  <strong>–NO<sub>2</sub></strong>. Với benzene, phản ứng với hỗn hợp{' '}
                  <strong>HNO<sub>3</sub> đặc</strong> và <strong>H<sub>2</sub>SO<sub>4</sub> đặc</strong> ở
                  nhiệt độ <strong>không quá 50 °C</strong> tạo thành <strong>nitrobenzene</strong> và nước.{' '}
                  <strong>Nitrobenzene là chất lỏng màu vàng nhạt, sánh như dầu.</strong>
                </p>

                {renderZoomFigure({
                  title: 'Phương trình nitro hóa benzene',
                  caption:
                    'Hình. Phản ứng nitro hóa benzene bằng HNO₃ đặc với xúc tác H₂SO₄ đặc ở nhiệt độ không quá 50 °C tạo nitrobenzene (chất lỏng màu vàng nhạt, sánh như dầu).',
                  diagram: (
                    <NitrationBenzeneSvg className="w-full min-w-[520px] max-w-[665px] mx-auto" />
                  ),
                  zoomDiagram: <NitrationBenzeneSvg className="w-full max-w-[780px] mx-auto" />,
                })}

                <p className="text-slate-700">
                  Khi nitro hóa <strong>toluene</strong> bằng hỗn hợp HNO<sub>3</sub> đặc và H<sub>2</sub>SO
                  <sub>4</sub> đặc, đun nóng, thu được hỗn hợp gồm hai sản phẩm chính là{' '}
                  <strong>o-nitrotoluene</strong> (–NO<sub>2</sub> ở vị trí 2) và{' '}
                  <strong>p-nitrotoluene</strong> (–NO<sub>2</sub> ở vị trí 4):
                </p>

                {renderZoomFigure({
                  title: 'Sơ đồ hai nhánh nitro hóa toluene',
                  caption:
                    'Hình. Phản ứng nitro hóa toluene tạo hỗn hợp hai sản phẩm chính là o-nitrotoluene (vị trí 2) và p-nitrotoluene (vị trí 4) so với nhóm –CH₃ ở vị trí 1.',
                  diagram: (
                    <NitrationTolueneSvg className="w-full min-w-[540px] max-w-[690px] mx-auto" />
                  ),
                  zoomDiagram: <NitrationTolueneSvg className="w-full max-w-[800px] mx-auto" />,
                })}
              </div>
            </div>

            {/* ---------- 2. Phản ứng cộng vào vòng benzene ---------- */}
            <div className="space-y-5 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-extrabold text-[#0F172A]">2. Phản ứng cộng vào vòng benzene</h4>
              <p className="text-slate-700">
                Vì vòng benzene rất bền, phản ứng cộng vào vòng xảy ra khó hơn so với alkene và cần điều kiện
                khắc nghiệt (ánh sáng tử ngoại UV hoặc xúc tác kim loại, nhiệt độ, áp suất cao). Sau khi cộng,{' '}
                <strong>vòng thơm bị phá vỡ</strong> tạo thành vòng no sáu carbon chỉ còn các liên kết đơn.
              </p>

              {/* a. Cộng chlorine */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="text-[16.5px] font-bold text-[#0F172A]">a) Phản ứng cộng chlorine</h5>
                  {onOpenExperimentCard && (
                    <button
                      type="button"
                      onClick={() => onOpenExperimentCard('exp-17-7')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Xem thí nghiệm cộng chlorine</span>
                    </button>
                  )}
                </div>

                <p className="text-slate-700">
                  Khi có <strong>ánh sáng tử ngoại (UV)</strong> và đun nóng, benzene cộng 3 phân tử Cl
                  <sub>2</sub> tạo thành <strong>1,2,3,4,5,6-hexachlorocyclohexane</strong> (C<sub>6</sub>H
                  <sub>6</sub>Cl<sub>6</sub>). Sản phẩm có vòng sáu carbon toàn liên kết đơn, mỗi carbon gắn
                  một nguyên tử H và một nguyên tử Cl. Trong thí nghiệm ở SGK, sản phẩm xuất hiện dưới dạng{' '}
                  <strong>lớp bột màu trắng trên thành bình</strong>.
                </p>

                {renderZoomFigure({
                  title: 'Phản ứng cộng chlorine vào benzene',
                  caption:
                    'Hình. Phản ứng cộng chlorine vào benzene dưới ánh sáng UV và đun nóng tạo 1,2,3,4,5,6-hexachlorocyclohexane (vòng no toàn liên kết đơn, không còn vòng thơm).',
                  diagram: (
                    <ChlorinationAdditionSvg className="w-full min-w-[500px] max-w-[630px] mx-auto" />
                  ),
                  zoomDiagram: <ChlorinationAdditionSvg className="w-full max-w-[760px] mx-auto" />,
                })}
              </div>

              {/* b. Cộng hydrogen */}
              <div className="space-y-3 pt-2">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">b) Phản ứng cộng hydrogen</h5>
                <p className="text-slate-700">
                  Benzene cộng hydrogen ở nhiệt độ và áp suất cao, có xúc tác <strong>Ni hoặc Pt</strong>, tạo
                  thành <strong>cyclohexane</strong> (C<sub>6</sub>H<sub>12</sub>). Cyclohexane có vòng sáu
                  carbon chỉ gồm các liên kết đơn, mỗi nguyên tử carbon liên kết với hai nguyên tử hydrogen.
                  Phản ứng này được ứng dụng để sản xuất cyclohexane trong công nghiệp.
                </p>

                {renderZoomFigure({
                  title: 'Phản ứng cộng hydrogen vào benzene',
                  caption:
                    'Hình. Hydrogen hóa benzene (xúc tác Ni, t°, áp suất; tài liệu cũng đề cập xúc tác Pt) tạo cyclohexane.',
                  diagram: (
                    <HydrogenationAdditionSvg className="w-full min-w-[460px] max-w-[590px] mx-auto" />
                  ),
                  zoomDiagram: <HydrogenationAdditionSvg className="w-full max-w-[720px] mx-auto" />,
                })}
              </div>
            </div>

            {/* ---------- 3. Phản ứng oxi hóa ---------- */}
            <div className="space-y-5 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-extrabold text-[#0F172A]">3. Phản ứng oxi hóa</h4>

              {/* a. Oxi hóa hoàn toàn */}
              <div className="space-y-3">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">a) Oxi hóa hoàn toàn (phản ứng cháy)</h5>
                <p className="text-slate-700">
                  Các arene như benzene, toluene, xylene đều dễ cháy và tỏa nhiều nhiệt; khi cháy hoàn toàn
                  tạo ra CO<sub>2</sub> và H<sub>2</sub>O. Ví dụ phản ứng cháy của toluene (C<sub>7</sub>H
                  <sub>8</sub>):
                </p>

                {renderZoomFigure({
                  title: 'Phản ứng cháy hoàn toàn của toluene',
                  caption:
                    'Hình. Phương trình oxi hóa hoàn toàn toluene (tỉ lệ hệ số 1 toluene : 9 O₂ : 7 CO₂ : 4 H₂O).',
                  diagram: (
                    <CombustionTolueneSvg className="w-full min-w-[480px] max-w-[620px] mx-auto" />
                  ),
                  zoomDiagram: <CombustionTolueneSvg className="w-full max-w-[740px] mx-auto" />,
                })}
              </div>

              {/* b. Oxi hóa nhóm alkyl */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="text-[16.5px] font-bold text-[#0F172A]">b) Oxi hóa nhóm alkyl</h5>
                  {onOpenExperimentCard && (
                    <button
                      type="button"
                      onClick={() => onOpenExperimentCard('exp-17-8')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Xem thí nghiệm benzene &amp; toluene với KMnO₄</span>
                    </button>
                  )}
                </div>

                <p className="text-slate-700">
                  Khi đun nóng với dung dịch <strong>KMnO<sub>4</sub></strong>, nhóm methyl (–CH<sub>3</sub>)
                  của toluene bị oxi hóa thành nhóm –COOK (tạo <strong>potassium benzoate</strong>), màu tím
                  của dung dịch KMnO<sub>4</sub> bị mất và xuất hiện kết tủa <strong>MnO<sub>2</sub></strong>.
                  Sau đó, acid hóa muối potassium benzoate bằng dung dịch <strong>HCl</strong> thu được{' '}
                  <strong>benzoic acid</strong> (vòng benzene nối trực tiếp vào nguyên tử carbon của nhóm
                  –COOH).
                </p>

                {renderZoomFigure({
                  title: 'Oxi hóa nhóm alkyl của toluene bằng KMnO₄ và acid hóa bằng HCl',
                  caption:
                    'Hình. Phương trình oxi hóa nhóm –CH₃ của toluene bằng KMnO₄ khi đun nóng tạo potassium benzoate, sau đó acid hóa bằng HCl tạo benzoic acid.',
                  diagram: (
                    <OxidationAlkylTolueneSvg className="w-full min-w-[580px] max-w-[760px] mx-auto" />
                  ),
                  zoomDiagram: <OxidationAlkylTolueneSvg className="w-full max-w-[880px] mx-auto" />,
                })}

                {/* Tách rõ 2 bối cảnh: Phương trình trang 6 vs Thí nghiệm có H2SO4 trang 7 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-2">
                    <div className="text-sm font-extrabold text-[#2155FF]">
                      Bối cảnh 1 — Phương trình KMnO₄ không thêm acid (Trang 6)
                    </div>
                    <p className="text-[14.5px] text-slate-700 leading-relaxed">
                      Toluene phản ứng với dung dịch <strong>KMnO<sub>4</sub></strong> khi đun nóng tạo muối{' '}
                      <strong>potassium benzoate</strong> (C<sub>6</sub>H<sub>5</sub>COOK), kết tủa{' '}
                      <strong>MnO<sub>2</sub>↓</strong>, KOH và H<sub>2</sub>O; muốn thu benzoic acid cần thêm
                      bước acid hóa bằng HCl.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-2">
                    <div className="text-sm font-extrabold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                      <span>Bối cảnh 2 — Thí nghiệm KMnO₄ có H₂SO₄ (SGK trang 107)</span>
                    </div>
                    <p className="text-[14.5px] text-slate-800 leading-relaxed">
                      Khi đun nóng hai ống nghiệm chứa dung dịch KMnO<sub>4</sub> có thêm{' '}
                      <strong>H<sub>2</sub>SO<sub>4</sub></strong>: ống chứa <strong>toluene</strong> nhạt rồi
                      mất màu tím; ống chứa <strong>benzene</strong> giữ nguyên màu tím.{' '}
                      <strong>Không gán</strong> phương trình tạo muối C<sub>6</sub>H<sub>5</sub>COOK và KOH
                      trực tiếp cho môi trường acid của thí nghiệm này.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {renderUnderstoodFooter('l17-sec-4')}
          </section>

          {/* ================================================================
           * V. ỨNG DỤNG
           * ================================================================ */}
          <section
            id="l17-sec-5"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                V. Ứng dụng
              </h3>
            </header>

            <p className="text-slate-700">
              Arene là nguồn nguyên liệu quan trọng trong công nghiệp hóa chất để sản xuất{' '}
              <strong>polymer, chất dẻo, tơ sợi tổng hợp, dung môi, thuốc nhuộm và dược phẩm</strong>.
            </p>

            {/* Bảng so sánh ứng dụng */}
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
              <table className="w-full min-w-[500px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                    <th className="py-3 px-4 font-extrabold w-40">Arene</th>
                    <th className="py-3 px-4 font-extrabold">Ứng dụng và hướng chuyển hóa trong SGK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {APPLICATION_ROWS.map((row) => (
                    <tr key={row.name} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-extrabold text-[#0F172A]">{row.name}</div>
                        <div className="text-xs text-slate-500 font-mono">{row.formula}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 leading-relaxed">{row.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Lưu ý độc tính và an toàn */}
            <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-[15px] text-rose-950">
                <div className="font-extrabold">Lưu ý về độc tính và an toàn</div>
                <p className="leading-relaxed">
                  Arene là các chất <strong>có độc tính</strong> đối với sức khỏe con người và môi trường. Cần
                  tuân thủ nghiêm ngặt quy tắc an toàn hóa chất, hạn chế tiếp xúc trực tiếp và ưu tiên lựa chọn
                  các sản phẩm, công nghệ thân thiện nhằm bảo vệ sức khỏe và môi trường.
                </p>
              </div>
            </div>

            {renderUnderstoodFooter('l17-sec-5')}
          </section>

          {/* ================================================================
           * VI. ĐIỀU CHẾ TRONG CÔNG NGHIỆP
           * ================================================================ */}
          <section
            id="l17-sec-6"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                VI. Điều chế trong công nghiệp
              </h3>
            </header>

            {/* 1. Benzene và toluene */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">1. Điều chế benzene và toluene</h4>
              <p className="text-slate-700">
                Trong công nghiệp, benzene và toluene được điều chế bằng quá trình{' '}
                <strong>reforming phân đoạn dầu mỏ</strong> chứa các alkane và cycloalkane{' '}
                <strong>C<sub>6</sub>–C<sub>8</sub></strong>. Hai ví dụ tiêu biểu đi từ alkane{' '}
                <strong>mạch hở</strong> (<em>n</em>-hexane có 6 nguyên tử C và <em>n</em>-heptane có 7 nguyên
                tử C) đóng vòng và tách 4 phân tử H<sub>2</sub>:
              </p>

              {renderZoomFigure({
                title: 'Hai sơ đồ reforming điều chế benzene và toluene',
                caption:
                  'Hình. Reforming mạch hở n-hexane (6 C) tạo benzene + 4H₂ và n-heptane (7 C) tạo toluene + 4H₂ (điều kiện: xúc tác, t°). Chú ý hai đầu mạch alkane ban đầu để hở, chưa nối thành vòng.',
                diagram: <ReformingAreneSvg className="w-full min-w-[460px] max-w-[590px] mx-auto" />,
                zoomDiagram: <ReformingAreneSvg className="w-full max-w-[720px] mx-auto" />,
              })}
            </div>

            {/* 2. Ethylbenzene và styrene */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-lg font-bold text-[#0F172A]">2. Điều chế ethylbenzene và styrene</h4>
              <p className="text-slate-700">
                Cho <strong>benzene</strong> phản ứng với <strong>ethylene</strong> (CH<sub>2</sub>=CH
                <sub>2</sub>) có <strong>xúc tác acid rắn zeolite</strong> thu được{' '}
                <strong>ethylbenzene</strong> (nhánh –CH<sub>2</sub>CH<sub>3</sub>). Sau đó, tách hydrogen (H
                <sub>2</sub>) từ ethylbenzene khi đun nóng, có xúc tác, thu được <strong>styrene</strong> (nhánh
                –CH=CH<sub>2</sub>):
              </p>

              {renderZoomFigure({
                title: 'Sơ đồ hai bước điều chế ethylbenzene và styrene',
                caption:
                  'Hình. Sơ đồ tổng hợp ethylbenzene từ benzene và ethylene (xúc tác acid rắn zeolite / H⁺), sau đó tách H₂ (xúc tác, t°) tạo styrene.',
                diagram: (
                  <StyreneSynthesisSvg className="w-full min-w-[580px] max-w-[760px] mx-auto" />
                ),
                zoomDiagram: <StyreneSynthesisSvg className="w-full max-w-[880px] mx-auto" />,
              })}
            </div>

            {/* 3. Naphthalene */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h4 className="text-lg font-bold text-[#0F172A]">3. Điều chế naphthalene</h4>
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 text-[15.5px] text-slate-800">
                <strong>Naphthalene</strong> được điều chế chủ yếu bằng phương pháp{' '}
                <strong>chưng cất nhựa than đá</strong>.
              </div>
            </div>

            {renderUnderstoodFooter('l17-sec-6')}
          </section>
        </div>
      </div>

      {/* ================================================================
       * LIGHTBOX MODAL (Phóng to hình & sơ đồ phản ứng, đóng bằng Escape)
       * ================================================================ */}
      {zoomItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem phóng to: ${zoomItem.title}`}
          onClick={() => setZoomItem(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-7 space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A]">{zoomItem.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">Nhấn phím Esc hoặc nút Đóng để quay lại bài học</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomItem(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                aria-label="Đóng cửa sổ phóng to"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl bg-white border border-slate-100 p-3 sm:p-5 flex justify-center">
              <div className="w-full flex justify-center">{zoomItem.content}</div>
            </div>

            <p className="text-sm text-slate-700 text-center leading-relaxed">{zoomItem.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};
