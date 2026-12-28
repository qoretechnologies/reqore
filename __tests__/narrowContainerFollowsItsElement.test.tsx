// Copyright 2026 Qore Technologies, s.r.o.
import { act, render } from '@testing-library/react';
import { useNarrowContainer } from '../src/hooks/useNarrowContainer';

/** A ResizeObserver jsdom lacks: it records what it observes and reports a width on demand. */
class FakeResizeObserver {
  static all: FakeResizeObserver[] = [];

  observed = new Set<Element>();

  constructor(private callback: ResizeObserverCallback) {
    FakeResizeObserver.all.push(this);
  }

  observe(element: Element) {
    this.observed.add(element);
  }

  unobserve(element: Element) {
    this.observed.delete(element);
  }

  disconnect() {
    this.observed.clear();
  }

  /** Reports `width` for `element` to every observer still observing it. */
  static resize(element: Element, width: number) {
    for (const observer of FakeResizeObserver.all.filter((one) => one.observed.has(element))) {
      observer.callback(
        [
          {
            target: element,
            contentRect: { width } as DOMRectReadOnly,
            contentBoxSize: [{ inlineSize: width, blockSize: 0 }],
          } as unknown as ResizeObserverEntry,
        ],
        observer as unknown as ResizeObserver
      );
    }
  }

  static watching(element: Element) {
    return FakeResizeObserver.all.some((one) => one.observed.has(element));
  }
}

/** A row drawn only once `shown`, as one drawn behind a loading state is; `which` swaps it. */
const Probe = ({ shown, which = 'first' }: { shown: boolean; which?: string }) => {
  const [ref, isNarrow] = useNarrowContainer<HTMLDivElement>();

  return (
    <>
      <output>{isNarrow ? 'narrow' : 'wide'}</output>
      {shown ? <div key={which} ref={ref} className={`row ${which}`} data-width='300' /> : null}
    </>
  );
};

const said = () => document.querySelector('output')!.textContent;

describe('a narrow container measures the element it is given', () => {
  const clientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
  const resizeObserver = globalThis.ResizeObserver;

  beforeEach(() => {
    FakeResizeObserver.all = [];
    globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver;
    // jsdom lays nothing out: an element is as wide as its data-width says
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get() {
        return Number((this as HTMLElement).dataset.width ?? 0);
      },
    });
  });

  afterEach(() => {
    globalThis.ResizeObserver = resizeObserver;
    if (clientWidth) {
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', clientWidth);
    }
  });

  it('measures an element drawn after the hook, before the browser paints it', () => {
    const { rerender } = render(<Probe shown={false} />);
    expect(said()).toBe('wide');

    rerender(<Probe shown />);
    const row = document.querySelector('.row')!;

    // 300px is under the 480px breakpoint, read as it mounted, not left to the observer
    expect(said()).toBe('narrow');
    expect(FakeResizeObserver.watching(row)).toBe(true);

    act(() => FakeResizeObserver.resize(row, 900));
    expect(said()).toBe('wide');
  });

  it('moves to an element that takes the place of the first', () => {
    const { rerender } = render(<Probe shown />);
    const first = document.querySelector('.first')!;
    expect(said()).toBe('narrow');

    rerender(<Probe shown which='second' />);
    const second = document.querySelector('.second')!;

    expect(FakeResizeObserver.watching(first)).toBe(false);
    expect(FakeResizeObserver.watching(second)).toBe(true);

    act(() => FakeResizeObserver.resize(second, 900));
    expect(said()).toBe('wide');
  });

  it('stops watching an element that is gone', () => {
    const { rerender } = render(<Probe shown />);
    const row = document.querySelector('.row')!;

    rerender(<Probe shown={false} />);

    expect(FakeResizeObserver.watching(row)).toBe(false);
  });
});
