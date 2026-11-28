import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  computePopoverPosition,
  getGlossaryEntry,
  parseGlossaryTokens,
} from '../engine/glossaryParser';
import { getSubjectById } from '../data/subjects';

interface TermProps {
  id: string;
  children?: React.ReactNode;
}

export const Term: React.FC<TermProps> = ({ id, children }) => {
  const entry = getGlossaryEntry(id);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    left: number;
    top: number;
    placement: 'below' | 'above';
    width: number;
  } | null>(null);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const popoverId = useId();

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const pos = computePopoverPosition(rect, {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    setCoords(pos);
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    const handleViewportChange = () => updatePosition();

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open]);

  if (!entry) {
    return <>{children ?? id}</>;
  }

  const subject = getSubjectById(entry.subjectId);
  const accent = subject?.accentHex ?? '#2563EB';

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-term-id={id}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline cursor-pointer rounded-xs px-0.5 py-0.5 font-medium text-zinc-900 underline decoration-dotted decoration-zinc-500 decoration-[1.5px] underline-offset-[4px] transition-colors hover:bg-zinc-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-100 dark:decoration-zinc-400 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-100"
      >
        {children ?? entry.term}
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="dialog"
            aria-label={`Definition of ${entry.term}`}
            data-testid="glossary-popover"
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              width: `${coords.width}px`,
              zIndex: 60,
            }}
            className="rounded-xl border border-[#DDDAD0] bg-white p-4 text-left shadow-lg dark:border-[#303948] dark:bg-[#161B22]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div
                  className="text-[11px] font-semibold"
                  style={{ color: accent }}
                >
                  {subject?.name ?? 'Glossary'} · Definition
                </div>
                <div className="mt-0.5 font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  {entry.term}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={`Close ${entry.term} definition`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              {entry.definition}
            </p>

            {entry.analogy && (
              <p className="mt-2.5 border-t border-[#ECEAE4] pt-2 text-xs leading-relaxed text-zinc-500 dark:border-[#242B37] dark:text-zinc-400">
                <strong className="font-semibold text-zinc-700 dark:text-zinc-300">
                  Everyday picture:{' '}
                </strong>
                {entry.analogy}
              </p>
            )}
          </div>,
          document.body
        )}
    </>
  );
};

interface RichTextProps {
  text: string;
}

export const RichText: React.FC<RichTextProps> = ({ text }) => {
  const segments = parseGlossaryTokens(text);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.type === 'text' ? (
          <React.Fragment key={idx}>{seg.value}</React.Fragment>
        ) : (
          <Term key={`${seg.id}-${idx}`} id={seg.id}>
            {seg.label}
          </Term>
        )
      )}
    </>
  );
};
