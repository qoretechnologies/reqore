// A field's clear button is named, as a control is: a screen reader says what it does, and a test finds it by its
// role and name (an app's tests could not find an expression field's ×, and nothing said it).
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ReqoreInput, ReqoreTextarea, ReqoreUIProvider } from '../src';

const inProvider = (node: React.ReactNode) => render(<ReqoreUIProvider>{node}</ReqoreUIProvider>);

describe("a field's clear button", () => {
  test('an input\'s is a button named "Clear", which clears the field', () => {
    const onClearClick = vi.fn();
    inProvider(<ReqoreInput value='12' onChange={vi.fn()} onClearClick={onClearClick} />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onClearClick).toHaveBeenCalledTimes(1);
  });

  test('a text area\'s is a button named "Clear"', () => {
    inProvider(<ReqoreTextarea value='12' onChange={vi.fn()} onClearClick={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy();
  });

  test("its name is the host's where the host gives one", () => {
    inProvider(
      <ReqoreInput value='12' onChange={vi.fn()} onClearClick={vi.fn()} clearLabel='Effacer' />
    );

    expect(screen.getByRole('button', { name: 'Effacer' })).toBeTruthy();
  });
});

test('a read-only field has a clear button only where its value is picked, not typed', () => {
  const draw = (clearWhileReadOnly?: boolean) =>
    render(
      <ReqoreUIProvider>
        <ReqoreInput
          value='2026-10-17'
          readOnly
          clearWhileReadOnly={clearWhileReadOnly}
          onChange={() => undefined}
          onClearClick={() => undefined}
        />
      </ReqoreUIProvider>
    );

  const plain = draw();
  expect(document.querySelector('.reqore-clear-input-button')).toBeNull();
  plain.unmount();

  draw(true);
  expect(document.querySelector('.reqore-clear-input-button')).toBeTruthy();
});
