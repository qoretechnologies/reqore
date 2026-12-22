// Copyright 2026 Qore Technologies, s.r.o.
import { act, render, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreButton,
  ReqoreContent,
  ReqoreControlGroup,
  ReqoreLayoutContent,
  ReqoreUIProvider,
  getSurfaceBehind,
  useReqoreControlGroup,
} from '../src';
import { CONTROL_GROUP_STICKY_Z_INDEX } from '../src/constants/controlGroup';

/**
 * What a control group tells its children (`useReqoreControlGroup`), how it pins (`sticky`), and when it says
 * whether every child shows whole (`onFitChange`).
 */
const inProvider = (children: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** Writes the group it is drawn in on its own element. */
const Probe = ({ name }: { name: string }) => {
  const group = useReqoreControlGroup();
  return <span data-probe={name} data-group={JSON.stringify(group ?? null)} />;
};

const groupOf = (container: HTMLElement, name: string) =>
  JSON.parse(container.querySelector(`[data-probe='${name}']`)!.getAttribute('data-group')!);

/** A component that draws a group of its own, as a launch button kept to its own width does. */
const SelfGrouped = () => {
  const outer = useReqoreControlGroup();
  return (
    <ReqoreControlGroup>
      <span data-probe='self-grouped' data-group={JSON.stringify(outer ?? null)} />
      <Probe name='inside-own' />
    </ReqoreControlGroup>
  );
};

describe('useReqoreControlGroup', () => {
  it('is undefined outside a group', () => {
    const { container } = inProvider(<Probe name='alone' />);
    expect(groupOf(container, 'alone')).toBeNull();
  });

  it("gives a child its group's size, direction, stack and how many children it has, holes not counted", () => {
    const { container } = inProvider(
      <ReqoreControlGroup size='big' vertical>
        <Probe name='child' />
        {false}
        <ReqoreButton>Edit</ReqoreButton>
        {null}
        <ReqoreButton>Delete</ReqoreButton>
      </ReqoreControlGroup>
    );
    expect(groupOf(container, 'child')).toEqual({
      size: 'big',
      vertical: true,
      stack: false,
      childrenCount: 3,
    });
  });

  it("gives a nested group's child that group, with what it takes from the outer one", () => {
    const { container } = inProvider(
      <ReqoreControlGroup stack size='small'>
        <ReqoreButton>Before</ReqoreButton>
        <ReqoreControlGroup>
          <Probe name='nested' />
        </ReqoreControlGroup>
      </ReqoreControlGroup>
    );
    expect(groupOf(container, 'nested')).toEqual({
      size: 'small',
      vertical: false,
      stack: true,
      childrenCount: 1,
    });
  });

  it('reads, in the body of a component that draws its own group, the group it is drawn in', () => {
    const { container } = inProvider(
      <ReqoreControlGroup size='huge'>
        <ReqoreButton>Edit</ReqoreButton>
        <SelfGrouped />
      </ReqoreControlGroup>
    );
    expect(groupOf(container, 'self-grouped')).toMatchObject({ size: 'huge', childrenCount: 2 });
    // what it puts in its own group reads that one
    expect(groupOf(container, 'inside-own')).toMatchObject({ childrenCount: 2, size: 'normal' });
  });
});

describe('ReqoreControlGroup sticky', () => {
  const pinnedIn = (sticky: boolean | number | undefined) =>
    inProvider(
      <div style={{ backgroundColor: 'rgb(10, 20, 30)' }}>
        <div className='scroll-area' style={{ overflowY: 'auto', paddingTop: '12px' }}>
          <ReqoreControlGroup sticky={sticky} className='pinned'>
            <ReqoreButton>Add</ReqoreButton>
          </ReqoreControlGroup>
        </div>
      </div>
    );

  it("pins to the area's top edge, not below its padding, painted with the colour it sits on", () => {
    const { container } = pinnedIn(true);
    const group = container.querySelector<HTMLElement>('.pinned')!;
    const style = getComputedStyle(group);
    expect(style.position).toBe('sticky');
    expect(style.top).toBe('-12px');
    expect(style.zIndex).toBe(String(CONTROL_GROUP_STICKY_Z_INDEX));
    expect(style.backgroundColor).toBe('rgb(10, 20, 30)');
  });

  it('pins a number of px below that edge', () => {
    const { container } = pinnedIn(40);
    expect(getComputedStyle(container.querySelector('.pinned')!).top).toBe('28px');
  });

  it('is not pinned and paints nothing by default', () => {
    const { container } = pinnedIn(undefined);
    const style = getComputedStyle(container.querySelector('.pinned')!);
    expect(style.position).not.toBe('sticky');
    expect(style.backgroundColor).not.toBe('rgb(10, 20, 30)');
  });
});

/* Read from the package's entry, as a host reads it. */
describe('getSurfaceBehind', () => {
  it('lays every translucent background over the first opaque one', () => {
    const outer = document.createElement('div');
    outer.style.backgroundColor = 'rgb(0, 0, 0)';
    const veil = document.createElement('div');
    veil.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
    const clear = document.createElement('div');
    const box = document.createElement('div');
    outer.appendChild(veil);
    veil.appendChild(clear);
    clear.appendChild(box);
    document.body.appendChild(outer);
    expect(getSurfaceBehind(box)).toBe('rgb(128, 128, 128)');
    outer.remove();
  });

  it('is undefined where nothing behind it paints', () => {
    const box = document.createElement('div');
    document.body.appendChild(box);
    expect(getSurfaceBehind(box)).toBeUndefined();
    box.remove();
  });
});

describe('ReqoreControlGroup onFitChange', () => {
  const rect = (left: number, width: number) =>
    ({ left, right: left + width, width, top: 0, bottom: 30, height: 30, x: left, y: 0 }) as DOMRect;

  it('is told once the group is drawn, then only when the answer changes', async () => {
    const onFitChange = vi.fn();
    const { container } = inProvider(
      <ReqoreControlGroup className='bar' onFitChange={onFitChange}>
        <ReqoreButton className='first'>Run</ReqoreButton>
        <ReqoreButton className='second'>Publish to every region</ReqoreButton>
      </ReqoreControlGroup>
    );
    await waitFor(() => expect(onFitChange).toHaveBeenCalledWith(true));
    expect(onFitChange).toHaveBeenCalledTimes(1);

    const bar = container.querySelector<HTMLElement>('.bar')!;
    const second = container.querySelector<HTMLElement>('.second')!;
    bar.getBoundingClientRect = () => rect(0, 200);
    Object.defineProperty(bar, 'offsetWidth', { configurable: true, value: 200 });
    // drawn past the bar's right edge
    second.getBoundingClientRect = () => rect(120, 140);
    act(() => {
      second.appendChild(document.createTextNode(''));
    });
    await waitFor(() => expect(onFitChange).toHaveBeenLastCalledWith(false));
    expect(onFitChange).toHaveBeenCalledTimes(2);

    // the same answer again is not told again
    act(() => {
      second.appendChild(document.createTextNode(''));
    });
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(onFitChange).toHaveBeenCalledTimes(2);

    second.getBoundingClientRect = () => rect(60, 140);
    act(() => {
      second.appendChild(document.createTextNode(''));
    });
    await waitFor(() => expect(onFitChange).toHaveBeenLastCalledWith(true));
    expect(onFitChange).toHaveBeenCalledTimes(3);
  });

  it('is told a label cut by its ellipsis does not fit, and a hidden one does not count', async () => {
    const onFitChange = vi.fn();
    const { container } = inProvider(
      <ReqoreControlGroup onFitChange={onFitChange}>
        <ReqoreButton className='cut'>Publish to every region</ReqoreButton>
      </ReqoreControlGroup>
    );
    await waitFor(() => expect(onFitChange).toHaveBeenCalledWith(true));
    // an animated button draws its label twice, the one waiting for a hover hidden
    const labels = Array.from(
      container.querySelectorAll<HTMLElement>('.cut .reqore-button-text-content')
    );
    const hidden = labels.find((label) => getComputedStyle(label).opacity === '0')!;
    const shown = labels.find((label) => getComputedStyle(label).opacity !== '0')!;
    expect(hidden).toBeTruthy();
    expect(shown).toBeTruthy();
    expect(getComputedStyle(shown).textOverflow).toBe('ellipsis');
    const cut = (label: HTMLElement) => {
      Object.defineProperty(label, 'scrollWidth', { configurable: true, value: 180 });
      Object.defineProperty(label, 'clientWidth', { configurable: true, value: 90 });
      act(() => {
        label.appendChild(document.createTextNode(''));
      });
    };
    cut(hidden);
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(onFitChange).toHaveBeenCalledTimes(1);
    cut(shown);
    await waitFor(() => expect(onFitChange).toHaveBeenLastCalledWith(false));
  });
});
