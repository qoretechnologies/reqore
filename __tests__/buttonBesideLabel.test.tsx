import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import { ReqoreButton, ReqoreContent, ReqoreLayoutContent, ReqoreUIProvider } from '../src';

const inProvider = (children: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const BADGE = { label: 'Recommended', intent: 'success' as const };

describe('a badge beside a wrapping label', () => {
  test('follows the label in its text, after the words', () => {
    inProvider(
      <ReqoreButton wrap icon='Number1' badge={BADGE} badgeBesideLabel>
        Restart the service
      </ReqoreButton>
    );
    const beside = document.querySelector('.reqore-button-badge-beside-label')!;
    expect(beside).not.toBeNull();
    expect(beside.querySelector('.reqore-button-badge')?.textContent).toContain('Recommended');
    // in the label's own column, after every copy of the words
    const column = beside.parentElement!;
    const words = Array.from(column.querySelectorAll('.reqore-button-text-content'));
    expect(words.length).toBeGreaterThan(0);
    words.forEach((copy) =>
      expect(copy.compareDocumentPosition(beside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    );
  });

  test('changes nothing for a label that does not wrap, whose badge is beside it already', () => {
    inProvider(
      <ReqoreButton icon='Number1' badge={BADGE} badgeBesideLabel>
        Restart the service
      </ReqoreButton>
    );
    expect(document.querySelector('.reqore-button-badge-beside-label')).toBeNull();
    expect(document.querySelector('.reqore-button-badge')).not.toBeNull();
  });
});

describe('a description under the label', () => {
  test('starts after a room as wide as the icon, unseen', () => {
    inProvider(
      <ReqoreButton icon='Number1' description='Stops it, then starts it again.' descriptionUnderLabel>
        Restart the service
      </ReqoreButton>
    );
    const row = document.querySelector('.reqore-button-description-row')!;
    expect(row).not.toBeNull();
    const room = row.querySelector<HTMLElement>('.reqore-icon')!;
    expect(room.style.visibility).toBe('hidden');
    expect(row.querySelector('.reqore-button-description')?.textContent).toBe(
      'Stops it, then starts it again.'
    );
    // the icon is still drawn once where it is seen
    expect(
      Array.from(document.querySelectorAll<HTMLElement>('.reqore-icon')).filter(
        (icon) => icon.style.visibility !== 'hidden'
      )
    ).toHaveLength(1);
  });

  test('stays where it was for a label that is not left-aligned', () => {
    inProvider(
      <ReqoreButton
        icon='Number1'
        textAlign='center'
        description='Stops it, then starts it again.'
        descriptionUnderLabel
      >
        Restart the service
      </ReqoreButton>
    );
    expect(document.querySelector('.reqore-button-description-row')).toBeNull();
    expect(document.querySelector('.reqore-button-description')).not.toBeNull();
  });
});
