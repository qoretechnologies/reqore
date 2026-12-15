// Copyright 2026 Qore Technologies, s.r.o.

/*
 * What a rounded container draws at its top-left corner starts clear of the corner: at least the
 * corner's radius in from the container's outer edge, or, where the container's top padding sets
 * it well below the edge (a card's), inside the curve by at least a step, or a quarter of the
 * corner where that is more.
 *
 * Seen in a dashboard, where a panel's label sat too close to its rounded corner: a 14px
 * `theme.panel.radius` on a `small` panel put its title 7px in, under the curve, because a title
 * bar was padded by its size's step and never by the corner.
 */

import { expect } from 'storybook/test';
import { CORNER_CLEARANCE_SHARE } from '../../constants/sizes';

/**
 * A rounded container, and where in it the label it draws at its corner lives. `setDown`: its top
 * padding is several steps, so its label only has to keep inside the curve (`clearCorner`'s
 * `setDown`); the others' labels sit near the top edge and clear the whole radius.
 */
const CONTAINERS = [
  { container: '.reqore-panel', label: '.reqore-panel-title-header', setDown: false },
  { container: '.reqore-accordion', label: '.reqore-accordion-header', setDown: false },
  {
    container: '.reqore-callout',
    label: '.reqore-callout-icon, .reqore-callout-body',
    setDown: true,
  },
  { container: '.reqore-statistic', label: '.reqore-statistic-content', setDown: true },
  {
    container: '.reqore-feature-card',
    label: '.reqore-feature-card-marker, .reqore-feature-card-content',
    setDown: true,
  },
  {
    container: '.reqore-testimonial',
    label: '.reqore-testimonial-quote-icon, .reqore-testimonial-quote',
    setDown: true,
  },
] as const;

/**
 * The least a set-down label keeps inside its corner's curve: the smallest size's step, or a share of the
 * corner (`CORNER_CLEARANCE_SHARE`) where that is more, so it keeps room from a big curve across and down.
 */
const leastInsideTheCurve = (radius: number) => Math.max(3, radius * CORNER_CLEARANCE_SHARE);

const TRANSPARENT = /^(transparent|rgba\(\d+,\s*\d+,\s*\d+,\s*0\))$/;

/**
 * The top-left of what a reader sees in `labels` (a line of text, an icon, an image): the leftmost
 * edge and the topmost, the point of it nearest the corner.
 */
const topLeftOfContent = (labels: HTMLElement[]): { left: number; top: number } => {
  let left = Infinity;
  let top = Infinity;

  for (const label of labels) {
    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of Array.from(range.getClientRects())) {
        if (rect.width > 0) {
          left = Math.min(left, rect.left);
          top = Math.min(top, rect.top);
        }
      }
    }

    for (const drawn of Array.from(label.querySelectorAll('svg, img'))) {
      const rect = drawn.getBoundingClientRect();
      if (rect.width > 0) {
        left = Math.min(left, rect.left);
        top = Math.min(top, rect.top);
      }
    }
  }

  return { left, top };
};

/**
 * Every rounded container under `root` that draws a corner (a surface or an edge) starts what it
 * holds at its top-left at least its corner radius in from its outer edge; a set-down label (a
 * card's) inside the corner's curve by at least a step or a quarter of the corner, or past it. Returns how many were measured,
 * so a story can say how many it expected — a selector that matches nothing would otherwise pass
 * by measuring nothing.
 */
export const expectLabelsClearTheirCorners = (root: ParentNode = document.body): number => {
  let measured = 0;

  for (const { container, label, setDown } of CONTAINERS) {
    for (const box of Array.from(root.querySelectorAll<HTMLElement>(container))) {
      const rect = box.getBoundingClientRect();
      if (!rect.width) continue;

      const style = getComputedStyle(box);
      const radius = parseFloat(style.borderTopLeftRadius) || 0;
      const drawn =
        parseFloat(style.borderTopWidth) > 0 || !TRANSPARENT.test(style.backgroundColor);
      if (!radius || !drawn) continue;

      // Its own label, not one of a container nested in it.
      const labels = Array.from(box.querySelectorAll<HTMLElement>(label)).filter(
        (el) => el.closest(container) === box
      );
      const { left, top } = topLeftOfContent(labels);
      if (!Number.isFinite(left)) continue;

      const inset = left - rect.left;
      const down = top - rect.top;
      const name = (labels[0]?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
      measured += 1;

      if (!setDown) {
        expect(
          inset,
          `${container} "${name}" starts ${inset.toFixed(1)}px in, inside its ${radius}px corner`
        ).toBeGreaterThanOrEqual(radius - 0.5);
        continue;
      }

      // past the corner's square it is clear; inside it, its top-left keeps its clearance inside the curve
      const fromCentre =
        inset >= radius || down >= radius ? 0 : Math.hypot(radius - inset, radius - down);
      expect(
        fromCentre,
        `${container} "${name}" starts ${inset.toFixed(1)}px in and ${down.toFixed(1)}px down, ` +
          `${(radius - fromCentre).toFixed(1)}px inside its ${radius}px corner's curve`
      ).toBeLessThanOrEqual(radius - leastInsideTheCurve(radius) + 0.5);
    }
  }

  return measured;
};

/** Within half a pixel: a box's edge lands on a subpixel where its column does. */
const EDGE_TOLERANCE = 0.5;

/** The left edge of `element`'s box, or NaN when there is none. */
const leftOfBox = (element: Element | undefined | null): number =>
  element ? element.getBoundingClientRect().left : NaN;

/**
 * A padded panel has one left edge: its title, the first block of its content and its first
 * bottom action start the same distance in, however far the title had to move to clear the
 * corner. Measured on the boxes, not the glyphs: a bold heading and a paragraph place their first
 * glyph up to a pixel apart from the same edge, while the misalignment this guards against is the
 * size's padding against the corner's — 4px and more. Checks every `.reqore-panel` matching
 * `selector` under `root`, and returns how many it checked.
 */
export const expectPanelsShareOneLeftEdge = (
  selector: string,
  root: ParentNode = document.body
): number => {
  let measured = 0;

  for (const panel of Array.from(root.querySelectorAll<HTMLElement>(selector))) {
    const own = (part: string) =>
      Array.from(panel.querySelectorAll<HTMLElement>(part)).filter(
        (el) => el.closest('.reqore-panel') === panel
      );
    const header = own('.reqore-panel-title-header')[0];
    const title = leftOfBox(header);
    const content = leftOfBox(own('.reqore-panel-content')[0]?.firstElementChild);
    const action = own('.reqore-panel-bottom-actions .reqore-button')[0];
    const name = (header?.textContent ?? '').trim().slice(0, 40);

    expect(Number.isFinite(title), `"${name}" has a title to measure`).toBe(true);
    expect(Number.isFinite(content), `"${name}" has content to measure`).toBe(true);
    expect(
      Math.abs(content - title),
      `"${name}": its content starts ${(content - title).toFixed(1)}px from its title`
    ).toBeLessThanOrEqual(EDGE_TOLERANCE);

    if (action) {
      const left = leftOfBox(action);
      expect(
        Math.abs(left - title),
        `"${name}": its bottom action starts ${(left - title).toFixed(1)}px from its title`
      ).toBeLessThanOrEqual(EDGE_TOLERANCE);
    }

    measured += 1;
  }

  return measured;
};
