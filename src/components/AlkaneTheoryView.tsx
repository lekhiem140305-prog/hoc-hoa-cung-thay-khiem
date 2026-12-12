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

interface AlkaneTheoryViewProps {
  onOpenExperimentCard?: (cardId: string) => void;
}

interface SectionTocItem {
  id: string;
  roman: string;
  title: string;
  shortTitle: string;
}

const TOC_ITEMS: SectionTocItem[] = [
  {
    id: 'alkane-sec-1',
    roman: 'I',
    title: 'I. Khái niệm và danh pháp',
    shortTitle: 'Khái niệm & danh pháp',
  },
  {
    id: 'alkane-sec-2',
    roman: 'II',
    title: 'II. Đặc điểm cấu tạo',
    shortTitle: 'Đặc điểm cấu tạo',
  },
  {
    id: 'alkane-sec-3',
    roman: 'III',
    title: 'III. Tính chất vật lí',
    shortTitle: 'Tính chất vật lí',
  },
  {
    id: 'alkane-sec-4',
    roman: 'IV',
    title: 'IV. Tính chất hóa học',
    shortTitle: 'Tính chất hóa học',
  },
  {
    id: 'alkane-sec-5',
    roman: 'V',
    title: 'V. Ứng dụng',
    shortTitle: 'Ứng dụng',
  },
  {
    id: 'alkane-sec-6',
    roman: 'VI',
    title: 'VI. Điều chế trong công nghiệp',
    shortTitle: 'Điều chế công nghiệp',
  },
];

const UNBRANCHED_ALKANES = [
  {
    c: 1,
    formula: (
      <>
        CH<sub>4</sub>
      </>
    ),
    stem: 'meth-',
    name: 'methane',
  },
  {
    c: 2,
    formula: (
      <>
        CH<sub>3</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'eth-',
    name: 'ethane',
  },
  {
    c: 3,
    formula: (
      <>
        CH<sub>3</sub>CH<sub>2</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'prop-',
    name: 'propane',
  },
  {
    c: 4,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>2</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'but-',
    name: 'butane',
  },
  {
    c: 5,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>3</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'pent-',
    name: 'pentane',
  },
  {
    c: 6,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>4</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'hex-',
    name: 'hexane',
  },
  {
    c: 7,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>5</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'hept-',
    name: 'heptane',
  },
  {
    c: 8,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>6</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'oct-',
    name: 'octane',
  },
  {
    c: 9,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>7</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'non-',
    name: 'nonane',
  },
  {
    c: 10,
    formula: (
      <>
        CH<sub>3</sub>[CH<sub>2</sub>]<sub>8</sub>CH<sub>3</sub>
      </>
    ),
    stem: 'dec-',
    name: 'decane',
  },
];

interface EquationRowProps {
  label?: string;
  equation: React.ReactNode;
  condition?: string;
  tone?: 'neutral' | 'blue' | 'amber';
}

const EquationRow: React.FC<EquationRowProps> = ({
  label,
  equation,
  condition,
  tone = 'blue',
}) => {
  const containerStyles =
    tone === 'amber'
      ? 'bg-amber-50/70 border-amber-200'
      : tone === 'neutral'
      ? 'bg-slate-50 border-slate-200'
      : 'bg-sky-50/80 border-sky-200';

  return (
    <div className={`rounded-2xl border p-3.5 sm:p-4 space-y-1.5 ${containerStyles}`}>
      {label && <div className="text-xs font-bold text-slate-600">{label}</div>}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="overflow-x-auto pb-0.5">
          <div className="whitespace-nowrap font-mono text-[15px] sm:text-base font-bold text-slate-900">
            {equation}
          </div>
        </div>
        {condition && (
          <div className="text-xs font-semibold text-blue-900 bg-white/90 border border-blue-200/80 px-2.5 py-1 rounded-lg shrink-0 self-start sm:self-center">
            Điều kiện: {condition}
          </div>
        )}
      </div>
    </div>
  );
};

export const AlkaneTheoryView: React.FC<AlkaneTheoryViewProps> = ({
  onOpenExperimentCard,
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_ITEMS[0].id);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);

  // Optional detail drawers ("Xem các bước" / "Xem ví dụ")
  const [showC5Steps, setShowC5Steps] = useState(false);
  const [showBoilingExample, setShowBoilingExample] = useState(false);
  const [showHalogenExample, setShowHalogenExample] = useState(false);
  const [showCombustionSteps, setShowCombustionSteps] = useState(false);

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

  const handleScrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setIsMobileTocOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeTocItem = TOC_ITEMS.find((item) => item.id === activeSectionId) || TOC_ITEMS[0];

  return (
    <div className="space-y-5 rounded-[22px] bg-[#F5F8FF] border border-[#E2E8F0] p-3 sm:p-5 lg:p-6">
      {/* Mobile Sticky TOC Dropdown Button */}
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
              <span className="text-[#1E293B] truncate font-extrabold">{activeTocItem.title}</span>
            </span>
            {isMobileTocOpen ? (
              <ChevronUp className="w-4 h-4 text-[#2563EB] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#2563EB] shrink-0" />
            )}
          </button>

          {isMobileTocOpen && (
            <nav
              aria-label="Mục lục bài học"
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
                    className={`w-full text-left min-h-11 px-3.5 py-2 rounded-xl text-sm font-bold transition-colors ${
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

      {/* Desktop Layout: Sticky Left TOC + Main White Lecture Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[264px_1fr] gap-6 items-start">
        {/* Desktop Left Sticky Table of Contents */}
        <aside className="hidden lg:block sticky top-20 rounded-[20px] bg-white border border-[#E2E8F0] p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 px-2 pb-2.5 border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
            <BookOpen className="w-4 h-4 text-[#2563EB]" />
            <span>Mục lục bài học</span>
          </div>
          <nav aria-label="Mục lục Bài 15 Alkane" className="space-y-1.5">
            {TOC_ITEMS.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleScrollToSection(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`w-full text-left min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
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

        {/* Lecture Article Body */}
        <article className="space-y-6 min-w-0 text-base leading-[1.6] text-slate-900">
          {/* ================= MỤC I: KHÁI NIỆM VÀ DANH PHÁP ================= */}
          <section
            id="alkane-sec-1"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5"
          >
            <h3 className="text-xl sm:text-2xl font-black text-blue-800 border-b border-slate-100 pb-3">
              I. Khái niệm và danh pháp
            </h3>

            <p>
              <strong>Alkane</strong> là hydrocarbon no, mạch hở, trong phân tử chỉ có liên kết đơn.
            </p>

            {/* Formula Box (Light Blue) */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 sm:p-5 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-sky-900">
                Công thức chung của dãy đồng đẳng alkane
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-950">
                C<sub>n</sub>H<sub>2n+2</sub>
              </div>
              <p className="text-sm sm:text-base text-slate-800">
                Điều kiện: <strong>n là số nguyên, n ≥ 1</strong>.
              </p>
            </div>

            <p>
              Hai chất kế tiếp nhau trong dãy đồng đẳng hơn kém nhau một nhóm CH<sub>2</sub>.
            </p>

            {/* 1. Alkane mạch không phân nhánh */}
            <div className="space-y-3 pt-2">
              <h4 className="text-lg font-black text-blue-900">
                1. Alkane mạch không phân nhánh
              </h4>
              <p>
                Ghép phần nền chỉ số nguyên tử carbon với đuôi <strong>-ane</strong>. Ví dụ, mạch có sáu nguyên tử carbon mang tên <strong>hexane</strong>.
              </p>

              {/* 10-row Nomenclature Table */}
              <div className="space-y-2">
                <div className="text-sm font-bold text-slate-700">
                  Bảng 15.1. Tên gọi 10 alkane mạch không phân nhánh đầu tiên
                </div>
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-sm sm:text-base">
                    <thead>
                      <tr className="bg-sky-50 text-slate-900 border-b border-slate-200">
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">Số nguyên tử C</th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">Công thức thu gọn</th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">Phần nền</th>
                        <th className="py-3 px-3.5 font-bold whitespace-nowrap">Tên thay thế</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {UNBRANCHED_ALKANES.map((row) => (
                        <tr key={row.c} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3.5 font-bold text-slate-900 tabular-nums">{row.c}</td>
                          <td className="py-2.5 px-3.5 font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {row.formula}
                          </td>
                          <td className="py-2.5 px-3.5 text-slate-800 whitespace-nowrap">{row.stem}</td>
                          <td className="py-2.5 px-3.5 font-bold text-blue-900 whitespace-nowrap">{row.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 2. Alkane mạch nhánh */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <h4 className="text-lg font-black text-blue-900">
                2. Alkane mạch nhánh
              </h4>

              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
                <div className="font-bold text-sky-950">Gốc alkyl</div>
                <p>
                  Gốc alkyl là phần còn lại khi tách một H khỏi phân tử alkane. Công thức chung của gốc là{' '}
                  <strong className="font-mono">
                    C<sub>n</sub>H<sub>2n+1</sub>–
                  </strong>
                  .
                </p>
                <p>
                  Tên gốc gồm phần nền và đuôi <strong>-yl</strong>, ví dụ: methyl (CH<sub>3</sub>–), ethyl (C<sub>2</sub>H<sub>5</sub>–).
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="font-bold text-slate-900">Ba bước gọi tên alkane mạch nhánh:</div>
                <ol className="space-y-2">
                  <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="text-blue-800">Bước 1 (Chọn mạch chính):</strong> Chọn mạch carbon dài nhất. Nếu có nhiều mạch cùng dài nhất, chọn mạch có nhiều nhánh nhất.
                  </li>
                  <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="text-blue-800">Bước 2 (Đánh số mạch):</strong> Đánh số từ đầu cho bộ số chỉ vị trí nhánh nhỏ nhất, xét ở vị trí khác nhau đầu tiên.
                  </li>
                  <li className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="text-blue-800">Bước 3 (Ghép tên):</strong> Ghép số chỉ vị trí – tên nhánh với tên alkane mạch chính. Dùng dấu phẩy giữa các số, gạch nối giữa số và chữ. Nhánh giống nhau dùng <em>di-</em>, <em>tri-</em>, <em>tetra-</em>; các nhánh khác nhau được gọi theo thứ tự chữ cái.
                  </li>
                </ol>
              </div>

              {/* Three isomers of C5H12 */}
              <div className="space-y-2.5">
                <div className="font-bold text-slate-900">
                  Ví dụ trực quan với ba đồng phân mạch carbon của C<sub>5</sub>H<sub>12</sub>:
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="font-bold text-blue-900">Pentane:</span>
                    <span className="font-mono font-bold text-slate-950">
                      CH<sub>3</sub>[CH<sub>2</sub>]<sub>3</sub>CH<sub>3</sub>
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="font-bold text-blue-900">2-methylbutane:</span>
                    <span className="font-mono font-bold text-slate-950">
                      CH<sub>3</sub>CH(CH<sub>3</sub>)CH<sub>2</sub>CH<sub>3</sub>
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="font-bold text-amber-950">2,2-dimethylpropane (neopentane):</span>
                    <span className="font-mono font-bold text-slate-950">
                      C(CH<sub>3</sub>)<sub>4</sub>
                    </span>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowC5Steps((v) => !v)}
                    className="min-h-10 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{showC5Steps ? 'Ẩn các bước gọi tên' : 'Xem các bước gọi tên chi tiết'}</span>
                    {showC5Steps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {showC5Steps && (
                    <div className="mt-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm sm:text-base text-slate-800">
                      <p>
                        • <strong>CH<sub>3</sub>CH(CH<sub>3</sub>)CH<sub>2</sub>CH<sub>3</sub>:</strong> Mạch dài nhất có 4 C (butane); đánh số từ trái sang phải để nhánh methyl (CH<sub>3</sub>–) ở vị trí số 2 (nhỏ hơn số 3) → <strong>2-methylbutane</strong>.
                      </p>
                      <p>
                        • <strong>C(CH<sub>3</sub>)<sub>4</sub>:</strong> Mạch dài nhất qua C trung tâm có 3 C (propane); tại C số 2 có 2 nhánh methyl nên dùng dấu phẩy giữa hai số và tiền tố <em>di-</em> → <strong>2,2-dimethylpropane</strong> (lưu ý viết đúng dấu phẩy <code>2,2</code>, không viết dấu chấm).
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ================= MỤC II: ĐẶC ĐIỂM CẤU TẠO ================= */}
          <section
            id="alkane-sec-2"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5"
          >
            <h3 className="text-xl sm:text-2xl font-black text-blue-800 border-b border-slate-100 pb-3">
              II. Đặc điểm cấu tạo
            </h3>

            <p>
              Trong phân tử alkane, liên kết C–H và liên kết C–C (nếu có) đều là <strong>liên kết σ bền</strong>.
            </p>
            <p>
              Phân tử alkane hầu như không phân cực và tương đối trơ về mặt hóa học ở điều kiện thường.
            </p>

            {/* Side-by-side description and Figure 15.1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center pt-1">
              <div className="space-y-3">
                <p>
                  <strong>Methane (CH<sub>4</sub>)</strong> có bốn liên kết C–H giống nhau, hướng về bốn đỉnh của một tứ diện đều. Góc H–C–H xấp xỉ <strong>109,5°</strong>.
                </p>
                <p>
                  <strong>Trong ethane (CH<sub>3</sub>–CH<sub>3</sub>)</strong>, mỗi nguyên tử C liên kết với ba nguyên tử H và một nguyên tử C khác; bốn liên kết quanh mỗi nguyên tử C cũng sắp xếp gần tứ diện.
                </p>
              </div>

              <figure className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setIsZoomModalOpen(true)}
                  className="w-full flex flex-col items-center group focus:outline-none"
                >
                  <img
                    src="/images/alkane/hinh-15-1-methane-ethane.png"
                    alt="Hình 15.1. Cấu tạo của methane và ethane"
                    className="w-full max-h-72 object-contain rounded-xl bg-white"
                  />
                  <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 group-hover:text-blue-900">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Chạm vào hình để phóng to</span>
                  </span>
                </button>
                <figcaption className="text-sm text-center font-semibold text-slate-700 border-t border-slate-100 pt-2">
                  Hình 15.1. Cấu tạo của methane và ethane – SGK trang 84
                </figcaption>
              </figure>
            </div>

            {/* Guided observation directly below figure */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-sky-900">
                Chỉ dẫn quan sát Hình 15.1
              </div>
              <p>
                Ở methane, bốn liên kết C–H hướng về bốn đỉnh của một tứ diện đều. Góc H–C–H xấp xỉ <strong>109,5°</strong>.
              </p>
            </div>

            {/* Warning box differentiating degree vs Celsius */}
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-sm sm:text-base text-amber-950">
                <strong>Lưu ý đơn vị:</strong> Góc liên kết dùng đơn vị độ (<strong>°</strong>), viết là <strong>109,5°</strong>; cần phân biệt với đơn vị nhiệt độ độ C (<strong>°C</strong>).
              </p>
            </div>
          </section>

          {/* ================= MỤC III: TÍNH CHẤT VẬT LÍ ================= */}
          <section
            id="alkane-sec-3"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5"
          >
            <h3 className="text-xl sm:text-2xl font-black text-blue-800 border-b border-slate-100 pb-3">
              III. Tính chất vật lí
            </h3>

            {/* 3-row Physical State Table */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-slate-700">
                Bảng 15.2a. Trạng thái của alkane ở điều kiện thường
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-sky-50 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold">Trạng thái ở điều kiện thường</th>
                      <th className="py-3 px-4 font-bold">Alkane tương ứng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    <tr>
                      <td className="py-3 px-4 font-bold text-blue-900">Khí</td>
                      <td className="py-3 px-4">
                        C<sub>1</sub>–C<sub>4</sub> và neopentane (C<sub>5</sub>H<sub>12</sub>).
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-blue-900">Lỏng, không màu</td>
                      <td className="py-3 px-4">
                        C<sub>5</sub>–C<sub>17</sub>, trừ neopentane.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-blue-900">Rắn, màu trắng</td>
                      <td className="py-3 px-4">
                        Từ C<sub>18</sub> trở lên; gặp trong sáp paraffin.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Yellow exception card for neopentane */}
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-sm sm:text-base text-amber-950">
                <strong>Ngoại lệ cần nhớ:</strong> Dù phân tử có 5 nguyên tử carbon (C<sub>5</sub>H<sub>12</sub>), <strong>neopentane</strong> ở điều kiện thường tồn tại ở trạng thái <strong>khí</strong> (không phải thể lỏng như pentane hay 2-methylbutane).
              </p>
            </div>

            {/* Boiling point trend */}
            <div className="space-y-3 pt-2">
              <h4 className="text-lg font-black text-blue-900">Nhiệt độ sôi</h4>
              <p>
                Trong dãy alkane mạch không phân nhánh, nhiệt độ sôi tăng khi số nguyên tử C tăng do phân tử lớn hơn nên lực hút van der Waals giữa các phân tử mạnh hơn.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200">
                  <div className="text-xs font-bold text-slate-600">Butane (C<sub>4</sub>H<sub>10</sub>)</div>
                  <div className="text-lg font-black text-blue-900 mt-0.5">−0,5 °C</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200">
                  <div className="text-xs font-bold text-slate-600">Pentane (C<sub>5</sub>H<sub>12</sub>)</div>
                  <div className="text-lg font-black text-blue-900 mt-0.5">36,1 °C</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200">
                  <div className="text-xs font-bold text-slate-600">Hexane (C<sub>6</sub>H<sub>14</sub>)</div>
                  <div className="text-lg font-black text-blue-900 mt-0.5">68,7 °C</div>
                </div>
              </div>

              <p>
                Với các đồng phân cùng công thức phân tử, alkane mạch nhánh thường có nhiệt độ sôi thấp hơn đồng phân mạch không phân nhánh.
              </p>

              <div>
                <button
                  type="button"
                  onClick={() => setShowBoilingExample((v) => !v)}
                  className="min-h-10 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{showBoilingExample ? 'Ẩn ví dụ so sánh' : 'Xem ví dụ so sánh đồng phân'}</span>
                  {showBoilingExample ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showBoilingExample && (
                  <div className="mt-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-800">
                    Trong 3 đồng phân C<sub>5</sub>H<sub>12</sub>, mạch càng phân nhánh gọn (dạng gần cầu như neopentane), diện tích tiếp xúc giữa các phân tử càng nhỏ nên lực hút van der Waals càng yếu và nhiệt độ sôi giảm dần: pentane (36,1 °C) &gt; 2-methylbutane &gt; 2,2-dimethylpropane (neopentane).
                  </div>
                )}
              </div>
            </div>

            {/* Solubility and density */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-lg font-black text-blue-900">Độ tan và khối lượng riêng</h4>
              <p>
                Alkane không tan hoặc tan rất ít trong nước, tan tốt hơn trong dung môi hữu cơ và đều nhẹ hơn nước.
              </p>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <strong>Hiện tượng quen thuộc:</strong> Khi để yên hỗn hợp hexane và nước, hexane ở lớp trên vì hai chất ít tan vào nhau và hexane nhẹ hơn nước.
              </div>
            </div>
          </section>

          {/* ================= MỤC IV: TÍNH CHẤT HÓA HỌC ================= */}
          <section
            id="alkane-sec-4"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-7"
          >
            <h3 className="text-xl sm:text-2xl font-black text-blue-800 border-b border-slate-100 pb-3">
              IV. Tính chất hóa học
            </h3>

            {/* IV.1. Thế halogen */}
            <div className="space-y-4">
              <h4 className="text-lg font-black text-blue-900">
                1. Phản ứng thế halogen
              </h4>
              <p>
                Khi chiếu sáng hoặc đun nóng, chlorine hoặc bromine có thể thay thế H trong phân tử alkane tạo thành dẫn xuất halogen và hydrogen halide.
              </p>

              <EquationRow
                label="Phương trình tổng quát khi thế một nguyên tử H (với X là Cl hoặc Br):"
                equation={
                  <>
                    C<sub>n</sub>H<sub>2n+2</sub> + X<sub>2</sub> → C<sub>n</sub>H<sub>2n+1</sub>X + HX
                  </>
                }
                condition="Chiếu sáng hoặc đun nóng"
                tone="blue"
              />

              {/* Case A: Sequential steps */}
              <div className="space-y-2.5 pt-1">
                <div className="font-bold text-slate-900">
                  a) Các bước phản ứng nối tiếp — Chlorine hóa methane
                </div>
                <p>
                  Khi chiếu sáng, chlorine hóa methane có thể diễn ra nối tiếp qua nhiều lần thế (mỗi phương trình đều cần ánh sáng):
                </p>
                <div className="space-y-2">
                  <EquationRow
                    label="Bước 1:"
                    equation={
                      <>
                        CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>3</sub>Cl + HCl
                      </>
                    }
                    condition="Ánh sáng"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Bước 2:"
                    equation={
                      <>
                        CH<sub>3</sub>Cl + Cl<sub>2</sub> → CH<sub>2</sub>Cl<sub>2</sub> + HCl
                      </>
                    }
                    condition="Ánh sáng"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Bước 3:"
                    equation={
                      <>
                        CH<sub>2</sub>Cl<sub>2</sub> + Cl<sub>2</sub> → CHCl<sub>3</sub> + HCl
                      </>
                    }
                    condition="Ánh sáng"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Bước 4:"
                    equation={
                      <>
                        CHCl<sub>3</sub> + Cl<sub>2</sub> → CCl<sub>4</sub> + HCl
                      </>
                    }
                    condition="Ánh sáng"
                    tone="neutral"
                  />
                </div>
              </div>

              {/* Case B: Different competing pathways */}
              <div className="space-y-2.5 pt-2">
                <div className="font-bold text-slate-900">
                  b) Các hướng phản ứng khác nhau — Thế một H vào propane
                </div>
                <p>
                  Nếu phân tử có các vị trí H không tương đương, phản ứng thế một H có thể tạo nhiều sản phẩm theo các hướng khác nhau. Propane cho hai dẫn xuất monochloro khi chiếu sáng:
                </p>
                <div className="space-y-2">
                  <EquationRow
                    label="Hướng 1 (thế H ở C bậc II):"
                    equation={
                      <>
                        CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>3</sub> + Cl<sub>2</sub> → CH<sub>3</sub>–CHCl–CH<sub>3</sub> + HCl
                      </>
                    }
                    condition="Ánh sáng"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Hướng 2 (thế H ở C bậc I):"
                    equation={
                      <>
                        CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>3</sub> + Cl<sub>2</sub> → CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>2</sub>Cl + HCl
                      </>
                    }
                    condition="Ánh sáng"
                    tone="neutral"
                  />
                </div>
              </div>

              {/* Hexane bromination */}
              <div className="space-y-2.5 pt-2">
                <div className="font-bold text-slate-900">
                  c) Ví dụ bromine hóa hexane và phân biệt hiện tượng
                </div>
                <EquationRow
                  label="Phản ứng thế một nguyên tử H của hexane với bromine:"
                  equation={
                    <>
                      C<sub>6</sub>H<sub>14</sub> + Br<sub>2</sub> → C<sub>6</sub>H<sub>13</sub>Br + HBr
                    </>
                  }
                  condition="Làm ấm hoặc chiếu sáng"
                  tone="blue"
                />

                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
                  <div className="font-bold text-amber-950">Phân biệt hai giai đoạn quan sát:</div>
                  <p className="text-sm sm:text-base text-amber-950">
                    • <strong>Ngay sau khi lắc với nước bromine:</strong> Br<sub>2</sub> chỉ phân bố từ lớp nước sang lớp hexane (hiện tượng vật lí), chưa đủ căn cứ khẳng định đã có phản ứng thế.
                  </p>
                  <p className="text-sm sm:text-base text-amber-950">
                    • <strong>Khi làm ấm hoặc chiếu sáng:</strong> Phản ứng thế xảy ra tiêu hao Br<sub>2</sub> nên màu bromine nhạt dần.
                  </p>
                  {onOpenExperimentCard && (
                    <button
                      type="button"
                      onClick={() => onOpenExperimentCard('exp-15-1')}
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      <FlaskConical className="w-4 h-4" />
                      <span>Mở thí nghiệm “Bromine hóa hexane” trong tab Thí nghiệm &amp; Khám phá</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowHalogenExample((v) => !v)}
                    className="min-h-10 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{showHalogenExample ? 'Ẩn ví dụ tên sản phẩm' : 'Xem ví dụ gọi tên dẫn xuất thế'}</span>
                    {showHalogenExample ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showHalogenExample && (
                    <div className="mt-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-800 space-y-1">
                      <p>
                        • CH<sub>3</sub>Cl: chloromethane; CH<sub>2</sub>Cl<sub>2</sub>: dichloromethane; CHCl<sub>3</sub>: trichloromethane (chloroform); CCl<sub>4</sub>: tetrachloromethane.
                      </p>
                      <p>
                        • Với propane: CH<sub>3</sub>–CHCl–CH<sub>3</sub> là 2-chloropropane (sản phẩm chính); CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>2</sub>Cl là 1-chloropropane.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* IV.2. Cracking */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-black text-blue-900">2. Cracking</h4>
              <p>
                Ở nhiệt độ cao, thường có xúc tác, liên kết C–C của alkane mạch dài bị cắt tạo hỗn hợp hydrocarbon mạch ngắn hơn.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-4 items-start">
                <div className="space-y-2">
                  <div className="text-sm font-bold text-slate-700">
                    Ví dụ với nonane (C<sub>9</sub>H<sub>20</sub>) — mỗi dòng là một khả năng cắt mạch riêng:
                  </div>
                  <EquationRow
                    label="Hướng 1:"
                    equation={
                      <>
                        C<sub>9</sub>H<sub>20</sub> → C<sub>2</sub>H<sub>4</sub> + C<sub>7</sub>H<sub>16</sub>
                      </>
                    }
                    condition="Nhiệt độ cao, thường có xúc tác"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Hướng 2:"
                    equation={
                      <>
                        C<sub>9</sub>H<sub>20</sub> → C<sub>3</sub>H<sub>6</sub> + C<sub>6</sub>H<sub>14</sub>
                      </>
                    }
                    condition="Nhiệt độ cao, thường có xúc tác"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Hướng 3:"
                    equation={
                      <>
                        C<sub>9</sub>H<sub>20</sub> → C<sub>4</sub>H<sub>8</sub> + C<sub>5</sub>H<sub>12</sub>
                      </>
                    }
                    condition="Nhiệt độ cao, thường có xúc tác"
                    tone="neutral"
                  />
                </div>

                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wide text-sky-900">
                    Gợi ý tự kiểm tra
                  </div>
                  <p className="font-bold text-slate-900">
                    Hãy đếm số C trong từng phân tử hydrocarbon trước và sau phản ứng.
                  </p>
                  <p className="text-sm text-slate-700">
                    Ví dụ: 9 C bị cắt thành 2 C + 7 C, hoặc 3 C + 6 C, hoặc 4 C + 5 C. Tổng số C và H được bảo toàn, nhưng mỗi phân tử sản phẩm đều ngắn hơn chất đầu.
                  </p>
                </div>
              </div>
            </div>

            {/* IV.3. Reforming */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-black text-blue-900">3. Reforming</h4>
              <p>
                Ở nhiệt độ cao, thường có xúc tác, alkane mạch không phân nhánh (thường C<sub>5</sub>–C<sub>11</sub>) chuyển thành alkane mạch nhánh hoặc hydrocarbon mạch vòng. <strong>Số nguyên tử C trong phân tử hydrocarbon được bảo toàn.</strong>
              </p>
              <p>
                Ví dụ với <strong>hexane (C<sub>6</sub>H<sub>14</sub>)</strong>: hướng đồng phân hóa tạo 2-methylpentane, 3-methylpentane hoặc 2,2-dimethylbutane (đều có công thức C<sub>6</sub>H<sub>14</sub>).
              </p>

              <EquationRow
                label="Hướng thơm hóa hexane tạo benzene:"
                equation={
                  <>
                    C<sub>6</sub>H<sub>14</sub> → C<sub>6</sub>H<sub>6</sub> + 4H<sub>2</sub>
                  </>
                }
                condition="Nhiệt độ cao, thường có xúc tác (reforming)"
                tone="blue"
              />
            </div>

            {/* IV.4. Phản ứng oxi hóa */}
            <div className="space-y-5 pt-4 border-t border-slate-100">
              <h4 className="text-lg font-black text-blue-900">4. Phản ứng oxi hóa</h4>

              {/* Complete combustion */}
              <div className="space-y-3">
                <div className="font-bold text-slate-900">
                  a) Oxi hóa hoàn toàn (phản ứng cháy)
                </div>
                <p>
                  Khi được mồi lửa và có đủ oxygen, alkane cháy tạo CO<sub>2</sub>, H<sub>2</sub>O và giải phóng nhiều nhiệt.
                </p>

                {/* General combustion equation with clean stacked fraction (3n+1)/2 */}
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wide text-sky-900">
                    Phương trình cháy tổng quát
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="overflow-x-auto pb-0.5">
                      <div className="whitespace-nowrap font-mono text-base sm:text-lg font-bold text-slate-950 inline-flex items-center gap-1.5">
                        <span>
                          C<sub>n</sub>H<sub>2n+2</sub>
                        </span>
                        <span>+</span>
                        <span className="inline-flex flex-col items-center leading-tight mx-0.5 px-1 text-sm sm:text-base">
                          <span className="border-b border-slate-900 px-1 pb-0.5">3n + 1</span>
                          <span className="pt-0.5">2</span>
                        </span>
                        <span>
                          O<sub>2</sub> → nCO<sub>2</sub> + (n + 1)H<sub>2</sub>O
                        </span>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-blue-900 bg-white border border-blue-200 px-2.5 py-1 rounded-lg shrink-0 self-start sm:self-center">
                      Điều kiện: Mồi lửa, đủ oxygen
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 font-mono">
                    Dạng viết một hàng: C<sub>n</sub>H<sub>2n+2</sub> + [(3n + 1)/2]O<sub>2</sub> → nCO<sub>2</sub> + (n + 1)H<sub>2</sub>O
                  </div>
                </div>

                {/* Methane & Propane examples */}
                <div className="space-y-2">
                  <EquationRow
                    label="Ví dụ với methane:"
                    equation={
                      <>
                        CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O
                      </>
                    }
                    condition="Mồi lửa"
                    tone="neutral"
                  />
                  <EquationRow
                    label="Ví dụ với propane:"
                    equation={
                      <>
                        C<sub>3</sub>H<sub>8</sub> + 5O<sub>2</sub> → 3CO<sub>2</sub> + 4H<sub>2</sub>O
                      </>
                    }
                    condition="Mồi lửa"
                    tone="neutral"
                  />
                </div>

                {/* Comparison: Hexane full O2 vs insufficient O2 */}
                <div className="space-y-2.5 pt-1">
                  <div className="font-bold text-slate-900">
                    So sánh hai trường hợp đốt cháy hexane (ngọn lửa màu vàng):
                  </div>
                  <EquationRow
                    label="Trường hợp 1 — Cháy hoàn toàn (đủ oxygen, tạo CO₂):"
                    equation={
                      <>
                        2C<sub>6</sub>H<sub>14</sub> + 19O<sub>2</sub> → 12CO<sub>2</sub> + 14H<sub>2</sub>O
                      </>
                    }
                    condition="Mồi lửa, đủ oxygen"
                    tone="blue"
                  />
                  <EquationRow
                    label="Trường hợp 2 — Cháy thiếu oxygen (theo giả thiết sản phẩm chỉ gồm CO và nước trong câu hỏi SGK):"
                    equation={
                      <>
                        2C<sub>6</sub>H<sub>14</sub> + 13O<sub>2</sub> → 12CO + 14H<sub>2</sub>O
                      </>
                    }
                    condition="Mồi lửa, thiếu oxygen"
                    tone="amber"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowCombustionSteps((v) => !v)}
                      className="min-h-10 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{showCombustionSteps ? 'Ẩn cách cân bằng' : 'Xem các bước cân bằng phương trình cháy'}</span>
                      {showCombustionSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {onOpenExperimentCard && (
                      <button
                        type="button"
                        onClick={() => onOpenExperimentCard('exp-15-3')}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 hover:underline"
                      >
                        <FlaskConical className="w-4 h-4" />
                        <span>Mở thí nghiệm “Đốt cháy hexane”</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {showCombustionSteps && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-800 space-y-1.5">
                      <p>1. Cân bằng C trước: có 6 C nên hệ số CO<sub>2</sub> (hoặc CO) là 6.</p>
                      <p>2. Cân bằng H tiếp theo: có 14 H nên hệ số H<sub>2</sub>O là 7.</p>
                      <p>
                        3. Đếm tổng nguyên tử O vế phải: với CO<sub>2</sub> là 6×2 + 7 = 19 (hệ số O<sub>2</sub> là 19/2 → nhân đôi được 2, 19, 12, 14); với CO là 6×1 + 7 = 13 (hệ số O<sub>2</sub> là 13/2 → nhân đôi được 2, 13, 12, 14).
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chain-cleavage oxidation to carboxylic acid */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="font-bold text-slate-900">
                  b) Oxi hóa cắt mạch tạo carboxylic acid (tách riêng với phản ứng cháy thiếu oxygen)
                </div>
                <p>
                  Ở nhiệt độ cao, có xúc tác, oxygen có thể oxi hóa alkane, cắt liên kết C–C và tạo các carboxylic acid.
                </p>
                <EquationRow
                  label="Sơ đồ oxi hóa cắt mạch trong SGK:"
                  equation={
                    <>
                      RCH<sub>2</sub>–CH<sub>2</sub>R′ + (5/2)O<sub>2</sub> → RCOOH + R′COOH + H<sub>2</sub>O
                    </>
                  }
                  condition="Xúc tác, nhiệt độ cao"
                  tone="blue"
                />
                <p>
                  Oxi hóa cắt mạch các alkane C<sub>25</sub>–C<sub>35</sub> được dùng để điều chế acid béo làm nguyên liệu sản xuất xà phòng và chất tẩy rửa.
                </p>
              </div>

              {/* KMnO4 test comparison */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="font-bold text-slate-900">
                  c) Đối chiếu với thí nghiệm thuốc tím (KMnO<sub>4</sub>)
                </div>
                <p>
                  Ở điều kiện thường, khi lắc hexane với dung dịch KMnO<sub>4</sub> 1% rồi để yên, hỗn hợp tách hai lớp: lớp hexane phía trên không màu; lớp dung dịch KMnO<sub>4</sub> phía dưới vẫn tím. Hexane <strong>không làm mất màu thuốc tím</strong> trong điều kiện thí nghiệm.
                </p>
                {onOpenExperimentCard && (
                  <button
                    type="button"
                    onClick={() => onOpenExperimentCard('exp-15-2')}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>Mở thí nghiệm “Hexane với dung dịch KMnO₄” trong tab Thí nghiệm &amp; Khám phá</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Merged Comparison Table from pages 7-8 */}
              <div className="space-y-2 pt-2">
                <div className="text-sm font-bold text-slate-700">
                  Bảng 15.3. Phân biệt các biến đổi theo sản phẩm (ghép đầy đủ từ trang 7–8)
                </div>
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-sm sm:text-base">
                    <thead>
                      <tr className="bg-sky-50 text-slate-900 border-b border-slate-200">
                        <th className="py-3 px-4 font-bold whitespace-nowrap">Biến đổi</th>
                        <th className="py-3 px-4 font-bold">Dấu hiệu khi đọc phương trình</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      <tr>
                        <td className="py-3 px-4 font-bold text-blue-900 whitespace-nowrap">Thế halogen</td>
                        <td className="py-3 px-4">Một hay nhiều H được thay bằng halogen.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-bold text-blue-900 whitespace-nowrap">Cracking</td>
                        <td className="py-3 px-4">Một mạch carbon dài bị cắt thành các mạch ngắn hơn.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-bold text-blue-900 whitespace-nowrap">Reforming</td>
                        <td className="py-3 px-4">Thay đổi dạng mạch; hydrocarbon sản phẩm giữ nguyên số C.</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-bold text-blue-900 whitespace-nowrap">Cháy hoàn toàn</td>
                        <td className="py-3 px-4">
                          Carbon chuyển thành CO<sub>2</sub>, hydrogen chuyển thành H<sub>2</sub>O.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* ================= MỤC V: ỨNG DỤNG ================= */}
          <section
            id="alkane-sec-5"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5"
          >
            <h3 className="text-xl sm:text-2xl font-black text-blue-800 border-b border-slate-100 pb-3">
              V. Ứng dụng
            </h3>

            <div className="space-y-2">
              <div className="text-sm font-bold text-slate-700">
                Bảng 15.4. Ứng dụng chính của các alkane
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-sky-50 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold">Alkane hoặc nguồn chứa</th>
                      <th className="py-3 px-4 font-bold">Ứng dụng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        Methane trong khí thiên nhiên và khí dầu mỏ
                      </td>
                      <td className="py-3 px-4">
                        Nhiên liệu; nguyên liệu sản xuất hydrogen, ammonia và phân urea.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        Propane (C<sub>3</sub>H<sub>8</sub>) và butane (C<sub>4</sub>H<sub>10</sub>)
                      </td>
                      <td className="py-3 px-4">
                        Thành phần chính của LPG thương phẩm, dùng làm nhiên liệu.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">Các alkane lỏng</td>
                      <td className="py-3 px-4">
                        Thành phần của xăng, dầu diesel và nhiên liệu phản lực.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        Các alkane C<sub>6</sub>, C<sub>7</sub>, C<sub>8</sub>
                      </td>
                      <td className="py-3 px-4">
                        Nguyên liệu sản xuất benzene, toluene và các đồng phân xylene.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        Các alkane C<sub>11</sub>–C<sub>20</sub> trong vaseline
                      </td>
                      <td className="py-3 px-4">
                        Dùng trong kem dưỡng da, sáp nẻ và thuốc mỡ.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        Các alkane C<sub>20</sub>–C<sub>35</sub> trong paraffin
                      </td>
                      <td className="py-3 px-4">Dùng làm nến và các sản phẩm sáp.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
              <div className="font-bold text-sky-950">Vai trò của reforming và chỉ số octane</div>
              <p>
                Trong lọc dầu, cracking cung cấp hydrocarbon mạch ngắn và alkene làm nguyên liệu tổng hợp; còn <strong>reforming giúp tăng chỉ số octane của xăng</strong>, đồng thời cung cấp arene cho công nghiệp hóa chất.
              </p>
              <p>
                <strong>Chỉ số octane</strong> đặc trưng cho <strong>khả năng chống kích nổ của xăng</strong> (chỉ số octane càng cao, xăng cháy êm và ít gây kích nổ động cơ hơn).
              </p>
            </div>
          </section>

          {/* ================= MỤC VI: ĐIỀU CHẾ TRONG CÔNG NGHIỆP ================= */}
          <section
            id="alkane-sec-6"
            className="scroll-mt-24 rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5"
          >
            <h3 className="text-xl sm:text-2xl font-black text-blue-800 border-b border-slate-100 pb-3">
              VI. Điều chế trong công nghiệp
            </h3>

            {/* Scheme 1: Gaseous alkanes */}
            <div className="space-y-3">
              <h4 className="text-lg font-black text-blue-900">1. Thu các alkane ở thể khí</h4>
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
                <div className="overflow-x-auto">
                  <div className="whitespace-nowrap inline-flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900">
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">
                      Khí thiên nhiên hoặc khí dầu mỏ
                    </span>
                    <ArrowRight className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">
                      Loại tạp chất (H<sub>2</sub>S, CO<sub>2</sub>)
                    </span>
                    <ArrowRight className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">
                      Vận chuyển bằng đường ống hoặc hóa lỏng
                    </span>
                  </div>
                </div>
                <p>
                  Trong đó, <strong>LPG</strong> là khí dầu mỏ hóa lỏng; <strong>LNG</strong> là khí thiên nhiên hóa lỏng có thành phần chính là methane.
                </p>
              </div>
            </div>

            {/* Scheme 2: Liquid and solid alkanes */}
            <div className="space-y-3">
              <h4 className="text-lg font-black text-blue-900">2. Thu các alkane ở thể lỏng và thể rắn</h4>
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
                <div className="overflow-x-auto">
                  <div className="whitespace-nowrap inline-flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900">
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">Dầu mỏ</span>
                    <ArrowRight className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">
                      Chưng cất phân đoạn
                    </span>
                    <ArrowRight className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">
                      Các phân đoạn có khoảng nhiệt độ sôi khác nhau
                    </span>
                    <ArrowRight className="w-4 h-4 text-blue-700 shrink-0" />
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-sky-200">
                      Tách và tinh chế để thu từng alkane
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Condensate gas note from page 10 */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
              <strong>Khí ngưng tụ (condensate):</strong> Khí ngưng tụ thu được khi khai thác dầu mỏ chứa chủ yếu các alkane C<sub>5</sub>–C<sub>8</sub>. Phần ngưng tụ thành chất lỏng thường được chế biến thành xăng.
            </div>
          </section>

          {/* Source citation */}
          <footer className="rounded-2xl bg-slate-50 border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700">
            SGK Hóa học 11 – Kết nối tri thức với cuộc sống, Bài 15. Alkane, trang 82–91.
          </footer>
        </article>
      </div>

      {/* Zoom Modal for Hình 15.1 */}
      {isZoomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsZoomModalOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <p className="text-sm sm:text-base font-bold text-slate-900">
                Hình 15.1. Cấu tạo của methane và ethane – SGK trang 84
              </p>
              <button
                type="button"
                onClick={() => setIsZoomModalOpen(false)}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0"
                aria-label="Đóng ảnh phóng to"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center bg-slate-50 rounded-2xl p-3 sm:p-5 overflow-auto max-h-[75vh]">
              <img
                src="/images/alkane/hinh-15-1-methane-ethane.png"
                alt="Hình 15.1. Cấu tạo của methane và ethane"
                className="max-w-full max-h-[68vh] w-auto h-auto object-contain rounded-lg bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
