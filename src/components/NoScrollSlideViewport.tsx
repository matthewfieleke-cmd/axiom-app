import React, { useLayoutEffect, useRef, useState } from 'react';

interface NoScrollSlideViewportProps {
  slideKey: string;
  maxWidthClass?: string;
  animationClass?: string;
  /**
   * When true (default for reading, check, and summary slides), the card fills the
   * full stage height smoothly so pages never bounce up and down or leave empty voids.
   * When false (interactive workbenches), wraps natural height and scales only if needed.
   */
  fillHeight?: boolean;
  /**
   * When true (used for rich reading slides like Slide 1 intro-overview), keeps the card
   * at full native width and crisp full-size typography without CSS scale shrinkage,
   * allowing smooth vertical scroll if content exceeds a compact mobile viewport.
   */
  allowVerticalScroll?: boolean;
  children: React.ReactNode;
}

interface ScaleMetrics {
  key: string;
  scale: number;
  naturalWidth: number;
  naturalHeight: number;
}

/**
 * Zero-scroll, zero-jump lesson viewport:
 * - Measures synchronously inside `useLayoutEffect` BEFORE browser paint so a new slide
 *   never flashes at the previous slide's scale or jumps a frame later.
 * - Keeps the slide entrance animation on a separate child layer so CSS keyframe
 *   `transform` never collides with inline `scale(...)`.
 * - Supports `allowVerticalScroll` for full-width, full-font reading cards so mobile
 *   typography and card width are never shrunk down to fit tall text.
 */
export const NoScrollSlideViewport: React.FC<NoScrollSlideViewportProps> = ({
  slideKey,
  maxWidthClass = 'max-w-3xl',
  animationClass = '',
  fillHeight = true,
  allowVerticalScroll = false,
  children,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState<ScaleMetrics>({
    key: slideKey,
    scale: 1,
    naturalWidth: 0,
    naturalHeight: 0,
  });

  useLayoutEffect(() => {
    if (allowVerticalScroll) return;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const measure = () => {
      const style = window.getComputedStyle(outer);
      const padX =
        parseFloat(style.paddingLeft || '0') +
        parseFloat(style.paddingRight || '0');
      const padY =
        parseFloat(style.paddingTop || '0') +
        parseFloat(style.paddingBottom || '0');

      const availW = Math.max(0, outer.clientWidth - padX);
      const availH = Math.max(0, outer.clientHeight - padY);

      const naturalW = fillHeight
        ? inner.offsetWidth
        : Math.max(inner.offsetWidth, inner.scrollWidth);
      const naturalH = Math.max(inner.offsetHeight, inner.scrollHeight);

      if (availH <= 0 || availW <= 0 || naturalH <= 0 || naturalW <= 0) {
        return;
      }

      const hRatio = naturalH > availH + 2 ? availH / naturalH : 1;
      const wRatio = !fillHeight && naturalW > availW + 2 ? availW / naturalW : 1;
      const nextScale = Math.max(0.45, Math.min(1, hRatio, wRatio));

      setMetrics((prev) => {
        if (
          prev.key === slideKey &&
          Math.abs(prev.scale - nextScale) < 0.004 &&
          Math.abs(prev.naturalHeight - naturalH) < 2 &&
          Math.abs(prev.naturalWidth - naturalW) < 2
        ) {
          return prev;
        }
        return {
          key: slideKey,
          scale: nextScale,
          naturalWidth: naturalW,
          naturalHeight: naturalH,
        };
      });
    };

    // Synchronous pre-paint measurement eliminates 1-frame layout jump
    measure();

    const ro = new ResizeObserver(() => measure());
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [slideKey, fillHeight, allowVerticalScroll]);

  if (allowVerticalScroll) {
    return (
      <div
        ref={outerRef}
        data-testid="lesson-stage-viewport"
        className="relative flex min-h-0 flex-1 w-full flex-col overflow-y-auto overflow-x-hidden px-2.5 py-2.5 sm:px-6 sm:py-5"
      >
        <div
          key={slideKey}
          className={`my-auto mx-auto flex w-full ${maxWidthClass} flex-col ${animationClass}`}
        >
          {children}
        </div>
      </div>
    );
  }

  // Never carry over a previous slide's scale onto a newly mounted slide
  const activeMetrics =
    metrics.key === slideKey
      ? metrics
      : { key: slideKey, scale: 1, naturalWidth: 0, naturalHeight: 0 };

  const isScaled =
    activeMetrics.scale < 0.996 &&
    activeMetrics.naturalHeight > 0 &&
    activeMetrics.naturalWidth > 0;

  return (
    <div
      ref={outerRef}
      data-testid="lesson-stage-viewport"
      className={`relative flex min-h-0 flex-1 w-full justify-center overflow-hidden px-3 py-3 sm:px-6 sm:py-5 ${
        fillHeight && !isScaled ? 'items-stretch' : 'items-center'
      }`}
    >
      <div
        className={`relative flex justify-center ${
          isScaled
            ? ''
            : `w-full ${maxWidthClass} ${fillHeight ? 'h-full' : ''}`
        }`}
        style={
          isScaled
            ? {
                width: `${Math.ceil(activeMetrics.naturalWidth * activeMetrics.scale)}px`,
                height: `${Math.ceil(activeMetrics.naturalHeight * activeMetrics.scale)}px`,
              }
            : undefined
        }
      >
        <div
          ref={innerRef}
          className={`w-full ${maxWidthClass} ${
            fillHeight && !isScaled ? 'h-full flex flex-col' : ''
          }`}
          style={
            isScaled
              ? {
                  width: `${activeMetrics.naturalWidth}px`,
                  transform: `scale(${activeMetrics.scale})`,
                  transformOrigin: 'top center',
                  flexShrink: 0,
                }
              : undefined
          }
        >
          <div
            key={slideKey}
            className={`w-full ${
              fillHeight && !isScaled ? 'flex-1 flex flex-col min-h-0' : ''
            } ${animationClass}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
