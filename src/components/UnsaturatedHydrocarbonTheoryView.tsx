import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  List,
  X,
  ZoomIn,
} from 'lucide-react';
import { ChemEquationBlock, ChemFormula } from './ChemFormula';

interface UnsaturatedHydrocarbonTheoryViewProps {
  onOpenExperimentCard?: (cardId: string) => void;
}

interface SectionTocItem {
  id: string;
  title: string;
}

interface LightboxMedia {
  url: string;
  alt: string;
  caption: string;
  maxWidthPx?: number;
}

const TOC_ITEMS: SectionTocItem[] = [
  { id: 'l16-sec-1', title: 'I. Khái niệm, đồng phân và danh pháp' },
  { id: 'l16-sec-2', title: 'II. Đặc điểm cấu tạo của ethylene và acetylene' },
  { id: 'l16-sec-3', title: 'III. Tính chất vật lí' },
  { id: 'l16-sec-4', title: 'IV. Tính chất hóa học' },
  { id: 'l16-sec-5', title: 'V. Ứng dụng' },
  { id: 'l16-sec-6', title: 'VI. Điều chế' },
];

const PHYSICAL_DATA_ROWS = [
  { name: 'Ethene', boilingPoint: '−105', state: 'Khí' },
  { name: 'Ethyne', boilingPoint: '−83', state: 'Khí' },
  { name: 'But-1-yne', boilingPoint: '8,1', state: 'Khí' },
  { name: 'But-2-yne', boilingPoint: '27', state: 'Lỏng' },
];

const CHEMICAL_INDUSTRY_GALLERY: LightboxMedia[] = [
  {
    url: '/images/alkene/ung-dung-to-soi.png',
    alt: 'Cuộn tơ sợi tổng hợp nhiều màu dùng trong ngành dệt may',
    caption: 'Tơ sợi tổng hợp dùng trong dệt may',
    maxWidthPx: 480,
  },
  {
    url: '/images/alkene/ung-dung-lop-xe.png',
    alt: 'Lốp xe ô tô làm từ cao su tổng hợp',
    caption: 'Cao su tổng hợp được sử dụng trong sản xuất lốp xe',
    maxWidthPx: 680,
  },
  {
    url: '/images/alkene/ung-dung-con-y-te.png',
    alt: 'Chai cồn y tế 70 độ chứa ethanol dùng sát khuẩn',
    caption: 'Ethanol được sử dụng trong các sản phẩm sát khuẩn',
    maxWidthPx: 320,
  },
  {
    url: '/images/alkene/ung-dung-duoc-pham.png',
    alt: 'Hệ thống thiết bị công nghiệp tổng hợp dược phẩm',
    caption: 'Ứng dụng trong công nghiệp tổng hợp dược phẩm',
    maxWidthPx: 760,
  },
];

export const UnsaturatedHydrocarbonTheoryView: React.FC<
  UnsaturatedHydrocarbonTheoryViewProps
> = ({ onOpenExperimentCard }) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<LightboxMedia | null>(null);

  // Scroll-spy observer: strictly one active section at a time
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -60% 0px',
        threshold: 0.05,
      }
    );

    TOC_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Keyboard support (Escape) for lightbox modal
  useEffect(() => {
    if (!lightboxMedia) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxMedia(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxMedia]);

  const handleScrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setIsMobileTocOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeTocItem =
    TOC_ITEMS.find((item) => item.id === activeSectionId) || TOC_ITEMS[0];

  const renderZoomableFigure = (
    media: LightboxMedia,
    options?: { imgHeightClass?: string; bgClass?: string }
  ) => (
    <figure
      className={`rounded-2xl border border-[#E2E8F0] p-3.5 sm:p-4 space-y-2.5 ${
        options?.bgClass || 'bg-white'
      }`}
    >
      <button
        type="button"
        onClick={() => setLightboxMedia(media)}
        className="w-full flex flex-col items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215CFF] rounded-xl"
        aria-label={`Phóng to hình: ${media.caption}`}
      >
        <img
          src={media.url}
          alt={media.alt}
          className={`w-full object-contain rounded-xl bg-white ${
            options?.imgHeightClass || 'max-h-60'
          }`}
          loading="lazy"
        />
        <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#215CFF] group-hover:underline">
          <ZoomIn className="w-3.5 h-3.5" />
          <span>Nhấn để xem lớn</span>
        </span>
      </button>
      <figcaption className="text-[13px] sm:text-[14px] text-center font-semibold text-[#172B4D]/85 border-t border-[#E2E8F0] pt-2 leading-snug">
        {media.caption}
      </figcaption>
    </figure>
  );

  return (
    <div className="rounded-[22px] bg-[#F5F8FF] border border-[#E2E8F0] p-3 sm:p-5 lg:p-6 space-y-5">
      {/* Mobile Sticky Table of Contents Button */}
      <div className="lg:hidden sticky top-16 z-20">
        <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-xs p-2.5">
          <button
            type="button"
            onClick={() => setIsMobileTocOpen((prev) => !prev)}
            className="w-full min-h-11 px-3.5 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E293B] text-sm font-bold flex items-center justify-between gap-2 transition-colors"
            aria-expanded={isMobileTocOpen}
          >
            <span className="flex items-center gap-2 min-w-0">
              <List className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span className="shrink-0 text-[#1D4ED8]">Mục lục bài học:</span>
              <span className="truncate font-extrabold text-[#1E293B]">
                {activeTocItem.title}
              </span>
            </span>
            {isMobileTocOpen ? (
              <ChevronUp className="w-4 h-4 text-[#2563EB] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#2563EB] shrink-0" />
            )}
          </button>

          {isMobileTocOpen && (
            <nav
              aria-label="Mục lục Bài 16 Hydrocarbon không no"
              className="mt-2 pt-2 border-t border-[#E2E8F0] grid grid-cols-1 gap-1"
            >
              {TOC_ITEMS.map((item) => {
                const isActive = item.id === activeSectionId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleScrollToSection(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full text-left min-h-11 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                        : 'bg-white text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Desktop 2-Column Layout: Sticky Left TOC (264px) + Right Readable Article */}
      <div className="grid grid-cols-1 lg:grid-cols-[264px_1fr] gap-6 items-start">
        {/* Desktop Sticky TOC */}
        <aside className="hidden lg:block sticky top-20 rounded-[20px] bg-white border border-[#E2E8F0] p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 px-2 pb-2.5 border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
            <BookOpen className="w-4 h-4 text-[#2563EB]" />
            <span>Mục lục bài học</span>
          </div>
          <nav
            aria-label="Mục lục Bài 16 Hydrocarbon không no"
            className="space-y-1.5"
          >
            {TOC_ITEMS.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleScrollToSection(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`w-full text-left min-h-[44px] px-3.5 py-2.5 rounded-xl text-[14px] leading-snug font-bold transition-colors ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] shadow-2xs'
                      : 'text-[#1E293B] border border-transparent hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Lecture Content */}
        <article className="space-y-6 min-w-0 text-[16px] sm:text-[17px] leading-[1.6] text-[#172B4D]">
          {/* ================= MỤC I: KHÁI NIỆM, ĐỒNG PHÂN VÀ DANH PHÁP ================= */}
          <section
            id="l16-sec-1"
            className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-xs space-y-6"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#215CFF] border-b border-[#E2E8F0] pb-3">
              I. Khái niệm, đồng phân và danh pháp
            </h3>

            <p>
              <strong>Hydrocarbon không no</strong> là những hydrocarbon có chứa liên kết đôi{' '}
              <strong>C=C</strong> hoặc liên kết ba <strong>C≡C</strong> (hoặc cả hai) trong phân tử.
            </p>

            {/* Alkene vs Alkyne Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 sm:p-5 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-[#215CFF]">
                  Dãy đồng đẳng Alkene
                </div>
                <p className="text-[15px] sm:text-[16px]">
                  Hydrocarbon mạch hở, trong phân tử có <strong>một liên kết đôi C=C</strong>.
                </p>
                <div className="pt-1 text-base font-bold text-[#172B4D]">
                  Công thức chung:{' '}
                  <ChemFormula tex="\mathrm{C}_n\mathrm{H}_{2n}\;(n \ge 2)" />
                </div>
                <div className="text-sm sm:text-[15px] text-[#172B4D]/85">
                  Chất đầu dãy: <strong className="font-mono">CH<sub>2</sub>=CH<sub>2</sub></strong> — Ethene (ethylene).
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 sm:p-5 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-[#215CFF]">
                  Dãy đồng đẳng Alkyne
                </div>
                <p className="text-[15px] sm:text-[16px]">
                  Hydrocarbon mạch hở, trong phân tử có <strong>một liên kết ba C≡C</strong>.
                </p>
                <div className="pt-1 text-base font-bold text-[#172B4D]">
                  Công thức chung:{' '}
                  <ChemFormula tex="\mathrm{C}_n\mathrm{H}_{2n-2}\;(n \ge 2)" />
                </div>
                <div className="text-sm sm:text-[15px] text-[#172B4D]/85">
                  Chất đầu dãy: <strong className="font-mono">HC≡CH</strong> — Ethyne (acetylene).
                </div>
              </div>
            </div>

            {/* 1. Đồng phân cấu tạo */}
            <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                1. Đồng phân cấu tạo
              </h4>

              <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-2">
                <div className="font-bold text-[#215CFF]">
                  • Đồng phân vị trí liên kết bội
                </div>
                <p>
                  Từ <strong>C<sub>4</sub></strong> trở lên, cả alkene và alkyne đều có thể có đồng phân vị trí liên kết bội.
                </p>
                <p className="text-[15px] sm:text-[16px]">
                  <strong>Ví dụ:</strong>{' '}
                  <span className="font-mono font-semibold">
                    CH<sub>2</sub>=CH–CH<sub>2</sub>–CH<sub>3</sub>
                  </span>{' '}
                  (but-1-ene) và{' '}
                  <span className="font-mono font-semibold">
                    CH<sub>3</sub>–CH=CH–CH<sub>3</sub>
                  </span>{' '}
                  (but-2-ene).
                </p>
              </div>

              <div className="space-y-4">
                <div className="font-bold text-[#215CFF]">• Đồng phân mạch carbon</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-3">
                    <div className="font-bold text-[#172B4D]">
                      Alkene: có đồng phân mạch carbon từ C<sub>4</sub> trở lên
                    </div>
                    <p className="text-[15px] sm:text-[16px]">
                      <strong>Ví dụ (C<sub>4</sub>H<sub>8</sub>):</strong> mạch không nhánh{' '}
                      <span className="font-mono font-semibold">
                        CH<sub>2</sub>=CH–CH<sub>2</sub>–CH<sub>3</sub>
                      </span>{' '}
                      (but-1-ene) và đồng phân mạch nhánh <strong>2-methylpropene</strong>:
                    </p>
                    {renderZoomableFigure(
                      {
                        url: '/images/alkene/cau-tao-2-methylpropene.svg',
                        alt: 'Công thức cấu tạo mạch nhánh của 2-methylpropene: CH2=C(CH3)-CH3',
                        caption: 'Công thức cấu tạo của 2-methylpropene',
                        maxWidthPx: 540,
                      },
                      { imgHeightClass: 'max-h-36' }
                    )}
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-3">
                    <div className="font-bold text-[#172B4D]">
                      Alkyne: có đồng phân mạch carbon từ C<sub>5</sub> trở lên
                    </div>
                    <p className="text-[15px] sm:text-[16px]">
                      <strong>Ví dụ (C<sub>5</sub>H<sub>8</sub>):</strong> gồm đồng phân mạch không nhánh{' '}
                      <strong>pent-1-yne</strong> và đồng phân mạch nhánh{' '}
                      <strong>3-methylbut-1-yne</strong>:
                    </p>
                    {renderZoomableFigure(
                      {
                        url: '/images/alkene/dong-phan-mach-c5h8.svg',
                        alt: 'Công thức cấu tạo của pent-1-yne và 3-methylbut-1-yne',
                        caption: 'Ví dụ đồng phân mạch carbon của alkyne C₅H₈',
                        maxWidthPx: 820,
                      },
                      { imgHeightClass: 'max-h-36' }
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Đồng phân hình học của alkene */}
            <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                2. Đồng phân hình học của alkene
              </h4>
              <p>
                Trong phân tử alkene, nếu <strong>mỗi nguyên tử carbon của liên kết đôi</strong> liên kết với{' '}
                <strong>hai nguyên tử hoặc hai nhóm nguyên tử khác nhau</strong> thì alkene đó có đồng phân hình học:
              </p>
              <ul className="space-y-2 list-disc pl-5">
                <li>
                  Nếu mạch chính (ví dụ hai nhóm CH<sub>3</sub> ở but-2-ene) nằm ở{' '}
                  <strong>cùng một phía</strong> của liên kết đôi, gọi là đồng phân hình học{' '}
                  <strong>
                    <em>cis-</em>
                  </strong>
                  .
                </li>
                <li>
                  Nếu mạch chính nằm ở <strong>khác phía nhau</strong> của liên kết đôi, gọi là đồng phân hình học{' '}
                  <strong>
                    <em>trans-</em>
                  </strong>
                  .
                </li>
              </ul>

              {renderZoomableFigure(
                {
                  url: '/images/alkene/dong-phan-hinh-hoc-but-2-ene.svg',
                  alt: 'Công thức cấu tạo không gian hai đồng phân hình học cis-but-2-ene và trans-but-2-ene',
                  caption: 'Hai đồng phân hình học của but-2-ene',
                  maxWidthPx: 760,
                },
                { imgHeightClass: 'max-h-56' }
              )}
            </div>

            {/* 3. Gọi tên thay thế */}
            <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                3. Gọi tên thay thế
              </h4>

              <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-[#215CFF] mb-1">
                  Cấu trúc tên thay thế của alkene và alkyne
                </div>
                <div className="text-base sm:text-lg font-extrabold text-[#172B4D]">
                  <span className="text-[#215CFF]">Phần nền</span> –{' '}
                  <span className="text-[#215CFF]">vị trí liên kết bội</span> –{' '}
                  <span className="text-rose-600">ene</span> hoặc{' '}
                  <span className="text-rose-600">yne</span>
                </div>
              </div>

              <ol className="space-y-2">
                <li className="p-3.5 rounded-2xl bg-slate-50 border border-[#E2E8F0]">
                  <strong className="text-[#215CFF]">Bước 1:</strong> Chọn mạch chính dài nhất có chứa liên kết bội.
                </li>
                <li className="p-3.5 rounded-2xl bg-slate-50 border border-[#E2E8F0]">
                  <strong className="text-[#215CFF]">Bước 2:</strong> Đánh số thứ tự nguyên tử carbon từ đầu gần liên kết bội hơn. Số chỉ vị trí liên kết bội là số nhỏ hơn của hai nguyên tử C tạo liên kết đó.
                </li>
                <li className="p-3.5 rounded-2xl bg-slate-50 border border-[#E2E8F0]">
                  <strong className="text-[#215CFF]">Bước 3:</strong> Ghi vị trí và tên nhánh trước tên mạch chính; ghi vị trí liên kết bội trước đuôi <strong>-ene</strong> hoặc <strong>-yne</strong>.
                </li>
              </ol>

              <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-2.5">
                <div className="font-bold text-[#172B4D]">Ví dụ gọi tên:</div>
                <div className="overflow-x-auto space-y-1.5 font-mono text-[15px] sm:text-[16px]">
                  <div className="whitespace-nowrap">
                    <strong>
                      CH<sub>2</sub>=CH–CH(CH<sub>3</sub>)–CH<sub>3</sub>
                    </strong>{' '}
                    → <strong className="text-[#215CFF]">3-methylbut-1-ene</strong>
                  </div>
                  <div className="whitespace-nowrap">
                    <strong>
                      HC≡C–CH<sub>2</sub>–CH<sub>3</sub>
                    </strong>{' '}
                    → <strong className="text-[#215CFF]">but-1-yne</strong>
                  </div>
                </div>
                <p className="text-sm sm:text-[15px] text-[#172B4D]/85 pt-1">
                  Với mạch hai hoặc ba carbon, các tên <strong>ethene</strong>, <strong>propene</strong>,{' '}
                  <strong>ethyne</strong> và <strong>propyne</strong> đã xác định rõ vị trí liên kết bội nên không cần ghi số vị trí.
                </p>
              </div>

              {/* Table 16.1 rendered as sharp HTML table inside <figure> with <figcaption> */}
              <figure className="space-y-2 pt-2">
                <div className="text-sm sm:text-[15px] font-extrabold text-[#172B4D]">
                  Bảng 16.1. Tên gọi của một số alkene, alkyne
                </div>
                <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                  <table className="w-full text-left border-collapse text-sm sm:text-[15px] bg-white">
                    <thead>
                      <tr className="bg-[#EEF3FF] text-[#172B4D] border-b border-[#E2E8F0]">
                        <th className="py-3 px-3 font-bold text-center whitespace-nowrap">
                          Số carbon
                        </th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">
                          Công thức alkene
                        </th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">
                          Tên alkene
                        </th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">
                          Công thức alkyne
                        </th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">
                          Tên alkyne
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      <tr>
                        <td className="py-3 px-3 font-bold text-center tabular-nums">2</td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap">
                          CH<sub>2</sub>=CH<sub>2</sub>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="font-bold text-[#215CFF]">
                            eth<span className="text-rose-600">ene</span>
                          </div>
                          <div className="text-xs sm:text-[13px] text-[#172B4D]/75">(ethylene)</div>
                        </td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap">
                          HC≡CH
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="font-bold text-[#215CFF]">
                            eth<span className="text-rose-600">yne</span>
                          </div>
                          <div className="text-xs sm:text-[13px] text-[#172B4D]/75">(acetylene)</div>
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-3 font-bold text-center tabular-nums">3</td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap">
                          CH<sub>2</sub>=CH–CH<sub>3</sub>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="font-bold text-[#215CFF]">
                            prop<span className="text-rose-600">ene</span>
                          </div>
                          <div className="text-xs sm:text-[13px] text-[#172B4D]/75">(propylene)</div>
                        </td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap">
                          HC≡C–CH<sub>3</sub>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap font-bold text-[#215CFF]">
                          prop<span className="text-rose-600">yne</span>
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-3 font-bold text-center tabular-nums align-top">
                          4
                        </td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap space-y-2.5 align-top">
                          <div>
                            CH<sub>2</sub>=CH–CH<sub>2</sub>–CH<sub>3</sub>
                          </div>
                          <div>
                            CH<sub>3</sub>–CH=CH–CH<sub>3</sub>
                          </div>
                          <div className="pt-0.5 inline-flex flex-col leading-tight">
                            <span>
                              CH<sub>2</sub>=C–CH<sub>3</sub>
                            </span>
                            <span className="pl-[3.1ch] leading-none text-xs select-none">│</span>
                            <span className="pl-[2.7ch]">
                              CH<sub>3</sub>
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap space-y-2.5 align-top">
                          <div className="font-bold text-[#215CFF]">
                            but-<span className="text-rose-600">1-ene</span>
                          </div>
                          <div className="font-bold text-[#215CFF]">
                            but-<span className="text-rose-600">2-ene</span>
                          </div>
                          <div className="pt-1 font-bold text-[#215CFF]">
                            methylprop<span className="text-rose-600">ene</span>
                            <div className="text-xs font-normal text-[#172B4D]/75">
                              (2-methylpropene)
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap space-y-2.5 align-top">
                          <div>
                            HC≡C–CH<sub>2</sub>–CH<sub>3</sub>
                          </div>
                          <div>
                            CH<sub>3</sub>–C≡C–CH<sub>3</sub>
                          </div>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap space-y-2.5 align-top">
                          <div className="font-bold text-[#215CFF]">
                            but-<span className="text-rose-600">1-yne</span>
                          </div>
                          <div className="font-bold text-[#215CFF]">
                            but-<span className="text-rose-600">2-yne</span>
                          </div>
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-3 font-bold text-center tabular-nums">5</td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap">
                          CH<sub>2</sub>=CH–CH<sub>2</sub>–CH<sub>2</sub>–CH<sub>3</sub>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap font-bold text-[#215CFF]">
                          pent-<span className="text-rose-600">1-ene</span>
                        </td>
                        <td className="py-3 px-3.5 font-mono font-semibold whitespace-nowrap">
                          HC≡C–CH<sub>2</sub>–CH<sub>2</sub>–CH<sub>3</sub>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap font-bold text-[#215CFF]">
                          pent-<span className="text-rose-600">1-yne</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="text-xs sm:text-[13px] italic text-[#172B4D]/75">
                  (Tên thông thường của một số alkene, alkyne được để trong ngoặc)
                </div>
                <figcaption className="text-[13px] sm:text-[14px] font-semibold text-[#172B4D]/85">
                  Tên gọi và công thức cấu tạo của một số alkene, alkyne
                </figcaption>
              </figure>
            </div>
          </section>

          {/* ================= MỤC II: ĐẶC ĐIỂM CẤU TẠO ================= */}
          <section
            id="l16-sec-2"
            className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-xs space-y-6"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#215CFF] border-b border-[#E2E8F0] pb-3">
              II. Đặc điểm cấu tạo của ethylene và acetylene
            </h3>

            {/* Side-by-side comparison cards for Ethylene and Acetylene */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 sm:p-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-black uppercase tracking-wider text-[#215CFF]">
                    Ethylene (C<sub>2</sub>H<sub>4</sub>)
                  </div>
                  <div className="font-mono font-bold text-lg text-[#172B4D]">
                    CH<sub>2</sub>=CH<sub>2</sub>
                  </div>
                </div>
                <ul className="space-y-1.5 text-[15px] sm:text-[16px] list-disc pl-5">
                  <li>
                    Cả <strong>sáu nguyên tử</strong> cùng nằm trên một mặt phẳng (đồng phẳng).
                  </li>
                  <li>
                    Góc liên kết H–C=C khoảng <strong>121,3°</strong>; độ dài C=C là <strong>133,9 pm</strong>, C–H là <strong>108,7 pm</strong>.
                  </li>
                  <li>
                    Liên kết đôi C=C gồm <strong>một liên kết σ</strong> và <strong>một liên kết π</strong>.
                  </li>
                </ul>
                {renderZoomableFigure(
                  {
                    url: '/images/alkene/hinh-16-2-ethylene.png',
                    alt: 'Công thức cấu tạo (a) ghi góc 121,3 độ, độ dài 108,7 pm và 133,9 pm cùng mô hình phân tử (b) của ethylene',
                    caption: 'Công thức cấu tạo và mô hình phân tử ethylene',
                    maxWidthPx: 460,
                  },
                  { imgHeightClass: 'max-h-56' }
                )}
              </div>

              <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 sm:p-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-black uppercase tracking-wider text-[#215CFF]">
                    Acetylene (C<sub>2</sub>H<sub>2</sub>)
                  </div>
                  <div className="font-mono font-bold text-lg text-[#172B4D]">
                    H–C≡C–H
                  </div>
                </div>
                <ul className="space-y-1.5 text-[15px] sm:text-[16px] list-disc pl-5">
                  <li>
                    Cả <strong>bốn nguyên tử</strong> nằm trên một đường thẳng (thẳng hàng).
                  </li>
                  <li>
                    Góc liên kết H–C≡C bằng <strong>180°</strong>; độ dài C≡C là <strong>120,3 pm</strong>, C–H là <strong>106,0 pm</strong>.
                  </li>
                  <li>
                    Liên kết ba C≡C gồm <strong>một liên kết σ</strong> và <strong>hai liên kết π</strong>.
                  </li>
                </ul>
                {renderZoomableFigure(
                  {
                    url: '/images/alkene/hinh-16-3-acetylene.png',
                    alt: 'Công thức cấu tạo (a) ghi độ dài liên kết 106,0 pm và 120,3 pm cùng mô hình phân tử thẳng (b) của acetylene',
                    caption: 'Công thức cấu tạo và mô hình phân tử acetylene',
                    maxWidthPx: 520,
                  },
                  { imgHeightClass: 'max-h-56' }
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[15px] sm:text-[16px] text-amber-950">
                <strong>Liên hệ cấu tạo – tính chất:</strong> Liên kết <strong>π</strong> kém bền hơn liên kết{' '}
                <strong>σ</strong>. Trong phản ứng cộng, liên kết π bị phá vỡ và các liên kết σ mới hình thành. Vì vậy, một liên kết ba có thể tham gia <strong>hai lần cộng liên tiếp</strong>.
              </p>
            </div>
          </section>

          {/* ================= MỤC III: TÍNH CHẤT VẬT LÍ ================= */}
          <section
            id="l16-sec-3"
            className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-xs space-y-5"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#215CFF] border-b border-[#E2E8F0] pb-3">
              III. Tính chất vật lí
            </h3>

            <p>
              Ở nhiệt độ thường, <strong>phần lớn</strong> alkene và alkyne từ C<sub>2</sub> đến C<sub>4</sub> là chất khí.{' '}
              <strong>Nhìn chung</strong>, các chất từ C<sub>5</sub> đến C<sub>17</sub> ở thể lỏng, từ C<sub>18</sub> trở lên ở thể rắn.
            </p>
            <p>
              Các chất tinh khiết không có mùi, nhẹ hơn nước, không tan hoặc rất ít tan trong nước nhưng tan được trong một số dung môi hữu cơ. Nhiệt độ sôi, nhiệt độ nóng chảy và khối lượng riêng gần với các alkane tương ứng.
            </p>

            {/* Merged Continuous Physical Properties Table (Pages 4-5) */}
            <div className="space-y-2 pt-1">
              <div className="text-sm sm:text-[15px] font-extrabold text-[#172B4D]">
                Số liệu nhiệt độ sôi và trạng thái một số alkene, alkyne (Bảng 16.2 SGK)
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="w-full text-left border-collapse text-sm sm:text-[16px] bg-white">
                  <thead>
                    <tr className="bg-[#EEF3FF] text-[#172B4D] border-b border-[#E2E8F0]">
                      <th className="py-3 px-4 font-bold">Chất</th>
                      <th className="py-3 px-4 font-bold whitespace-nowrap">
                        Nhiệt độ sôi (°C)
                      </th>
                      <th className="py-3 px-4 font-bold">
                        Trạng thái ở 25 °C, khoảng 1 atm
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {PHYSICAL_DATA_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td className="py-3 px-4 font-bold text-[#172B4D]">{row.name}</td>
                        <td className="py-3 px-4 font-mono font-bold text-[#215CFF] tabular-nums">
                          {row.boilingPoint}
                        </td>
                        <td className="py-3 px-4 font-semibold">{row.state}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
              <p className="text-[15px] sm:text-[16px] text-amber-950">
                <strong>Nhận xét quan trọng:</strong> Ở 25 °C và khoảng 1 atm, <strong>but-1-yne</strong> (t<sub>s</sub> = 8,1 °C) là chất <strong>khí</strong>, còn <strong>but-2-yne</strong> (t<sub>s</sub> = 27 °C) là chất <strong>lỏng</strong>. Dù cùng có bốn nguyên tử carbon nhưng chúng ở hai trạng thái khác nhau — vị trí liên kết ba ảnh hưởng trực tiếp đến tính chất vật lí.
              </p>
            </div>
          </section>

          {/* ================= MỤC IV: TÍNH CHẤT HÓA HỌC ================= */}
          <section
            id="l16-sec-4"
            className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-xs space-y-8"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#215CFF] border-b border-[#E2E8F0] pb-3">
              IV. Tính chất hóa học
            </h3>

            {/* 4.1 Phản ứng cộng */}
            <div className="space-y-6">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                1. Phản ứng cộng vào liên kết bội
              </h4>

              {/* a) Cộng hydrogen */}
              <div className="rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5 bg-white">
                <h5 className="text-base sm:text-lg font-extrabold text-[#215CFF]">
                  a) Cộng hydrogen (hydrogen hóa)
                </h5>
                <p>
                  Khi đun nóng, có áp suất và xúc tác kim loại (Ni, Pt hoặc Pd), alkene cộng H<sub>2</sub> tạo alkane. Với alkyne, sản phẩm có thể là alkene hoặc alkane tùy điều kiện. Hai phương trình dưới đây ứng với xúc tác Ni, đun nóng và có áp suất:
                </p>
                <div className="space-y-3">
                  <ChemEquationBlock
                    label="Alkene (ethylene → ethane):"
                    tex="\mathrm{CH_2{=}CH_2 + H_2} \xrightarrow{\mathrm{Ni},\,t^\circ,\,\text{áp suất}} \mathrm{CH_3{-}CH_3}"
                    tone="highlight"
                  />
                  <ChemEquationBlock
                    label="Alkyne (acetylene → ethane, phương trình đã cân bằng đủ 2 mol H₂):"
                    tex="\mathrm{HC{\equiv}CH + 2H_2} \xrightarrow{\mathrm{Ni},\,t^\circ,\,\text{áp suất}} \mathrm{CH_3{-}CH_3}"
                    tone="highlight"
                  />
                </div>
              </div>

              {/* b) Cộng halogen */}
              <div className="rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5 bg-white">
                <h5 className="text-base sm:text-lg font-extrabold text-[#215CFF]">
                  b) Cộng halogen (bromine)
                </h5>
                <p>
                  <strong>Hiện tượng:</strong> Cả alkene và alkyne đều <strong>làm mất màu dung dịch bromine</strong>. Một mol acetylene có thể cộng tối đa hai mol Br<sub>2</sub>.
                </p>
                <div className="space-y-3">
                  <ChemEquationBlock
                    label="Ethylene cộng bromine:"
                    tex="\mathrm{CH_2{=}CH_2 + Br_2} \longrightarrow \mathrm{BrCH_2{-}CH_2Br}"
                  />
                  <ChemEquationBlock
                    label="Acetylene cộng tối đa 2 mol bromine:"
                    tex="\mathrm{HC{\equiv}CH + 2Br_2} \longrightarrow \mathrm{CHBr_2{-}CHBr_2}"
                  />
                </div>
              </div>

              {/* c) Cộng hydrogen halide */}
              <div className="rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5 bg-white">
                <h5 className="text-base sm:text-lg font-extrabold text-[#215CFF]">
                  c) Cộng hydrogen halide (HX) và Quy tắc Markovnikov
                </h5>
                <p>
                  Alkene cộng một phân tử HX tạo dẫn xuất halogen. Với acetylene, sản phẩm sau lần cộng HBr đầu tiên vẫn còn liên kết đôi nên có thể tiếp tục cộng lần thứ hai:
                </p>
                <div className="space-y-3">
                  <ChemEquationBlock
                    label="Ethylene cộng HBr:"
                    tex="\mathrm{CH_2{=}CH_2 + HBr} \longrightarrow \mathrm{CH_3{-}CH_2Br}"
                  />
                  <ChemEquationBlock
                    label="Acetylene cộng HBr (tỉ lệ 1 : 1):"
                    tex="\mathrm{HC{\equiv}CH + HBr} \longrightarrow \mathrm{CH_2{=}CHBr}"
                  />
                  <ChemEquationBlock
                    label="Acetylene cộng HBr (tỉ lệ 1 : 2):"
                    tex="\mathrm{HC{\equiv}CH + 2HBr} \longrightarrow \mathrm{CH_3{-}CHBr_2}"
                  />
                </div>

                <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 space-y-3">
                  <div className="font-extrabold text-[#215CFF]">Quy tắc Markovnikov</div>
                  <p className="text-[15px] sm:text-[16px]">
                    Khi cộng tác nhân bất đối xứng HX hoặc H–OH vào liên kết bội không đối xứng, nguyên tử <strong>H</strong> ưu tiên gắn vào nguyên tử C của liên kết bội vốn có <strong>nhiều H hơn</strong>; phần <strong>X</strong> hoặc <strong>OH</strong> ưu tiên gắn vào nguyên tử C có <strong>ít H hơn</strong>.
                  </p>
                  <ChemEquationBlock
                    label="Ví dụ propene cộng HBr:"
                    tex="\mathrm{CH_3{-}CH{=}CH_2 + HBr} \longrightarrow \mathrm{CH_3{-}CHBr{-}CH_3}"
                    caption="Sản phẩm chính: 2-bromopropane (1-bromopropane là sản phẩm phụ)"
                    tone="default"
                  />
                </div>
              </div>

              {/* d) Cộng nước */}
              <div className="rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5 bg-white">
                <h5 className="text-base sm:text-lg font-extrabold text-[#215CFF]">
                  d) Cộng nước (hydrate hóa)
                </h5>
                <p>
                  Alkene cộng nước khi có xúc tác acid (H<sub>3</sub>PO<sub>4</sub>, đun nóng) tạo alcohol. Alkyne cộng nước khi có muối Hg(II) trong môi trường H<sub>2</sub>SO<sub>4</sub>, đun nóng tạo aldehyde (từ acetylene) hoặc ketone (từ các alkyne khác).
                </p>
                <div className="space-y-3">
                  <ChemEquationBlock
                    label="Hydrate hóa ethylene (tạo ethanol):"
                    tex="\mathrm{CH_2{=}CH_2 + H_2O} \xrightarrow{\mathrm{H_3PO_4},\,t^\circ} \mathrm{CH_3{-}CH_2OH}"
                    tone="highlight"
                  />
                  <ChemEquationBlock
                    label="Hydrate hóa acetylene (tạo ethanal / acetaldehyde CH₃CHO):"
                    tex="\mathrm{HC{\equiv}CH + H_2O} \xrightarrow{\mathrm{Hg^{2+},\,H_2SO_4},\,t^\circ} \mathrm{CH_3CHO}"
                    tone="highlight"
                  />
                  <ChemEquationBlock
                    label="Hydrate hóa propyne (tạo acetone CH₃COCH₃):"
                    tex="\mathrm{CH_3{-}C{\equiv}CH + H_2O} \xrightarrow{\mathrm{Hg^{2+},\,H_2SO_4},\,t^\circ} \mathrm{CH_3{-}CO{-}CH_3}"
                    tone="highlight"
                  />
                </div>
              </div>
            </div>

            {/* 4.2 Phản ứng trùng hợp */}
            <div className="space-y-4 pt-5 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                2. Phản ứng trùng hợp của alkene
              </h4>
              <p>
                Nhiều phân tử monomer cộng liên tiếp nhau tạo thành phân tử lớn gọi là <strong>polymer</strong>. Điều kiện phản ứng gồm nhiệt độ, áp suất và xúc tác; <em>n</em> là hệ số trùng hợp.
              </p>

              <div className="space-y-3">
                <ChemEquationBlock
                  label="Trùng hợp ethylene:"
                  tex="n\,\mathrm{CH_2{=}CH_2} \xrightarrow{t^\circ,\,\text{áp suất, xúc tác}} \left[\mathrm{{-}CH_2{-}CH_2{-}}\right]_n"
                  caption="Sản phẩm: polyethylene (PE)"
                  tone="highlight"
                />
                <ChemEquationBlock
                  label="Trùng hợp propene:"
                  tex="n\,\mathrm{CH_2{=}CH{-}CH_3} \xrightarrow{t^\circ,\,\text{áp suất, xúc tác}} \left[\mathrm{{-}CH_2{-}CH(CH_3){-}}\right]_n"
                  caption="Sản phẩm: polypropylene (PP)"
                  tone="highlight"
                />
              </div>

              {renderZoomableFigure(
                {
                  url: '/images/alkene/trung-hop-pp-cau-tao.svg',
                  alt: 'Sơ đồ cấu tạo phản ứng trùng hợp propene tạo polypropylene (PP) thể hiện rõ nhánh CH3 gắn vào nguyên tử CH',
                  caption:
                    'Cấu tạo mắt xích polypropylene (PP): nhánh CH₃ gắn trực tiếp vào nguyên tử CH',
                  maxWidthPx: 760,
                },
                { imgHeightClass: 'max-h-40' }
              )}
            </div>

            {/* 4.3 Phản ứng của alk-1-yne với AgNO3/NH3 */}
            <div className="space-y-4 pt-5 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                3. Nhận biết alkyne có liên kết ba ở đầu mạch (alk-1-yne)
              </h4>
              <p>
                Các alk-1-yne có nhóm <strong>–C≡C–H</strong>; nguyên tử H gắn trực tiếp với C của liên kết ba có thể bị thay thế bởi ion Ag<sup>+</sup> khi tác dụng với dung dịch AgNO<sub>3</sub> trong NH<sub>3</sub>.
              </p>
              <p>
                <strong>Hiện tượng:</strong> Với acetylene (có hai nguyên tử H gắn vào hai C mang liên kết ba), phản ứng tạo <strong>kết tủa màu vàng nhạt</strong> Ag–C≡C–Ag.
              </p>

              <ChemEquationBlock
                label="Phản ứng của acetylene với dung dịch AgNO₃ trong NH₃:"
                tex="\mathrm{HC{\equiv}CH + 2AgNO_3 + 2NH_3} \longrightarrow \mathrm{Ag{-}C{\equiv}C{-}Ag}\downarrow + \mathrm{2NH_4NO_3}"
                caption="Ag–C≡C–Ag: kết tủa vàng nhạt (phản ứng đặc trưng nhận biết alk-1-yne)"
                tone="amber"
              />
            </div>

            {/* 4.4 Phản ứng oxi hóa */}
            <div className="space-y-4 pt-5 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                4. Phản ứng oxi hóa
              </h4>

              <div className="rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3 bg-white">
                <h5 className="text-base sm:text-lg font-extrabold text-[#215CFF]">
                  a) Oxi hóa không hoàn toàn
                </h5>
                <p>
                  <strong>Hiện tượng:</strong> Cả alkene và alkyne đều <strong>làm mất màu dung dịch thuốc tím (KMnO<sub>4</sub>)</strong> và xuất hiện <strong>kết tủa nâu đen MnO<sub>2</sub></strong>. Với ethylene, sản phẩm hữu cơ tạo thành là <strong>ethylene glycol</strong> (HO–CH<sub>2</sub>–CH<sub>2</sub>–OH).
                </p>
                <ChemEquationBlock
                  label="Ethylene tác dụng với dung dịch KMnO₄:"
                  tex="\mathrm{3CH_2{=}CH_2 + 2KMnO_4 + 4H_2O} \longrightarrow \mathrm{3HO{-}CH_2{-}CH_2{-}OH + 2MnO_2}\downarrow + \mathrm{2KOH}"
                  caption="Sản phẩm hữu cơ: ethylene glycol · Hiện tượng: mất màu tím và xuất hiện kết tủa nâu đen MnO₂"
                  tone="highlight"
                />
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3 bg-white">
                <h5 className="text-base sm:text-lg font-extrabold text-[#215CFF]">
                  b) Phản ứng cháy (oxi hóa hoàn toàn)
                </h5>
                <p>
                  Alkene và alkyne cháy hoàn toàn trong oxygen (khi đốt nóng) tạo CO<sub>2</sub>, H<sub>2</sub>O và tỏa nhiều nhiệt.
                </p>
                <div className="space-y-3">
                  <ChemEquationBlock
                    label="Cháy hoàn toàn alkene (nCO₂ = nH₂O):"
                    tex="\mathrm{C}_n\mathrm{H}_{2n} + \frac{3n}{2}\mathrm{O_2} \xrightarrow{t^\circ} n\mathrm{CO_2} + n\mathrm{H_2O}"
                  />
                  <ChemEquationBlock
                    label="Cháy hoàn toàn alkyne (nCO₂ > nH₂O):"
                    tex="\mathrm{C}_n\mathrm{H}_{2n-2} + \frac{3n-1}{2}\mathrm{O_2} \xrightarrow{t^\circ} n\mathrm{CO_2} + (n-1)\mathrm{H_2O}"
                  />
                </div>
              </div>

              {onOpenExperimentCard && (
                <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-bold text-[#172B4D]">
                    Quan sát thí nghiệm thực tế Bài 16:
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenExperimentCard('exp-16-4')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#C7D8FF] text-sm font-bold text-[#215CFF] hover:bg-[#EEF3FF] transition-colors"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>Thí nghiệm ethylene</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenExperimentCard('exp-16-5')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#C7D8FF] text-sm font-bold text-[#215CFF] hover:bg-[#EEF3FF] transition-colors"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>Thí nghiệm acetylene</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* ================= MỤC V: ỨNG DỤNG ================= */}
          <section
            id="l16-sec-5"
            className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-xs space-y-6"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#215CFF] border-b border-[#E2E8F0] pb-3">
              V. Ứng dụng
            </h3>

            {/* Application 1: Fruit ripening & PE/PP plastics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-3 flex flex-col justify-between">
                <p>
                  <strong>• Kích thích quả chín:</strong> Ethylene là hormone thực vật giúp kích thích quá trình chín đồng đều của nhiều loại trái cây.
                </p>
                {renderZoomableFigure(
                  {
                    url: '/images/alkene/ung-dung-chuoi-chin.png',
                    alt: 'Các giai đoạn chín từ xanh sang vàng và chín đậm của quả chuối từ 1 đến 7',
                    caption: 'Ethylene kích thích quá trình chín của quả',
                    maxWidthPx: 860,
                  },
                  { imgHeightClass: 'max-h-52' }
                )}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-3 flex flex-col justify-between">
                <p>
                  <strong>• Sản xuất nhựa PE và PP:</strong> Ethylene và propylene là các monomer quan trọng để trùng hợp tạo nhựa polyethylene (PE) và polypropylene (PP).
                </p>
                {renderZoomableFigure(
                  {
                    url: '/images/alkene/ung-dung-nhua-pe-pp.png',
                    alt: 'Sản phẩm đồ nhựa gia dụng và hạt nhựa nguyên sinh PE, PP nhiều màu',
                    caption: 'Sản phẩm nhựa minh họa ứng dụng của vật liệu polymer',
                    maxWidthPx: 920,
                  },
                  { imgHeightClass: 'max-h-52' }
                )}
              </div>
            </div>

            {/* Application 2: Chemical feedstock -> fibers, rubber, ethanol, pharmaceuticals */}
            <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
              <p>
                <strong>• Nguyên liệu công nghiệp hóa chất:</strong> Alkene và alkyne là nguyên liệu sản xuất nhiều hóa chất như alcohol, aldehyde, ethylbenzene, cumene; từ đó tổng hợp nguyên liệu cho ngành <strong>chất dẻo, tơ sợi, cao su và dược phẩm</strong>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
                {CHEMICAL_INDUSTRY_GALLERY.map((item) => (
                  <div key={item.url}>
                    {renderZoomableFigure(item, { imgHeightClass: 'max-h-48' })}
                  </div>
                ))}
              </div>
            </div>

            {/* Application 3: Oxy-acetylene welding & cutting */}
            <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[1fr_320px] gap-5 items-center">
              <div className="space-y-2">
                <div className="font-extrabold text-[#215CFF]">
                  • Hàn, cắt kim loại bằng đèn xì oxygen–acetylene
                </div>
                <p>
                  Acetylene cháy trong oxygen tỏa lượng nhiệt rất lớn, cho ngọn lửa có thể đạt <strong>trên 3 000 °C</strong>. Đèn xì oxygen–acetylene sử dụng ngọn lửa này để hàn và cắt kim loại.
                </p>
              </div>
              {renderZoomableFigure(
                {
                  url: '/images/alkene/ung-dung-han-cat-kim-loai.png',
                  alt: 'Thợ cơ khí sử dụng đèn xì oxygen-acetylene cắt tấm thép phát tia lửa sáng',
                  caption: 'Đèn xì oxygen–acetylene dùng để hàn, cắt kim loại',
                  maxWidthPx: 860,
                },
                { imgHeightClass: 'max-h-48' }
              )}
            </div>
          </section>

          {/* ================= MỤC VI: ĐIỀU CHẾ ================= */}
          <section
            id="l16-sec-6"
            className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-xs space-y-6"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#215CFF] border-b border-[#E2E8F0] pb-3">
              VI. Điều chế
            </h3>

            {/* a) Ethylene */}
            <div className="space-y-3.5">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                a) Điều chế ethylene và các alkene
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F5F8FF] border border-[#C7D8FF] p-4 space-y-1.5">
                  <div className="text-xs font-black uppercase tracking-wider text-[#215CFF]">
                    Trong phòng thí nghiệm
                  </div>
                  <p className="text-[15px] sm:text-[16px]">
                    Tách nước từ ethanol bằng H<sub>2</sub>SO<sub>4</sub> đặc, đun nóng.
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-[#E2E8F0] p-4 space-y-1.5">
                  <div className="text-xs font-black uppercase tracking-wider text-[#172B4D]/75">
                    Trong công nghiệp
                  </div>
                  <p className="text-[15px] sm:text-[16px]">
                    Các alkene C<sub>2</sub>–C<sub>4</sub> được sản xuất bằng cách <strong>cracking alkane</strong> hoặc <strong>tách hydrogen có xúc tác</strong> từ ethane, propane, butane.
                  </p>
                </div>
              </div>

              <ChemEquationBlock
                label="Phương trình điều chế ethylene từ ethanol (phòng thí nghiệm):"
                tex="\mathrm{C_2H_5OH} \xrightarrow{\mathrm{H_2SO_4\,\text{đặc}},\,t^\circ} \mathrm{C_2H_4 + H_2O}"
                tone="highlight"
              />
            </div>

            {/* b) Acetylene */}
            <div className="space-y-3.5 pt-4 border-t border-[#E2E8F0]">
              <h4 className="text-lg sm:text-xl font-extrabold text-[#172B4D]">
                b) Điều chế acetylene
              </h4>
              <p>
                • Cho <strong>calcium carbide (CaC<sub>2</sub></strong>, thành phần chính của đất đèn) tác dụng với nước.
              </p>
              <ChemEquationBlock
                label="Điều chế acetylene từ đất đèn (CaC₂):"
                tex="\mathrm{CaC_2 + 2H_2O} \longrightarrow \mathrm{C_2H_2 + Ca(OH)_2}"
              />

              <p className="pt-1">
                • Trong công nghiệp, một phương pháp phổ biến là <strong>nhiệt phân methane ở 1 500 °C</strong> rồi làm lạnh nhanh hỗn hợp khí.
              </p>
              <ChemEquationBlock
                label="Nhiệt phân methane trong công nghiệp:"
                tex="\mathrm{2CH_4} \xrightarrow{1500\,{}^\circ\mathrm{C}} \mathrm{C_2H_2 + 3H_2}"
                caption="Làm lạnh nhanh hỗn hợp khí sau phản ứng"
                tone="highlight"
              />
            </div>
          </section>

          {/* Source citation */}
          <footer className="rounded-2xl bg-white border border-[#E2E8F0] px-5 py-3.5 text-sm font-semibold text-[#172B4D]/80">
            Nguồn: SGK Hóa học 11 – Kết nối tri thức với cuộc sống, Bài 16. Hydrocarbon không no, trang 92–101.
          </footer>
        </article>
      </div>

      {/* Lightbox Modal (Click to Zoom + Close Button + Escape Key) */}
      {lightboxMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxMedia.caption}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxMedia(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-[#E2E8F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
              <p className="text-sm sm:text-base font-bold text-[#172B4D]">
                {lightboxMedia.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxMedia(null)}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#172B4D] flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215CFF]"
                aria-label="Đóng ảnh phóng to"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center bg-[#F5F8FF] rounded-2xl p-3 sm:p-5 overflow-auto max-h-[75vh]">
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.alt}
                style={
                  lightboxMedia.maxWidthPx
                    ? { maxWidth: `min(100%, ${lightboxMedia.maxWidthPx}px)` }
                    : undefined
                }
                className="max-h-[68vh] w-auto h-auto object-contain rounded-lg bg-white"
              />
            </div>
            <div className="mt-2.5 text-center text-xs text-slate-500">
              Nhấn phím <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono">Esc</kbd> hoặc nút đóng để quay lại bài học
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
