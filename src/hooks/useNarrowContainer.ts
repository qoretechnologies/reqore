import { useEffect, useLayoutEffect, useState } from 'react';
import { readContentBox } from './useMeasuredSize';

/**
 * Default width below which a row's actions wrap under its label.
 *
 * `ReqoreSeverityRow` overrides this upward: its row carries a severity strip, a
 * leading tag, a label AND a description before the actions, so it is genuinely
 * out of room sooner than a plainer row is.
 *
 * The default matches Reqore's documented mobile threshold rather than being a
 * number invented here. It is deliberately NOT SeverityRow's 640: at 640 an
 * `EntityRow` sitting in a ~600px panel wraps a single "Open" button onto its own
 * line with most of the row still empty, which reads as a bug rather than as
 * responsiveness. Wrapping should mean "there was no room", not "the container
 * was under some number".
 */
export const NARROW_CONTAINER_BREAKPOINT_PX = 480;

/** `ReqoreSeverityRow`'s threshold — see above for why it is higher. */
export const SEVERITY_ROW_NARROW_BREAKPOINT_PX = 640;

/**
 * Measures a container's own inline size and reports whether it is narrower than
 * `breakpoint`.
 *
 * The measurement is of the CONTAINER, not the viewport, which is the whole point:
 * the case this exists for is a narrow drawer / sidebar / split panel sitting on a
 * wide screen, where a media query is looking at the wrong box entirely.
 *
 * Callers stamp the result on the row as a `data-narrow` attribute and let a plain
 * attribute selector rewrite the grid. That is deliberately not a CSS container
 * query: styled-components 5.3.11's stylis 4.0.13 emits `@container` to the DOM but
 * the rule never matches, even with `container-type: inline-size` correctly set and
 * the width under the threshold — confirmed via a CI debug pass. Attribute selectors
 * match everywhere Reqore ships.
 *
 * Degrades to "never narrow" where `ResizeObserver` is unavailable, which keeps the
 * wide layout rather than guessing.
 *
 * The first answer is measured before the browser paints (a layout effect), not left to the
 * observer's first callback: that one arrives after React has committed, so a narrow container
 * was painted once in its WIDE layout and then jumped — a visible flash and a layout shift on
 * every mount at phone width. The observer keeps the answer current from there.
 *
 * The element is followed, not only the one there at mount: the returned ref records each element
 * React gives it (or a caller sets on it, as a combined ref does), and the measurement and the
 * observer move to it. A row drawn after its hook (behind a loading state, or only once there is
 * something to show) was never measured, and kept its wide layout in a narrow container.
 */
export const useNarrowContainer = <T extends HTMLElement = HTMLDivElement>(
  breakpoint: number = NARROW_CONTAINER_BREAKPOINT_PX
): [React.MutableRefObject<T | null>, boolean, boolean] => {
  // The element measured: set through the ref, so an element drawn or swapped later is measured too
  const [node, setNode] = useState<T | null>(null);
  // one ref for the hook's life (a memo may be thrown away; a state's first value is kept)
  const [containerRef] = useState(() => {
    let current: T | null = null;

    return {
      get current() {
        return current;
      },
      set current(next: T | null) {
        if (next !== current) {
          current = next;
          setNode(next);
        }
      },
    } as React.MutableRefObject<T | null>;
  });
  const [isNarrow, setIsNarrow] = useState(false);
  /* Whether the container is a phone's width or narrower (NARROW_CONTAINER_BREAKPOINT_PX, Reqore's phone
     breakpoint), whatever `breakpoint` is: where a lone or stacked control spans its row, on a phone or in a
     container as narrow as one on any screen (Fitts's law). */
  const [isPhoneWidth, setIsPhoneWidth] = useState(false);
  const read = (width: number) => {
    setIsNarrow(width > 0 && width <= breakpoint);
    setIsPhoneWidth(width > 0 && width <= NARROW_CONTAINER_BREAKPOINT_PX);
  };

  useLayoutEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') {
      return;
    }

    // The content box, as the observer reports it: the client width less the padding.
    read(readContentBox(node).width);
  }, [breakpoint, node]);

  useEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // `contentBoxSize` is the modern read; fall back to the entry's
        // boundingClientRect for older browsers that still call the callback but
        // don't populate the newer field.
        const width = Array.isArray(entry.contentBoxSize)
          ? entry.contentBoxSize[0]?.inlineSize ?? entry.contentRect.width
          : entry.contentRect.width;

        read(width);
      }
    });

    observer.observe(node);

    return () => observer.disconnect();
  }, [breakpoint, node]);

  return [containerRef, isNarrow, isPhoneWidth];
};
