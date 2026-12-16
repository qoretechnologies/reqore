import { act, fireEvent, render } from '@testing-library/react';
import { ReqoreCardStack, ReqorePanel, ReqoreUIProvider } from '../src';
import { IReqoreCardStackProps } from '../src/components/CardStack';

/** The stack's own width, as its ResizeObserver reports it. */
class WidthResizeObserver {
  static width = 360;
  readonly disconnect = vi.fn();
  constructor(readonly callback: ResizeObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, contentRect: { width: WidthResizeObserver.width } } as ResizeObserverEntry],
      this as unknown as ResizeObserver
    );
  }
  unobserve() {}
}

let originalResizeObserver: typeof ResizeObserver;

beforeEach(() => {
  originalResizeObserver = globalThis.ResizeObserver;
  (globalThis as Record<string, unknown>).ResizeObserver = WidthResizeObserver;
  WidthResizeObserver.width = 360;
});

afterEach(() => {
  globalThis.ResizeObserver = originalResizeObserver;
});

const CARDS = ['Read', 'Write', 'Share'];

const renderStack = (props: Partial<IReqoreCardStackProps> = {}) =>
  render(
    <ReqoreUIProvider>
      <ReqoreCardStack itemNames={CARDS} {...props}>
        {CARDS.map((name) => (
          <ReqorePanel key={name} label={name} className='card'>
            {name} card
          </ReqorePanel>
        ))}
        {'text is ignored'}
      </ReqoreCardStack>
    </ReqoreUIProvider>
  );

const stack = () => document.querySelector('.reqore-card-stack') as HTMLElement;
const items = () =>
  Array.from(document.querySelectorAll('.reqore-card-stack-item')) as HTMLElement[];
const front = () => document.querySelector('.reqore-card-stack-item-front') as HTMLElement;

test('A card stack lays out any elements: a stack on a narrow container, the first card in front', () => {
  renderStack();

  expect(stack().getAttribute('data-layout')).toBe('stack');
  expect(stack().getAttribute('role')).toBe('region');
  expect(stack().getAttribute('aria-label')).toBe('Cards');
  expect(items()).toHaveLength(3);
  expect(document.querySelectorAll('.card')).toHaveLength(3);
  expect(front().textContent).toContain('Read card');
  expect(items().filter((item) => item.hasAttribute('inert'))).toHaveLength(2);
});

test('A card stack names its cards from itemNames, not from the cards', () => {
  renderStack({ stackLabel: 'Ways to start' });

  expect(stack().getAttribute('aria-label')).toBe('Ways to start');
  expect(items().map((item) => item.getAttribute('aria-label'))).toEqual([
    'Read, 1 of 3',
    'Write, 2 of 3',
    'Share, 3 of 3',
  ]);
  expect(
    Array.from(document.querySelectorAll('.reqore-card-stack-dot')).map((dot) =>
      dot.getAttribute('aria-label')
    )
  ).toEqual(CARDS);
  expect(document.querySelector('.reqore-card-stack-status')!.textContent).toBe('Read, 1 of 3');
});

test('A card without a name is named by its place, and stackItemLabel says it otherwise', () => {
  renderStack({
    itemNames: [undefined, 'Write'],
    stackItemLabel: (name, index, count) => `${index + 1}/${count}${name ? ` ${name}` : ''}`,
  });

  expect(items().map((item) => item.getAttribute('aria-label'))).toEqual([
    '1/3',
    '2/3 Write',
    '3/3',
  ]);
});

test('A card stack starts on defaultActiveIndex and reports the card brought to the front', () => {
  const onActiveIndexChange = vi.fn();

  renderStack({ defaultActiveIndex: 1, onActiveIndexChange });

  expect(front().textContent).toContain('Write card');

  act(() => {
    fireEvent.click(document.querySelector('.reqore-card-stack-next')!);
  });

  expect(front().textContent).toContain('Share card');
  expect(onActiveIndexChange).toHaveBeenCalledWith(2);
  expect((document.querySelector('.reqore-card-stack-next') as HTMLButtonElement).disabled).toBe(
    true
  );
});

test('A card stack is a row of columns on a wide container, and with mobileLayout="columns"', () => {
  WidthResizeObserver.width = 1100;
  const { unmount } = renderStack();

  expect(stack().getAttribute('data-layout')).toBe('row');
  expect(document.querySelector('.reqore-card-stack-controls')).toBeNull();
  unmount();

  WidthResizeObserver.width = 360;
  renderStack({ mobileLayout: 'columns' });
  expect(stack().getAttribute('data-layout')).toBe('row');
});

test('A card stack names its parts after partClassName', () => {
  renderStack({ partClassName: 'reqore-example' });

  expect(document.querySelector('.reqore-example')).toBeTruthy();
  expect(document.querySelectorAll('.reqore-example-item')).toHaveLength(3);
  expect(document.querySelector('.reqore-card-stack-item')).toBeNull();
});
