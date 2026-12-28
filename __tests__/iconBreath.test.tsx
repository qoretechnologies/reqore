// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import { ReqoreContent, ReqoreIcon, ReqoreLayoutContent, ReqoreUIProvider } from '../src';

/** Every rule of the page's style sheets, with the media query each sits under. */
const allRules = (): { media?: string; rule: CSSRule }[] =>
  Array.from(document.styleSheets).flatMap((sheet) =>
    Array.from(sheet.cssRules).flatMap((rule) =>
      rule instanceof CSSMediaRule
        ? Array.from(rule.cssRules).map((inner) => ({ media: rule.conditionText, rule: inner }))
        : [{ rule }]
    )
  );

/** The style rules that reach `element` through one of its own classes. */
const rulesOf = (element: Element) =>
  allRules().filter(
    ({ rule }) =>
      rule instanceof CSSStyleRule &&
      Array.from(element.classList).some((name) =>
        rule.selectorText.split(',').some((selector) => selector.trim() === `.${name}`)
      )
  ) as { media?: string; rule: CSSStyleRule }[];

const renderIcon = (animation?: 'breath' | 'heartbeat') =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreIcon icon='TimeLine' animation={animation} className='probe' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** A slow fade and back, for something waiting: no change of size, and still for reduced motion. */
describe("an icon's breath", () => {
  it('fades to 45% and back over 2.4s, again and again, and never grows', () => {
    renderIcon('breath');
    const icon = document.querySelector('.probe')!;
    const animated = rulesOf(icon).find(({ media, rule }) => !media && rule.style.animation);

    expect(animated?.rule.style.animation).toMatch(/2\.4s ease-in-out infinite/);

    const name = animated!.rule.style.animation.split(' ')[0];
    const frames = allRules()
      .map(({ rule }) => rule)
      .find((rule): rule is CSSKeyframesRule => rule instanceof CSSKeyframesRule && rule.name === name)!;
    const steps = Array.from(frames.cssRules) as CSSKeyframeRule[];

    expect(steps.find((step) => step.keyText === '50%')!.style.opacity).toBe('0.45');
    for (const step of steps) {
      expect(step.style.getPropertyValue('scale')).toBe('');
      expect(step.style.getPropertyValue('transform')).toBe('');
    }
  });

  it('holds still under prefers-reduced-motion', () => {
    renderIcon('breath');
    const icon = document.querySelector('.probe')!;
    const reduced = rulesOf(icon).find(({ media }) => media?.includes('prefers-reduced-motion'));

    expect(reduced?.rule.style.animation).toBe('none');
  });

  it('is drawn only where it is asked for', () => {
    renderIcon();
    const icon = document.querySelector('.probe')!;

    expect(rulesOf(icon).some(({ rule }) => rule.style.animation)).toBe(false);
  });
});
