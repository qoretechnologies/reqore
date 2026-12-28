import { render, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { act } from 'react-dom/test-utils';
import {
  ReqoreContent,
  ReqoreControlGroup,
  ReqoreLayoutContent,
  ReqoreUIProvider,
  useReqoreTheme,
} from '../src';
import { IReqoreTheme } from '../src/constants/theme';

// A group draws its children again when its own props change, not whenever the theme is read again: a page holds
// hundreds of groups, and each of them drew all its children twice as the page opened.

test('a control group draws its children once as the app mounts', () => {
  let draws = 0;
  const Child = () => {
    draws += 1;
    return null;
  };

  render(
    <ReqoreUIProvider>
      <ReqoreControlGroup>
        <Child />
      </ReqoreControlGroup>
    </ReqoreUIProvider>
  );

  expect(draws).toBe(1);
});

test('the theme keeps its identity until another is given', () => {
  const themes = new Set<IReqoreTheme>();
  const Reader = () => {
    themes.add(useReqoreTheme());
    return null;
  };
  const light: Partial<IReqoreTheme> = { main: '#ffffff' };
  let give: (theme: Partial<IReqoreTheme>) => void = () => undefined;
  const App = () => {
    const [theme, setTheme] = useState<Partial<IReqoreTheme>>({ main: '#222222' });
    give = setTheme;

    return (
      <ReqoreUIProvider theme={theme}>
        <Reader />
      </ReqoreUIProvider>
    );
  };

  render(<App />);
  expect(themes.size).toBe(1);

  act(() => give(light));
  expect(themes.size).toBe(2);
  expect(Array.from(themes)[1].main).toBe('#ffffff');
});

test('a pinned group follows the theme behind it', async () => {
  const App = ({ behind }: { behind: string }) => (
    <ReqoreUIProvider theme={{ main: behind as IReqoreTheme['main'] }}>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <div style={{ backgroundColor: behind }}>
            <ReqoreControlGroup sticky className='pinned'>
              <span>Filters</span>
            </ReqoreControlGroup>
          </div>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const surface = () =>
    getComputedStyle(document.querySelector('.pinned') as Element).backgroundColor;

  const { rerender } = render(<App behind='#222222' />);
  await waitFor(() => expect(surface()).toBe('rgb(34, 34, 34)'));

  rerender(<App behind='#eeeeee' />);
  await waitFor(() => expect(surface()).toBe('rgb(238, 238, 238)'));
});
