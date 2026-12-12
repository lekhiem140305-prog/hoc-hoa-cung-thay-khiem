import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  FlaskConical,
  Info,
  Layers,
  Maximize2,
  ShieldAlert,
  X,
} from 'lucide-react';
import { ChemFormula } from './ChemFormula';
import {
  AlcoholBondPolaritySvg,
  AlcoholFunctionalGroupSvg,
  AlkeneDehydrationGeneralSvg,
  AllFourC4H9OHIsomersSvg,
  CopperEthyleneGlycolComplexSvg,
  CuOOxidationExamplesSvg,
  CuOOxidationGeneralSvg,
  DegreeExamplesIISvg,
  DegreeExamplesIIISvg,
  DegreeExamplesISvg,
  DegreeGeneralIISvg,
  DegreeGeneralIIISvg,
  DegreeGeneralISvg,
  EthanolDehydrationAlkeneSvg,
  EthanolFermentationSvg,
  EtherFormationSvg,
  GlycerolSynthesisSchemeSvg,
  HydrationEthyleneCorrectedSvg,
  HydrogenBondingEthanolSvg,
  Isomer2Methylpropan1OlSvg,
  Isomer2Methylpropan2OlSvg,
  IsomerButan1OlSvg,
  IsomerButan2OlSvg,
  MonoalcoholNomenclatureSvg,
  PolyalcoholNomenclatureSvg,
  ThreeAlcoholExamplesSvg,
  ZaitsevPentan2OlSvg,
} from './AlcoholChemDiagrams';

interface AlcoholTheoryViewProps {
  userId?: string;
}

interface TocItem {
  id: string;
  label: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'l20-sec-1', label: 'I. Khái niệm, đồng phân và danh pháp' },
  { id: 'l20-sec-2', label: 'II. Đặc điểm cấu tạo' },
  { id: 'l20-sec-3', label: 'III. Tính chất vật lí' },
  { id: 'l20-sec-4', label: 'IV. Tính chất hóa học' },
  { id: 'l20-sec-5', label: 'V. Ứng dụng' },
  { id: 'l20-sec-6', label: 'VI. Điều chế' },
];

interface ZoomItem {
  title: string;
  caption: string;
  content: React.ReactNode;
}

const SIX_COMMON_ALCOHOLS = [
  { formula: 'CH₃OH', iupac: 'methanol', common: 'methyl alcohol' },
  { formula: 'CH₃CH₂OH', iupac: 'ethanol', common: 'ethyl alcohol' },
  { formula: 'CH₃CH₂CH₂OH', iupac: 'propan-1-ol', common: 'propyl alcohol' },
  { formula: 'CH₃CH(OH)CH₃', iupac: 'propan-2-ol', common: 'isopropyl alcohol' },
  { formula: 'HOCH₂CH₂OH', iupac: 'ethane-1,2-diol', common: 'ethylene glycol' },
  { formula: 'HOCH₂CH(OH)CH₂OH', iupac: 'propane-1,2,3-triol', common: 'glycerol' },
];

const PHYSICAL_PROPERTIES_TABLE = [
  { formula: 'CH₃OH', name: 'methanol', bp: '64,7', solubility: 'Tan vô hạn' },
  { formula: 'CH₃CH₂OH', name: 'ethanol', bp: '78,3', solubility: 'Tan vô hạn' },
  { formula: 'CH₃CH₂CH₂OH', name: 'propan-1-ol', bp: '97,2', solubility: 'Tan vô hạn' },
  { formula: 'CH₃CH₂CH₂CH₂OH', name: 'butan-1-ol', bp: '117,7', solubility: '8,3' },
  { formula: 'CH₃CH₂CH₂CH₂CH₂OH', name: 'pentan-1-ol', bp: '138', solubility: '2,2' },
  { formula: 'HOCH₂CH₂OH', name: 'ethane-1,2-diol', bp: '197', solubility: 'Tan vô hạn' },
  { formula: 'HOCH₂CH(OH)CH₂OH', name: 'propane-1,2,3-triol', bp: '290', solubility: 'Tan vô hạn' },
];

export const AlcoholTheoryView: React.FC<AlcoholTheoryViewProps> = ({ userId = 'guest' }) => {
  const storageKey = `hh11_lesson20_understood_${userId}`;

  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [zoomItem, setZoomItem] = useState<ZoomItem | null>(null);
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});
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

  const toggleExplanation = (key: string) => {
    setExpandedExplanations((prev) => ({ ...prev, [key]: !prev[key] }));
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

  const renderZoomFigure = ({
    title,
    caption,
    content,
    zoomContent,
  }: {
    title: string;
    caption: string;
    content: React.ReactNode;
    zoomContent?: React.ReactNode;
  }) => (
    <figure className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-bold text-slate-600">{title}</span>
        <button
          type="button"
          onClick={() =>
            setZoomItem({
              title,
              caption,
              content: zoomContent || content,
            })
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2155FF] text-xs font-bold transition-colors cursor-pointer shrink-0"
          aria-label={`Phóng to hình: ${title}`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Phóng to</span>
        </button>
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
      <figcaption className="mt-3 pt-2.5 border-t border-slate-100 text-[13px] text-slate-600 leading-relaxed text-center">
        {caption}
      </figcaption>
    </figure>
  );

  const renderExplainToggle = (key: string, label: string, body: React.ReactNode) => {
    const isOpen = !!expandedExplanations[key];
    return (
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70">
        <button
          type="button"
          onClick={() => toggleExplanation(key)}
          className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-[13.5px] font-bold text-[#1D4ED8] hover:bg-blue-50/60 rounded-xl transition-colors cursor-pointer"
          aria-expanded={isOpen}
        >
          <span className="inline-flex items-center gap-1.5">
            <Info className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </span>
          {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
        </button>
        {isOpen && (
          <div className="px-4 pb-3.5 pt-1 text-[14.5px] text-slate-700 leading-[1.7] border-t border-slate-200/70">
            {body}
          </div>
        )}
      </div>
    );
  };

  const renderUnderstoodFooter = (sectionId: string) => {
    const checked = !!understoodMap[sectionId];
    return (
      <div className="pt-4 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 font-medium">
          Đánh dấu khi em đã nắm vững nội dung mục này (có thể bấm lại để bỏ chọn).
        </p>
        <button
          type="button"
          onClick={() => toggleUnderstood(sectionId)}
          aria-pressed={checked}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            checked
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#2155FF]'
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
    <div className="bg-[#F5F8FF] -mx-2 sm:mx-0 px-2 sm:px-4 py-4 sm:py-5 rounded-[22px] border border-[#E2E8F0]">
      {/* Mobile TOC Collapsible Bar */}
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
            <nav aria-label="Mục lục bài học trên điện thoại" className="px-3 pb-3 pt-1 border-t border-[#E2E8F0] space-y-1">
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

      {/* Main 2-column layout: Sticky TOC left (272px) + Theory Content right */}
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
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-[14px] font-bold transition-all cursor-pointer ${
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

            {/* Reading progress indicator */}
            <div className="mt-4 pt-3.5 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between text-xs font-bold text-[#64748B] mb-1.5">
                <span>Tiến độ đọc hiểu</span>
                <span className="text-[#2563EB] tabular-nums">
                  {understoodCount}/{TOC_ITEMS.length} mục ({progressPercent}%)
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

        {/* Right Content Column */}
        <div className="flex-1 min-w-0 space-y-6 text-[16px] leading-[1.7] text-slate-700">
          {/* ================================================================= */}
          {/* SECTION I: KHÁI NIỆM, ĐỒNG PHÂN VÀ DANH PHÁP (PDF trang 1–4)      */}
          {/* ================================================================= */}
          <section
            id="l20-sec-1"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                I. Khái niệm, đồng phân và danh pháp
              </h2>
            </div>

            {/* 1. Khái niệm và phân loại */}
            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">1. Khái niệm và phân loại</h3>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4 sm:p-5 text-slate-800">
                <p>
                  <strong className="text-slate-900">Alcohol</strong> là hợp chất hữu cơ trong phân tử có nhóm{' '}
                  <strong className="text-[#1D4ED8]">hydroxy (–OH)</strong> liên kết trực tiếp với{' '}
                  <strong className="text-red-700">nguyên tử carbon no</strong>. Carbon no là nguyên tử carbon chỉ tạo
                  liên kết đơn với các nguyên tử khác.
                </p>
              </div>

              {renderZoomFigure({
                title: 'Cấu tạo đặc trưng của alcohol (nhóm –OH liên kết với carbon no)',
                caption:
                  'Trong hình này, màu đỏ biểu thị nguyên tử carbon no (C chỉ tạo liên kết đơn); màu xanh dương biểu thị nhóm chức hydroxy (–OH).',
                content: <AlcoholFunctionalGroupSvg />,
              })}

              <div className="rounded-2xl border border-blue-200/90 bg-blue-50/40 p-4 sm:p-5 space-y-3">
                <p className="font-extrabold text-[#1D4ED8]">
                  Công thức chung của alcohol no, đơn chức, mạch hở:
                </p>
                <div className="bg-white rounded-xl border border-blue-200/90 px-4 py-4 space-y-2">
                  <div className="overflow-x-auto pb-1">
                    <div className="w-max min-w-full flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 text-[19px] sm:text-[22px] text-slate-900">
                      <ChemFormula
                        tex={String.raw`\mathrm{C}_{n}\mathrm{H}_{2n+1}\textcolor{#1D4ED8}{\mathrm{OH}}\quad(n\geq 1)`}
                        fallback={
                          <span className="font-semibold">
                            C<sub>n</sub>H<sub>2n+1</sub>
                            <span className="text-[#1D4ED8] font-extrabold">OH</span>
                            <span className="ml-3 font-normal">(n ≥ 1)</span>
                          </span>
                        }
                      />
                    </div>
                  </div>
                  <p className="text-center text-[14px] text-slate-600">
                    với <strong className="text-slate-800">n ≥ 1</strong> và <strong className="text-slate-800">n là số nguyên</strong>.{' '}
                    <span className="text-[#1D4ED8] font-semibold">
                      (Nhóm –OH tô xanh dương là nhóm chức đặc trưng của alcohol.)
                    </span>
                  </p>
                </div>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  Công thức phân tử tương ứng:{' '}
                  <ChemFormula
                    tex={String.raw`\mathrm{C}_{n}\mathrm{H}_{2n+2}\mathrm{O}`}
                    className="inline-block align-baseline text-[17px] sm:text-[18px] text-slate-900 font-semibold mx-0.5"
                    fallback={
                      <span className="font-bold text-slate-900">
                        C<sub>n</sub>H<sub>2n+2</sub>O
                      </span>
                    }
                  />
                  . Công thức trên áp dụng cho <strong>alcohol no, đơn chức, mạch hở</strong> (không áp dụng cho alcohol
                  không no, alcohol vòng hoặc alcohol đa chức).
                </p>
              </div>

              <div className="space-y-3">
                <p>
                  <strong className="text-slate-900">Phân loại theo số nhóm –OH:</strong>
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong className="text-slate-900">Alcohol đơn chức (monoalcohol):</strong> trong phân tử có một
                    nhóm –OH (ví dụ: ethanol).
                  </li>
                  <li>
                    <strong className="text-slate-900">Alcohol đa chức (polyalcohol):</strong> trong phân tử có từ hai
                    nhóm –OH trở lên (ví dụ: ethylene glycol, glycerol).
                  </li>
                </ul>
              </div>

              {renderZoomFigure({
                title: 'Ví dụ công thức cấu tạo của ethanol, ethylene glycol và glycerol',
                caption:
                  'Ethanol có 1 nhóm –OH (đơn chức); ethylene glycol có 2 nhóm –OH và glycerol có 3 nhóm –OH (đa chức / polyalcohol).',
                content: <ThreeAlcoholExamplesSvg />,
              })}

              {/* Bậc của alcohol */}
              <div className="space-y-3.5 pt-2">
                <p>
                  <strong className="text-slate-900">Bậc của alcohol:</strong> Là bậc của nguyên tử carbon liên kết
                  trực tiếp với nhóm –OH. Ta có alcohol bậc I, alcohol bậc II và alcohol bậc III (trong đó{' '}
                  <strong>R, R′, R″</strong> là các gốc hydrocarbon).
                </p>

                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-slate-900">Bảng 20.1. Bậc của alcohol</span>
                    <span className="text-xs font-semibold text-slate-500">
                      C màu đỏ = carbon mang –OH; R, R′, R″ màu xanh = gốc hydrocarbon
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-collapse text-left">
                      <thead>
                        <tr className="bg-blue-50/70 text-slate-800 text-sm border-b border-slate-200">
                          <th className="py-3 px-4 font-extrabold text-center w-[90px]">Bậc</th>
                          <th className="py-3 px-4 font-extrabold text-center w-[210px]">Dạng cấu tạo</th>
                          <th className="py-3 px-4 font-extrabold text-center">Ví dụ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        <tr>
                          <td className="py-3 px-4 text-center font-black text-slate-900 text-base">I</td>
                          <td className="py-2.5 px-3 bg-white">
                            <DegreeGeneralISvg />
                          </td>
                          <td className="py-2.5 px-3 bg-white">
                            <DegreeExamplesISvg />
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 text-center font-black text-slate-900 text-base">II</td>
                          <td className="py-2.5 px-3 bg-white">
                            <DegreeGeneralIISvg />
                          </td>
                          <td className="py-2.5 px-3 bg-white">
                            <DegreeExamplesIISvg />
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 text-center font-black text-slate-900 text-base">III</td>
                          <td className="py-2.5 px-3 bg-white">
                            <DegreeGeneralIIISvg />
                          </td>
                          <td className="py-2.5 px-3 bg-white">
                            <DegreeExamplesIIISvg />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Ô Dễ nhầm bắt buộc */}
                <div className="rounded-2xl bg-amber-50/85 border border-amber-200 p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-[15px] text-amber-950">
                    <p className="font-extrabold text-amber-900 mb-0.5">Dễ nhầm</p>
                    <p>
                      <strong>Bậc alcohol là bậc của carbon mang nhóm –OH, không phải số nhóm –OH.</strong> Ví dụ:
                      ethylene glycol có 2 nhóm –OH nhưng mỗi nhóm –OH đều gắn với carbon bậc I nên cả hai chức đều là
                      chức alcohol bậc I.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Danh pháp */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">2. Danh pháp</h3>

              <div className="space-y-3">
                <p>
                  <strong className="text-[#1D4ED8]">a) Danh pháp thay thế của monoalcohol:</strong>{' '}
                  <strong className="text-slate-900">Tên hydrocarbon (bỏ e ở cuối) + vị trí nhóm –OH + ol.</strong>
                </p>
                <ul className="list-disc pl-6 space-y-1.5 text-[15.5px]">
                  <li>Chọn mạch carbon dài nhất chứa nguyên tử carbon mang nhóm –OH làm mạch chính.</li>
                  <li>Ưu tiên đánh số mạch chính từ phía gần nhóm –OH hơn.</li>
                  <li>Nếu mạch carbon có nhánh, thêm số chỉ vị trí và tên nhánh ở phía trước.</li>
                  <li>Không cần số chỉ vị trí nếu nhóm –OH chỉ có một vị trí duy nhất (ví dụ: methanol, ethanol).</li>
                </ul>
              </div>

              {renderZoomFigure({
                title: 'Sơ đồ gọi tên thay thế của alcohol đơn chức (butan-2-ol)',
                caption:
                  'Trong sơ đồ: xanh dương là phần tên hydrocarbon (bỏ e), đen là số chỉ vị trí nhóm –OH, đỏ cam là hậu tố “ol” và nhóm –OH.',
                content: <MonoalcoholNomenclatureSvg />,
              })}

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p>
                  <strong className="text-slate-900">b) Tên gốc – chức (tên thông thường):</strong>{' '}
                  <span className="font-bold text-[#1D4ED8]">Tên gốc alkyl + alcohol</span> (ví dụ: methyl alcohol,
                  ethyl alcohol, propyl alcohol, isopropyl alcohol).
                </p>
                <p>
                  <strong className="text-[#1D4ED8]">c) Danh pháp thay thế của polyalcohol:</strong>{' '}
                  <strong className="text-slate-900">
                    Tên hydrocarbon + các vị trí nhóm –OH + độ bội (di, tri, …) + ol
                  </strong>{' '}
                  (<strong>giữ nguyên chữ e</strong> ở cuối tên hydrocarbon). Ví dụ: <em>ethane-1,2-diol</em>;{' '}
                  <em>propane-1,2,3-triol</em>.
                </p>
              </div>

              {renderZoomFigure({
                title: 'Sơ đồ gọi tên polyalcohol (ethane-1,2-diol) và 4 ví dụ minh họa',
                caption:
                  'Màu xanh dương biểu thị mạch hydrocarbon, màu đen là số chỉ vị trí, màu đỏ cam là độ bội và hậu tố “ol” / nhóm –OH.',
                content: <PolyalcoholNomenclatureSvg />,
              })}

              {/* Bảng 6 alcohol tiêu biểu (đã chuẩn hóa chữ thường thống nhất cho tên thay thế) */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <span className="text-sm font-extrabold text-slate-900">
                    Bảng 20.2. Công thức, tên thay thế và tên thông thường của một số alcohol tiêu biểu
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="bg-blue-50/70 text-slate-800 border-b border-slate-200">
                        <th className="py-3 px-4 font-extrabold">Công thức cấu tạo thu gọn</th>
                        <th className="py-3 px-4 font-extrabold">Tên thay thế</th>
                        <th className="py-3 px-4 font-extrabold">Tên thông thường</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {SIX_COMMON_ALCOHOLS.map((row) => (
                        <tr key={row.iupac} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{row.formula}</td>
                          <td className="py-3 px-4 font-bold text-[#1D4ED8]">{row.iupac}</td>
                          <td className="py-3 px-4 text-slate-700">{row.common}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 3. Đồng phân cấu tạo */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">3. Đồng phân cấu tạo</h3>
              <p>
                Trong phạm vi alcohol no, đơn chức, mạch hở, ta xét hai loại đồng phân cấu tạo là{' '}
                <strong>đồng phân mạch carbon</strong> và <strong>đồng phân vị trí nhóm –OH</strong>. Ứng với công
                thức phân tử <strong>C₄H₉OH</strong> (hay C₄H₁₀O) có <strong>4 đồng phân alcohol</strong>:
              </p>

              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900">
                    Các đồng phân cấu tạo alcohol của C₄H₉OH
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomItem({
                        title: 'Bốn đồng phân cấu tạo của alcohol C₄H₉OH',
                        caption:
                          'Gồm hai đồng phân bậc I (butan-1-ol; 2-methylpropan-1-ol), một đồng phân bậc II (butan-2-ol) và một đồng phân bậc III (2-methylpropan-2-ol).',
                        content: <AllFourC4H9OHIsomersSvg />,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-blue-50 text-slate-700 hover:text-[#2155FF] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Phóng to cả 4 đồng phân</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="bg-blue-50/70 text-slate-800 border-b border-slate-200">
                        <th className="py-3 px-4 font-extrabold">Công thức cấu tạo thu gọn</th>
                        <th className="py-3 px-4 font-extrabold">Tên thay thế</th>
                        <th className="py-3 px-4 font-extrabold text-center w-[90px]">Bậc</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <td className="py-2.5 px-4 bg-white">
                          <IsomerButan1OlSvg />
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1D4ED8]">butan-1-ol</td>
                        <td className="py-3 px-4 text-center font-black text-slate-900">I</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 bg-white">
                          <IsomerButan2OlSvg />
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1D4ED8]">butan-2-ol</td>
                        <td className="py-3 px-4 text-center font-black text-slate-900">II</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 bg-white">
                          <Isomer2Methylpropan1OlSvg />
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1D4ED8]">2-methylpropan-1-ol</td>
                        <td className="py-3 px-4 text-center font-black text-slate-900">I</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 bg-white">
                          <Isomer2Methylpropan2OlSvg />
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1D4ED8]">2-methylpropan-2-ol</td>
                        <td className="py-3 px-4 text-center font-black text-slate-900">III</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {renderUnderstoodFooter('l20-sec-1')}
          </section>

          {/* ================================================================= */}
          {/* SECTION II: ĐẶC ĐIỂM CẤU TẠO (PDF trang 4)                        */}
          {/* ================================================================= */}
          <section
            id="l20-sec-2"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                II. Đặc điểm cấu tạo
              </h2>
            </div>

            <p>
              Trong phân tử alcohol, các liên kết <strong>O–H</strong> và <strong>C–O</strong> đều{' '}
              <strong>phân cực về phía nguyên tử oxygen</strong> do oxygen có độ âm điện lớn hơn carbon và hydrogen. Vì
              vậy, trong nhiều phản ứng hóa học, phân tử alcohol thường bị phân cắt ở liên kết <strong>O–H</strong>{' '}
              hoặc liên kết <strong>C–O</strong>.
            </p>

            {renderZoomFigure({
              title: 'Sơ đồ phân cực liên kết C–O và O–H trong phân tử alcohol',
              caption:
                'Mũi tên chỉ chiều lệch cặp electron về phía oxygen (δ−); gốc R và nguyên tử H đều mang điện tích dương một phần (δ+).',
              content: <AlcoholBondPolaritySvg />,
            })}

            <p>
              Ví dụ: methanol (<strong>CH₃–OH</strong>), ethanol (<strong>CH₃–CH₂–OH</strong>). Nhóm chức{' '}
              <strong>–OH</strong> quyết định các tính chất hóa học đặc trưng của alcohol.
            </p>

            <div className="rounded-2xl bg-amber-50/85 border border-amber-200 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-[15px] text-amber-950 space-y-1">
                <p className="font-extrabold text-amber-900">Phân biệt alcohol với phenol</p>
                <p>
                  • <strong>CH₂=CH–CH₂OH</strong> <em>vẫn là alcohol</em> (alcohol không no) vì nhóm –OH gắn với nguyên
                  tử carbon no (–CH₂–).
                </p>
                <p>
                  • <strong>C₆H₅OH (phenol)</strong> có nhóm –OH gắn trực tiếp vào nguyên tử carbon của vòng benzene
                  (carbon không no) nên <em>không thuộc alcohol</em>.
                </p>
              </div>
            </div>

            {renderZoomFigure({
              title: 'Hình 20.1. Mô hình phân tử của methanol (a) và ethanol (b)',
              caption:
                'Mô hình cầu – que của methanol (a) và ethanol (b). Quy ước màu nguyên tử trong mô hình 3D: xám đậm/đen = C, đỏ = O, trắng/xám nhạt = H (khác với màu nhấn mạnh chức năng trong các sơ đồ công thức cấu tạo).',
              content: (
                <div className="flex flex-col items-center gap-3 py-1">
                  <img
                    src="/images/alcohol/hinh-20-1-methanol-ethanol.png"
                    alt="Hình 20.1. Mô hình phân tử dạng cầu - que của methanol (a) và ethanol (b) với carbon màu đen/xám đậm, oxygen màu đỏ và hydrogen màu trắng"
                    className="w-full max-w-[460px] h-auto rounded-lg object-contain"
                    loading="lazy"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200/80">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-slate-800 inline-block" /> Carbon (C)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Oxygen (O)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-slate-200 border border-slate-400 inline-block" /> Hydrogen (H)
                    </span>
                  </div>
                </div>
              ),
              zoomContent: (
                <div className="flex flex-col items-center gap-4 py-2">
                  <img
                    src="/images/alcohol/hinh-20-1-methanol-ethanol.png"
                    alt="Hình 20.1. Mô hình phân tử dạng cầu - que của methanol (a) và ethanol (b)"
                    className="w-full max-w-[680px] h-auto rounded-lg object-contain"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-5 text-sm font-bold text-slate-700">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-slate-800 inline-block" /> Carbon (C)
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-red-600 inline-block" /> Oxygen (O)
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-slate-200 border border-slate-400 inline-block" /> Hydrogen (H)
                    </span>
                  </div>
                </div>
              ),
            })}

            {renderUnderstoodFooter('l20-sec-2')}
          </section>

          {/* ================================================================= */}
          {/* SECTION III: TÍNH CHẤT VẬT LÍ (PDF trang 5–6)                     */}
          {/* ================================================================= */}
          <section
            id="l20-sec-3"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                III. Tính chất vật lí
              </h2>
            </div>

            {/* 1. Trạng thái và liên kết hydrogen */}
            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">1. Trạng thái và liên kết hydrogen</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  Theo phần khái quát trong SGK, ở điều kiện thường, các alcohol no, đơn chức từ <strong>C₁ đến C₁₂</strong>{' '}
                  ở thể lỏng; từ <strong>C₁₃ trở lên</strong> ở thể rắn.
                </li>
                <li>
                  Các polyalcohol như <strong>ethylene glycol</strong> và <strong>glycerol</strong> là chất lỏng sánh,
                  nặng hơn nước, có vị ngọt{' '}
                  <span className="font-bold text-red-700">(lưu ý an toàn: tuyệt đối không nếm hóa chất)</span>.
                </li>
                <li>
                  Các phân tử alcohol có thể tạo <strong>liên kết hydrogen với nhau và với nước</strong>. Vì vậy,
                  alcohol thường có <strong>nhiệt độ sôi cao hơn</strong> hydrocarbon hoặc dẫn xuất halogen có phân tử
                  khối tương đương; các alcohol phân tử nhỏ <strong>tan tốt trong nước</strong>.
                </li>
              </ul>

              {renderZoomFigure({
                title: 'Hình 20.2. Liên kết hydrogen giữa các phân tử ethanol (a) và giữa ethanol với nước (b)',
                caption:
                  'Trích Hình 20.2, SGK trang 122. Trong hình này: nét liền đen biểu diễn liên kết cộng hóa trị; nét chấm đỏ biểu diễn liên kết hydrogen.',
                content: <HydrogenBondingEthanolSvg />,
              })}
            </div>

            {/* 2. Xu hướng nhiệt độ sôi và độ tan */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">2. Xu hướng nhiệt độ sôi và độ tan</h3>
              <p>
                Trong dãy alcohol no, đơn chức, mạch hở từ <strong>C₁ đến C₅</strong> được cho trong SGK, nhiệt độ sôi
                tăng theo số nguyên tử carbon. Khi phần gốc hydrocarbon kị nước lớn dần, độ tan trong nước giảm dần;
                methanol, ethanol và propan-1-ol tan vô hạn trong nước.
              </p>

              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <span className="text-sm font-extrabold text-slate-900">
                    Bảng 20.3. Nhiệt độ sôi và độ tan của một số alcohol (SGK trang 123)
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left text-[15px] tabular-nums">
                    <thead>
                      <tr className="bg-blue-50/70 text-slate-800 border-b border-slate-200">
                        <th className="py-3 px-4 font-extrabold">Alcohol</th>
                        <th className="py-3 px-4 font-extrabold text-right">Nhiệt độ sôi (°C)</th>
                        <th className="py-3 px-4 font-extrabold text-right">Độ tan ở 20 °C (g/100 g nước)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {PHYSICAL_PROPERTIES_TABLE.map((row) => (
                        <tr key={row.formula} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4">
                            <span className="font-bold text-slate-900">{row.formula}</span>{' '}
                            <span className="text-xs text-slate-500">({row.name})</span>
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-slate-800">{row.bp}</td>
                          <td className="py-2.5 px-4 text-right font-semibold text-[#1D4ED8]">{row.solubility}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Ví dụ so sánh ethanol vs dimethyl ether */}
              <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4 sm:p-5 space-y-2">
                <p className="font-extrabold text-slate-900">
                  Ví dụ so sánh: Ethanol và Dimethyl ether (cùng M = 46)
                </p>
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-white rounded-xl border border-blue-200/80 p-3.5">
                    <p className="font-extrabold text-[#1D4ED8]">Ethanol (CH₃–CH₂–OH)</p>
                    <p className="text-sm text-slate-700 mt-1 tabular-nums">
                      Phân tử khối: <strong>46</strong> • Nhiệt độ sôi: <strong>78,3 °C</strong>
                    </p>
                    <p className="text-xs text-slate-600 mt-1">Có liên kết hydrogen giữa các phân tử.</p>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                    <p className="font-extrabold text-slate-800">Dimethyl ether (CH₃–O–CH₃)</p>
                    <p className="text-sm text-slate-700 mt-1 tabular-nums">
                      Phân tử khối: <strong>46</strong> • Nhiệt độ sôi: <strong>−24,9 °C</strong>
                    </p>
                    <p className="text-xs text-slate-600 mt-1">Không có liên kết hydrogen giữa các phân tử.</p>
                  </div>
                </div>
                <p className="text-[14.5px] text-slate-700 pt-1">
                  Liên kết hydrogen giữa các phân tử ethanol làm lực hút liên phân tử lớn hơn nhiều, giải thích vì sao
                  ethanol sôi ở nhiệt độ cao hơn hẳn dimethyl ether dù có cùng phân tử khối.
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-[14.5px] text-amber-950">
                  <strong className="text-amber-900">Lưu ý phạm vi nhận xét:</strong> Xu hướng nhiệt độ sôi tăng theo số
                  carbon ở Bảng 20.3 áp dụng cho <strong>dãy alcohol no, đơn chức, mạch không phân nhánh</strong> được
                  xét từ C₁ đến C₅; không suy rộng thành quy luật tuyệt đối cho mọi đồng phân alcohol (vì độ phân nhánh
                  mạch carbon và số lượng nhóm –OH cũng ảnh hưởng mạnh đến nhiệt độ sôi).
                </p>
              </div>
            </div>

            {renderUnderstoodFooter('l20-sec-3')}
          </section>

          {/* ================================================================= */}
          {/* SECTION IV: TÍNH CHẤT HÓA HỌC (PDF trang 6–9)                     */}
          {/* ================================================================= */}
          <section
            id="l20-sec-4"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                IV. Tính chất hóa học
              </h2>
            </div>

            {/* Card 1: Thế nguyên tử H của nhóm –OH */}
            <article className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  1. Phản ứng thế nguyên tử H của nhóm –OH bằng kim loại
                </h3>
                <span className="text-xs font-bold text-[#1D4ED8] bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
                  Tác nhân: Kim loại mạnh (Na, K)
                </span>
              </div>

              <p>
                Do liên kết O–H phân cực về phía oxygen, alcohol phản ứng với kim loại mạnh như Na, K thay thế nguyên
                tử H của nhóm –OH và giải phóng khí H₂.
              </p>

              <div className="bg-white rounded-xl border border-blue-200/90 p-4 sm:p-5 space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
                    Phương trình tổng quát (alcohol đơn chức):
                  </p>
                  <div className="overflow-x-auto pb-1">
                    <div className="w-max min-w-full flex justify-start sm:justify-center text-[17px] sm:text-[20px] text-slate-900 py-1">
                      <ChemFormula
                        tex={String.raw`2\mathrm{R}{-}\mathrm{O}\textcolor{#DC2626}{\mathrm{H}}+2\textcolor{#1D4ED8}{\mathrm{Na}}\rightarrow 2\mathrm{R}{-}\mathrm{O}\textcolor{#1D4ED8}{\mathrm{Na}}+\textcolor{#DC2626}{\mathrm{H}}_{2}\uparrow`}
                        fallback={
                          <span className="font-semibold">
                            2R–O<span className="text-red-600 font-bold">H</span> + 2
                            <span className="text-[#1D4ED8] font-bold">Na</span> → 2R–O
                            <span className="text-[#1D4ED8] font-bold">Na</span> +{' '}
                            <span className="text-red-600 font-bold">H</span>
                            <sub>2</sub>↑
                          </span>
                        }
                      />
                    </div>
                  </div>
                  <p className="text-[14px] text-slate-600">
                    R là gốc hydrocarbon; nhóm –OH gắn trực tiếp với nguyên tử carbon no.
                  </p>
                </div>

                <div className="pt-3.5 border-t border-blue-100 space-y-2">
                  <p className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
                    Ví dụ với ethanol:
                  </p>
                  <div className="overflow-x-auto pb-1">
                    <div className="w-max min-w-full flex justify-start sm:justify-center text-[17px] sm:text-[20px] text-slate-900 py-1">
                      <ChemFormula
                        tex={String.raw`2\mathrm{CH}_{3}{-}\mathrm{CH}_{2}{-}\mathrm{O}\textcolor{#DC2626}{\mathrm{H}}+2\textcolor{#1D4ED8}{\mathrm{Na}}\rightarrow 2\mathrm{CH}_{3}{-}\mathrm{CH}_{2}{-}\mathrm{O}\textcolor{#1D4ED8}{\mathrm{Na}}+\textcolor{#DC2626}{\mathrm{H}}_{2}\uparrow`}
                        fallback={
                          <span className="font-semibold">
                            2CH<sub>3</sub>–CH<sub>2</sub>–O<span className="text-red-600 font-bold">H</span> + 2
                            <span className="text-[#1D4ED8] font-bold">Na</span> → 2CH<sub>3</sub>–CH<sub>2</sub>–O
                            <span className="text-[#1D4ED8] font-bold">Na</span> +{' '}
                            <span className="text-red-600 font-bold">H</span>
                            <sub>2</sub>↑
                          </span>
                        }
                      />
                    </div>
                  </div>
                  <p className="text-[14.5px] text-slate-700 leading-relaxed">
                    Na thay thế nguyên tử H trong nhóm –OH, giải phóng khí hydrogen. H liên kết trực tiếp với carbon
                    không bị thay thế trong phản ứng này.
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50/60 border border-blue-100 px-3.5 py-2 text-[13px] text-slate-700">
                  <strong className="text-slate-900">Chú giải màu:</strong>{' '}
                  <span className="font-bold text-red-600">H (màu đỏ)</span> trong nhóm –OH ở chất phản ứng bị thay thế
                  bởi <span className="font-bold text-[#1D4ED8]">Na (màu xanh dương)</span> tạo nhóm –ONa ở sản phẩm và
                  giải phóng khí H₂↑.
                </div>
              </div>

              <div className="text-[15px] space-y-1.5">
                <p className="text-slate-800">
                  <strong className="text-[#1D4ED8]">Điểm cần nhớ:</strong> Phản ứng giải phóng khí H₂ theo tỉ lệ mol{' '}
                  <span className="font-bold">n(H₂) = ½ n(–OH)</span>; đây là phản ứng đặc trưng thể hiện sự phân cắt
                  liên kết O–H.
                </p>
              </div>
            </article>

            {/* Card 2: Tách nước tạo ether */}
            <article className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">2. Phản ứng tách nước tạo ether</h3>
                <span className="text-xs font-bold text-[#1D4ED8] bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
                  Ví dụ ethanol: H₂SO₄ đặc, 140 °C
                </span>
              </div>

              <p>
                Khi đun nóng alcohol với H₂SO₄ đặc ở nhiệt độ thích hợp có thể tách nước giữa hai phân tử alcohol tạo
                thành <strong>ether</strong> (hợp chất chứa cầu nối <strong>C–O–C</strong>).
              </p>

              {renderZoomFigure({
                title: 'Phương trình tạo diethyl ether từ ethanol (140 °C)',
                caption:
                  'Hai phân tử ethanol tách 1 phân tử H₂O khi đun với H₂SO₄ đặc ở 140 °C, hình thành cầu nối C–O–C trong diethyl ether.',
                content: <EtherFormationSvg />,
              })}

              {renderExplainToggle(
                'ether-explain',
                'Xem giải thích cơ chế ghép 2 phân tử tạo cầu C–O–C',
                <p>
                  Một phân tử ethanol bị phân cắt liên kết <strong>C–O</strong> (mất nhóm –OH) và phân tử ethanol còn
                  lại bị phân cắt liên kết <strong>O–H</strong> (mất nguyên tử H). Hai phần còn lại ghép với nhau tạo
                  liên kết <strong>C₂H₅–O–C₂H₅</strong> và tách ra 1 phân tử <strong>H₂O</strong>.
                </p>
              )}

              <p className="text-[15px] text-slate-800">
                <strong className="text-[#1D4ED8]">Điểm cần nhớ:</strong> Tách nước tạo ether là tách nước{' '}
                <strong>giữa hai phân tử</strong>; sản phẩm có liên kết đặc trưng <strong>C–O–C</strong>.
              </p>
            </article>

            {/* Card 3: Tách nước tạo alkene */}
            <article className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">3. Phản ứng tách nước tạo alkene</h3>
                <span className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-3 py-1 rounded-lg">
                  Al₂O₃ nung nóng hoặc H₂SO₄ đặc, H₃PO₄ đặc
                </span>
              </div>

              <p>
                Cho hơi alcohol no, đơn chức, mạch hở thích hợp đi qua bột <strong>Al₂O₃ nung nóng</strong> hoặc đun với{' '}
                <strong>H₂SO₄ đặc, H₃PO₄ đặc</strong>, alcohol tách nước nội phân tử tạo thành alkene.
              </p>

              {renderZoomFigure({
                title: 'Sơ đồ tổng quát tách nước nội phân tử tạo alkene',
                caption:
                  'Trong hình này: màu xanh dương biểu thị nguyên tử H bị tách ở carbon bên cạnh; màu đỏ biểu thị nhóm –OH bị tách và liên kết đôi C=C mới hình thành.',
                content: <AlkeneDehydrationGeneralSvg />,
              })}

              {renderZoomFigure({
                title: 'Ví dụ tách nước ethanol tạo ethylene (H₂SO₄ đặc, 180 °C)',
                caption: 'Ethanol tách nước nội phân tử khi đun với H₂SO₄ đặc ở 180 °C tạo thành ethylene và nước.',
                content: <EthanolDehydrationAlkeneSvg />,
              })}

              <div className="text-[15px] space-y-1.5">
                <p>
                  <strong className="text-slate-900">Điều kiện cấu tạo:</strong> Nhóm –OH và nguyên tử H bị tách nằm
                  trên <strong>hai nguyên tử carbon kề nhau</strong>. Muốn tạo alkene theo cách này, phân tử phải có
                  nguyên tử H thích hợp ở carbon bên cạnh carbon mang –OH.
                </p>
                <p className="text-slate-800">
                  <strong className="text-[#1D4ED8]">Điểm cần nhớ:</strong> <strong>Methanol (CH₃OH)</strong> chỉ có 1
                  nguyên tử carbon nên <em>không tạo alkene</em> bằng phản ứng tách nước này.
                </p>
              </div>
            </article>

            {/* Card 4: Quy tắc Zaitsev & So sánh 140 °C vs 180 °C */}
            <article className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  4. Quy tắc Zaitsev và so sánh điều kiện tách nước của ethanol
                </h3>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                  Quy tắc tách ưu tiên
                </span>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <p>
                  <strong className="text-slate-900">Quy tắc Zaitsev:</strong> Khi có nhiều hướng tách nước, nhóm{' '}
                  <strong>–OH</strong> ưu tiên bị tách cùng nguyên tử <strong>H ở nguyên tử carbon bên cạnh có bậc cao hơn</strong>{' '}
                  (tức carbon có ít nguyên tử H hơn) để tạo thành sản phẩm chính.
                </p>
              </div>

              {renderZoomFigure({
                title: 'Sơ đồ tách nước pentan-2-ol theo quy tắc Zaitsev',
                caption:
                  'Đun pentan-2-ol với H₂SO₄ đặc ở 180 °C (−H₂O): tách H ở C3 (bậc II) tạo sản phẩm chính pent-2-ene; tách H ở C1 (bậc I) tạo sản phẩm phụ pent-1-ene.',
                content: <ZaitsevPentan2OlSvg />,
              })}

              {renderExplainToggle(
                'zaitsev-explain',
                'Xem giải thích cách xác định sản phẩm chính của pentan-2-ol',
                <p>
                  Ở <strong>pentan-2-ol</strong>, nhóm –OH gắn ở <strong>C2</strong>. Hai nguyên tử carbon kề với C2 là{' '}
                  <strong>C1 (–CH₃, bậc I)</strong> và <strong>C3 (–CH₂–, bậc II)</strong>. Vì C3 có bậc cao hơn C1 nên
                  nhóm –OH ưu tiên tách cùng H ở C3, hình thành nối đôi ở vị trí C2=C3 tạo{' '}
                  <strong>pent-2-ene (sản phẩm chính)</strong>.
                </p>
              )}

              {/* Bảng so sánh ethanol ở 140 °C và 180 °C */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <span className="text-sm font-extrabold text-slate-900">
                    So sánh hai hướng tách nước của ethanol theo nhiệt độ
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="bg-blue-50/70 text-slate-800 border-b border-slate-200">
                        <th className="py-3 px-4 font-extrabold">Điều kiện với ethanol</th>
                        <th className="py-3 px-4 font-extrabold">Sản phẩm hữu cơ</th>
                        <th className="py-3 px-4 font-extrabold">Kiểu tách nước</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <td className="py-3 px-4 font-bold text-[#1D4ED8] whitespace-nowrap">H₂SO₄ đặc, 140 °C</td>
                        <td className="py-3 px-4 font-bold text-slate-900">C₂H₅–O–C₂H₅ (diethyl ether)</td>
                        <td className="py-3 px-4 text-slate-700">Giữa hai phân tử</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-bold text-red-700 whitespace-nowrap">H₂SO₄ đặc, 180 °C</td>
                        <td className="py-3 px-4 font-bold text-slate-900">CH₂=CH₂ (ethylene)</td>
                        <td className="py-3 px-4 text-slate-700">Trong một phân tử</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <p className="text-[14.5px] text-slate-800">
                  <strong className="text-[#1D4ED8]">Ghi nhớ:</strong> Nhiệt độ <strong>140 °C</strong> và{' '}
                  <strong>180 °C</strong> ở đây là điều kiện của các ví dụ ethanol trong SGK Kết nối tri thức; không tự
                  thay bằng điều kiện từ tài liệu khác.
                </p>
              </div>
            </article>

            {/* Card 5: Phản ứng oxi hóa */}
            <article className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">5. Phản ứng oxi hóa</h3>
                <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg">
                  Oxi hóa không hoàn toàn (CuO, t°) &amp; Oxi hóa hoàn toàn (O₂, t°)
                </span>
              </div>

              {/* 5a. Oxi hóa không hoàn toàn bằng CuO */}
              <div className="space-y-4">
                <h4 className="text-base font-extrabold text-[#1D4ED8]">
                  a) Oxi hóa không hoàn toàn bằng CuO khi đun nóng
                </h4>
                <p>
                  Khi tác dụng với CuO đun nóng: <strong>alcohol bậc I</strong> bị oxi hóa tạo{' '}
                  <strong>aldehyde</strong>; <strong>alcohol bậc II</strong> bị oxi hóa tạo <strong>ketone</strong>;{' '}
                  <strong>alcohol bậc III</strong> không bị oxi hóa trong điều kiện này.
                </p>

                {renderZoomFigure({
                  title: 'Phương trình tổng quát oxi hóa alcohol bậc I và bậc II bằng CuO, t°',
                  caption:
                    'Alcohol bậc I (R–CH₂–OH) tạo aldehyde (R–CH=O); alcohol bậc II (có nhánh R, R′) tạo ketone (R–C(=O)–R′).',
                  content: <CuOOxidationGeneralSvg />,
                })}

                {renderZoomFigure({
                  title: 'Ví dụ oxi hóa ethanol và propan-2-ol bằng CuO đun nóng',
                  caption:
                    'Ethanol (bậc I) → ethanal; propan-2-ol (bậc II, liên kết đơn C–OH) → propanone / acetone (liên kết đôi C=O). Hiện tượng: CuO màu đen chuyển thành Cu màu đỏ.',
                  content: <CuOOxidationExamplesSvg />,
                })}

                <div className="rounded-xl bg-white border border-slate-200 p-4 text-[15px] space-y-1.5">
                  <p>
                    <strong className="text-slate-900">Hiện tượng quan sát:</strong> Chất rắn <strong>CuO màu đen</strong>{' '}
                    bị khử dần thành kim loại <strong>Cu màu đỏ</strong>.
                  </p>
                  <p>
                    <strong className="text-slate-900">Sản phẩm hữu cơ:</strong> tương ứng là{' '}
                    <strong>ethanal</strong> và <strong>propanone (acetone)</strong>.
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50/85 border border-amber-200 p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-[14.5px] text-amber-950">
                    <strong className="text-amber-900">Dễ nhầm:</strong> Không suy rộng nhận xét “alcohol bậc III không
                    bị oxi hóa” cho mọi tác nhân hoặc mọi điều kiện — nhận xét này chỉ đúng trong điều kiện oxi hóa
                    không hoàn toàn bằng CuO đun nóng (còn khi đốt cháy hoàn toàn trong O₂, alcohol bậc III vẫn cháy).
                  </p>
                </div>
              </div>

              {/* 5b. Oxi hóa hoàn toàn (phản ứng cháy) */}
              <div className="space-y-3.5 pt-4 border-t border-slate-200/80">
                <h4 className="text-base font-extrabold text-[#1D4ED8]">
                  b) Oxi hóa hoàn toàn (phản ứng cháy)
                </h4>
                <p>
                  Alcohol dễ cháy khi có mặt oxygen tạo thành <strong>CO₂</strong> và <strong>hơi nước</strong>, đồng
                  thời tỏa nhiều nhiệt.
                </p>

                <div className="bg-white rounded-xl border border-blue-200/90 p-4 sm:p-5 space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
                      Phương trình tổng quát (alcohol no, đơn chức, mạch hở):
                    </p>
                    <div className="overflow-x-auto pb-1">
                      <div className="w-max min-w-full flex justify-start sm:justify-center text-[17px] sm:text-[20px] text-slate-900 py-1">
                        <ChemFormula
                          tex={String.raw`\mathrm{C}_{n}\mathrm{H}_{2n+1}\mathrm{OH}+\dfrac{3n}{2}\mathrm{O}_{2}\xrightarrow{t^\circ}n\mathrm{CO}_{2}+(n+1)\mathrm{H}_{2}\mathrm{O}`}
                          fallback={
                            <span className="font-semibold">
                              C<sub>n</sub>H<sub>2n+1</sub>OH +{' '}
                              <span className="inline-flex flex-col items-center align-middle mx-1 leading-none text-[0.85em]">
                                <span className="border-b border-slate-900 px-0.5 pb-0.5">3n</span>
                                <span className="pt-0.5">2</span>
                              </span>
                              O<sub>2</sub>{' '}
                              <span className="inline-flex flex-col items-center align-middle mx-1.5 leading-none">
                                <span className="text-[0.7em]">t°</span>
                                <span>⟶</span>
                              </span>{' '}
                              nCO<sub>2</sub> + (n + 1)H<sub>2</sub>O
                            </span>
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-blue-100 space-y-2">
                    <p className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
                      Ví dụ đốt cháy ethanol (phương trình cân bằng chuẩn):
                    </p>
                    <div className="overflow-x-auto pb-1">
                      <div className="w-max min-w-full flex justify-start sm:justify-center text-[17px] sm:text-[20px] text-slate-900 py-1">
                        <ChemFormula
                          tex={String.raw`\mathrm{CH}_{3}{-}\mathrm{CH}_{2}{-}\mathrm{OH}+3\mathrm{O}_{2}\xrightarrow{t^\circ}2\mathrm{CO}_{2}+3\mathrm{H}_{2}\mathrm{O}`}
                          fallback={
                            <span className="font-semibold">
                              CH<sub>3</sub>–CH<sub>2</sub>–OH + 3O<sub>2</sub>{' '}
                              <span className="inline-flex flex-col items-center align-middle mx-1.5 leading-none">
                                <span className="text-[0.7em]">t°</span>
                                <span>⟶</span>
                              </span>{' '}
                              2CO<sub>2</sub> + 3H<sub>2</sub>O
                            </span>
                          }
                        />
                      </div>
                    </div>
                    <p className="text-[14.5px] text-slate-700 leading-relaxed">
                      Alcohol cháy hoàn toàn tạo carbon dioxide và nước, đồng thời tỏa nhiệt.
                    </p>
                  </div>
                </div>

                <p className="text-[15px] text-slate-800">
                  <strong className="text-[#1D4ED8]">Điểm cần nhớ:</strong> Nhờ phản ứng cháy tỏa nhiều nhiệt, ethanol
                  được sử dụng rộng rãi làm nhiên liệu cho đèn cồn, bếp cồn và phối trộn pha xăng sinh học. Với alcohol
                  no, đơn chức, mạch hở khi đốt cháy luôn có <span className="font-bold">n(H₂O) &gt; n(CO₂)</span> và{' '}
                  <span className="font-bold">n(alcohol) = n(H₂O) − n(CO₂)</span>.
                </p>
              </div>
            </article>

            {/* Card 6: Phản ứng đặc trưng của polyalcohol với Cu(OH)2 */}
            <article className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  6. Phản ứng đặc trưng của polyalcohol với Cu(OH)₂
                </h3>
                <span className="text-xs font-bold text-[#1E40AF] bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
                  Điều kiện cấu tạo: Có các nhóm –OH liền kề
                </span>
              </div>

              <p>
                Các polyalcohol có <strong>các nhóm –OH liền kề</strong> như <strong>ethylene glycol</strong>,{' '}
                <strong>glycerol</strong> có khả năng hòa tan kết tủa <strong>Cu(OH)₂</strong> ở nhiệt độ thường, tạo
                thành <strong>dung dịch phức chất màu xanh lam đậm</strong>.
              </p>

              {renderZoomFigure({
                title: 'Phản ứng tạo phức đồng(II) màu xanh lam giữa ethylene glycol và Cu(OH)₂',
                caption:
                  'Giữ nguyên biểu diễn cấu tạo phức chất trong SGK trang 125 gồm 2 liên kết cộng hóa trị O–Cu và 2 liên kết cho–nhận O→Cu.',
                content: <CopperEthyleneGlycolComplexSvg />,
              })}

              <div className="bg-white rounded-xl border border-blue-200/90 p-4 space-y-2.5">
                <p className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
                  Tạo kết tủa Cu(OH)₂ mới điều chế trong thí nghiệm (SGK):
                </p>
                <div className="overflow-x-auto pb-1">
                  <div className="w-max min-w-full flex justify-start sm:justify-center text-[17px] sm:text-[20px] text-slate-900 py-1">
                    <ChemFormula
                      tex={String.raw`\mathrm{CuSO}_{4}+2\mathrm{NaOH}\rightarrow\mathrm{Cu(OH)}_{2}\downarrow+\mathrm{Na}_{2}\mathrm{SO}_{4}`}
                      fallback={
                        <span className="font-semibold">
                          CuSO<sub>4</sub> + 2NaOH → Cu(OH)<sub>2</sub>↓ + Na<sub>2</sub>SO<sub>4</sub>
                        </span>
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-[15px]">
                <div className="rounded-xl bg-blue-50/75 border border-blue-200 p-4">
                  <p className="font-extrabold text-[#1E40AF]">Ống nghiệm chứa glycerol</p>
                  <p className="text-slate-700 mt-1">
                    Kết tủa Cu(OH)₂ tan hoàn toàn, thu được <strong>dung dịch màu xanh lam đậm</strong> (do có các nhóm
                    –OH liền kề).
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <p className="font-extrabold text-slate-800">Ống nghiệm chứa ethanol</p>
                  <p className="text-slate-700 mt-1">
                    <strong>Không có hiện tượng hòa tan</strong> trong cùng điều kiện (ethanol chỉ có 1 nhóm –OH).
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50/85 border border-amber-200 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-[14.5px] text-amber-950">
                  <strong className="text-amber-900">Điểm cần nhớ &amp; tránh nhầm:</strong> Phản ứng với Cu(OH)₂ dùng
                  để <strong>nhận biết các alcohol đa chức có các nhóm –OH liền kề</strong>; không dùng phản ứng này để
                  kết luận mọi alcohol đa chức đều phản ứng (ví dụ propane-1,3-diol có 2 nhóm –OH không liền kề nên
                  không hòa tan Cu(OH)₂).
                </p>
              </div>
            </article>

            {renderUnderstoodFooter('l20-sec-4')}
          </section>

          {/* ================================================================= */}
          {/* SECTION V: ỨNG DỤNG (PDF trang 10)                                */}
          {/* ================================================================= */}
          <section
            id="l20-sec-5"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">V. Ứng dụng</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Methanol */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <FlaskConical className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Methanol</h3>
                    <p className="text-xs font-semibold text-slate-500">CH₃OH</p>
                  </div>
                </div>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  Dung môi; nguyên liệu tổng hợp hóa chất.
                </p>
              </div>

              {/* Ethanol */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Ethanol</h3>
                    <p className="text-xs font-semibold text-slate-500">CH₃CH₂OH</p>
                  </div>
                </div>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  Dung môi; thành phần đồ uống có cồn; nhiên liệu (phối trộn với xăng tạo xăng sinh học) và nguyên liệu
                  tổng hợp hóa chất.
                </p>
              </div>

              {/* Ethylene glycol */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Ethylene glycol</h3>
                    <p className="text-xs font-semibold text-slate-500">HOCH₂CH₂OH</p>
                  </div>
                </div>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  Tổng hợp polyester; dung dịch làm mát động cơ; nguyên liệu tổng hợp hóa chất.
                </p>
              </div>

              {/* Glycerol */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Glycerol</h3>
                    <p className="text-xs font-semibold text-slate-500">HOCH₂CH(OH)CH₂OH</p>
                  </div>
                </div>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  Sản xuất nitroglycerol; mực in, thuộc da, chất giữ ẩm; nguyên liệu tổng hợp hóa chất.
                </p>
              </div>
            </div>

            {/* Lưu ý tác hại lạm dụng đồ uống có cồn */}
            <div className="rounded-2xl bg-red-50/85 border border-red-200 p-4 sm:p-5 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div className="text-[15px] text-red-950 space-y-1">
                <p className="font-extrabold text-red-900">
                  Cảnh báo sức khỏe &amp; an toàn giao thông
                </p>
                <p>
                  Ethanol được phối trộn với xăng để tạo xăng sinh học. Tuy nhiên,{' '}
                  <strong>lạm dụng rượu, bia và đồ uống có cồn gây hại nghiêm trọng cho sức khỏe</strong> (hệ thần kinh,
                  gan, dạ dày, tụy…). <strong>Tuyệt đối không sử dụng đồ uống có cồn khi điều khiển phương tiện giao thông.</strong>
                </p>
              </div>
            </div>

            {renderUnderstoodFooter('l20-sec-5')}
          </section>

          {/* ================================================================= */}
          {/* SECTION VI: ĐIỀU CHẾ (PDF trang 10–11)                            */}
          {/* ================================================================= */}
          <section
            id="l20-sec-6"
            className="scroll-mt-24 bg-white rounded-[20px] border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-6"
          >
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">VI. Điều chế</h2>
            </div>

            {/* 1. Hydrate hóa alkene */}
            <div className="space-y-3.5">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">1. Hydrate hóa alkene</h3>
              <p>
                Trong công nghiệp, ethanol được điều chế phổ biến bằng phản ứng cộng nước (hydrate hóa) vào ethylene với
                xúc tác phosphoric acid (<strong>H₃PO₄</strong>) ở nhiệt độ thích hợp:
              </p>

              {renderZoomFigure({
                title: 'Phương trình hydrate hóa ethylene điều chế ethanol',
                caption:
                  'Phương trình cân bằng chuẩn: CH₂=CH₂ + H₂O → CH₃–CH₂–OH (điều kiện xúc tác H₃PO₄, t° đặt trên mũi tên).',
                content: <HydrationEthyleneCorrectedSvg />,
              })}
            </div>

            {/* 2. Điều chế ethanol bằng phương pháp sinh hóa */}
            <div className="space-y-3.5 pt-3 border-t border-slate-100">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">
                2. Điều chế ethanol bằng phương pháp sinh hóa
              </h3>
              <p>
                Enzyme phân giải tinh bột thành glucose, sau đó glucose được lên men nhờ enzyme chuyển hóa thành
                ethanol và khí CO₂:
              </p>

              {renderZoomFigure({
                title: 'Sơ đồ 2 giai đoạn điều chế ethanol bằng phương pháp sinh hóa',
                caption:
                  'Thủy phân tinh bột thành glucose, tiếp theo lên men glucose thành ethanol (điều kiện enzyme đặt trên mũi tên).',
                content: <EthanolFermentationSvg />,
              })}

              <p className="text-[15px] text-slate-700">
                <strong className="text-slate-900">Nguồn nguyên liệu:</strong> gạo, ngô, sắn, phụ phẩm công nghiệp đường
                hoặc sản phẩm thủy phân cellulose. Phương pháp sinh hóa được dùng phổ biến để sản xuất đồ uống có cồn
                và ethanol nhiên liệu sinh học.
              </p>
            </div>

            {/* 3. Điều chế glycerol */}
            <div className="space-y-3.5 pt-3 border-t border-slate-100">
              <h3 className="text-lg font-extrabold text-[#1D4ED8]">3. Điều chế glycerol</h3>
              <p>
                Trong công nghiệp, glycerol được tổng hợp từ <strong>propylene</strong> theo sơ đồ chuyển hóa ba bước
                (SGK trang 127):
              </p>

              {renderZoomFigure({
                title: 'Sơ đồ tổng hợp glycerol từ propylene (3 bước)',
                caption:
                  'Các tác chất lần lượt: bước 1 (Cl₂, 450 °C — thế Cl vào nhánh methyl); bước 2 (Cl₂, H₂O); bước 3 (NaOH — thủy phân tạo glycerol).',
                content: <GlycerolSynthesisSchemeSvg />,
              })}

              {renderExplainToggle(
                'glycerol-scheme-note',
                'Phân biệt sơ đồ chuyển hóa với phương trình hóa học đầy đủ',
                <p>
                  Sơ đồ ba bước trên chỉ trình bày <strong>các sản phẩm hữu cơ chính</strong> qua từng giai đoạn và ghi
                  tác chất/điều kiện trên mũi tên, <em>không phải phương trình hóa học đã cân bằng đầy đủ</em> các sản
                  phẩm phụ vô cơ (như HCl, NaCl). Vì vậy không tự thêm hệ số trực tiếp lên sơ đồ chuyển hóa.
                </p>
              )}

              <p className="text-[15px] text-slate-700">
                Ngoài ra, glycerol còn thu được khi <strong>thủy phân chất béo</strong> trong quá trình sản xuất xà
                phòng.
              </p>
            </div>

            {/* Điểm cần nhớ tổng kết toàn bài (PDF trang 11) */}
            <div className="rounded-2xl bg-blue-50/80 border border-blue-200 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-[#1D4ED8] font-extrabold text-sm uppercase tracking-wide">
                <BookOpen className="w-4 h-4" />
                <span>Điểm cần nhớ toàn bài</span>
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-[15px] text-slate-800">
                <li>Alcohol có nhóm –OH gắn trực tiếp với nguyên tử carbon no.</li>
                <li>Bậc alcohol là bậc của nguyên tử carbon mang nhóm –OH, khác với số lượng nhóm –OH.</li>
                <li>Điều kiện nhiệt độ tách nước quyết định sản phẩm (với ethanol: 140 °C tạo ether; 180 °C tạo ethylene).</li>
                <li>Phản ứng oxi hóa bằng CuO (t°) giúp phân biệt sản phẩm theo bậc alcohol (bậc I → aldehyde; bậc II → ketone).</li>
                <li>Cu(OH)₂ dùng để nhận biết polyalcohol có các nhóm –OH liền kề (tạo dung dịch màu xanh lam đậm).</li>
              </ul>
            </div>

            {renderUnderstoodFooter('l20-sec-6')}
          </section>
        </div>
      </div>

      {/* Lightbox Modal for Zoomable Figures (Esc & Close button) */}
      {zoomItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={zoomItem.title}
          onClick={() => setZoomItem(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pr-2">{zoomItem.title}</h3>
              <button
                type="button"
                onClick={() => setZoomItem(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                aria-label="Đóng cửa sổ phóng to"
              >
                <X className="w-4 h-4" />
                <span>Đóng (Esc)</span>
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-auto bg-white flex-1">{zoomItem.content}</div>
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 text-xs sm:text-sm text-slate-600 text-center">
              {zoomItem.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
