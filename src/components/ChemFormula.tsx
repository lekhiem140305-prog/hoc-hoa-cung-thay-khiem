import React, { useMemo } from 'react';
import katex from 'katex';

interface ChemFormulaProps {
  tex?: string;
  formula?: string;
  displayMode?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}

export const ChemFormula: React.FC<ChemFormulaProps> = ({
  tex,
  formula,
  displayMode = false,
  className = '',
  fallback,
}) => {
  const sourceTex = (tex ?? formula ?? '').trim();

  const html = useMemo(() => {
    if (!sourceTex) return null;
    try {
      const rendered = katex.renderToString(sourceTex, {
        displayMode,
        throwOnError: true,
        strict: false,
        trust: false,
      });
      return rendered && rendered.trim().length > 0 ? rendered : null;
    } catch {
      if (fallback) return null;
      try {
        return katex.renderToString(sourceTex, {
          displayMode,
          throwOnError: false,
          strict: false,
          trust: false,
        });
      } catch {
        return null;
      }
    }
  }, [sourceTex, displayMode, fallback]);

  if (html) {
    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  if (fallback) {
    return <span className={className}>{fallback}</span>;
  }

  return <span className={className}>{sourceTex}</span>;
};

interface ChemEquationBlockProps {
  tex: string;
  label?: string;
  caption?: string;
  tone?: 'default' | 'highlight' | 'amber';
}

export const ChemEquationBlock: React.FC<ChemEquationBlockProps> = ({
  tex,
  label,
  caption,
  tone = 'default',
}) => {
  const boxClass =
    tone === 'amber'
      ? 'bg-amber-50/75 border-amber-200'
      : tone === 'highlight'
      ? 'bg-[#F5F8FF] border-[#C7D8FF]'
      : 'bg-slate-50/90 border-[#E2E8F0]';

  return (
    <div className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 space-y-2 ${boxClass}`}>
      {label && (
        <div className="text-xs sm:text-[13px] font-bold text-[#172B4D]/75">
          {label}
        </div>
      )}
      <div className="overflow-x-auto pb-1">
        <div className="w-max min-w-full flex justify-start sm:justify-center text-[#172B4D] text-[15px] sm:text-[17px]">
          <ChemFormula tex={tex} displayMode={true} />
        </div>
      </div>
      {caption && (
        <div className="text-[13px] sm:text-sm font-semibold text-[#172B4D]/85 text-left sm:text-center">
          {caption}
        </div>
      )}
    </div>
  );
};
