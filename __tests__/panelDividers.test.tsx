import { cleanup, render } from '@testing-library/react';
import { ReqoreContent, ReqoreLayoutContent, ReqorePanel, ReqoreUIProvider } from '../src';
import { IReqorePanelProps } from '../src/components/Panel';

const renderPanel = (props: Partial<IReqorePanelProps>, children: React.ReactNode) => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqorePanel label='Recent runs' {...props}>
            {children}
          </ReqorePanel>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  return Array.from(document.querySelectorAll<HTMLElement>('.reqore-panel-content-item'));
};

const px = (value: string) => parseFloat(value) || 0;

const ROWS = ['order-sync', 'invoice-export', 'nightly-backup'].map((name) => (
  <div key={name} className='row'>
    {name}
  </div>
));

describe('a panel with dividers', () => {
  afterEach(() => cleanup());

  test('draws a hairline between its children, halfway between them', () => {
    const items = renderPanel({ dividers: true }, ROWS);
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.textContent)).toEqual([
      'order-sync',
      'invoice-export',
      'nightly-backup',
    ]);
    const [first, second, last] = items.map((item) => getComputedStyle(item));
    // no line above the first
    expect(first.borderTopStyle === '' || first.borderTopStyle === 'none').toBe(true);
    for (const after of [second, last]) {
      expect(after.borderTopStyle).toBe('solid');
      expect(after.borderTopWidth).toBe('1px');
      // as far from the line as the content is from the card's edge (8px at normal)
      expect(px(after.paddingTop)).toBe(8);
    }
    expect(px(first.paddingBottom)).toBe(8);
    expect(px(second.paddingBottom)).toBe(8);
    // nothing under the last: the content's own padding ends the card
    expect(px(last.paddingBottom)).toBe(0);
    expect(px(first.paddingTop)).toBe(0);
  });

  test('a child that renders nothing is no row', () => {
    const items = renderPanel(
      { dividers: true },
      <>
        <div>order-sync</div>
      </>
    );
    expect(items).toHaveLength(1);
    cleanup();
    const shown = renderPanel(
      { dividers: true },
      [<div key='a'>order-sync</div>, null, false, <div key='b'>invoice-export</div>]
    );
    expect(shown).toHaveLength(2);
    expect(getComputedStyle(shown[1]).borderTopStyle).toBe('solid');
  });

  test('in an unpadded panel, the lines touch the rows, which keep their own inset', () => {
    const items = renderPanel({ dividers: true, padded: false }, ROWS);
    expect(items).toHaveLength(3);
    for (const item of items) {
      const style = getComputedStyle(item);
      expect(px(style.paddingTop)).toBe(0);
      expect(px(style.paddingBottom)).toBe(0);
    }
    expect(getComputedStyle(items[1]).borderTopStyle).toBe('solid');
  });

  test('the gap follows the panel’s size', () => {
    const items = renderPanel({ dividers: true, size: 'small' }, ROWS);
    expect(px(getComputedStyle(items[1]).paddingTop)).toBe(6);
  });

  test('two panels on one page keep their own gaps', () => {
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqorePanel label='Padded' className='padded' dividers>
              {ROWS}
            </ReqorePanel>
            <ReqorePanel label='Unpadded' className='unpadded' dividers padded={false}>
              {ROWS}
            </ReqorePanel>
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );
    const second = (panel: string) =>
      getComputedStyle(document.querySelectorAll(`.${panel} .reqore-panel-content-item`)[1]);
    expect(px(second('padded').paddingTop)).toBe(8);
    expect(px(second('unpadded').paddingTop)).toBe(0);
  });

  test('without dividers, the children are the content’s own, as before', () => {
    renderPanel({}, ROWS);
    expect(document.querySelector('.reqore-panel-content-item')).toBeNull();
    const content = document.querySelector('.reqore-panel-content')!;
    expect(content.querySelectorAll(':scope > .row')).toHaveLength(3);
  });
});
