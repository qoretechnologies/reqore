// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import { getContrast } from 'polished';
import { ReqoreButton, ReqoreContent, ReqoreLayoutContent, ReqoreTag, ReqoreUIProvider } from '../src';
import {
  changeLightness,
  getColorOver,
  getReadableColorFrom,
} from '../src/helpers/colors';

/** A translucent colour is read as it is drawn, over what shows through it. */
describe('a readable colour for a translucent fill', () => {
  it('mixes the fill with the surface under it', () => {
    // the muted intent, a third of dark grey, over white: a light grey
    expect(getColorOver('#44444450', '#ffffff')).toBe('#c4c4c4');
    // an opaque colour is itself
    expect(getColorOver('#2d2d33', '#ffffff')).toBe('#2d2d33');
  });

  it('leaves a colour it cannot read as it is, and still picks words for it', () => {
    expect(getColorOver('rgb(10, 20, 30)', '#ffffff')).toBe('rgb(10, 20, 30)');
    expect(getColorOver('#44444450', 'rgb(255, 255, 255)')).toBe('#44444450');
    // a name, which a host may hand on through its own colour
    expect(getColorOver('red' as never, '#ffffff')).toBe('red');
    expect(() =>
      getReadableColorFrom('rgb(10, 20, 30)' as never, true, undefined, undefined, '#ffffff')
    ).not.toThrow();
  });

  it('picks words that read on the fill as drawn', () => {
    const drawn = getColorOver('#44444450', '#ffffff');
    const words = getReadableColorFrom('#44444450', true, undefined, undefined, '#ffffff');

    expect(getContrast(words, drawn)).toBeGreaterThanOrEqual(4.5);
  });

  it('draws a muted button on a light surface with dark words', () => {
    render(
      <ReqoreUIProvider theme={{ main: '#ffffff' }}>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreButton intent='muted'>Cancel</ReqoreButton>
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const button = document.querySelector<HTMLElement>('.reqore-button')!;
    const words = getComputedStyle(button).color;
    const drawn = getColorOver('#44444450', '#ffffff');

    expect(words).toBeTruthy();
    expect(getContrast(words, drawn)).toBeGreaterThanOrEqual(4.5);
  });

  it('draws a muted tag on a light surface with dark words', () => {
    render(
      <ReqoreUIProvider theme={{ main: '#ffffff' }}>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreTag intent='muted' label='Draft' />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const tag = document.querySelector<HTMLElement>('.reqore-tag')!;
    const words = getComputedStyle(tag).color;

    expect(words).toBeTruthy();
    expect(getContrast(words, getColorOver('#44444450', '#ffffff'))).toBeGreaterThanOrEqual(4.5);
  });

  it('draws an active muted button on a dark surface with light words', () => {
    render(
      <ReqoreUIProvider theme={{ main: '#333333' }}>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreButton intent='muted' active>
              Active
            </ReqoreButton>
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const button = document.querySelector<HTMLElement>('.reqore-button')!;
    const drawn = getColorOver(changeLightness('#44444450', 0.1), '#333333');

    expect(getContrast(getComputedStyle(button).color, drawn)).toBeGreaterThanOrEqual(4.5);
  });
});

