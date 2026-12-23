import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReqoreContent, ReqoreLayoutContent, ReqoreTag, ReqoreUIProvider } from '../src';
import { TAP_AREA_ATTRIBUTE } from '../src/styles';

/**
 * A tag's action takes a finger's area (`tapArea`) as a button does: a compact list's Edit and Remove on a tag
 * are 26px squares, and a finger just beside one missed it on every side. An action with an area carries the
 * mark a box around it reads (`data-reqore-tap-area`), and the prop itself never reaches the page. The remove
 * cross takes one the same way (`removeTapArea`).
 */
const renderTag = () =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag
            label='orders-db'
            actions={[
              { icon: 'EditLine', tooltip: 'Edit', className: 'with-area', tapArea: true },
              { icon: 'FileCopyLine', tooltip: 'Copy', className: 'with-own-area', tapArea: 56 },
              { icon: 'DeleteBinLine', tooltip: 'Remove', className: 'without-area' },
              { icon: 'ShareLine', tooltip: 'Share', className: 'area-off', tapArea: false },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

describe("a tag's action takes a finger's area", () => {
  it('marks the actions that have one, and only those', () => {
    const { container } = renderTag();
    const marked = (className: string) =>
      container.querySelector(`.reqore-tag-action.${className}`)!.hasAttribute(TAP_AREA_ATTRIBUTE);

    expect(marked('with-area')).toBe(true);
    expect(marked('with-own-area')).toBe(true);
    expect(marked('without-area')).toBe(false);
    expect(marked('area-off')).toBe(false);
  });

  it('keeps the prop off the page', () => {
    const { container } = renderTag();

    for (const action of Array.from(container.querySelectorAll('.reqore-tag-action'))) {
      expect(action.hasAttribute('taparea')).toBe(false);
      expect(action.hasAttribute('tapArea')).toBe(false);
    }
  });
});

const renderRemovable = (removeTapArea?: boolean | number) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag
            label='status: failed'
            onRemoveClick={() => undefined}
            removeTapArea={removeTapArea}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

describe("a tag's remove cross takes a finger's area", () => {
  it('marks the cross when it has one', () => {
    const marked = (removeTapArea?: boolean | number) =>
      renderRemovable(removeTapArea)
        .container.querySelector('.reqore-tag-remove')!
        .hasAttribute(TAP_AREA_ATTRIBUTE);

    expect(marked(true)).toBe(true);
    expect(marked(56)).toBe(true);
    expect(marked()).toBe(false);
    expect(marked(false)).toBe(false);
  });

  it('keeps the prop off the page', () => {
    const { container } = renderRemovable(true);

    for (const element of Array.from(container.querySelectorAll('.reqore-tag, .reqore-tag *'))) {
      expect(element.hasAttribute('removetaparea')).toBe(false);
      expect(element.hasAttribute('removeTapArea')).toBe(false);
    }
  });
});
