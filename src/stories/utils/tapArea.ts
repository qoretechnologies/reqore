// Copyright 2026 Qore Technologies, s.r.o.
import { expect } from 'storybook/test';

type TSide = 'top' | 'bottom' | 'left' | 'right';

/** The point `by` px outside `box`'s `side`, at the middle of that side. */
const pointBeside = (box: DOMRect, side: TSide, by: number) => {
  const middleX = box.left + box.width / 2;
  const middleY = box.top + box.height / 2;

  switch (side) {
    case 'top':
      return { x: middleX, y: box.top - by };
    case 'bottom':
      return { x: middleX, y: box.bottom + by };
    case 'left':
      return { x: box.left - by, y: middleY };
    default:
      return { x: box.right + by, y: middleY };
  }
};

const by = (reach: number) => `${Math.round(reach * 10) / 10}px`;

/** What a finger that lands `by` px outside the control's `side` touches, for a failure's message. */
const hitBeside = (control: HTMLElement, side: TSide, distance: number): string => {
  const { x, y } = pointBeside(control.getBoundingClientRect(), side, distance);
  const hit = document.elementFromPoint(x, y);

  const clips: string[] = [];
  for (let at = control as HTMLElement | null; at; at = at.parentElement) {
    const { overflow, position } = getComputedStyle(at);
    if (overflow !== 'visible') {
      clips.push(`${at.className.toString().split(' ').pop()} (${overflow}, ${position})`);
    }
  }
  const after = getComputedStyle(control, '::after');

  return `touches ${hit?.tagName.toLowerCase()}.${hit?.className.toString().split(' ').pop()} at ${Math.round(x)},${Math.round(y)}; clipped by ${clips.join(' < ') || 'nothing'}; its own position ${getComputedStyle(control).position}, ::after ${after.position} ${after.top}`;
};

/** Whether a finger that lands `by` px outside the control's `side` reaches the control. */
export const tapBesideReaches = (control: HTMLElement, side: TSide, by: number): boolean => {
  const { x, y } = pointBeside(control.getBoundingClientRect(), side, by);
  const hit = document.elementFromPoint(x, y);

  return !!hit && (hit === control || control.contains(hit));
};

/**
 * A control smaller than its tap area (`size` px each way) is reached by a finger that lands just
 * outside its `side`, within the area, and not by one past it. The area reaches past the side by
 * half of what the control lacks of `size`.
 */
export const expectTapAreaBeside = async (control: HTMLElement, side: TSide, size = 44) => {
  const box = control.getBoundingClientRect();
  const across = side === 'top' || side === 'bottom' ? box.height : box.width;
  const reach = (size - across) / 2;

  const what = `${control.className.split(' ').pop()}, ${by(reach)} beside its ${side}`;

  // a control as large as its area has nothing past its edge to reach
  await expect(reach, what).toBeGreaterThanOrEqual(4);
  await expect(tapBesideReaches(control, side, reach - 2), `${what}: ${hitBeside(control, side, reach - 2)}`).toBe(true);
  await expect(tapBesideReaches(control, side, reach + 3), `${what}: ${hitBeside(control, side, reach + 3)}`).toBe(false);
};
