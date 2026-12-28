import { render } from '@testing-library/react';
import { getLuminance } from 'polished';
import {
  ReqoreButton,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqoreUIProvider,
} from '../src';
import { IReqorePanelProps } from '../src/components/Panel';

// A muted button is translucent: what it is on shows through. Its words are read against that, a panel's
// gradient included, not against the dark theme the panel is in.

const inApp = (ui: React.ReactNode) => (
  <ReqoreUIProvider>
    <ReqoreLayoutContent>
      <ReqoreContent>{ui}</ReqoreContent>
    </ReqoreLayoutContent>
  </ReqoreUIProvider>
);

const LIGHT: IReqorePanelProps['contentEffect'] = { gradient: { colors: '#cfe8ff' } };
const words = () =>
  getLuminance(getComputedStyle(document.querySelector('.on-it') as Element).color);

test.each([
  ['a light gradient', { contentEffect: LIGHT }, 'dark'],
  ['the dark theme', {}, 'light'],
] as const)('a muted button on %s has words that read on it', (_, panel, tone) => {
  render(
    inApp(
      <ReqorePanel {...panel}>
        <ReqoreButton className='on-it' intent='muted'>
          April
        </ReqoreButton>
      </ReqorePanel>
    )
  );

  if (tone === 'dark') {
    expect(words()).toBeLessThan(0.1);
  } else {
    expect(words()).toBeGreaterThan(0.6);
  }
});

test('a panel with its own surface inside a gradient one is read over that surface', () => {
  render(
    inApp(
      <ReqorePanel contentEffect={LIGHT}>
        <ReqorePanel>
          <ReqoreButton className='on-it' intent='muted'>
            April
          </ReqoreButton>
        </ReqorePanel>
      </ReqorePanel>
    )
  );

  expect(words()).toBeGreaterThan(0.6);
});

test('a see-through panel inside a gradient one passes the gradient on', () => {
  render(
    inApp(
      <ReqorePanel contentEffect={LIGHT}>
        <ReqorePanel opacity={0} flat>
          <ReqoreButton className='on-it' intent='muted'>
            April
          </ReqoreButton>
        </ReqorePanel>
      </ReqorePanel>
    )
  );

  expect(words()).toBeLessThan(0.1);
});
