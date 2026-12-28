// Copyright 2026 Qore Technologies, s.r.o.

import { RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';

// A toolbar can resize across several frames while fonts load and its siblings acquire data.
const SETTLE_MS = 80;
// Labels and counts change for as long as the page is open: start over past this many.
const MAX_KEPT = 200;

export const useFoldMeasurement = (slotRef: RefObject<HTMLElement>, enabled: boolean) => {
  const segments = useRef(new Map<HTMLElement, string>());
  const measuredSlotWidth = useRef(0);
  const overflowBox = useRef<HTMLElement | null>(null);
  const observer = useRef<ResizeObserver>();
  const [measurement, setMeasurement] = useState<{ slot: number; widths: Record<string, number> }>({
    slot: 0,
    widths: {},
  });

  // Every width is kept by what was drawn (a segment with its label and count), so one that changed
  // while it was folded counts as not measured. A box drawn without a layout is kept as 0.
  // One snapshot of both sides of the fit. Use layout pixels even when an ancestor is scaled,
  // and keep fractional segment widths: rounding each separately costs pixels on a long row.
  const measure = useCallback((onlyIfNarrower = false, resized = false) => {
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
    segments.current.forEach((key, box) => {
      const width = box.getBoundingClientRect().width / scale;
      widths[key] = width || 0;
    });
    setMeasurement((last) => {
      if (
        slotWidth === last.slot &&
        Object.keys(widths).every((key) => last.widths[key] === widths[key])
      ) {
        return last;
      }
      // A box drawn at another width with the same content (a font that loaded, another size): the
      // widths of what is folded are out of date with it, and are measured again. So are the
      // zeros once the slot has a layout.
      const outOfDate =
        (!last.slot && !!slotWidth) ||
        (resized &&
          (Object.keys(last.widths).length > MAX_KEPT ||
            Object.keys(widths).some(
              (key) => last.widths[key] && Math.abs(last.widths[key] - widths[key]) >= 1
            )));
      return { slot: slotWidth, widths: outOfDate ? widths : { ...last.widths, ...widths } };
    });
    return true;
  }, [slotRef]);

  useLayoutEffect(() => {
    if (!enabled || !slotRef.current) return undefined;
    let timer: ReturnType<typeof setTimeout>;
    let frame: number | undefined;
    let overflowResized = false;
    const settle = () => measure(false, true);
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
            if (!measure(!overflowResized, true)) timer = setTimeout(settle, SETTLE_MS);
            overflowResized = false;
          });
        } else {
          timer = setTimeout(settle, SETTLE_MS);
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
