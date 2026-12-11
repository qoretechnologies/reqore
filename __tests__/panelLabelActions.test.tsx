// Copyright 2026 Qore Technologies, s.r.o.
import { fireEvent, render } from '@testing-library/react';
import { ReactElement } from 'react';
import { ReqoreContent, ReqoreLayoutContent, ReqorePanel, ReqoreUIProvider } from '../src';

const renderInProvider = (element: ReactElement) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{element}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

// A help `?` explains the panel it heads: it is drawn on the title's line, right after the title,
// not with the panel's own actions at the far end of the bar.
describe("a panel's label actions", () => {
  test('are drawn in the title row, after the title, apart from the bar actions', () => {
    const onHelp = vi.fn();
    const { container } = renderInProvider(
      <ReqorePanel
        label='Business impact'
        labelActions={[{ icon: 'QuestionLine', 'aria-label': 'About this panel', onClick: onHelp }]}
        actions={[{ label: 'Refresh', icon: 'RefreshLine', className: 'bar-action' }]}
      />
    );
    const row = container.querySelector('.reqore-panel-title-label-row')!;
    const help = row.querySelector<HTMLElement>('.reqore-panel-label-action');
    expect(help).not.toBeNull();
    expect(help!.getAttribute('aria-label')).toBe('About this panel');
    // the bar's own action is not in the title row
    expect(row.querySelector('.bar-action')).toBeNull();
    expect(container.querySelector('.bar-action')).not.toBeNull();
    // after the title in the row's order
    const children = Array.from(row.children);
    expect(children.indexOf(help!)).toBeGreaterThan(
      children.findIndex((child) => child.textContent?.includes('Business impact'))
    );
    fireEvent.click(help!);
    expect(onHelp).toHaveBeenCalled();
  });

  test('leave out one that is not shown', () => {
    const { container } = renderInProvider(
      <ReqorePanel label='Panel' labelActions={[{ icon: 'QuestionLine', show: false }]} />
    );
    expect(container.querySelector('.reqore-panel-label-action')).toBeNull();
  });
});
