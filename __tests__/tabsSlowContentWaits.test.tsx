// Copyright 2026 Qore Technologies, s.r.o.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Suspense, useState } from 'react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreTabs,
  ReqoreTabsContent,
  ReqoreUIProvider,
} from '../src';

/** Something a tab's content waits for: it suspends until `finish` is called. */
const createWait = () => {
  let finished = false;
  let finish = () => {};
  const promise = new Promise<void>((resolve) => {
    finish = () => {
      finished = true;
      resolve();
    };
  });

  return {
    finish: () => finish(),
    read: () => {
      if (!finished) {
        throw promise;
      }
    },
  };
};

const SlowContent = ({ wait }: { wait: ReturnType<typeof createWait> }) => {
  wait.read();

  return <p>The slow tab's words</p>;
};

const TABS = [
  { label: 'Quick', id: 'quick' },
  { label: 'Slow', id: 'slow' },
];

const SlowTabs = ({
  wait,
  controlled,
  useReactTransition,
}: {
  wait: ReturnType<typeof createWait>;
  controlled?: boolean;
  useReactTransition?: boolean;
}) => {
  const [tab, setTab] = useState<string | number>('quick');

  return (
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <Suspense fallback={<p>Nothing yet</p>}>
            <ReqoreTabs
              tabs={TABS}
              activeTab={controlled ? tab : undefined}
              onTabChange={controlled ? setTab : undefined}
              useReactTransition={useReactTransition}
            >
              <ReqoreTabsContent tabId='quick'>
                <p>The quick tab's words</p>
              </ReqoreTabsContent>
              <ReqoreTabsContent tabId='slow'>
                <SlowContent wait={wait} />
              </ReqoreTabsContent>
            </ReqoreTabs>
          </Suspense>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
};

const activeTabName = () =>
  document.querySelector('.reqore-tabs-list-item-active')?.textContent?.trim();

/** The tab in the row by its name (a button draws its label more than once). */
const tabNamed = (name: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('.reqore-tabs-list-item')).find(
    (item) => item.textContent?.includes(name)
  )!;

/** A tab whose content takes a while: only its content waits, never the row. */
describe('a slow tab', () => {
  it.each([
    ['an uncontrolled tab row', false],
    ['a controlled tab row', true],
  ])('is marked open at once in %s, while the content it left waits for it', async (_, controlled) => {
    const wait = createWait();
    render(<SlowTabs wait={wait} controlled={controlled} />);

    await act(async () => {
      fireEvent.click(tabNamed('Slow'));
    });

    // the row moves at once
    expect(activeTabName()).toContain('Slow');

    // the content it left stays, marked as waiting, and no fallback replaces it
    expect(screen.getByText("The quick tab's words")).toBeTruthy();
    expect(screen.queryByText('Nothing yet')).toBeNull();
    expect(
      screen.getByText("The quick tab's words").closest('.reqore-tabs-content')!.getAttribute('aria-busy')
    ).toBe('true');

    await act(async () => {
      wait.finish();
    });

    expect(screen.getByText("The slow tab's words")).toBeTruthy();
    expect(screen.queryByText("The quick tab's words")).toBeNull();
    expect(
      screen.getByText("The slow tab's words").closest('.reqore-tabs-content')!.hasAttribute('aria-busy')
    ).toBe(false);
  });

  it('is drawn when it is ready without useReactTransition, the row moving with it', async () => {
    const wait = createWait();
    render(<SlowTabs wait={wait} useReactTransition={false} />);

    await act(async () => {
      fireEvent.click(tabNamed('Slow'));
    });

    // the switch is not deferred: the nearest fallback shows until the content is ready
    expect(screen.getByText('Nothing yet')).toBeTruthy();

    await act(async () => {
      wait.finish();
    });

    expect(activeTabName()).toContain('Slow');
    expect(screen.getByText("The slow tab's words")).toBeTruthy();
  });
});
