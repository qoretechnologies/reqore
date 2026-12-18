import { cleanup, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import {
  IReqoreStatisticProps,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStatistic,
  ReqoreUIProvider,
} from '../src';
import { isPressKey, pressOnEnterOrSpace } from '../src/helpers/press';

const draw = (props: Partial<IReqoreStatisticProps>) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreStatistic value='1,402,331' {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const part = (name: string) => document.querySelector<HTMLElement>(`.reqore-statistic-${name}`)!;
const tile = () => document.querySelector<HTMLElement>('.reqore-statistic')!;

afterEach(() => cleanup());

describe('a statistic figure', () => {
  test('is one line, its prefix and its suffix with it', () => {
    draw({ prefix: '€', suffix: 'per day' });
    ['value', 'prefix', 'suffix'].forEach((name) => {
      expect(getComputedStyle(part(name)).whiteSpace).toBe('nowrap');
      expect(getComputedStyle(part(name)).overflowWrap).toBe('normal');
    });
    // too narrow, the number is cut, never its unit
    expect(getComputedStyle(part('value')).textOverflow).toBe('ellipsis');
    expect(getComputedStyle(part('suffix')).flexShrink).toBe('0');
    expect(getComputedStyle(part('prefix')).flexShrink).toBe('0');
  });

  test('takes a prefix and a suffix effect over their defaults', () => {
    draw({
      prefix: '€',
      suffix: '%',
      prefixEffect: { color: '#ff0000' },
      suffixEffect: { textSize: '13px', opacity: 1 },
    });
    expect(getComputedStyle(part('prefix')).color).toBe('rgb(255, 0, 0)');
    // the prefix keeps its quiet default where its effect says nothing
    expect(getComputedStyle(part('prefix')).opacity).toBe('0.6');
    expect(getComputedStyle(part('suffix')).fontSize).toBe('13px');
    expect(getComputedStyle(part('suffix')).opacity).toBe('1');
  });
});

describe('a statistic that is clicked', () => {
  test('is a button in the tab order, pressed by Enter and Space', () => {
    const onClick = vi.fn();
    draw({ onClick });
    expect(tile().getAttribute('role')).toBe('button');
    expect(tile().tabIndex).toBe(0);

    fireEvent.keyDown(tile(), { key: 'Enter' });
    fireEvent.keyDown(tile(), { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);
    // a real click: the handler gets a mouse event
    expect(onClick.mock.calls[0][0].type).toBe('click');

    fireEvent.keyDown(tile(), { key: 'a' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  test('disabled, it is out of the tab order and ignores the keys', () => {
    const onClick = vi.fn();
    draw({ onClick, disabled: true });
    expect(tile().hasAttribute('tabindex')).toBe(false);
    expect(tile().getAttribute('aria-disabled')).toBe('true');
    fireEvent.keyDown(tile(), { key: 'Enter' });
    expect(onClick).not.toHaveBeenCalled();
  });

  test('keeps the role, the tab index and the key handler a host gives it', () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    draw({ onClick, role: 'link', tabIndex: -1, onKeyDown });
    expect(tile().getAttribute('role')).toBe('link');
    expect(tile().tabIndex).toBe(-1);
    fireEvent.keyDown(tile(), { key: 'Enter' });
    // the host's handler ran and took the key
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('a statistic that is not clicked is no button', () => {
    draw({});
    expect(tile().hasAttribute('role')).toBe(false);
    expect(tile().hasAttribute('tabindex')).toBe(false);
  });
});

describe('pressOnEnterOrSpace', () => {
  test('knows the keys that press a button', () => {
    expect(isPressKey({ key: 'Enter' })).toBe(true);
    expect(isPressKey({ key: ' ' })).toBe(true);
    expect(isPressKey({ key: 'Tab' })).toBe(false);
  });

  test('leaves a key pressed in a control inside the element to that control', () => {
    const onClick = vi.fn();
    render(
      <div role='button' tabIndex={0} onClick={onClick} onKeyDown={pressOnEnterOrSpace}>
        <input className='inside' />
      </div>
    );
    fireEvent.keyDown(document.querySelector('.inside')!, { key: 'Enter' });
    fireEvent.keyDown(document.querySelector('.inside')!, { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.keyDown(document.querySelector('[role="button"]')!, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
