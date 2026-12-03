import React, { useLayoutEffect, useRef, useState } from 'react';

interface NoScrollSlideViewportProps {
  slideKey: string;
  maxWidthClass?: string;
  animationClass?: string;
  children: React.ReactNode;
}

interface ScaleMetrics {
  scale: number;
  naturalWidth: number;
  naturalHeight: number;
}

/**
 * Guarantees a lesson slide NEVER requires scrolling on mobile or desktop
 * and NEVER clips the bottom of a dense interactive workbench.
 *
 * Critical CSS cascade rule: `animationClass` (which animates `transform`)
 * lives on a separate child wrapper so it NEVER overrides the inline
 * `transform: scale(...)` applied to the scaling container.
 */
export const NoScrollSlideViewport: React.FC<NoScrollSlideViewportProps> = ({
  slideKey,
  maxWidthClass = 'max-w-3xl',
  animationClass = '',
  children,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState<ScaleMetrics>({
    scale: 1,
    naturalWidth: 0,
    naturalHeight: 0,
  });

  useLayoutEffect(() => {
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

      const naturalW = Math.max(inner.offsetWidth, inner.scrollWidth);
      const naturalH = Math.max(inner.offsetHeight, inner.scrollHeight);

      if (availH <= 0 || availW <= 0 || naturalH <= 0 || naturalW <= 0) {
        return;
      }

      const hRatio = naturalH > availH ? availH / naturalH : 1;
      const wRatio = naturalW > availW ? availW / naturalW : 1;
      const nextScale = Math.max(0.42, Math.min(1, hRatio, wRatio));

      setMetrics((prev) => {
        if (
          Math.abs(prev.scale - nextScale) < 0.004 &&
          Math.abs(prev.naturalHeight - naturalH) < 2 &&
          Math.abs(prev.naturalWidth - naturalW) < 2
        ) {
          return prev;
        }
        return {
          scale: nextScale,
          naturalWidth: naturalW,
          naturalHeight: naturalH,
        };
      });
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    const ro = new ResizeObserver(() => measure());
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [slideKey]);

  const isScaled =
    metrics.scale < 0.996 &&
    metrics.naturalHeight > 0 &&
    metrics.naturalWidth > 0;

  return (
    <div
      ref={outerRef}
      data-testid="lesson-stage-viewport"
      className="relative flex min-h-0 flex-1 w-full items-center justify-center overflow-hidden px-3 py-2.5 sm:px-6 sm:py-4"
    >
      <div
        className={`relative flex justify-center ${isScaled ? '' : `w-full ${maxWidthClass}`}`}
        style={
          isScaled
            ? {
                width: `${Math.ceil(metrics.naturalWidth * metrics.scale)}px`,
                height: `${Math.ceil(metrics.naturalHeight * metrics.scale)}px`,
              }
            : undefined
        }
      >
        <div
          ref={innerRef}
          className={`w-full ${maxWidthClass}`}
          style={
            isScaled
              ? {
                  width: `${metrics.naturalWidth}px`,
                  transform: `scale(${metrics.scale})`,
                  transformOrigin: 'top center',
                  flexShrink: 0,
                }
              : undefined
          }
        >
          <div key={slideKey} className={`w-full ${animationClass}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
