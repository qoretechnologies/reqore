import { cleanup, fireEvent, render } from '@testing-library/react';
import {
  PANEL_TITLE_GAP_VAR,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqoreUIProvider,
} from '../src';
import { IReqorePanelProps } from '../src/components/Panel';
import { PADDING_FROM_SIZE } from '../src/constants/sizes';

const renderPanel = (props: Partial<IReqorePanelProps> = {}) => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqorePanel
            label='Recent runs'
            bottomActions={[{ label: 'Open all', position: 'right' }]}
            {...props}
          >
            <p>Three runs today.</p>
          </ReqorePanel>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const panel = document.querySelector<HTMLElement>('.reqore-panel')!;
  return {
    panel,
    title: panel.querySelector<HTMLElement>('.reqore-panel-title')!,
    card: panel.querySelector<HTMLElement>('.reqore-panel-card'),
  };
};

// a colour the browser draws nothing of
const isClear = (colour: string) => colour === 'transparent' || /rgba\(.+,\s*0\)$/.test(colour);

describe("a panel whose title sits above its card (titlePosition='above')", () => {
  afterEach(() => cleanup());

  test('draws its title on the page and its surface round its content and bottom actions', () => {
    const { panel, title, card } = renderPanel({ titlePosition: 'above', flat: false });
    expect(panel.getAttribute('data-title-position')).toBe('above');
    expect(card).not.toBeNull();
    // the title is the panel's, outside the card; the content and the bottom actions are in it
    expect(title.parentElement).toBe(panel);
    expect(card!.querySelector('.reqore-panel-content')).not.toBeNull();
    expect(card!.querySelector('.reqore-panel-bottom-actions')).not.toBeNull();
    // the surface is the card's: the panel draws no fill, border or corner
    const panelStyle = window.getComputedStyle(panel);
    expect(isClear(panelStyle.backgroundColor)).toBe(true);
    expect(['', 'none']).toContain(panelStyle.borderTopStyle);
    const cardStyle = window.getComputedStyle(card!);
    expect(isClear(cardStyle.backgroundColor)).toBe(false);
    expect(cardStyle.border).toMatch(/^1px solid/);
    expect(parseFloat(cardStyle.borderRadius)).toBeGreaterThan(0);
  });

  test('its title is words on the page: no fill, no inset at its sides, nothing above or below it', () => {
    const { title } = renderPanel({ titlePosition: 'above' });
    const style = window.getComputedStyle(title);
    expect(isClear(style.backgroundColor)).toBe(true);
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(parseFloat(style[`padding${side}`]) || 0).toBe(0);
    }
  });

  test("the gap under the title is the size's padding, or what an ancestor sets", () => {
    const { card } = renderPanel({ titlePosition: 'above' });
    // written with a space after the comma (the styles are stored without)
    expect(window.getComputedStyle(card!).marginTop.replace(/,\s*/g, ', ')).toBe(
      `var(${PANEL_TITLE_GAP_VAR}, ${PADDING_FROM_SIZE.normal}px)`
    );
    expect(PANEL_TITLE_GAP_VAR).toBe('--reqore-panel-title-gap');
  });

  test('collapsed, the card goes and the title stays', () => {
    const { panel, title } = renderPanel({
      titlePosition: 'above',
      collapsible: true,
      collapseButtonProps: { className: 'fold' },
    });
    fireEvent.click(panel.querySelector('.fold')!);
    expect(title.isConnected).toBe(true);
    const card = panel.querySelector<HTMLElement>('.reqore-panel-card')!;
    expect(window.getComputedStyle(card).display).toBe('none');
    expect(card.querySelector('.reqore-panel-content')).toBeNull();
  });

  test('without a title bar, or by default, it is the panel it always was', () => {
    for (const props of [{ titlePosition: 'above', label: undefined }, {}] as const) {
      const { panel, card } = renderPanel(props as Partial<IReqorePanelProps>);
      expect(card).toBeNull();
      expect(panel.hasAttribute('data-title-position')).toBe(false);
      expect(isClear(window.getComputedStyle(panel).backgroundColor)).toBe(false);
      expect(panel.querySelector('.reqore-panel-content')!.parentElement).toBe(panel);
      cleanup();
    }
  });
});
