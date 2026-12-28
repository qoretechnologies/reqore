import { cleanup, render } from '@testing-library/react';
import React from 'react';
import {
  DatePicker,
  ReqoreButton,
  ReqoreContent,
  ReqoreDropdown,
  ReqoreInput,
  ReqoreLayoutContent,
  ReqorePanel,
  ReqorePopover,
  ReqoreTag,
  ReqoreTextarea,
  ReqoreUIProvider,
} from '../src';
import { getTapAreaSize, REQORE_TAP_AREA } from '../src/styles';

const renderInUI = (node: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

/** The rules drawn for an element under a coarse pointer, as styled-components wrote them. */
const coarseRulesOf = (element: Element): string => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent)
    .join('');
  const blocks = css.match(/@media \(pointer: ?coarse\)\{(?:[^{}]*\{[^{}]*\})+\}/g) ?? [];

  return blocks
    .filter((block) =>
      Array.from(element.classList).some((name) => block.includes(`.${name}.${name}`))
    )
    .join('');
};

/** How far the element's tap area reaches past its middle, or `undefined` where it has none. */
const reachOf = (element: Element): number | undefined => {
  const rules = coarseRulesOf(element);
  const reach = rules.match(
    /::after\{[^}]*top:min\(0px, ?calc\(50% - ([\d.]+)px ?\/ ?var\(--reqore-icon-scale, ?1\)\)\)/
  );

  return reach ? Number(reach[1]) * 2 : undefined;
};

const opensUnderACoarsePointer = (element: Element) =>
  /\{overflow:visible;?(contain:layout;?)?\}/.test(coarseRulesOf(element));

/** Whether the element is laid out on its own under a coarse pointer: what reaches past it
    scrolls nothing. */
const containsItsReach = (element: Element) =>
  /\{[^{}]*contain:layout;?\}/.test(coarseRulesOf(element));

describe("a control's tap area", () => {
  afterEach(() => cleanup());

  test('is 44px each way for true, its own px for a number, and nothing otherwise', () => {
    expect(REQORE_TAP_AREA).toBe(44);
    expect(getTapAreaSize(true)).toBe(44);
    expect(getTapAreaSize(60)).toBe(60);

    for (const none of [undefined, false, 0, -8]) {
      expect(getTapAreaSize(none)).toBeUndefined();
    }
  });

  test("reaches past a button under a coarse pointer only, and its box stops clipping there", () => {
    renderInUI(
      <>
        <ReqoreButton className='with-area' icon='AddLine' size='small' tapArea />
        <ReqoreButton className='with-own-area' icon='AddLine' size='small' tapArea={60} />
        <ReqoreButton className='without-area' icon='AddLine' size='small' />
      </>
    );

    const withArea = document.querySelector('.with-area')!;
    expect(reachOf(withArea)).toBe(44);
    expect(opensUnderACoarsePointer(withArea)).toBe(true);
    expect(reachOf(document.querySelector('.with-own-area')!)).toBe(60);
    expect(coarseRulesOf(document.querySelector('.without-area')!)).toBe('');
    // nothing of it reaches the page as an attribute
    expect(withArea.hasAttribute('tapArea')).toBe(false);
    expect(withArea.hasAttribute('taparea')).toBe(false);
  });

  test("reaches a dropdown's button, a popover's button and a panel's collapse button", () => {
    renderInUI(
      <>
        <ReqoreDropdown label='More' items={[{ label: 'Rename' }]} tapArea />
        <ReqorePopover
          component={ReqoreButton}
          componentProps={{ icon: 'MoreLine', className: 'popover-trigger', tapArea: true }}
          content='Options'
        />
        <ReqorePanel label='Rules' collapsible collapseButtonProps={{ tapArea: true }}>
          Three rules
        </ReqorePanel>
      </>
    );

    expect(reachOf(document.querySelector('.reqore-dropdown-control')!)).toBe(44);
    expect(reachOf(document.querySelector('.popover-trigger')!)).toBe(44);
    expect(reachOf(document.querySelector('[aria-label="Hide"]')!.closest('.reqore-button')!)).toBe(
      44
    );
  });

  test("reaches past a field's clear button, and the field stops clipping it", () => {
    const noop = () => undefined;

    renderInUI(
      <>
        <ReqoreInput
          className='field-with-area'
          value='Invoices'
          onChange={noop}
          onClearClick={noop}
          clearButtonTapArea
        />
        <ReqoreTextarea
          className='textarea-with-area'
          value='Invoices'
          onChange={noop}
          onClearClick={noop}
          clearButtonTapArea={52}
        />
        <ReqoreInput
          className='field-without-area'
          value='Invoices'
          onChange={noop}
          onClearClick={noop}
        />
      </>
    );

    const [input, textarea, plain] = Array.from(
      document.querySelectorAll('.reqore-clear-input-button')
    );
    expect(reachOf(input)).toBe(44);
    expect(reachOf(textarea)).toBe(52);
    expect(coarseRulesOf(plain)).toBe('');

    const fieldWrapper = input.closest('.reqore-control-wrapper')!;
    const textareaWrapper = textarea.closest('.reqore-control-wrapper')!;
    expect(opensUnderACoarsePointer(fieldWrapper)).toBe(true);
    expect(opensUnderACoarsePointer(textareaWrapper)).toBe(true);
    expect(coarseRulesOf(plain.closest('.reqore-control-wrapper')!)).toBe('');
  });

  /* An abspos box reaching past a control widens what scrolls around it: a panel's content ending
     in a button with an area could be pushed a few px sideways and down by a finger. jsdom lays
     nothing out, so this reads the rule; `Utilities/Tap Area` checks the range on a phone. */
  test('scrolls nothing: a control with an area is laid out on its own', () => {
    const noop = () => undefined;

    renderInUI(
      <>
        <ReqoreButton className='with-area' icon='AddLine' size='small' tapArea />
        <ReqoreButton className='without-area' icon='AddLine' size='small' />
        <ReqoreInput value='Invoices' onChange={noop} onClearClick={noop} clearButtonTapArea />
        <ReqoreTag
          label='failed'
          actions={[{ icon: 'EditLine', className: 'tag-action', tapArea: true }]}
          onRemoveClick={noop}
          removeTapArea
        />
      </>
    );

    expect(containsItsReach(document.querySelector('.with-area')!)).toBe(true);
    expect(containsItsReach(document.querySelector('.reqore-clear-input-button')!)).toBe(true);
    expect(containsItsReach(document.querySelector('.tag-action')!)).toBe(true);
    expect(containsItsReach(document.querySelector('.reqore-tag-remove')!)).toBe(true);
    // a control without an area keeps its baseline everywhere
    expect(coarseRulesOf(document.querySelector('.without-area')!)).toBe('');
    // a box that only makes room for an area is not contained: it keeps its baseline
    const field = document
      .querySelector('.reqore-clear-input-button')!
      .closest('.reqore-control-wrapper')!;
    expect(containsItsReach(field)).toBe(false);
  });

  test("reaches a date picker's clear button, drawn as a field or as a button", () => {
    renderInUI(
      <>
        <DatePicker
          value='2026-10-17'
          onChange={() => undefined}
          locale='en-CA'
          isClearable
          clearButtonTapArea
        />
        <DatePicker
          value='2026-10-17'
          onChange={() => undefined}
          locale='en-CA'
          isClearable
          selectOnly
          clearButtonTapArea
        />
      </>
    );

    expect(reachOf(document.querySelector('.reqore-clear-input-button')!)).toBe(44);
    expect(reachOf(document.querySelector('.reqore-datepicker-clear')!)).toBe(44);
  });
});
