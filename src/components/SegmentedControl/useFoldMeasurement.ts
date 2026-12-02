// Copyright 2026 Qore Technologies, s.r.o.

import { RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';

// A toolbar can resize across several frames while fonts load and its siblings acquire data.
const SETTLE_MS = 80;

export const useFoldMeasurement = (slotRef: RefObject<HTMLElement>, enabled: boolean) => {
  const segments = useRef(new Map<HTMLElement, string>());
  const observer = useRef<ResizeObserver>();
  const [measurement, setMeasurement] = useState<{ slot: number; widths: Record<string, number> }>({
    slot: 0,
    widths: {},
  });

  // One snapshot of both sides of the fit. Use layout pixels even when an ancestor is scaled,
  // and keep fractional segment widths: rounding each separately costs pixels on a long row.
  const measure = useCallback(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const rectWidth = slot.getBoundingClientRect().width;
    const scale =
      rectWidth && slot.offsetWidth && Math.abs(rectWidth - slot.offsetWidth) >= 1
        ? rectWidth / slot.offsetWidth
        : 1;
    const slotWidth = rectWidth / scale;
    const widths: Record<string, number> = {};
    segments.current.forEach((key, box) => {
      const width = box.getBoundingClientRect().width / scale;
      if (width) widths[key] = width;
    });
    setMeasurement((last) => {
      if (
        slotWidth === last.slot &&
        Object.keys(widths).every((key) => last.widths[key] === widths[key])
      ) {
        return last;
      }
      return { slot: slotWidth, widths: { ...last.widths, ...widths } };
    });
  }, [slotRef]);

  useLayoutEffect(() => {
    if (!enabled || !slotRef.current) return undefined;
    let timer: ReturnType<typeof setTimeout>;
    if (typeof ResizeObserver !== 'undefined') {
      observer.current = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(measure, SETTLE_MS);
      });
      observer.current.observe(slotRef.current);
    }
    return () => {
      clearTimeout(timer);
      observer.current?.disconnect();
      observer.current = undefined;
      segments.current.clear();
    };
  }, [enabled, slotRef, measure]);

  const observeSegments = useCallback(
    (next: Map<HTMLElement, string>) => {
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
