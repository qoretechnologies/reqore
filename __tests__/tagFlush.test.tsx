import { cleanup, render } from '@testing-library/react';
import { ReqoreContent, ReqoreLayoutContent, ReqoreTag, ReqoreUIProvider } from '../src';
import { IReqoreTagProps } from '../src/components/Tag';
import { TAG_HORIZONTAL_PADDING_FROM_SIZE } from '../src/constants/sizes';

const renderTag = (props: IReqoreTagProps) => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const tag = document.querySelector<HTMLElement>('.reqore-tag')!;
  return {
    tag,
    style: window.getComputedStyle(tag),
    // the label's own box: the part that holds the words, inset at its sides unless flush
    label: window.getComputedStyle(tag.querySelector('.reqore-tag-content > *')!),
    key: tag.querySelector<HTMLElement>('.reqore-tag-key-content'),
  };
};

const DOT = { icon: 'CircleFill', size: '8px' } as const;

/** A length in px, whether the style wrote 0 or 0px. */
const px = (value: string) => parseFloat(value) || 0;

describe('a flush text tag', () => {
  afterEach(() => cleanup());

  test('is its words: no inset at its sides, no tag height or least width, the line height around it', () => {
    const { tag, style, label } = renderTag({ label: 'Healthy', appearance: 'text', flush: true });
    expect(px(label.paddingLeft)).toBe(0);
    expect(px(label.paddingRight)).toBe(0);
    expect(px(label.paddingTop)).toBe(0);
    expect(px(label.paddingBottom)).toBe(0);
    expect(style.height).toBe('auto');
    expect(px(style.minHeight)).toBe(0);
    expect(px(style.minWidth)).toBe(0);
    // the line height of the words around it, not the tag's own 1.1
    expect(style.lineHeight).toBe(window.getComputedStyle(tag.parentElement!).lineHeight);
  });

  test("starts with its icon, which keeps the tag's own gap to the label, and leftIconProps sizes the icon", () => {
    const { tag, label, key } = renderTag({
      label: 'Healthy',
      appearance: 'text',
      flush: true,
      intent: 'success',
      leftIconProps: DOT,
    });
    expect(px(window.getComputedStyle(key!).paddingLeft)).toBe(0);
    // the tag's own gap between an icon and its label (6px at the normal size)
    expect(label.paddingLeft).toBe(`${TAG_HORIZONTAL_PADDING_FROM_SIZE.normal}px`);
    expect(TAG_HORIZONTAL_PADDING_FROM_SIZE.normal).toBe(6);
    const icon = tag.querySelector<HTMLElement>('.reqore-tag-key-content .reqore-icon')!;
    expect(window.getComputedStyle(icon).width).toBe('8px');
  });

  test('a text tag without flush keeps its inset, as before', () => {
    const { style, label } = renderTag({ label: 'Healthy', appearance: 'text' });
    const inset = `${TAG_HORIZONTAL_PADDING_FROM_SIZE.normal}px`;
    expect(label.paddingLeft).toBe(inset);
    expect(label.paddingRight).toBe(inset);
    expect(style.height).not.toBe('auto');
  });

  test('a solid or a soft tag ignores flush: its fill needs the inset', () => {
    for (const appearance of ['solid', 'soft'] as const) {
      const { style, label } = renderTag({ label: 'Healthy', appearance, flush: true });
      expect(label.paddingLeft).toBe(`${TAG_HORIZONTAL_PADDING_FROM_SIZE.normal}px`);
      expect(style.height).not.toBe('auto');
      cleanup();
    }
  });
});
