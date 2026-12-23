import { cleanup, render } from '@testing-library/react';
import React, { forwardRef } from 'react';
import {
  ReqoreButton,
  ReqoreCardStack,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';

const draw = (node: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** A router's link, as a host gives one to `as`: an `<a>` of its own making. */
const RouterLink = forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  (props, ref) => <a ref={ref} {...props} />
);

const styleOf = (selector: string) => getComputedStyle(document.querySelector(selector)!);

describe("a button's words", () => {
  afterEach(() => cleanup());

  test('are never underlined by a link style, whatever element the button is drawn as', () => {
    draw(
      <>
        <ReqoreButton className='plain'>Save</ReqoreButton>
        <ReqoreButton className='link' href='#orders'>
          Orders
        </ReqoreButton>
        <ReqoreButton className='routed' as={RouterLink} href='#invoices'>
          Invoices
        </ReqoreButton>
      </>
    );

    expect(document.querySelector('.routed')!.tagName).toBe('A');
    for (const selector of ['.plain', '.link', '.routed']) {
      expect(styleOf(selector).textDecoration).toBe('none');
    }
  });

  test("are underlined or struck through where the button's effect asks, a link's too", () => {
    // inside the layout, which resets every link's line: the effect's is drawn over it
    draw(
      <>
        <ReqoreButton className='underlined' href='#orders' effect={{ underline: true }}>
          Orders
        </ReqoreButton>
        <ReqoreButton className='struck' as={RouterLink} effect={{ lineThrough: true }}>
          Invoices
        </ReqoreButton>
      </>
    );

    expect(styleOf('.underlined').textDecoration).toBe('underline');
    expect(styleOf('.struck').textDecoration).toContain('line-through');
  });
});

describe("a button's theme", () => {
  afterEach(() => cleanup());

  // a card stack hands its theme down to what its cards hold, as a theme around them does
  test("is the one around it, or the app's with inheritCustomTheme={false}", () => {
    draw(
      <>
        <ReqoreButton className='outside'>Outside</ReqoreButton>
        <ReqoreCardStack itemNames={['Billing']} customTheme={{ main: '#6b2a8a' }}>
          <div>
            <ReqoreButton className='inherits'>Inherits</ReqoreButton>
            <ReqoreButton className='apart' inheritCustomTheme={false}>
              Apart
            </ReqoreButton>
          </div>
        </ReqoreCardStack>
      </>
    );

    const outside = styleOf('.outside').backgroundColor;
    expect(outside).not.toBe('');
    expect(styleOf('.inherits').backgroundColor).not.toBe(outside);
    expect(styleOf('.apart').backgroundColor).toBe(outside);
    // read by the button, never written onto its element
    expect(document.querySelector('.apart')!.hasAttribute('inheritcustomtheme')).toBe(false);
  });
});
