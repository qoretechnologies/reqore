import { cleanup, render } from '@testing-library/react';
import {
  ReqoreButton,
  ReqoreContent,
  ReqoreKeyboardShortcut,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';
import { IReqoreButtonProps } from '../src/components/Button';

const renderButton = (props: Partial<IReqoreButtonProps> = {}) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreButton
            fluid
            leading={<ReqoreKeyboardShortcut shortcut='1' />}
            description='Stops it, then starts it again.'
            {...props}
          >
            Restart the service
          </ReqoreButton>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const button = () => document.querySelector<HTMLElement>('.reqore-button')!;
const follows = (later: Element, earlier: Element) =>
  !!(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("a button's leading node", () => {
  afterEach(() => cleanup());

  test('is drawn before the label, and before the icon', () => {
    renderButton({ icon: 'RestartLine' });
    const leading = button().querySelector('.reqore-button-leading')!;
    expect(leading.textContent).toContain('1');
    expect(follows(button().querySelector('.reqore-icon')!, leading)).toBe(true);
    expect(follows(button().querySelector('.reqore-button-text-content')!, leading)).toBe(true);
  });

  test('is not drawn where none is given', () => {
    for (const leading of [undefined, null, false]) {
      renderButton({ leading });
      expect(button().querySelector('.reqore-button-leading')).toBeNull();
      cleanup();
    }
  });

  test("keeps its room in the description's row, unseen and out of reach, so the description starts at the label", () => {
    renderButton();
    const row = button().querySelector('.reqore-button-description-row')!;
    expect(row).not.toBeNull();
    const room = row.firstElementChild as HTMLElement;
    expect(room.textContent).toContain('1');
    expect(room.getAttribute('aria-hidden')).toBe('true');
    expect(room.hasAttribute('inert')).toBe(true);
    expect(room.style.visibility).toBe('hidden');
    expect(room.style.height).toBe('0px');
    expect(row.querySelector('.reqore-button-description')).not.toBeNull();
    // the copy is the one in the row, not a second visible node
    expect(button().querySelectorAll('.reqore-button-leading')).toHaveLength(1);
  });

  test('puts the description at the label unless told not to, and only for a label at the left', () => {
    renderButton({ descriptionUnderLabel: false });
    expect(button().querySelector('.reqore-button-description-row')).toBeNull();
    expect(button().querySelector('.reqore-button-description')).not.toBeNull();
    cleanup();
    renderButton({ textAlign: 'center' });
    expect(button().querySelector('.reqore-button-description-row')).toBeNull();
    cleanup();
    // a button with no leading node keeps its description under its icon unless asked
    renderButton({ leading: undefined, icon: 'RestartLine' });
    expect(button().querySelector('.reqore-button-description-row')).toBeNull();
  });

  test('keeps its badge after the label where asked', () => {
    renderButton({ wrap: true, badgeBesideLabel: true, badge: 'Suggested' });
    const beside = button().querySelector('.reqore-button-badge-beside-label')!;
    expect(beside.textContent).toContain('Suggested');
    expect(follows(beside, button().querySelector('.reqore-button-text-content')!)).toBe(true);
    expect(follows(beside, button().querySelector('.reqore-button-leading')!)).toBe(true);
  });
});
