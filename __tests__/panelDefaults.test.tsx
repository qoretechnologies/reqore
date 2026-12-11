import { render } from '@testing-library/react';
import { ReqorePanel, ReqoreUIProvider } from '../src';
import { IReqoreOptions } from '../src/containers/UIProvider';

const LONG =
  'Publishing makes the flow available to everyone in the organisation, who can then preview it and install it into their own instance with one click.';

/** Whether the panel's description is drawn cut to its lines (the clamp hides what overflows). */
const descriptionIsCut = (options: IReqoreOptions | undefined, descriptionMaxLines?: number) => {
  const { container, unmount } = render(
    <ReqoreUIProvider options={options}>
      <ReqorePanel label='Publish' description={LONG} descriptionMaxLines={descriptionMaxLines}>
        Content
      </ReqorePanel>
    </ReqoreUIProvider>
  );
  const description = container.querySelector('.reqore-panel-title-description')!;
  const cut = getComputedStyle(description).overflow === 'hidden';
  unmount();
  return cut;
};

test('A panel cuts its description at two lines unless told otherwise', () => {
  expect(descriptionIsCut(undefined)).toBe(true);
});

test("The app's `options.panel.descriptionMaxLines: 0` shows every description whole", () => {
  expect(descriptionIsCut({ panel: { descriptionMaxLines: 0 } })).toBe(false);
});

test("A panel's own descriptionMaxLines wins over the app's", () => {
  expect(descriptionIsCut({ panel: { descriptionMaxLines: 0 } }, 2)).toBe(true);
  expect(descriptionIsCut({ panel: { descriptionMaxLines: 3 } }, 0)).toBe(false);
});
