import { cleanup, render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreContent,
  ReqoreEntityRow,
  ReqoreLayoutContent,
  ReqoreSeverityRow,
  ReqoreTag,
  ReqoreUIProvider,
} from '../src';
import { ROW_TEXT_GLOW_ROOM_PX } from '../src/components/RowText';
import { TAG_HORIZONTAL_PADDING_FROM_SIZE, TEXT_FROM_SIZE } from '../src/constants/sizes';

const renderInApp = (children: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const ROWS = [
  ['ReqoreEntityRow', ReqoreEntityRow, '.reqore-entity-row'],
  ['ReqoreSeverityRow', ReqoreSeverityRow, '.reqore-severity-row'],
] as const;

const textTag = (flush?: boolean) => (
  <ReqoreTag label='Running' appearance='text' intent='success' flush={flush} />
);
const tagInset = () =>
  parseFloat(
    getComputedStyle(document.querySelector('.reqore-tag .reqore-tag-content > *')!).paddingLeft
  ) || 0;

describe.each(ROWS)("a row's text: %s", (_name, Row, root) => {
  afterEach(() => cleanup());

  test('on one line, is cut with room for a glow, and not by the box around it', () => {
    renderInApp(<Row wrap={false} label='Order 982144' description='Failed' />);
    const words = document.querySelector<HTMLElement>(`${root}-description`)!;
    const style = getComputedStyle(words);

    expect(style.overflow).toBe('clip');
    expect(style.textOverflow).toBe('ellipsis');
    expect(style.getPropertyValue('overflow-clip-margin')).toBe(`${ROW_TEXT_GLOW_ROOM_PX}px`);
    expect(getComputedStyle(words.parentElement!).overflow).not.toBe('hidden');
  });

  test('wrapped, is not cut', () => {
    renderInApp(<Row label='Order 982144' description='Failed' />);
    const words = document.querySelector<HTMLElement>(`${root}-description`)!;
    expect(getComputedStyle(words).overflow).not.toBe('clip');
  });

  test.each([
    ['start', `${TEXT_FROM_SIZE.small}px`],
    ['center', '24px'],
  ] as const)('aligned to %s, has its title in a box of %s in 24px text', (verticalAlign, px) => {
    renderInApp(
      <div style={{ fontSize: 24 }}>
        <Row size='small' verticalAlign={verticalAlign} label='Order 982144' />
      </div>
    );
    const label = document.querySelector<HTMLElement>(`${root}-label > *`)!;
    expect(getComputedStyle(label).fontSize).toBe(px);
  });

  test('draws a text tag flush, unless the tag asks for its inset', () => {
    renderInApp(<Row label='Order 982144' description={textTag()} />);
    expect(tagInset()).toBe(0);
    cleanup();
    renderInApp(<Row label='Order 982144' description={textTag(false)} />);
    expect(tagInset()).toBe(TAG_HORIZONTAL_PADDING_FROM_SIZE.normal);
  });

  test('keeps the inset of a solid tag', () => {
    renderInApp(<Row label='Order 982144' description={<ReqoreTag label='Running' />} />);
    expect(tagInset()).toBe(TAG_HORIZONTAL_PADDING_FROM_SIZE.normal);
  });
});
