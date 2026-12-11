import { render } from '@testing-library/react';
import React from 'react';
import { vi } from 'vitest';
import {
  ReqoreContent,
  ReqoreDrawer,
  ReqoreLayoutContent,
  ReqoreModal,
  ReqoreUIProvider,
} from '../src';
import {
  DRAWER_MIN_SIZE,
  MODAL_CONTENT_LINE_PX,
  MODAL_MIN_HEIGHT,
  MODAL_MIN_WIDTH,
} from '../src/components/Drawer';

/**
 * A modal resizes from every edge and corner, and the floor on both axes was
 * 40px — so any dialog could be dragged into a sliver that still held its
 * search box, its list and its close button, stacked and unreadable. Reported
 * against a searchable picker at roughly 45px wide.
 *
 * Two separate defects, and both are covered here: the floor itself, and the
 * fact that `minSize` — the documented way to raise it — reached edge drawers
 * only and was dead on every modal.
 */
const inLayout = (node: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** The element `re-resizable` sizes and drags — the floor lives on its style. */
const resizable = (): HTMLElement =>
  document.querySelector('.reqore-drawer-resizable') as HTMLElement;

const floor = () => {
  const el = resizable();
  return { width: el.style.minWidth, height: el.style.minHeight };
};

/** The top padding of the modal's content, as rendered: the line the floor keeps starts below it. */
const contentPadding = () =>
  parseFloat(
    getComputedStyle(resizable().querySelector('.reqore-drawer > .reqore-panel-content') as Element)
      .paddingTop
  ) || 0;

describe('the size a modal cannot be dragged below', () => {
  // jsdom lays nothing out: the content says it holds more than a line, as a modal's content does.
  let contentHeight = 1000;
  let scrollHeight: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    contentHeight = 1000;
    scrollHeight = vi
      .spyOn(Element.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: Element) {
        return this.classList.contains('reqore-panel-content') ? contentHeight : 0;
      });
  });
  afterEach(() => scrollHeight.mockRestore());

  it('keeps its own chrome on screen', () => {
    inLayout(
      <ReqoreModal isOpen label='Select from items' onClose={() => undefined}>
        Contents
      </ReqoreModal>
    );

    // The measured chrome floor, reaching the DOM as a real CSS length. A
    // length re-resizable cannot parse is silently dropped, which is how a
    // floor becomes no floor at all — so the assertion is on the px value, not
    // on the props.
    expect(floor()).toEqual({ width: MODAL_MIN_WIDTH, height: MODAL_MIN_HEIGHT });
    expect(MODAL_MIN_WIDTH).toBe('200px');
    expect(MODAL_MIN_HEIGHT).toBe('80px');
  });

  it('lets a modal that knows its content raise the floor on both axes', () => {
    // The picker knows its list column is 300px and that a
    // row plus the search field need room, so it says so.
    inLayout(
      <ReqoreModal isOpen label='Select from items' minSize='320px' onClose={() => undefined}>
        Contents
      </ReqoreModal>
    );

    expect(floor()).toEqual({ width: '320px', height: '320px' });
  });

  it('lets it raise each axis on its own', () => {
    inLayout(
      <ReqoreModal
        isOpen
        label='Select from items'
        minWidth='320px'
        minHeight='160px'
        onClose={() => undefined}
      >
        Contents
      </ReqoreModal>
    );

    expect(floor()).toEqual({ width: '320px', height: '160px' });
  });

  it('takes the per-axis floor over the shared one', () => {
    inLayout(
      <ReqoreModal
        isOpen
        label='Select from items'
        minSize='320px'
        minHeight='160px'
        onClose={() => undefined}
      >
        Contents
      </ReqoreModal>
    );

    expect(floor()).toEqual({ width: '320px', height: '160px' });
  });

  it('keeps a title bar taller than one row whole, with a line of content under it', () => {
    // At 200px the title takes two lines and the close control goes under it: the bar is 110px,
    // not the 55px of one row, and a flat 80px floor cut the close control off at the bottom edge.
    const barHeight = 110;
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const height = this.classList.contains('reqore-panel-title') ? barHeight : 0;
        return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
      });

    try {
      inLayout(
        <ReqoreModal isOpen label='Drag me as small as you can' onClose={() => undefined}>
          Contents
        </ReqoreModal>
      );

      expect(floor()).toEqual({
        width: MODAL_MIN_WIDTH,
        height: `${barHeight + contentPadding() + MODAL_CONTENT_LINE_PX}px`,
      });
    } finally {
      measure.mockRestore();
    }
  });

  it('keeps the line of content below the content\'s own top padding', () => {
    // The 25px line starts where the text does, under the content's padding: a floor of bar + 25px
    // showed only the top half of the line at 200px.
    const padding = 12;
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const height = this.classList.contains('reqore-panel-title') ? 110 : 0;
        return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
      });
    const realComputedStyle = window.getComputedStyle;
    const computedStyle = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((element: Element, pseudo?: string | null) => {
        const style = realComputedStyle(element, pseudo);
        return element.classList.contains('reqore-panel-content')
          ? (new Proxy(style, {
              get: (target, key) => (key === 'paddingTop' ? `${padding}px` : Reflect.get(target, key)),
            }) as CSSStyleDeclaration)
          : style;
      });

    try {
      inLayout(
        <ReqoreModal isOpen label='Drag me as small as you can' onClose={() => undefined}>
          Contents
        </ReqoreModal>
      );

      expect(floor().height).toBe(`${110 + padding + MODAL_CONTENT_LINE_PX}px`);
    } finally {
      measure.mockRestore();
      computedStyle.mockRestore();
    }
  });

  it('keeps the line of content above the modal\'s bottom actions', () => {
    // The bottom actions sit under the content: a floor without them squeezed the content, and the
    // line it kept was hidden behind the buttons.
    const footerHeight = 50;
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const height = this.classList.contains('reqore-panel-title')
          ? 110
          : this.classList.contains('reqore-panel-bottom-actions')
            ? footerHeight
            : 0;
        return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
      });

    try {
      inLayout(
        <ReqoreModal
          isOpen
          label='Drag me as small as you can'
          onClose={() => undefined}
          bottomActions={[
            { label: 'Cancel', position: 'left' },
            { label: 'Confirm', intent: 'success', position: 'right' },
          ]}
        >
          Contents
        </ReqoreModal>
      );

      expect(document.querySelector('.reqore-drawer > .reqore-panel-bottom-actions')).not.toBeNull();
      expect(floor().height).toBe(
        `${110 + contentPadding() + MODAL_CONTENT_LINE_PX + footerHeight}px`
      );
    } finally {
      measure.mockRestore();
    }
  });

  it('keeps no line for content that needs less, so nothing is left empty under the buttons', () => {
    // A confirmation with its message in the title bar hides its content: a line kept for it was an
    // empty band under Cancel and Confirm.
    contentHeight = 0;
    const footerHeight = 50;
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const height = this.classList.contains('reqore-panel-title')
          ? 130
          : this.classList.contains('reqore-panel-bottom-actions')
            ? footerHeight
            : 0;
        return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
      });

    try {
      inLayout(
        <ReqoreModal
          isOpen
          label='Retry this order?'
          onClose={() => undefined}
          contentStyle={{ display: 'none' }}
          bottomActions={[
            { label: 'Cancel', position: 'left' },
            { label: 'Retry', intent: 'success', position: 'right' },
          ]}
        />
      );

      expect(floor().height).toBe(`${130 + footerHeight}px`);
    } finally {
      measure.mockRestore();
    }
  });

  it('keeps the floor as measured, never a pixel taller than the content it keeps', () => {
    // The browser lays out in 64ths of a pixel: a bar of 130.5px over buttons of 50.25px is a box of
    // 180.75px, and a floor rounded up to 181px drew the confirmation a pixel taller than its content.
    contentHeight = 0;
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const height = this.classList.contains('reqore-panel-title')
          ? 130.5
          : this.classList.contains('reqore-panel-bottom-actions')
            ? 50.25
            : 0;
        return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
      });

    try {
      inLayout(
        <ReqoreModal
          isOpen
          label='Retry this order?'
          onClose={() => undefined}
          contentStyle={{ display: 'none' }}
          bottomActions={[
            { label: 'Cancel', position: 'left' },
            { label: 'Retry', intent: 'success', position: 'right' },
          ]}
        />
      );

      expect(floor().height).toBe('180.75px');
    } finally {
      measure.mockRestore();
    }
  });

  it('measures the title bar in the modal\'s own pixels while the enter spring scales it', () => {
    // Mid-spring the box is drawn at 90%: its 300px is 270px on screen, and the bar's 110px is 99px.
    // A transform ending is no resize, so a floor taken from those screen pixels would stay 9% short.
    const scale = 0.9;
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        if (this.classList.contains('reqore-drawer-resizable')) {
          return { x: 0, y: 100, top: 100, left: 0, right: 0, bottom: 370, width: 0, height: 300 * scale } as DOMRect;
        }
        if (this.classList.contains('reqore-panel-content')) {
          // Under the bar, filling the box to its bottom.
          return { x: 0, y: 199, top: 199, left: 0, right: 0, bottom: 370, width: 0, height: 171 } as DOMRect;
        }
        const height = this.classList.contains('reqore-panel-title') ? 110 * scale : 0;
        return { x: 0, y: 100, top: 100, left: 0, right: 0, bottom: 100 + height, width: 0, height } as DOMRect;
      });
    const offsetHeight = vi
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('reqore-drawer-resizable') ? 300 : 0;
      });

    try {
      inLayout(
        <ReqoreModal isOpen label='Drag me as small as you can' onClose={() => undefined}>
          Contents
        </ReqoreModal>
      );

      expect(floor().height).toBe(`${110 + contentPadding() + MODAL_CONTENT_LINE_PX}px`);
    } finally {
      measure.mockRestore();
      offsetHeight.mockRestore();
    }
  });

  it('leaves a floor the modal declares as it is, whatever its title bar takes', () => {
    const measure = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const height = this.classList.contains('reqore-panel-title') ? 110 : 0;
        return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
      });

    try {
      inLayout(
        <ReqoreModal isOpen label='Select from items' minHeight='100px' onClose={() => undefined}>
          Contents
        </ReqoreModal>
      );

      expect(floor().height).toBe('100px');
    } finally {
      measure.mockRestore();
    }
  });

  it('is still under every modal it is applied to, so nothing is resized by it', () => {
    // The floor leaves this 480px-wide modal and its 55px header at their rendered size.
    inLayout(
      <ReqoreModal isOpen label='Narrow' width='480px' onClose={() => undefined}>
        Contents
      </ReqoreModal>
    );

    expect(resizable().style.width).toBe('480px');
    expect(parseInt(MODAL_MIN_WIDTH, 10)).toBeLessThan(480);
  });
});

describe('an edge drawer keeps the floor it had', () => {
  it('resizes on one axis and floors that one', () => {
    inLayout(
      <ReqoreDrawer isOpen position='right' onClose={() => undefined}>
        Contents
      </ReqoreDrawer>
    );

    // A side drawer is sized across, not down: only the axis it drags has a
    // floor, and it is the long-standing default.
    expect(floor()).toEqual({ width: DRAWER_MIN_SIZE, height: '' });
    expect(DRAWER_MIN_SIZE).toBe('150px');
  });

  it('still takes minSize on the axis it drags', () => {
    inLayout(
      <ReqoreDrawer isOpen position='bottom' minSize='220px' onClose={() => undefined}>
        Contents
      </ReqoreDrawer>
    );

    expect(floor()).toEqual({ width: '', height: '220px' });
  });
});
