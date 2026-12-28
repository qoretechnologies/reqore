import { cleanup, render } from '@testing-library/react';
import { ReqoreCallout, ReqoreContent, ReqoreLayoutContent, ReqoreUIProvider } from '../src';
import { IReqoreCalloutProps } from '../src/components/Callout';

afterEach(() => cleanup());

test.each([
  ['its icon alone', {}, true],
  ['an icon with no wash', { closeButtonProps: { transparent: true } }, true],
  ['a bordered button', { closeButtonProps: { flat: false } }, false],
  ['a filled button', { closeButtonProps: { minimal: false } }, false],
  ['words', { closeButtonProps: { label: 'Dismiss' } }, false],
  ['its icon, in a callout with tight padding', { paddingSize: 'micro' }, false],
  ['its icon, in a callout with no padding', { padded: false }, false],
  ['its icon, in a callout padded above and below', { padded: 'vertical' }, false],
] as [string, Partial<IReqoreCalloutProps>, boolean][])(
  'A callout that closes with %s',
  (_name, props, reaches) => {
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <ReqoreCallout label='The export has finished' onClose={() => undefined} {...props} />
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

    const actions = document.querySelector('.reqore-callout-actions')!;
    const marginRight = parseFloat(getComputedStyle(actions).marginRight) || 0;
    // the button's unseen box reaches into the callout's padding (24px), never past it
    expect(marginRight < 0).toBe(reaches);
    expect(marginRight).toBeGreaterThanOrEqual(-24);
  }
);
