import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Maximize2,
  ShieldAlert,
  X,
} from 'lucide-react';
import { ChemFormula } from './ChemFormula';
import {
  AllFourC4H9ClIsomersSvg,
  BondPolarityCXSvg,
  BromobenzeneSvg,
  BromoethaneEliminationFullSvg,
  BromoethaneEliminationSchemeSvg,
  GeneralEliminationHXSvg,
  Isomer1Chloro2MethylpropaneSvg,
  Isomer1ChlorobutaneSvg,
  Isomer2Chloro2MethylpropaneSvg,
  Isomer2ChlorobutaneSvg,
  Nomenclature12DibromoethaneSvg,
  Nomenclature2ChlorobutaneSvg,
  Zaitsev2BromobutaneSvg,
} from './HalogenDerivativeDiagrams';

interface HalogenDerivativeTheoryViewProps {
  userId?: string;
}

interface TocItem {
  id: string;
  label: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'l19-sec-1', label: 'I. Khái niệm, đồng phân và danh pháp' },
  { id: 'l19-sec-2', label: 'II. Đặc điểm cấu tạo' },
  { id: 'l19-sec-3', label: 'III. Tính chất vật lí' },
  { id: 'l19-sec-4', label: 'IV. Tính chất hóa học' },
  { id: 'l19-sec-5', label: 'V. Ứng dụng' },
  { id: 'l19-sec-6', label: 'VI. Điều chế – liên hệ kiến thức đã học' },
];

interface ZoomItem {
  title: string;
  caption: string;
  content: React.ReactNode;
}

const BOND_ENERGY_DATA = [
  { bond: 'C–F', energy: '486' },
  { bond: 'C–Cl', energy: '327' },
  { bond: 'C–Br', energy: '285' },
  { bond: 'C–I', energy: '214' },
];

export const HalogenDerivativeTheoryView: React.FC<HalogenDerivativeTheoryViewProps> = ({
  userId = 'guest',
}) => {
  const storageKey = `hh11_lesson19_understood_${userId}`;

  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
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

  // Scroll spy: always highlights exactly 1 section at a time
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

  const renderZoomFigure = ({
    title,
    caption,
    diagram,
    zoomDiagram,
    maxWidthClass = 'max-w-full',
  }: {
    title: string;
    caption: string;
    diagram: React.ReactNode;
    zoomDiagram?: React.ReactNode;
    maxWidthClass?: string;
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
        <div className={`w-full ${maxWidthClass}`}>{diagram}</div>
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
            ? 'Bạn đã đánh dấu hoàn thành đọc hiểu mục này (nhấn lại để bỏ đánh dấu).'
            : 'Đánh dấu khi bạn đã nắm chắc nội dung mục này:'}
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
                    <span className="leading-snug">{item.label}</span>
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

      {/* Main 2-Column Layout: Sticky Left TOC + Right Content */}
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
                    <span className="leading-snug">{item.label}</span>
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

        {/* Right Column: 6 Sections */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* ==============================================================
           * I. KHÁI NIỆM, ĐỒNG PHÂN VÀ DANH PHÁP (Trang 1–2)
           * ============================================================== */}
          <section
            id="l19-sec-1"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-7"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                I. Khái niệm, đồng phân và danh pháp
              </h3>
            </header>

            {/* 1. Khái niệm */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-[#0F172A]">1. Khái niệm</h4>
              <p className="text-slate-700">
                Khi thay thế một hay nhiều nguyên tử hydrogen trong phân tử hydrocarbon bằng nguyên tử halogen,
                sẽ thu được <strong>dẫn xuất halogen của hydrocarbon</strong>.
              </p>

              {/* Công thức RXn giữ màu chính xác trang 1: R xanh dương, X đỏ, n đen chỉ số dưới */}
              <div className="rounded-2xl bg-white border border-[#D4E2FF] p-5 space-y-3">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-[15.5px] font-semibold text-slate-700">
                    Công thức tổng quát theo SGK:
                  </span>
                  <span
                    className="text-3xl font-extrabold tracking-tight select-text"
                    aria-label="Công thức tổng quát R X chỉ số dưới n"
                  >
                    <span className="text-[#1D4ED8]">R</span>
                    <span className="text-[#DC2626]">X</span>
                    <sub className="text-lg font-bold text-[#0F172A] ml-0.5">n</sub>
                  </span>
                </div>
                <p className="text-[15.5px] text-slate-700">
                  Trong đó:{' '}
                  <strong className="text-[#1D4ED8]">R</strong> (màu xanh dương) là gốc hydrocarbon;{' '}
                  <strong className="text-[#DC2626]">X</strong> (màu đỏ) là F, Cl, Br hoặc I;{' '}
                  <strong className="text-[#0F172A]">n</strong> (chỉ số dưới, màu đen) là số nguyên tử halogen.
                </p>
              </div>

              {/* Ví dụ kèm hình bromobenzene */}
              <div className="rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] p-4 sm:p-5 space-y-3">
                <div className="text-[15.5px] text-slate-800">
                  <strong>Ví dụ một số dẫn xuất halogen:</strong>{' '}
                  <span className="font-semibold">
                    CH<sub>3</sub>Br, CH<sub>2</sub>Cl<sub>2</sub>, CHI<sub>3</sub>, CH<sub>2</sub>=CHCl
                  </span>{' '}
                  và <strong>bromobenzene</strong>:
                </div>

                {renderZoomFigure({
                  title: 'Ví dụ dẫn xuất halogen thơm — Bromobenzene',
                  caption:
                    'Hình. Công thức cấu tạo của bromobenzene (vòng benzene gắn trực tiếp nguyên tử Br).',
                  diagram: <BromobenzeneSvg className="w-full max-w-[130px] mx-auto" />,
                  zoomDiagram: <BromobenzeneSvg className="w-full max-w-[260px] mx-auto" />,
                })}
              </div>
            </div>

            {/* 2. Danh pháp */}
            <div className="space-y-5 pt-2 border-t border-slate-100">
              <h4 className="text-lg font-bold text-[#0F172A]">2. Danh pháp</h4>

              {/* a) Danh pháp thay thế */}
              <div className="space-y-3">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">a) Danh pháp thay thế</h5>

                {/* Giữ NGUYÊN MÀU ĐỎ của dòng công thức danh pháp thay thế (Trang 1) */}
                <div className="rounded-2xl bg-white border border-[#E2E8F0] px-4 py-3.5 text-center">
                  <div className="text-[16px] sm:text-[17px] font-extrabold text-[#DC2626]">
                    vị trí của halogen + tiền tố halogeno + tên hydrocarbon
                  </div>
                </div>

                <ul className="space-y-1.5 pl-5 list-disc text-slate-700">
                  <li>
                    Các tiền tố tương ứng là <strong>fluoro</strong>, <strong>chloro</strong>,{' '}
                    <strong>bromo</strong> và <strong>iodo</strong>.
                  </li>
                  <li>
                    Chọn mạch chính và đánh số từ phía gần nhóm thế hơn; nếu có liên kết bội, ưu tiên phía gần
                    liên kết bội. Khi halogen chỉ có một vị trí duy nhất thì không cần số chỉ vị trí. Nhiều
                    halogen cùng loại dùng <em>di</em>, <em>tri</em>, <em>tetra</em>,…
                  </li>
                </ul>

                {/* Bảng danh pháp thay thế — Giữ ĐÚNG MÀU TỪNG Ô NHƯ TRANG 1 PDF */}
                <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                  <table className="w-full min-w-[540px] border-collapse text-left text-[15.5px]">
                    <thead>
                      <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                        <th className="py-3 px-4 font-extrabold text-center w-1/2 border-r border-[#D4E2FF]">
                          Công thức cấu tạo thu gọn
                        </th>
                        <th className="py-3 px-4 font-extrabold text-center w-1/2">Tên thay thế</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 bg-white">
                      {/* Hàng 1: CH3Br (Br đỏ) | bromomethane (bromo đỏ, methane đen) */}
                      <tr>
                        <td className="py-4 px-4 text-center border-r border-slate-200/80 font-semibold text-[17px] text-[#0F172A]">
                          CH<sub>3</sub>
                          <span className="text-[#DC2626] font-bold">Br</span>
                        </td>
                        <td className="py-4 px-4 text-center font-semibold text-[16.5px] text-[#0F172A]">
                          <span className="text-[#DC2626] font-bold">bromo</span>methane
                        </td>
                      </tr>

                      {/* Hàng 2: CH3-CH(Cl đỏ)-CH2-CH3 | 2-chlorobutane (TOÀN BỘ ĐEN như PDF gốc) */}
                      <tr>
                        <td className="py-3 px-4 border-r border-slate-200/80">
                          <div className="flex flex-col items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setZoomItem({
                                  title: 'Công thức cấu tạo 2-chlorobutane',
                                  caption:
                                    'Hình. Công thức cấu tạo 2-chlorobutane với nguyên tử Cl (màu đỏ) gắn tại carbon số 2.',
                                  content: (
                                    <Nomenclature2ChlorobutaneSvg className="w-full max-w-[420px] mx-auto" />
                                  ),
                                })
                              }
                              className="cursor-zoom-in rounded-lg hover:bg-slate-50 p-1 transition-colors"
                              title="Nhấn để phóng to"
                            >
                              <Nomenclature2ChlorobutaneSvg className="w-[240px] h-auto mx-auto" />
                            </button>
                            <span className="text-xs text-slate-500">CH₃CH(Cl)CH₂CH₃</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center font-semibold text-[16.5px] text-[#0F172A]">
                          2-chlorobutane
                        </td>
                      </tr>

                      {/* Hàng 3: CH2=CH-CH2-F (F đỏ) | 3-fluoroprop-1-ene (fluoro đỏ, phần còn lại đen) */}
                      <tr>
                        <td className="py-4 px-4 text-center border-r border-slate-200/80 font-semibold text-[17px] text-[#0F172A]">
                          CH<sub>2</sub>=CH–CH<sub>2</sub>–
                          <span className="text-[#DC2626] font-bold">F</span>
                        </td>
                        <td className="py-4 px-4 text-center font-semibold text-[16.5px] text-[#0F172A]">
                          3-<span className="text-[#DC2626] font-bold">fluoro</span>prop-1-ene
                        </td>
                      </tr>

                      {/* Hàng 4: CH2(Br đỏ)-CH2(Br đỏ) | 1,2-dibromoethane (dibromo đỏ, phần còn lại đen) */}
                      <tr>
                        <td className="py-3 px-4 border-r border-slate-200/80">
                          <div className="flex flex-col items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setZoomItem({
                                  title: 'Công thức cấu tạo 1,2-dibromoethane',
                                  caption:
                                    'Hình. Công thức cấu tạo 1,2-dibromoethane với hai nguyên tử Br (màu đỏ) gắn ở hai carbon kế nhau.',
                                  content: (
                                    <Nomenclature12DibromoethaneSvg className="w-full max-w-[340px] mx-auto" />
                                  ),
                                })
                              }
                              className="cursor-zoom-in rounded-lg hover:bg-slate-50 p-1 transition-colors"
                              title="Nhấn để phóng to"
                            >
                              <Nomenclature12DibromoethaneSvg className="w-[180px] h-auto mx-auto" />
                            </button>
                            <span className="text-xs text-slate-500">BrCH₂CH₂Br</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center font-semibold text-[16.5px] text-[#0F172A]">
                          1,2-<span className="text-[#DC2626] font-bold">dibromo</span>ethane
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-[13.5px] text-slate-500">
                  Chú thích màu theo tài liệu gốc: nguyên tử halogen Br, Cl, F trong công thức và các phần tiền
                  tố tương ứng (<em>bromo</em>, <em>fluoro</em>, <em>dibromo</em>) được tô màu đỏ để nhận diện
                  phần halogen; các phần còn lại giữ màu đen.
                </p>
              </div>

              {/* b) Tên thông thường */}
              <div className="space-y-2 pt-1">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">b) Tên thông thường</h5>
                <div className="rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[15.5px] text-slate-800">
                  <div>
                    <strong>
                      CHCl<sub>3</sub>
                    </strong>{' '}
                    – chloroform
                  </div>
                  <div>
                    <strong>
                      CHBr<sub>3</sub>
                    </strong>{' '}
                    – bromoform
                  </div>
                  <div>
                    <strong>
                      CHI<sub>3</sub>
                    </strong>{' '}
                    – iodoform
                  </div>
                  <div>
                    <strong>
                      CCl<sub>4</sub>
                    </strong>{' '}
                    – carbon tetrachloride
                  </div>
                </div>
              </div>

              {/* c) Tên gốc – chức */}
              <div className="space-y-3 pt-1">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">c) Tên gốc – chức</h5>

                {/* Giữ ĐÚNG MÀU TRANG 1: tên gốc hydrocarbon (xanh lam nhạt) + (đen) halide (đỏ) */}
                <div className="rounded-2xl bg-white border border-[#E2E8F0] px-4 py-3.5 text-center">
                  <div className="text-[16.5px] sm:text-[17.5px] font-extrabold">
                    <span className="text-[#0EA5E9]">tên gốc hydrocarbon</span>
                    <span className="text-[#0F172A]"> + </span>
                    <span className="text-[#DC2626]">halide</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[15.5px] text-slate-800">
                  <div>
                    <strong>
                      CH<sub>3</sub>CH<sub>2</sub>Cl
                    </strong>{' '}
                    – ethyl chloride
                  </div>
                  <div>
                    <strong>
                      CH<sub>2</sub>=CHCl
                    </strong>{' '}
                    – vinyl chloride
                  </div>
                  <div>
                    <strong>
                      C<sub>6</sub>H<sub>5</sub>I
                    </strong>{' '}
                    – phenyl iodide
                  </div>
                  <div>
                    <strong>
                      C<sub>6</sub>H<sub>5</sub>CH<sub>2</sub>Br
                    </strong>{' '}
                    – benzyl bromide
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Đồng phân cấu tạo (Trang 2 — Giữ nguyên màu đen) */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-lg font-bold text-[#0F172A]">3. Đồng phân cấu tạo</h4>
                <button
                  type="button"
                  onClick={() =>
                    setZoomItem({
                      title: 'Bốn đồng phân cấu tạo của C₄H₉Cl',
                      caption:
                        'Hình. Bốn đồng phân cấu tạo của C₄H₉Cl (đồng phân mạch carbon và đồng phân vị trí nguyên tử Cl).',
                      content: <AllFourC4H9ClIsomersSvg className="w-full max-w-[760px] mx-auto" />,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF4FF] hover:bg-[#DCE8FF] text-[#2155FF] text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Phóng to cả 4 đồng phân</span>
                </button>
              </div>
              <p className="text-slate-700">
                Khi viết đồng phân cấu tạo của dẫn xuất halogen, cần xét đồng thời{' '}
                <strong>đồng phân mạch carbon</strong> và <strong>đồng phân vị trí nguyên tử halogen</strong>.
                Với công thức phân tử{' '}
                <strong>
                  C<sub>4</sub>H<sub>9</sub>Cl
                </strong>{' '}
                có bốn đồng phân cấu tạo:
              </p>

              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="w-full min-w-[540px] border-collapse text-left text-[15.5px]">
                  <thead>
                    <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                      <th className="py-3 px-4 font-extrabold text-center w-1/2 border-r border-[#D4E2FF]">
                        Công thức cấu tạo thu gọn
                      </th>
                      <th className="py-3 px-4 font-extrabold text-center w-1/2">Tên thay thế</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 bg-white">
                    <tr>
                      <td className="py-3 px-4 border-r border-slate-200/80">
                        <div className="flex justify-center">
                          <Isomer1ChlorobutaneSvg className="w-[270px] h-auto" />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-[#0F172A]">1-chlorobutane</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 border-r border-slate-200/80">
                        <div className="flex justify-center">
                          <Isomer2ChlorobutaneSvg className="w-[240px] h-auto" />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-[#0F172A]">2-chlorobutane</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 border-r border-slate-200/80">
                        <div className="flex justify-center">
                          <Isomer1Chloro2MethylpropaneSvg className="w-[230px] h-auto" />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-[#0F172A]">
                        1-chloro-2-methylpropane
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 border-r border-slate-200/80">
                        <div className="flex justify-center">
                          <Isomer2Chloro2MethylpropaneSvg className="w-[200px] h-auto" />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-[#0F172A]">
                        2-chloro-2-methylpropane
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[13.5px] text-slate-500 text-center">
                Hình. Bốn đồng phân cấu tạo của C₄H₉Cl (giữ nguyên nét đen trên nền trắng như tài liệu gốc).
              </p>
            </div>

            {renderUnderstoodFooter('l19-sec-1')}
          </section>

          {/* ==============================================================
           * II. ĐẶC ĐIỂM CẤU TẠO (Trang 3)
           * ============================================================== */}
          <section
            id="l19-sec-2"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                II. Đặc điểm cấu tạo
              </h3>
            </header>

            <p className="text-slate-700">
              Liên kết <strong>C–X</strong> phân cực về phía nguyên tử halogen (do halogen có độ âm điện lớn
              hơn carbon): nguyên tử carbon (trong gốc R) mang một phần điện tích dương (<strong>δ+</strong>),
              nguyên tử halogen X mang một phần điện tích âm (<strong>δ−</strong>).
            </p>

            {/* Hình phân cực liên kết C–X (Trang 3): R ĐỎ, X XANH DƯƠNG — giữ nguyên màu cục bộ */}
            {renderZoomFigure({
              title: 'Biểu diễn sự phân cực liên kết R–X',
              caption:
                'Hình. Sự phân cực liên kết C–X (R màu đỏ mang δ+, X màu xanh dương mang δ−). Mũi tên trên nét liên kết chỉ chiều lệch của cặp electron dùng chung về phía X, không phải mũi tên phản ứng hóa học.',
              diagram: <BondPolarityCXSvg className="w-full max-w-[300px] mx-auto" />,
              zoomDiagram: <BondPolarityCXSvg className="w-full max-w-[440px] mx-auto" />,
            })}

            <p className="text-slate-700">
              Sự phân cực của liên kết C–X giải thích khả năng tham gia phản ứng thế nguyên tử halogen. Với các
              liên kết được cho trong SGK, năng lượng liên kết giảm theo thứ tự:{' '}
              <strong className="text-[#0F172A]">C–F &gt; C–Cl &gt; C–Br &gt; C–I</strong>.
            </p>

            {/* Bảng năng lượng liên kết */}
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
              <table className="w-full min-w-[420px] border-collapse text-center text-[15.5px]">
                <thead>
                  <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                    <th className="py-3 px-4 font-extrabold text-left border-r border-[#D4E2FF]">Liên kết</th>
                    {BOND_ENERGY_DATA.map((item) => (
                      <th key={item.bond} className="py-3 px-4 font-extrabold">
                        {item.bond}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white">
                    <td className="py-3 px-4 font-bold text-left text-slate-700 border-r border-slate-200/80">
                      Năng lượng (kJ/mol)
                    </td>
                    {BOND_ENERGY_DATA.map((item) => (
                      <td key={item.bond} className="py-3 px-4 font-bold tabular-nums text-[#0F172A]">
                        {item.energy}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Lưu ý phạm vi phản ứng */}
            <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-1.5">
              <div className="text-sm font-bold text-[#2155FF] flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>Lưu ý phạm vi phản ứng</span>
              </div>
              <p className="text-[15px] text-slate-800 leading-relaxed">
                <strong>Carbon no</strong> là nguyên tử carbon chỉ tạo các liên kết đơn với các nguyên tử khác.
                Phản ứng thế tạo alcohol trình bày trong bài áp dụng cho <strong>X = Cl, Br, I</strong> liên
                kết với carbon no; <strong>không áp dụng máy móc</strong> cho CH<sub>2</sub>=CHCl (vinyl
                chloride) hoặc C<sub>6</sub>H<sub>5</sub>Cl (chlorobenzene).
              </p>
            </div>

            {renderUnderstoodFooter('l19-sec-2')}
          </section>

          {/* ==============================================================
           * III. TÍNH CHẤT VẬT LÍ (Trang 3)
           * ============================================================== */}
          <section
            id="l19-sec-3"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-5"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                III. Tính chất vật lí
              </h3>
            </header>

            <ul className="space-y-3 pl-5 list-disc text-slate-700">
              <li>
                Phân tử dẫn xuất halogen phân cực nên thường có <strong>nhiệt độ nóng chảy và nhiệt độ sôi cao hơn</strong>{' '}
                hydrocarbon có phân tử khối tương đương.
              </li>
              <li>
                Ở điều kiện thường, một số chất có phân tử khối nhỏ như{' '}
                <strong>
                  CH<sub>3</sub>Cl, CH<sub>3</sub>F
                </strong>{' '}
                ở <strong>thể khí</strong>; những chất có phân tử khối lớn hơn có thể ở{' '}
                <strong>thể lỏng hoặc rắn</strong>.
              </li>
              <li>
                <strong>Hầu như không tan trong nước</strong>; tan tốt trong nhiều dung môi hữu cơ như
                hydrocarbon và ether.
              </li>
            </ul>

            {renderUnderstoodFooter('l19-sec-3')}
          </section>

          {/* ==============================================================
           * IV. TÍNH CHẤT HÓA HỌC (Trang 3–5)
           * ============================================================== */}
          <section
            id="l19-sec-4"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-8"
          >
            <header className="border-b border-slate-100 pb-3 space-y-1">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                IV. Tính chất hóa học
              </h3>
              <p className="text-[15px] text-slate-600">
                Hai phản ứng cần nắm vững là <strong>thế nguyên tử halogen</strong> và{' '}
                <strong>tách hydrogen halide (HX)</strong>. Sản phẩm phụ thuộc đồng thời vào cấu tạo chất ban
                đầu và điều kiện phản ứng.
              </p>
            </header>

            {/* 1. Phản ứng thế nguyên tử halogen */}
            <div className="space-y-4">
              <h4 className="text-lg font-extrabold text-[#0F172A]">1. Phản ứng thế nguyên tử halogen</h4>
              <p className="text-slate-700">
                Dẫn xuất halogen thích hợp phản ứng với dung dịch kiềm: nguyên tử halogen được thay thế bằng
                nhóm <strong>–OH</strong>, tạo thành <strong>alcohol</strong> (áp dụng cho X = Cl, Br, I liên
                kết với nguyên tử carbon no).
              </p>

              {/* Phương trình ion tổng quát */}
              <div className="rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] p-4 space-y-3">
                <div className="text-xs font-bold text-slate-500">Phương trình tổng quát:</div>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-4 py-3 text-center">
                  <ChemFormula tex={String.raw`\mathrm{R{-}X + OH^- \longrightarrow R{-}OH + X^-}`} />
                </div>

                <div className="text-xs font-bold text-slate-500 pt-1">
                  Ví dụ trong SGK (dùng dung dịch NaOH trong nước, đun nóng):
                </div>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-4 py-3 text-center">
                  <ChemFormula
                    tex={String.raw`\mathrm{CH_3CH_2CH_2Cl + NaOH \xrightarrow{t^\circ} CH_3CH_2CH_2OH + NaCl}`}
                  />
                </div>

                <div className="text-xs font-bold text-slate-500 pt-1">
                  Thí nghiệm thủy phân bromoethane (đun ấm với dung dịch NaOH trong nước):
                </div>
                <div className="overflow-x-auto rounded-xl bg-white border border-slate-200/80 px-4 py-3 text-center">
                  <ChemFormula
                    tex={String.raw`\mathrm{CH_3CH_2Br + NaOH \xrightarrow{t^\circ} CH_3CH_2OH + NaBr}`}
                  />
                </div>
              </div>

              {/* Phần kiểm chứng AgNO3 */}
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-3">
                <div className="text-sm font-bold text-[#2155FF]">Kiểm chứng sản phẩm tạo thành</div>
                <p className="text-[15px] text-slate-800">
                  Sau phản ứng thủy phân bromoethane, <strong>trung hòa kiềm dư bằng HNO<sub>3</sub></strong>{' '}
                  rồi thêm dung dịch <strong>AgNO<sub>3</sub></strong>: xuất hiện{' '}
                  <strong>kết tủa AgBr màu vàng nhạt</strong>, chứng tỏ có ion Br<sup>−</sup> trong dung dịch:
                </p>
                <div className="overflow-x-auto rounded-xl bg-white border border-[#D4E2FF] px-4 py-3 text-center">
                  <ChemFormula
                    tex={String.raw`\mathrm{NaBr + AgNO_3 \longrightarrow AgBr\downarrow + NaNO_3}`}
                  />
                </div>
              </div>
            </div>

            {/* 2. Phản ứng tách hydrogen halide */}
            <div className="space-y-5 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-extrabold text-[#0F172A]">2. Phản ứng tách hydrogen halide (HX)</h4>
              <p className="text-slate-700">
                Một số dẫn xuất monohalogen của alkane có thể tách <strong>HX</strong> để tạo{' '}
                <strong>alkene</strong>. Nguyên tử H bị tách nằm trên <strong>nguyên tử carbon bên cạnh</strong>{' '}
                carbon mang halogen; vì vậy chất ban đầu phải có H ở vị trí thích hợp này.
              </p>
              <p className="text-slate-700">
                <strong>Điều kiện theo SGK:</strong> đun nóng với base mạnh như NaOH hoặc RONa trong dung môi
                alcohol. Trong các ví dụ dưới đây, dùng <strong>NaOH trong ethanol (C<sub>2</sub>H<sub>5</sub>OH)</strong>,
                đun nóng.
              </p>

              {/* Sơ đồ tổng quát tách HX CÓ MÀU ĐÚNG TRANG 4 PDF */}
              {renderZoomFigure({
                title: 'Sơ đồ tổng quát phản ứng tách HX',
                caption:
                  'Hình. Tách H (màu xanh dương) và X (màu đỏ) ở hai nguyên tử carbon kề nhau để hình thành liên kết đôi C=C (màu đỏ) và phân tử HX (H xanh dương, X đỏ).',
                diagram: (
                  <GeneralEliminationHXSvg className="w-full min-w-[520px] max-w-[640px] mx-auto" />
                ),
                zoomDiagram: <GeneralEliminationHXSvg className="w-full max-w-[760px] mx-auto" />,
              })}

              {/* Phân biệt rõ 2 cách biểu diễn: Sơ đồ tách vs Phương trình đầy đủ */}
              <div className="space-y-4">
                <h5 className="text-[16.5px] font-bold text-[#0F172A]">
                  Ví dụ với bromoethane — Phân biệt hai cách biểu diễn
                </h5>

                {renderZoomFigure({
                  title: 'Cách 1: Sơ đồ tách HBr khỏi phân tử hữu cơ',
                  caption:
                    'Hình. Sơ đồ tách HBr từ bromoethane (CH₃CH₂Br) dưới tác dụng của NaOH trong ethanol, đun nóng tạo ethylene (CH₂=CH₂) và HBr.',
                  diagram: (
                    <BromoethaneEliminationSchemeSvg className="w-full min-w-[460px] max-w-[590px] mx-auto" />
                  ),
                  zoomDiagram: (
                    <BromoethaneEliminationSchemeSvg className="w-full max-w-[700px] mx-auto" />
                  ),
                })}

                {renderZoomFigure({
                  title: 'Cách 2: Phương trình đầy đủ khi có NaOH',
                  caption:
                    'Hình. Phương trình đầy đủ phản ứng tách bromoethane trong môi trường kiềm ethanol: HBr bị NaOH trung hòa tạo NaBr và H₂O.',
                  diagram: (
                    <BromoethaneEliminationFullSvg className="w-full min-w-[540px] max-w-[720px] mx-auto" />
                  ),
                  zoomDiagram: (
                    <BromoethaneEliminationFullSvg className="w-full max-w-[820px] mx-auto" />
                  ),
                })}

                <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 space-y-2 text-[15px] text-slate-800">
                  <div className="font-bold text-[#2155FF]">Phân biệt hai cách viết trên:</div>
                  <ul className="space-y-1.5 pl-5 list-disc">
                    <li>
                      <strong>Sơ đồ thứ nhất</strong> nhấn mạnh sự tách phân tử <strong>HBr</strong> ra khỏi
                      phân tử hữu cơ để hình thành liên kết đôi C=C.
                    </li>
                    <li>
                      <strong>Phương trình đầy đủ</strong> thể hiện rằng trong môi trường kiềm, HBr tạo thành
                      bị trung hòa ngay bởi NaOH thành <strong>NaBr và H<sub>2</sub>O</strong>.
                    </li>
                    <li>
                      <strong>Lưu ý về ký hiệu trên mũi tên:</strong> Trong hình SGK, cụm{' '}
                      <em>NaOH / C<sub>2</sub>H<sub>5</sub>OH, t°</em> vẫn được giữ trên mũi tên để chỉ rõ hệ
                      môi trường phản ứng; cần hiểu <strong>NaOH là base tham gia phản ứng</strong> (tỉ lệ 1:1
                      với CH<sub>3</sub>CH<sub>2</sub>Br), <strong>không gọi NaOH là chất xúc tác</strong> và{' '}
                      <strong>không tính thêm một lượng NaOH thứ hai</strong>.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 3. Quy tắc Zaitsev */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-extrabold text-[#0F172A]">3. Quy tắc Zaitsev</h4>
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#D4E2FF] p-4 text-[15.5px] text-slate-800">
                <strong>Quy tắc Zaitsev:</strong> Trong phản ứng tách HX, nguyên tử halogen ưu tiên bị tách
                cùng nguyên tử hydrogen ở <strong>nguyên tử carbon bên cạnh có bậc cao hơn</strong>; alkene
                tương ứng là <strong>sản phẩm chính</strong>.
              </div>

              <p className="text-slate-700">
                Ví dụ: khi tách HBr từ <strong>2-bromobutane</strong> trong NaOH / C<sub>2</sub>H<sub>5</sub>OH
                đun nóng, thu được <strong>but-2-ene là sản phẩm chính</strong> và{' '}
                <strong>but-1-ene là sản phẩm phụ</strong>:
              </p>

              {renderZoomFigure({
                title: 'Sơ đồ quy tắc Zaitsev với 2-bromobutane',
                caption:
                  'Hình. Sản phẩm chính (but-2-ene) và sản phẩm phụ (but-1-ene) khi tách HBr từ 2-bromobutane. Ký hiệu “−HBr” dưới mũi tên biểu thị phân tử bị tách ra, không phải điều kiện phản ứng.',
                diagram: (
                  <Zaitsev2BromobutaneSvg className="w-full min-w-[540px] max-w-[690px] mx-auto" />
                ),
                zoomDiagram: <Zaitsev2BromobutaneSvg className="w-full max-w-[820px] mx-auto" />,
              })}
            </div>

            {/* 4. Bảng so sánh phản ứng thế và tách (Trang 4 + Ghi nhớ Trang 5) */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-extrabold text-[#0F172A]">
                4. Phân biệt điều kiện phản ứng thế và phản ứng tách
              </h4>

              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="bg-[#EEF4FF] text-[#0F172A] border-b border-[#D4E2FF]">
                      <th className="py-3 px-4 font-extrabold w-44 border-r border-[#D4E2FF]">Tiêu chí</th>
                      <th className="py-3 px-4 font-extrabold border-r border-[#D4E2FF]">
                        Thế nguyên tử halogen
                      </th>
                      <th className="py-3 px-4 font-extrabold">Tách hydrogen halide</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 bg-white">
                    <tr className="bg-[#F5F8FF]/60">
                      <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200/80">
                        Môi trường thường dùng
                      </td>
                      <td className="py-3 px-4 font-bold text-[#2155FF] border-r border-slate-200/80">
                        Dung dịch NaOH trong nước
                      </td>
                      <td className="py-3 px-4 font-bold text-[#2155FF]">NaOH trong ethanol</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200/80">
                        Điều kiện
                      </td>
                      <td className="py-3 px-4 text-slate-700 border-r border-slate-200/80">Đun nóng</td>
                      <td className="py-3 px-4 text-slate-700">Đun nóng</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200/80">
                        Biến đổi trong phân tử
                      </td>
                      <td className="py-3 px-4 text-slate-700 border-r border-slate-200/80">
                        X được thay bằng nhóm –OH
                      </td>
                      <td className="py-3 px-4 text-slate-700">Tách H và X ở hai carbon kề nhau</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200/80">
                        Sản phẩm hữu cơ
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200/80">
                        Alcohol
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0F172A]">Alkene</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-[#0F172A] border-r border-slate-200/80">
                        Với CH<sub>3</sub>CH<sub>2</sub>Br
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F172A] border-r border-slate-200/80">
                        CH<sub>3</sub>CH<sub>2</sub>OH
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F172A]">
                        CH<sub>2</sub>=CH<sub>2</sub>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Ghi nhớ (Trang 5) đặt ngay dưới bảng */}
              <div className="rounded-2xl bg-amber-50/75 border border-amber-200 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[15px] text-amber-950 leading-relaxed">
                  <strong>Ghi nhớ:</strong> Phải xét đồng thời <strong>cấu tạo chất</strong> và{' '}
                  <strong>điều kiện phản ứng</strong>. Không phải mọi dẫn xuất halogen đều thủy phân dễ dàng
                  hoặc đều có khả năng tách HX tạo alkene.
                </p>
              </div>
            </div>

            {renderUnderstoodFooter('l19-sec-4')}
          </section>

          {/* ==============================================================
           * V. ỨNG DỤNG (Trang 6)
           * ============================================================== */}
          <section
            id="l19-sec-5"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                V. Ứng dụng
              </h3>
            </header>

            <p className="text-slate-700">
              Dẫn xuất halogen được sử dụng rộng rãi làm <strong>dung môi</strong>,{' '}
              <strong>tác nhân làm lạnh</strong> và nguyên liệu trong sản xuất{' '}
              <strong>vật liệu polymer, dược phẩm, thuốc bảo vệ thực vật, chất kích thích sinh trưởng</strong>.
            </p>

            {/* 1. Một số liên hệ trong SGK */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">1. Một số ví dụ liên hệ trong SGK</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-1.5">
                  <div className="font-extrabold text-[#0F172A]">Sản xuất polymer (PVC)</div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    <strong>
                      CH<sub>2</sub>=CHCl
                    </strong>{' '}
                    (vinyl chloride) là monomer dùng sản xuất <strong>poly(vinyl chloride)</strong>, viết tắt{' '}
                    <strong>PVC</strong> (liên hệ Bài 16).
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-1.5">
                  <div className="font-extrabold text-[#0F172A]">Nhóm CFC</div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    <strong>
                      CF<sub>2</sub>Cl<sub>2</sub>, CFCl<sub>3</sub>, C<sub>2</sub>F<sub>4</sub>Cl<sub>2</sub>
                    </strong>{' '}
                    thuộc nhóm <strong>chlorofluorocarbon (CFC)</strong>, từng được dùng làm chất làm lạnh và
                    chất đẩy trong bình xịt.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-1.5">
                  <div className="font-extrabold text-[#0F172A]">Chất làm lạnh thay thế CFC</div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    <strong>
                      CH<sub>2</sub>F<sub>2</sub>
                    </strong>{' '}
                    (<strong>difluoromethane</strong>, <strong>HFC-32</strong> hay <strong>R32</strong>) là ví
                    dụ chất làm lạnh không chứa chlorine được SGK giới thiệu.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Sức khỏe và môi trường */}
            <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-extrabold text-rose-900">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
                <span>2. Sức khỏe và môi trường</span>
              </div>
              <ul className="space-y-2 pl-5 list-disc text-[15px] text-rose-950 leading-relaxed">
                <li>
                  <strong>CFC và tầng ozone:</strong> Hợp chất CFC có thể gây <strong>tổn hại tầng ozone</strong>.
                  Khi tìm hiểu hoặc lựa chọn sản phẩm, cần chú ý thành phần và ưu tiên sản phẩm không chứa CFC
                  theo định hướng bảo vệ tầng ozone của SGK (lưu ý: sản phẩm không chứa CFC giúp giảm hại tầng
                  ozone nhưng không đồng nghĩa là hoàn toàn không có bất kỳ tác động môi trường nào).
                </li>
                <li>
                  <strong>Thuốc bảo vệ thực vật chứa chlorine:</strong> Một số dẫn xuất chứa chlorine từng dùng
                  làm thuốc bảo vệ thực vật có tính <strong>khó phân hủy, tồn lưu lâu</strong> và gây hại cho
                  sức khỏe, môi trường. Cần tránh lạm dụng hóa chất nông nghiệp; sử dụng đúng hướng dẫn và ưu
                  tiên biện pháp sinh học phù hợp.
                </li>
              </ul>
            </div>

            {renderUnderstoodFooter('l19-sec-5')}
          </section>

          {/* ==============================================================
           * VI. ĐIỀU CHẾ – LIÊN HỆ KIẾN THỨC ĐÃ HỌC (Trang 6)
           * ============================================================== */}
          <section
            id="l19-sec-6"
            className="scroll-mt-24 rounded-[20px] bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-6"
          >
            <header className="border-b border-slate-100 pb-3 space-y-2">
              <h3 className="text-xl sm:text-[22px] font-extrabold text-[#2155FF] tracking-tight">
                VI. Điều chế – liên hệ kiến thức đã học
              </h3>
              <div className="rounded-xl bg-[#F5F8FF] border border-[#D4E2FF] px-4 py-2.5 text-[14.5px] font-semibold text-slate-800">
                Phần này hệ thống hóa phản ứng đã học ở Bài 15 và Bài 16; Bài 19 trong SGK không có mục điều chế
                riêng.
              </div>
            </header>

            {/* 1. Thế halogen vào alkane */}
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#0F172A]">1. Thế hydrogen trong alkane bằng halogen</h4>
              <p className="text-slate-700">
                Alkane phản ứng với chlorine hoặc bromine khi chiếu sáng hoặc đun nóng (ví dụ ở Bài 15, trang
                86):
              </p>
              <div className="overflow-x-auto rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] px-4 py-3.5 text-center">
                <ChemFormula
                  tex={String.raw`\mathrm{CH_4 + Cl_2 \xrightarrow{\text{ánh sáng}} CH_3Cl + HCl}`}
                />
              </div>
              <p className="text-[15px] text-slate-600">
                Phản ứng thế có thể tiếp tục xảy ra tạo{' '}
                <strong>
                  CH<sub>2</sub>Cl<sub>2</sub>, CHCl<sub>3</sub>, CCl<sub>4</sub>
                </strong>
                ; do đó cần lưu ý khả năng tạo hỗn hợp sản phẩm.
              </p>
            </div>

            {/* 2. Cộng halogen vào hydrocarbon không no */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-lg font-bold text-[#0F172A]">2. Cộng halogen vào hydrocarbon không no</h4>
              <p className="text-slate-700">Ví dụ ở Bài 16, trang 96:</p>
              <div className="space-y-2.5">
                <div className="overflow-x-auto rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] px-4 py-3.5 text-center">
                  <ChemFormula
                    tex={String.raw`\mathrm{CH_2{=}CH_2 + Br_2 \longrightarrow BrCH_2{-}CH_2Br}`}
                  />
                </div>
                <div className="overflow-x-auto rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] px-4 py-3.5 text-center">
                  <ChemFormula
                    tex={String.raw`\mathrm{CH{\equiv}CH + 2Br_2 \longrightarrow CHBr_2{-}CHBr_2}`}
                  />
                </div>
              </div>
            </div>

            {/* 3. Cộng hydrogen halide vào hydrocarbon không no */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-lg font-bold text-[#0F172A]">
                3. Cộng hydrogen halide vào hydrocarbon không no
              </h4>
              <p className="text-slate-700">Ví dụ ở Bài 16, trang 97:</p>
              <div className="overflow-x-auto rounded-2xl bg-[#FAFBFD] border border-[#E2E8F0] px-4 py-3.5 text-center">
                <ChemFormula
                  tex={String.raw`\mathrm{CH_2{=}CH_2 + HBr \longrightarrow CH_3{-}CH_2Br}`}
                />
              </div>
              <p className="text-[15px] text-slate-600">
                Với alkene không đối xứng, sản phẩm chính được xác định theo{' '}
                <strong>quy tắc Markovnikov</strong> trong phạm vi các phản ứng đã học.
              </p>
            </div>

            {renderUnderstoodFooter('l19-sec-6')}
          </section>
        </div>
      </div>

      {/* Lightbox Modal (giữ nguyên nền trắng và màu cục bộ khi phóng to, đóng bằng Escape) */}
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
