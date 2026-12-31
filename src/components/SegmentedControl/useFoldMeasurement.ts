// Copyright 2026 Qore Technologies, s.r.o.

import { RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';

// A toolbar can resize across several frames while fonts load and its siblings acquire data.
const SETTLE_MS = 80;

/** How much of a filling control's spare room a segment takes; 0 while the segments are measured. */
export const SEGMENT_GROW = '--reqore-segment-grow';

export const useFoldMeasurement = (slotRef: RefObject<HTMLElement>, enabled: boolean) => {
  const segments = useRef(new Map<HTMLElement, string>());
  const measuredSlotWidth = useRef(0);
  const overflowBox = useRef<HTMLElement | null>(null);
  const observer = useRef<ResizeObserver>();
  const [measurement, setMeasurement] = useState<{ slot: number; widths: Record<string, number> }>({
    slot: 0,
    widths: {},
  });

  // One snapshot of both sides of the fit. Use layout pixels even when an ancestor is scaled,
  // and keep fractional segment widths: rounding each separately costs pixels on a long row.
  const measure = useCallback((onlyIfNarrower = false) => {
    const slot = slotRef.current;
    if (!slot) return false;
    const rectWidth = slot.getBoundingClientRect().width;
    const scale =
      rectWidth && slot.offsetWidth && Math.abs(rectWidth - slot.offsetWidth) >= 1
        ? rectWidth / slot.offsetWidth
        : 1;
    const slotWidth = rectWidth / scale;
    if (onlyIfNarrower && slotWidth >= measuredSlotWidth.current) return false;
    measuredSlotWidth.current = slotWidth;
    const widths: Record<string, number> = {};
    // A segment that fills its slot is drawn wider than it needs: read each at its own width, or the
    // row would fold on the room it was given.
    slot.style.setProperty(SEGMENT_GROW, '0');
    segments.current.forEach((key, box) => {
      const width = box.getBoundingClientRect().width / scale;
      if (width) widths[key] = width;
    });
    slot.style.removeProperty(SEGMENT_GROW);
    setMeasurement((last) => {
      if (
        slotWidth === last.slot &&
        Object.keys(widths).every((key) => last.widths[key] === widths[key])
      ) {
        return last;
      }
      return { slot: slotWidth, widths: { ...last.widths, ...widths } };
    });
    return true;
  }, [slotRef]);

  useLayoutEffect(() => {
    if (!enabled || !slotRef.current) return undefined;
    let timer: ReturnType<typeof setTimeout>;
    let frame: number | undefined;
    let overflowResized = false;
    if (typeof ResizeObserver !== 'undefined') {
      observer.current = new ResizeObserver((entries) => {
        clearTimeout(timer);
        overflowResized ||= entries.some(({ target }) => target === overflowBox.current);
        if (frame !== undefined) return;
        // A narrower slot or a resized overflow button can clip the current row. Refit next
        // frame outside the observer delivery. Give a widening toolbar time to settle.
        const slotNarrowed = entries.some(
          ({ target, contentRect }) =>
            target === slotRef.current && contentRect.width < measuredSlotWidth.current
        );
        if (overflowResized || slotNarrowed) {
          frame = requestAnimationFrame(() => {
            frame = undefined;
            // The slot can widen again between observation and this frame.
            if (!measure(!overflowResized)) timer = setTimeout(measure, SETTLE_MS);
            overflowResized = false;
          });
        } else {
          timer = setTimeout(measure, SETTLE_MS);
        }
      });
      observer.current.observe(slotRef.current);
    }
    return () => {
      clearTimeout(timer);
      if (frame !== undefined) cancelAnimationFrame(frame);
      observer.current?.disconnect();
      observer.current = undefined;
      overflowBox.current = null;
      segments.current.clear();
    };
  }, [enabled, slotRef, measure]);

  const observeSegments = useCallback(
    (next: Map<HTMLElement, string>, overflow: HTMLElement | null) => {
      overflowBox.current = overflow;
      const previous = segments.current;
      previous.forEach((_, box) => {
        if (!next.has(box)) observer.current?.unobserve(box);
      });
      let needsMeasurement = false;
      next.forEach((key, box) => {
        if (!previous.has(box)) observer.current?.observe(box);
        if (previous.get(box) !== key) needsMeasurement = true;
      });
      segments.current = next;
      // The initial row and newly mounted choices (including More) fit before their first paint.
      // Updating props on existing choices leaves the observer and its settling timer alone.
      if (needsMeasurement) measure();
    },
    [measure]
  );

  return { measurement, observeSegments };
};
