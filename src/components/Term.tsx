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
        className="inline cursor-pointer rounded-xs px-0.5 py-0.5 font-medium text-[#10253A] underline decoration-dotted decoration-[#0F766E] decoration-[1.5px] underline-offset-[4px] transition-colors hover:bg-[#EFE9DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47A14] dark:text-[#F3EFE6] dark:decoration-[#2DD4BF] dark:hover:bg-[#182C42] dark:focus-visible:outline-[#F59E0B]"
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
            className="rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] p-4 text-left shadow-lg dark:border-[#243A52] dark:bg-[#122234]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  {subject?.name ?? 'Glossary'} · Definition
                </div>
                <div className="mt-0.5 font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {entry.term}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={`Close ${entry.term} definition`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#42586E] transition-colors hover:bg-[#EFE9DC] hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:bg-[#182C42] dark:hover:text-[#F3EFE6]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#42586E] dark:text-[#CBD5E1]">
              {entry.definition}
            </p>

            {entry.analogy && (
              <p className="mt-2.5 border-t border-[#E5DFD2] pt-2 text-xs leading-relaxed text-[#42586E] dark:border-[#1D3045] dark:text-[#A5B8CB]">
                <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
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

function renderInlineCodeOnly(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const codeRegex = /`[^`]+`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = codeRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-bt-${i++}`}>
          {text.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }
    const token = match[0];
    nodes.push(
      <code
        key={`${keyPrefix}-bc-${i++}`}
        className="rounded bg-[#EFE9DC] px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-[#10253A] dark:bg-[#182C42] dark:text-[#F3EFE6]"
      >
        {token.slice(1, -1)}
      </code>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-be-${i++}`}>
        {text.slice(lastIndex)}
      </React.Fragment>
    );
  }
  return nodes;
}

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t-${i++}`}>
          {text.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong
          key={`${keyPrefix}-b-${i++}`}
          className="font-semibold text-[#10253A] dark:text-[#F3EFE6]"
        >
          {inner.includes('`') ? renderInlineCodeOnly(inner, `${keyPrefix}-b-${i}`) : inner}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${i++}`}
          className="rounded bg-[#EFE9DC] px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-[#10253A] dark:bg-[#182C42] dark:text-[#F3EFE6]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-e-${i++}`}>
        {text.slice(lastIndex)}
      </React.Fragment>
    );
  }
  return nodes;
}

function renderFormattedBlockText(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const fenceRegex = /```[a-zA-Z0-9_-]*\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = fenceRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const before = text.slice(lastIndex, match.index);
      parts.push(...renderInlineMarkdown(before, `${keyPrefix}-pre-${i++}`));
    }
    parts.push(
      <pre
        key={`${keyPrefix}-code-${i++}`}
        className="my-2.5 overflow-x-auto rounded-lg border border-[#243A52] bg-[#10253A] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#F3EFE6]"
      >
        <code>{match[1].replace(/\n$/, '')}</code>
      </pre>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(...renderInlineMarkdown(text.slice(lastIndex), `${keyPrefix}-tail-${i++}`));
  }
  return parts;
}

export const RichText: React.FC<RichTextProps> = ({ text }) => {
  const segments = parseGlossaryTokens(text);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.type === 'text' ? (
          <React.Fragment key={idx}>
            {renderFormattedBlockText(seg.value, `seg-${idx}`)}
          </React.Fragment>
        ) : (
          <Term key={`${seg.id}-${idx}`} id={seg.id}>
            {seg.label}
          </Term>
        )
      )}
    </>
  );
};

