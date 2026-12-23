import { expect, waitFor } from 'storybook/test';
import { StyledEffect } from '../../components/Effect';

/** A status as a small dot with a soft glow, in the line of its words. */
export const GlowingDot = ({ intent }: { intent: 'danger' | 'warning' | 'success' }) => (
  <StyledEffect
    as='span'
    className='glowing-dot'
    style={{
      display: 'inline-block',
      width: 8,
      height: 8,
      marginRight: 8,
      borderRadius: 4,
      backgroundColor: 'currentColor',
    }}
    effect={{ color: intent, glow: { color: intent, blur: 8, size: 1, opacity: 0.6 } }}
  />
);

/**
 * Each dot's glow has its room (9px: its blur and its spread) in every box that cuts what it holds,
 * up to the row; words too long still end in an ellipsis; and nothing scrolls sideways.
 */
export const expectGlowsWhole = async (canvasElement: HTMLElement, rowClass: string) => {
  const dots = await waitFor(() => {
    const found = Array.from(canvasElement.querySelectorAll<HTMLElement>('.glowing-dot'));
    expect(found.length).toBeGreaterThan(2);
    return found;
  });

  for (const dot of dots) {
    const box = dot.getBoundingClientRect();
    const row = dot.closest<HTMLElement>(rowClass)!;

    for (let holder = dot.parentElement!; holder !== row; holder = holder.parentElement!) {
      const { overflowX, overflowClipMargin } = getComputedStyle(holder);
      if (overflowX === 'visible') continue;

      const { left, top } = holder.getBoundingClientRect();
      expect(overflowX, 'nothing to scroll').toBe('clip');
      const room = parseFloat(overflowClipMargin);
      expect(box.left - left + room, 'before the dot').toBeGreaterThanOrEqual(9);
      expect(box.top - top + room, 'above the dot').toBeGreaterThanOrEqual(9);
    }
  }

  const long = canvasElement.querySelector<HTMLElement>('.glow-long')!.parentElement!;
  expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
  expect(getComputedStyle(long).textOverflow).toBe('ellipsis');
  const scroller = canvasElement.querySelector<HTMLElement>('.glow-list')!;
  expect(scroller.scrollWidth).toBe(scroller.clientWidth);
};
