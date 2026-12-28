import { cleanup, fireEvent, render } from '@testing-library/react';
import { ReqoreCallout, ReqoreContent, ReqoreLayoutContent, ReqoreUIProvider } from '../src';
import { IReqoreCalloutProps } from '../src/components/Callout';

const renderCallout = (props: Partial<IReqoreCalloutProps>) => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreCallout icon='InformationLine' {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  return document.querySelector<HTMLElement>('.reqore-callout')!;
};

describe('a callout with actions', () => {
  afterEach(() => cleanup());

  test('draws its actions as buttons on a row under its words, in the words’ column', () => {
    const retry = vi.fn();
    const callout = renderCallout({
      label: 'What to do',
      description: 'Check the connection, then run the export again.',
      actions: [{ label: 'Run again', onClick: retry }, { label: 'Open the connection' }],
    });
    const body = callout.querySelector('.reqore-callout-body')!;
    const row = body.querySelector('.reqore-callout-action-row')!;
    expect(row).not.toBeNull();
    // after the words, in the same column: it starts where they do, not under the icon
    expect(body.lastElementChild).toBe(row);
    expect(row.previousElementSibling!.classList.contains('reqore-callout-description')).toBe(true);
    const buttons = Array.from(row.querySelectorAll<HTMLButtonElement>('.reqore-callout-action'));
    expect(buttons).toHaveLength(2);
    expect(buttons[0].textContent).toContain('Run again');
    expect(buttons[1].textContent).toContain('Open the connection');
    fireEvent.click(buttons[0]);
    expect(retry).toHaveBeenCalledTimes(1);
  });

  test('a press on an action is not a press on the callout', () => {
    const onCallout = vi.fn();
    const onAction = vi.fn();
    const callout = renderCallout({
      label: 'An update is ready',
      onClick: onCallout,
      actions: [{ label: 'Install', onClick: onAction }],
    });
    fireEvent.click(callout.querySelector('.reqore-callout-action')!);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onCallout).not.toHaveBeenCalled();
  });

  test('a disabled callout disables its actions', () => {
    const callout = renderCallout({
      label: 'Read only',
      disabled: true,
      actions: [{ label: 'Edit' }],
    });
    expect(callout.querySelector<HTMLButtonElement>('.reqore-callout-action')!.disabled).toBe(true);
  });

  test('with children only, its words and its actions share one column', () => {
    const callout = renderCallout({
      children: 'The export failed twice tonight.',
      actions: [{ label: 'See the runs' }],
    });
    const body = callout.querySelector('.reqore-callout-body')!;
    expect(body.querySelector('.reqore-callout-content')!.textContent).toBe(
      'The export failed twice tonight.'
    );
    expect(body.querySelector('.reqore-callout-action-row .reqore-callout-action')).not.toBeNull();
  });

  test('any other node goes on the row as it is', () => {
    const callout = renderCallout({
      label: 'What to do',
      actions: <a href='#runs'>See the runs</a>,
    });
    const link = callout.querySelector('.reqore-callout-action-row a')!;
    expect(link.textContent).toBe('See the runs');
    expect(callout.querySelector('.reqore-callout-action')).toBeNull();
  });

  test('without actions, or with none, there is no row', () => {
    for (const actions of [undefined, []]) {
      const callout = renderCallout({ label: 'Saved', children: 'Your changes are saved.', actions });
      expect(callout.querySelector('.reqore-callout-action-row')).toBeNull();
      cleanup();
    }
    // a callout of children alone keeps its one block, with no column around it
    const plain = renderCallout({ children: 'Your changes are saved.' });
    expect(plain.querySelector('.reqore-callout-body')).toBeNull();
  });
});
