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
        className="inline cursor-pointer rounded-xs py-0.5 font-medium text-[#10253A] underline decoration-dotted decoration-[#0F766E] decoration-[1.5px] underline-offset-[4px] transition-colors hover:bg-[#EFE9DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47A14] dark:text-[#F3EFE6] dark:decoration-[#2DD4BF] dark:hover:bg-[#182C42] dark:focus-visible:outline-[#F59E0B]"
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

/**
 * Renders scientific subscript and superscript notation into crisp HTML <sub>/<sup> elements.
 * Supports:
 *   - Braced scripts: `_{...}` and `^{...}` (e.g. `Σ_{k=0}^{m}`, `e^{jωt}`, `a_{H₃O⁺}`, `C_{i+1}`)
 *   - Single-symbol subscripts: `V_out`, `R_th`, `K_w`, `ΔH°_f`, `Φ_m`, `f_c`, `t_pd`, `v_d`
 *     (guarded with `(?<![A-Za-z])` so multi-letter snake_case code identifiers like `write_ptr` stay untouched)
 *   - Greek/symbol superscripts: `M^α`, `L^β`, `T^γ`, `I^δ`, `Θ^ε`, `p^k`, `x^n`
 * Never called on fenced code blocks or inline `code` spans.
 */
const SCI_TOKEN_REGEX =
  /([A-Za-z0-9ΔΦλμρσετΩωηκχγζαβπΘΣ∏°′)]+)_\{([^}]+)\}\^\{([^}]+)\}|(?<![A-Za-z])([A-Za-zΔΦλμρσετΩωηκχγζαβπΘΣ°′])_([A-Za-z0-9,+−\-∞°‡′]{1,6})\^\{([^}]+)\}|([A-Za-z0-9ΔΦλμρσετΩωηκχγζαβπΘΣ∏°′)]+)_\{([^}]+)\}|([A-Za-z0-9ΔΦλμρσετΩωηκχγζαβπΘΣ∏°′)]+)\^\{([^}]+)\}|(?<![A-Za-z])(pK|log|ord|argmin|argmax|min|max|lim|dv|di|dΦ|dV|dI|dE|dB)_([A-Za-z0-9,+−\-∞°‡′]{1,14})(?![A-Za-z0-9_])|(?<![A-Za-z])(NM|EN|IC|MM|HR|SNR|WUE|PC|ALU)_([A-Z][a-z]{1,10}|[a-z]{1,10}|dB|CAM|C3|C4|[A-Z0-9])(?![A-Za-z0-9_])|(?<![A-Za-z])([A-Z][a-z]{2,14})_([a-z0-9]{1,12})(?![A-Za-z0-9_])|(?<![A-Za-z])([A-Za-zΔΦλμρσετΩωηκχγζαβπΘΣ°′])_([A-Za-z0-9,+−\-∞°‡′]{1,16})(?![A-Za-z0-9_])|(?<![A-Za-z])([A-Za-z0-9ΔΦλμρσετΩωηκχγζαβπΘ)])\^([αβγδεζηθλμνπρστφχψω*†′]|-?[0-9]+|[a-zA-Z])(?![A-Za-z0-9_])/g;

export function renderScientificText(text: string, keyPrefix: string): React.ReactNode[] {
  if (!text.includes('_') && !text.includes('^')) {
    return [text];
  }

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  SCI_TOKEN_REGEX.lastIndex = 0;

  while ((match = SCI_TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined && match[2] !== undefined && match[3] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-bsub-sup-${i++}`}>
          {match[1]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[2]}</sub>
          <sup className="ml-[0.03em] text-[0.74em] leading-none">{match[3]}</sup>
        </React.Fragment>
      );
    } else if (match[4] !== undefined && match[5] !== undefined && match[6] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-sub-bsup-${i++}`}>
          {match[4]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[5]}</sub>
          <sup className="ml-[0.03em] text-[0.74em] leading-none">{match[6]}</sup>
        </React.Fragment>
      );
    } else if (match[7] !== undefined && match[8] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-bsub-${i++}`}>
          {match[7]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[8]}</sub>
        </React.Fragment>
      );
    } else if (match[9] !== undefined && match[10] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-bsup-${i++}`}>
          {match[9]}
          <sup className="ml-[0.03em] text-[0.74em] leading-none">{match[10]}</sup>
        </React.Fragment>
      );
    } else if (match[11] !== undefined && match[12] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-opsub-${i++}`}>
          {match[11]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[12]}</sub>
        </React.Fragment>
      );
    } else if (match[13] !== undefined && match[14] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-abbrsub-${i++}`}>
          {match[13]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[14]}</sub>
        </React.Fragment>
      );
    } else if (match[15] !== undefined && match[16] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-wsub-${i++}`}>
          {match[15]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[16]}</sub>
        </React.Fragment>
      );
    } else if (match[17] !== undefined && match[18] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-sub-${i++}`}>
          {match[17]}
          <sub className="ml-[0.03em] text-[0.74em] leading-none">{match[18]}</sub>
        </React.Fragment>
      );
    } else if (match[19] !== undefined && match[20] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-sup-${i++}`}>
          {match[19]}
          <sup className="ml-[0.03em] text-[0.74em] leading-none">{match[20]}</sup>
        </React.Fragment>
      );
    } else {
      nodes.push(match[0]);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

/**
 * Inside inline `...` spans, renders crisp scientific notation when the span uses braced
 * TeX scripts (`a_{H⁺}`, `e^{jωt}`) or scientific symbol subscripts (`K_w`, `R_th`, `pK_a`),
 * while leaving programming code snippets (`write_ptr`, `sorted()`, `arr[mid]`, `def f():`) raw.
 */
function renderInlineCodeContent(raw: string, keyPrefix: string): React.ReactNode {
  if (!raw.includes('_') && !raw.includes('^')) {
    return raw;
  }
  // Always keep programming syntax or lowercase snake_case identifiers raw
  const looksLikeProgrammingCode =
    /\b(?:def|return|import|for|while|if|elif|else|class|None|True|False)\b|[a-z]{2,}_[a-z]|==|!=|\+=|-=|\*\*|\/\/|["']|\[\s*\w+\s*\]/.test(
      raw
    );
  if (looksLikeProgrammingCode) {
    return raw;
  }
  const hasBracedScript = /[_^]\{[^}]+\}/.test(raw);
  const hasSciSymbolScript =
    /(?<![A-Za-z])(?:pK|log|ord|min|max|lim|dv|di|dΦ|[A-Za-zΔΦλμρσετΩωηκχγζαβπΘ])_[A-Za-z0-9,+−\-∞°‡′]{1,8}(?![A-Za-z0-9_])/.test(
      raw
    );
  if (hasBracedScript || hasSciSymbolScript) {
    return renderScientificText(raw, keyPrefix);
  }
  return raw;
}

export const MathText: React.FC<{ text: string }> = ({ text }) => {
  return <>{renderScientificText(text, 'math')}</>;
};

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
          {renderScientificText(text.slice(lastIndex, match.index), `${keyPrefix}-bts-${i}`)}
        </React.Fragment>
      );
    }
    const token = match[0];
    nodes.push(
      <code
        key={`${keyPrefix}-bc-${i++}`}
        className="rounded bg-[#EFE9DC] px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-[#10253A] dark:bg-[#182C42] dark:text-[#F3EFE6]"
      >
        {renderInlineCodeContent(token.slice(1, -1), `${keyPrefix}-bcc-${i}`)}
      </code>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-be-${i++}`}>
        {renderScientificText(text.slice(lastIndex), `${keyPrefix}-bes-${i}`)}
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
          {renderScientificText(text.slice(lastIndex, match.index), `${keyPrefix}-ts-${i}`)}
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
          {inner.includes('`')
            ? renderInlineCodeOnly(inner, `${keyPrefix}-b-${i}`)
            : renderScientificText(inner, `${keyPrefix}-bs-${i}`)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${i++}`}
          className="rounded bg-[#EFE9DC] px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-[#10253A] dark:bg-[#182C42] dark:text-[#F3EFE6]"
        >
          {renderInlineCodeContent(token.slice(1, -1), `${keyPrefix}-cc-${i}`)}
        </code>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-e-${i++}`}>
        {renderScientificText(text.slice(lastIndex), `${keyPrefix}-es-${i}`)}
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

