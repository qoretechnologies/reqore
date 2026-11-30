import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import { ReqoreDrawer, ReqorePanel, ReqoreUIProvider } from '../src';

/**
 * A panel whose title bar would hold only its close button draws no title bar: the close button
 * floats at the start of the content, so the content's first row sits beside it instead of a whole
 * empty row above it.
 */
describe('a panel with nothing in its title bar but the close button', () => {
  it('draws no title bar and puts the close button at the start of the content', () => {
    const onClose = vi.fn();
    render(
      <ReqoreUIProvider>
        <ReqorePanel onClose={onClose} closeTooltip='Hide the form'>
          <div data-testid='first-row'>Simple · Advanced</div>
        </ReqorePanel>
      </ReqoreUIProvider>
    );

    expect(document.querySelector('.reqore-panel-title')).toBeNull();
    const content = document.querySelector('.reqore-panel-content')!;
    const close = content.firstElementChild!;
    expect(close.classList.contains('reqore-panel-close')).toBe(true);
    const button = close.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Hide the form');
    fireEvent.click(button);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the title bar when it has anything else to hold', () => {
    render(
      <ReqoreUIProvider>
        <ReqorePanel onClose={() => {}} label='Filters'>
          Body
        </ReqorePanel>
        <ReqorePanel onClose={() => {}} actions={[{ label: 'Reset' }]}>
          Body
        </ReqorePanel>
        <ReqorePanel onClose={() => {}} collapsible>
          Body
        </ReqorePanel>
      </ReqoreUIProvider>
    );

    expect(document.querySelectorAll('.reqore-panel-title').length).toBe(3);
    expect(document.querySelector('.reqore-panel-close')).toBeNull();
  });

  it('keeps the title bar when the content is a flex box, where a float has no effect', () => {
    render(
      <ReqoreUIProvider>
        <ReqorePanel onClose={() => {}} contentStyle={{ display: 'flex' }}>
          Body
        </ReqorePanel>
      </ReqoreUIProvider>
    );

    expect(document.querySelector('.reqore-panel-title')).not.toBeNull();
    expect(document.querySelector('.reqore-panel-close')).toBeNull();
  });

  it('applies to an untitled drawer too', () => {
    const onClose = vi.fn();
    render(
      <ReqoreUIProvider>
        <ReqoreDrawer isOpen onClose={onClose} hasBackdrop={false} hidable={false}>
          <div>Simple · Advanced · Natural language</div>
        </ReqoreDrawer>
      </ReqoreUIProvider>
    );

    expect(document.querySelector('.reqore-drawer .reqore-panel-title')).toBeNull();
    const button = document.querySelector('.reqore-drawer .reqore-panel-close button')!;
    fireEvent.click(button);
    expect(onClose).toHaveBeenCalled();
  });
});
