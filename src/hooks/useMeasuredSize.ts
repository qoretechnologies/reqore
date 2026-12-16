import { useCallback, useRef, useState } from 'react';

export interface IMeasuredSize {
  /** The content box's width, as a `ResizeObserver` reports it (the padding left out). */
  width: number;
  /** The content box's height. */
  height: number;
}

const EMPTY_SIZE: IMeasuredSize = { width: 0, height: 0 };

/** The content box of `node` read from layout: its client size less the padding. */
export const readContentBox = (node: HTMLElement): IMeasuredSize => {
  const style = getComputedStyle(node);
  return {
    width: Math.max(
      0,
      node.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0)
    ),
    height: Math.max(
      0,
      node.clientHeight - (parseFloat(style.paddingTop) || 0) - (parseFloat(style.paddingBottom) || 0)
    ),
  };
};

/**
 * Measures an element's content box, with the first answer read before the browser paints.
 *
 * A `ResizeObserver` alone (react-use's `useMeasure`) answers after React has committed, so the
 * first frame is drawn with a size of 0: a table that hides a column below some width
 * (`hideBelowWidth`) painted without every such column and drew them a frame later. Here the
 * element is read from layout when it mounts (in the ref callback, during the commit, so the
 * update is applied before paint), and the observer keeps the size current from there. An
 * update that would hand back the same size is skipped. Where `ResizeObserver` is missing the
 * size is read once, on mount.
 */
export const useMeasuredSize = <T extends HTMLElement = HTMLDivElement>(): [
  (node: T | null) => void,
  IMeasuredSize,
] => {
  const [size, setSize] = useState<IMeasuredSize>(EMPTY_SIZE);
  const observer = useRef<ResizeObserver>();

  const update = useCallback((next: IMeasuredSize) => {
    setSize((last) => (last.width === next.width && last.height === next.height ? last : next));
  }, []);

  const ref = useCallback(
    (node: T | null) => {
      observer.current?.disconnect();
      observer.current = undefined;
      if (!node) return;
      update(readContentBox(node));
      if (typeof ResizeObserver === 'undefined') return;
      observer.current = new ResizeObserver(([entry]) => {
        if (entry) update({ width: entry.contentRect.width, height: entry.contentRect.height });
      });
      observer.current.observe(node);
    },
    [update]
  );

  return [ref, size];
};
