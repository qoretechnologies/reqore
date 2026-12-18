import { fireEvent, render } from '@testing-library/react';
import { noop } from 'lodash';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreRichTextEditor,
  ReqoreTextarea,
  ReqoreUIProvider,
} from '../src';
import { SIZE_TO_PX } from '../src/constants/sizes';

test('Renders <TextArea /> properly', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea').length).toBe(1);
  // No clear button
  expect(document.querySelectorAll('.reqore-clear-input-button').length).toBe(0);
});

test('Renders <TextArea /> with clear button properly', () => {
  const fn = vi.fn();
  vi.mocked(console.error).mockClear();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea minimal onChange={noop} onClearClick={fn} value='test' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-clear-input-button').length).toBe(1);
  // The button is an icon: it must actually paint its glyph, not just occupy the slot.
  expect(document.querySelector('.reqore-clear-input-button svg')).toBeTruthy();
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toMatch(
    /hasClearButton|marginSize|readonly|show/
  );

  fireEvent.click(document.querySelector('.reqore-clear-input-button')!);

  expect(fn).toHaveBeenCalled();
});

test('Disabled <TextArea /> cannot be cleared', () => {
  const fn = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea minimal onChange={noop} onClearClick={fn} disabled />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // No clear button
  expect(document.querySelectorAll('.reqore-clear-input-button').length).toBe(0);
});

test('Readonly <Textarea /> cannot be cleared', () => {
  const fn = vi.fn();
  vi.mocked(console.error).mockClear();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea minimal onChange={noop} onClearClick={fn} readOnly />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // No clear button
  expect(document.querySelectorAll('.reqore-clear-input-button').length).toBe(0);
  expect(document.querySelector('.reqore-textarea')).toHaveAttribute('readonly');
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('readonly');
});

test('<Textarea /> gets automatically focused', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'auto' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('Readonly <Textarea /> does not get automatically focused', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'auto' }} readOnly />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
});

test('Disabled <Textarea /> does not get automatically focused', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'auto' }} disabled />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
});

test("<Textarea /> gets automatically focused if it's out of viewport", () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <div style={{ height: '100vh' }} />
          <ReqoreTextarea focusRules={{ type: 'auto' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test("<Textarea /> does not get automatically focused if it's out of viewport", () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <div style={{ height: '100vh' }} />
          <ReqoreTextarea focusRules={{ type: 'auto', viewportOnly: true }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  mockAllIsIntersecting(false);

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
});

test('<Textarea /> gets automatically focused if its inside of viewport', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'auto', viewportOnly: true }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  mockAllIsIntersecting(true);

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after any letter is pressed', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 'letters' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'a',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after any letter is pressed 2', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 'letters' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: '2',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'L',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after any digit is pressed', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 'numbers' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: '1',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after any digit is pressed 2', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 'numbers' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'u',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: '0',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after any digit or letter is pressed', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: ['numbers', 'letters'] }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'm',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after any digit or letter is pressed 2', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: ['numbers', 'letters'] }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: '5',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> gets focused after a specified shortcut is pressed', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 's' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'u',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: '0',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 's',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test("<Textarea /> does not get focused after a specified shortcut is pressed if it's not in Viewport, get's focused when in viewport", () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 's', viewportOnly: true }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  mockAllIsIntersecting(false);

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 's',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  mockAllIsIntersecting(true);

  fireEvent.keyDown(document, {
    key: 's',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<Textarea /> does not get focused when typing in another input', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 's' }} />
          <ReqoreTextarea focusRules={{ type: 'auto' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
  expect(document.querySelectorAll('.reqore-textarea')[1]).toHaveFocus();

  fireEvent.keyDown(document.querySelectorAll('.reqore-textarea')[1], {
    key: 's',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
  expect(document.querySelectorAll('.reqore-textarea')[1]).toHaveFocus();
});

test('Readonly <Textarea /> does not get focused when shortcut is pressed', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 'letters' }} readOnly />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'q',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
});

test('Disabled <Textarea /> does not get focused when shortcut is pressed', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea focusRules={{ type: 'keypress', shortcut: 'numbers' }} readOnly />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: '8',
  });

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();
});

test('<Textarea /> is cleared when focused', () => {
  const fn = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea
            focusRules={{ type: 'keypress', shortcut: 'letters', clearOnFocus: true }}
            value='this is a test'
            onChange={fn}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-textarea')[0]).not.toHaveFocus();

  fireEvent.keyDown(document, {
    key: 'h',
  });

  expect(fn).toHaveBeenNthCalledWith(1, { target: { value: '' } });
  expect(document.querySelectorAll('.reqore-textarea')[0]).toHaveFocus();
});

test('<TextArea /> forwards `rows` so scaleWithContent keeps it as the floor', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea scaleWithContent rows={3} />
          <ReqoreTextarea />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const [withRows, withoutRows] = Array.from(document.querySelectorAll('textarea'));
  expect(withRows.getAttribute('rows')).toBe('3');
  // default stays 1 — existing consumers keep their exact markup
  expect(withoutRows.getAttribute('rows')).toBe('1');
});

test('<TextArea /> resizes only vertically, whatever wraps it', () => {
  /* The browser default is `resize: both`, but the textarea fills its wrapper
     (`width: 100%`): dragging the grip narrower left the wrapper — its border,
     focus outline and clear button — at the full width, and it could never grow
     wider. Height is the only thing a drag can usefully change. */
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTextarea />
          <ReqoreTextarea scaleWithContent fluid templates={{ items: [{ value: '$local:a' }] }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const textareas = Array.from(document.querySelectorAll('textarea'));
  expect(textareas).toHaveLength(2);
  textareas.forEach((textarea) => expect(getComputedStyle(textarea).resize).toBe('vertical'));
});


describe('An icon at the leading edge', () => {
  const draw = (node: React.ReactNode) =>
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>{node}</ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

  test('is drawn in the field, and its text and placeholder start past it', () => {
    draw(<ReqoreTextarea icon='Search2Line' size='small' placeholder='Search templates' />);

    const field = document.querySelector('.reqore-textarea') as HTMLElement;
    const icon = document.querySelector('.reqore-control-wrapper .reqore-textarea-icon');

    expect(icon?.querySelector('.reqore-icon')).toBeTruthy();
    expect(getComputedStyle(field).paddingLeft).toBe(`${SIZE_TO_PX.small}px`);
    // centred on the first line: its border (1) and padding (5.5) twice, and its line (32 - 12)
    expect(getComputedStyle(icon!).height).toBe('33px');
    // after the field, so it is above a positioned one, and a press goes through it
    expect(field.compareDocumentPosition(icon!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(getComputedStyle(icon!).pointerEvents).toBe('none');
    // a prop of its own, never an attribute on the field
    ['icon', 'iconcolor', 'iconprops'].forEach((name) => expect(field).not.toHaveAttribute(name));
  });

  test('takes its icon from iconProps where icon is not given', () => {
    draw(<ReqoreTextarea iconProps={{ icon: 'Search2Line' }} />);

    expect(document.querySelector('.reqore-textarea-icon .reqore-icon')).toBeTruthy();
    expect(getComputedStyle(document.querySelector('.reqore-textarea')!).paddingLeft).toBe(
      `${SIZE_TO_PX.normal}px`
    );
  });

  test('is not drawn, and the text keeps its padding, without one', () => {
    draw(<ReqoreTextarea />);

    expect(document.querySelector('.reqore-textarea-icon')).toBeNull();
    expect(getComputedStyle(document.querySelector('.reqore-textarea')!).paddingLeft).not.toBe(
      `${SIZE_TO_PX.normal}px`
    );
  });

  test('reaches a rich-text editor', () => {
    draw(
      <ReqoreRichTextEditor
        icon='Search2Line'
        value={[{ type: 'paragraph', children: [{ text: '' }] }]}
        onChange={noop}
        placeholder='Search templates'
      />
    );

    const editor = document.querySelector('[contenteditable="true"]') as HTMLElement;

    expect(document.querySelector('.reqore-textarea-icon .reqore-icon')).toBeTruthy();
    expect(getComputedStyle(editor).paddingLeft).toBe(`${SIZE_TO_PX.normal}px`);
    expect(editor).not.toHaveAttribute('icon');
  });
});
