import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RichText } from './Term';

interface PagedSheetModalProps {
  isOpen: boolean;
  title: string;
  kicker?: string;
  pages: React.ReactNode[];
  onClose: () => void;
  testId?: string;
}

/**
 * Clean, zero-scroll paginated modal sheet for Key Terms, Go Deeper, How We Know,
 * and Cross-Disciplinary Connections inside the Lesson Player.
 */
export const PagedSheetModal: React.FC<PagedSheetModalProps> = ({
  isOpen,
  title,
  kicker,
  pages,
  onClose,
  testId,
}) => {
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    if (isOpen) setPageIdx(0);
  }, [isOpen, title]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || pages.length === 0) return null;

  const safeIdx = Math.max(0, Math.min(pages.length - 1, pageIdx));
  const plainTitle = title.replace(/`/g, '');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={plainTitle}
      data-testid={testId}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#16364E]/45 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[84dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E] shadow-xl"
      >
        {/* Sheet Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E1D6C3] px-5 py-3.5">
          <div className="min-w-0">
            {kicker && (
              <div className="font-mono text-[11px] font-semibold text-[#225D58]">
                {kicker.replace(/`/g, '')}
              </div>
            )}
            <h2 className="truncate font-display text-base font-bold text-[#16364E] sm:text-lg">
              <RichText text={title} />
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${plainTitle}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sheet Page Body (Zero-Scroll Bounded Content) */}
        <div className="flex-1 overflow-hidden px-5 py-4">
          {pages[safeIdx]}
        </div>

        {/* Sheet Pagination / Close Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#E1D6C3] bg-[#F4ECE0] px-5 py-3">
          {pages.length > 1 ? (
            <>
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#CBBCA4] bg-[#FBF7F0] px-3 py-1.5 text-xs font-semibold text-[#16364E] hover:border-[#225D58] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <span className="font-mono text-xs tabular-nums text-[#476072]">
                {safeIdx + 1} / {pages.length}
              </span>
              <button
                type="button"
                disabled={safeIdx >= pages.length - 1}
                onClick={() => setPageIdx((p) => Math.min(pages.length - 1, p + 1))}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[#225D58] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#194A46] disabled:bg-[#CBBCA4] disabled:text-[#476072]"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#225D58] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#194A46]"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
