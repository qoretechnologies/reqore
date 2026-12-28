import { cleanup, fireEvent, render } from '@testing-library/react';
import { ReactNode } from 'react';
import { vi } from 'vitest';
import {
  ReqoreAccordion,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStackedBar,
  ReqoreUIProvider,
} from '../src';

const draw = (node: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

afterEach(() => cleanup());

describe('pressed from the keyboard', () => {
  test('a segment of a stacked bar, on Enter and on Space, with a click', () => {
    const onClick = vi.fn();
    draw(
      <ReqoreStackedBar
        items={[
          { label: 'Done', value: 3, onClick },
          { label: 'Left', value: 2 },
        ]}
      />
    );
    const [segment, plain] = Array.from(
      document.querySelectorAll<HTMLElement>('.reqore-stacked-bar-segment')
    );

    expect(segment).toHaveAttribute('role', 'button');
    expect(plain).not.toHaveAttribute('role');
    expect(fireEvent.keyDown(segment, { key: 'Enter' })).toBe(false);
    fireEvent.keyDown(segment, { key: ' ' });
    fireEvent.keyDown(segment, { key: 'a' });
    expect(onClick).toHaveBeenCalledTimes(2);
    // A real click: what a click handler reads from the event is there.
    expect(onClick.mock.calls[0][0]?.type).toBe('click');
  });

  test('an accordion header, but not from a control inside its description', () => {
    const onItemToggle = vi.fn();
    draw(
      <ReqoreAccordion
        onItemToggle={onItemToggle}
        items={[
          {
            label: 'Retries',
            description: <button className='inside'>Read the policy</button>,
            content: 'Three, an hour apart.',
          },
        ]}
      />
    );
    const header = document.querySelector<HTMLElement>('.reqore-accordion-header')!;

    fireEvent.keyDown(document.querySelector('.inside')!, { key: 'Enter' });
    fireEvent.keyDown(document.querySelector('.inside')!, { key: ' ' });
    expect(onItemToggle).not.toHaveBeenCalled();
    fireEvent.keyDown(header, { key: 'Enter' });
    expect(onItemToggle).toHaveBeenCalledTimes(1);
    expect(header).toHaveAttribute('aria-expanded', 'true');
  });
});
