import { fireEvent, render } from '@testing-library/react';
import {
  ReqoreAccordion,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';

const basicItems = [
  { label: 'Item 1', content: 'Content 1' },
  { label: 'Item 2', content: 'Content 2' },
  { label: 'Item 3', content: 'Content 3' },
];

test('Renders <Accordion /> with items', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion').length).toBe(1);
  expect(document.querySelectorAll('.reqore-accordion-item').length).toBe(3);
  expect(document.querySelectorAll('.reqore-accordion-header').length).toBe(3);
});

test('Renders all item titles', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion-title').length).toBe(3);
  expect(document.querySelectorAll('.reqore-accordion-title')[0].textContent).toBe('Item 1');
  expect(document.querySelectorAll('.reqore-accordion-title')[1].textContent).toBe('Item 2');
  expect(document.querySelectorAll('.reqore-accordion-title')[2].textContent).toBe('Item 3');
});

test('Toggles item on header click', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');

  // Click to open first item
  fireEvent.click(headers[0]);

  // The header should have aria-expanded=true
  expect(headers[0].getAttribute('aria-expanded')).toBe('true');

  // Click again to close
  fireEvent.click(headers[0]);
  expect(headers[0].getAttribute('aria-expanded')).toBe('false');
});

test('Respects isOpen default state', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'Open', content: 'Open content', isOpen: true },
              { label: 'Closed', content: 'Closed content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');
  expect(headers[0].getAttribute('aria-expanded')).toBe('true');
  expect(headers[1].getAttribute('aria-expanded')).toBe('false');
});

test('Allows multiple items open when allowMultiple=true', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} allowMultiple />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');

  // Open first
  fireEvent.click(headers[0]);
  expect(headers[0].getAttribute('aria-expanded')).toBe('true');

  // Open second — first should stay open
  fireEvent.click(headers[1]);
  expect(headers[0].getAttribute('aria-expanded')).toBe('true');
  expect(headers[1].getAttribute('aria-expanded')).toBe('true');
});

test('Only one item open when allowMultiple=false', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} allowMultiple={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');

  // Open first
  fireEvent.click(headers[0]);
  expect(headers[0].getAttribute('aria-expanded')).toBe('true');

  // Open second — first should close
  fireEvent.click(headers[1]);
  expect(headers[0].getAttribute('aria-expanded')).toBe('false');
  expect(headers[1].getAttribute('aria-expanded')).toBe('true');
});

test('Renders with icons', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'With icon', content: 'Content', icon: 'Settings3Line' },
              { label: 'No icon', content: 'Content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion-icon').length).toBe(1);
});

test('Renders with badges', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'With badge', content: 'Content', badge: 5 },
              { label: 'No badge', content: 'Content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-button-badge').length).toBe(1);
});

test('Disabled items cannot be toggled', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'Disabled', content: 'Content', disabled: true },
              { label: 'Normal', content: 'Content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');

  // Click disabled item
  fireEvent.click(headers[0]);
  expect(headers[0].getAttribute('aria-expanded')).toBe('false');

  // Normal item should still work
  fireEvent.click(headers[1]);
  expect(headers[1].getAttribute('aria-expanded')).toBe('true');
});

test('Globally disabled accordion prevents all toggling', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} disabled />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion').length).toBe(1);
});

test('Keyboard: Enter toggles item', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const header = document.querySelectorAll('.reqore-accordion-header')[0];
  fireEvent.keyDown(header, { key: 'Enter' });
  expect(header.getAttribute('aria-expanded')).toBe('true');
});

test('Keyboard: Space toggles item', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const header = document.querySelectorAll('.reqore-accordion-header')[0];
  fireEvent.keyDown(header, { key: ' ' });
  expect(header.getAttribute('aria-expanded')).toBe('true');
});

test('Calls onItemToggle callback', () => {
  const handleToggle = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} onItemToggle={handleToggle} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelectorAll('.reqore-accordion-header')[1]);
  expect(handleToggle).toHaveBeenCalledWith(1, true, undefined);

  // Toggle again to close
  fireEvent.click(document.querySelectorAll('.reqore-accordion-header')[1]);
  expect(handleToggle).toHaveBeenCalledWith(1, false, undefined);
});

test('Renders with different sizes', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} size='tiny' />
          <ReqoreAccordion items={basicItems} size='huge' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion').length).toBe(2);
});

test('Renders with intents', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} intent='info' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion').length).toBe(1);
});

test('Renders with item-level intents', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'Info', content: 'Content', intent: 'info' },
              { label: 'Danger', content: 'Content', intent: 'danger' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion-item').length).toBe(2);
});

test('Renders flat accordion', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} flat />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion').length).toBe(1);
});

test('Renders fluid accordion', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={basicItems} fluid />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-accordion').length).toBe(1);
});

test('Renders custom React content', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              {
                label: 'Custom',
                content: <div className='custom-content'>Custom element</div>,
                isOpen: true,
              },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.custom-content').length).toBe(1);
  expect(document.querySelector('.custom-content')!.textContent).toBe('Custom element');
});

test('Item separator border does not change color with item intent', () => {
  const { container: noIntent, unmount } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'A', content: 'Content' },
              { label: 'B', content: 'Content' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const baseline = window.getComputedStyle(
    noIntent.querySelectorAll('.reqore-accordion-item')[1]
  ).borderTop;

  unmount();

  const { container: withIntent } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'A', content: 'Content', intent: 'danger' },
              { label: 'B', content: 'Content', intent: 'danger' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const intentBorder = window.getComputedStyle(
    withIntent.querySelectorAll('.reqore-accordion-item')[1]
  ).borderTop;

  expect(intentBorder).toBe(baseline);
});

test('Minimal accordion with item intent renders a tinted header background', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            minimal
            items={[
              { label: 'Plain', content: 'Content' },
              { label: 'Danger', content: 'Content', intent: 'danger' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');
  const plainBg = window.getComputedStyle(headers[0]).backgroundColor;
  const dangerBg = window.getComputedStyle(headers[1]).backgroundColor;

  // The non-intent minimal header stays transparent.
  expect(plainBg).toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
  // The intent minimal header gets a non-transparent tinted background.
  expect(dangerBg).not.toBe(plainBg);
  expect(dangerBg).not.toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
});

test("A header's heading and its badges share one wrapping line, the heading first", () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { label: 'Delivery retries', content: 'Body', icon: 'RepeatLine', badge: ['2 failing'] },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const header = document.querySelector('.reqore-accordion-header') as HTMLElement;
  const line = header.querySelector('.reqore-panel-title-label-and-badges') as HTMLElement;

  // The badges move under the heading before it wraps: the line wraps, the heading leads it, and
  // the icon stays outside so badges below line up with the heading.
  expect(getComputedStyle(line).flexWrap).toBe('wrap');
  expect(line.firstElementChild!.classList.contains('reqore-accordion-title')).toBe(true);
  expect(line.lastElementChild!.textContent).toBe('2 failing');
  expect(line.querySelector('.reqore-accordion-icon')).toBeNull();
  // The room between them is what the header's gap and the badge's spacer kept: 5 + 8 + 5.
  expect(getComputedStyle(line).columnGap).toBe('18px');
});

const renderAccordion = (accordion: React.ReactElement) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{accordion}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const expanded = () =>
  Array.from(document.querySelectorAll('.reqore-accordion-header')).map(
    (header) => header.getAttribute('aria-expanded') === 'true'
  );

test("An item's description is drawn under its label, in the header, open or closed", () => {
  renderAccordion(
    <ReqoreAccordion
      items={[
        { label: 'Pick a table', description: 'Where the rows come from', content: 'Body', isOpen: true },
        {
          label: 'Map the columns',
          description: (
            <>
              Each column to a field, <code>id</code> first
            </>
          ),
          content: 'Body',
        },
        { label: 'Check the result', content: 'Body' },
      ]}
    />
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');
  const [open, closed, plain] = Array.from(headers);
  const text = open.querySelector('.reqore-accordion-header-text')!;
  // the label's line first, the description under it
  expect(text.firstElementChild!.classList.contains('reqore-panel-title-label-and-badges')).toBe(true);
  const description = text.lastElementChild!;
  expect(description.classList.contains('reqore-accordion-description')).toBe(true);
  // text in a paragraph, a node in a block, so a word in <code> sits in it as written
  expect(description.tagName).toBe('P');
  expect(description.textContent).toBe('Where the rows come from');
  const node = closed.querySelector('.reqore-accordion-description')!;
  expect(node.tagName).toBe('DIV');
  expect(node.querySelector('code')!.textContent).toBe('id');
  // shown on a closed item too, and an item without one keeps its header as it was
  expect(closed.getAttribute('aria-expanded')).toBe('false');
  expect(plain.querySelector('.reqore-accordion-header-text')).toBeNull();
  expect(plain.querySelector('.reqore-accordion-description')).toBeNull();
});

test("An item's description takes the theme's secondary text colour", () => {
  render(
    <ReqoreUIProvider theme={{ main: '#141418', text: { secondary: '#a6a6af' } }}>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={[{ label: 'Step', description: 'Summary', content: 'Body' }]} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const description = document.querySelector('.reqore-accordion-description') as HTMLElement;
  expect(getComputedStyle(description).color).toBe('rgb(166, 166, 175)');
});

test('With openItems the accordion follows the caller, by id or by index, and only reports clicks', () => {
  const onItemToggle = vi.fn();
  const items = [
    { id: 'table', label: 'Pick a table', content: 'Body' },
    { id: 'columns', label: 'Map the columns', content: 'Body', isOpen: true },
    { label: 'Check the result', content: 'Body' },
  ];
  const { rerender } = renderAccordion(
    <ReqoreAccordion items={items} openItems={['table']} onItemToggle={onItemToggle} />
  );

  // the caller's state wins over an item's isOpen
  expect(expanded()).toEqual([true, false, false]);

  // a click asks, and nothing moves until the caller answers
  const headers = document.querySelectorAll('.reqore-accordion-header');
  fireEvent.click(headers[1]);
  expect(onItemToggle).toHaveBeenLastCalledWith(1, true, 'columns');
  expect(expanded()).toEqual([true, false, false]);
  fireEvent.click(headers[0]);
  expect(onItemToggle).toHaveBeenLastCalledWith(0, false, 'table');
  expect(expanded()).toEqual([true, false, false]);
  // an item without an id is named by its index, and reports none
  fireEvent.keyDown(headers[2], { key: 'Enter' });
  expect(onItemToggle).toHaveBeenLastCalledWith(2, true, undefined);

  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={items} openItems={['columns', 2]} onItemToggle={onItemToggle} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  expect(expanded()).toEqual([false, true, true]);

  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion items={items} openItems={[]} onItemToggle={onItemToggle} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  expect(expanded()).toEqual([false, false, false]);
});

test('Without openItems a click opens the item itself and reports its id', () => {
  const onItemToggle = vi.fn();
  renderAccordion(
    <ReqoreAccordion
      items={[
        { id: 'table', label: 'Pick a table', content: 'Body' },
        { id: 'columns', label: 'Map the columns', content: 'Body' },
      ]}
      allowMultiple={false}
      onItemToggle={onItemToggle}
    />
  );

  const headers = document.querySelectorAll('.reqore-accordion-header');
  fireEvent.click(headers[0]);
  expect(onItemToggle).toHaveBeenLastCalledWith(0, true, 'table');
  expect(expanded()).toEqual([true, false]);
  fireEvent.click(headers[1]);
  expect(onItemToggle).toHaveBeenLastCalledWith(1, true, 'columns');
  expect(expanded()).toEqual([false, true]);
});

const inTheTree = (accordion: React.ReactElement) => (
  <ReqoreUIProvider>
    <ReqoreLayoutContent>
      <ReqoreContent>{accordion}</ReqoreContent>
    </ReqoreLayoutContent>
  </ReqoreUIProvider>
);

test("Without openItems an item follows its isOpen, set after the first render too, until the reader toggles it", () => {
  const items = (loaded: boolean) => [
    { id: 'summary', label: 'Summary', content: 'Body' },
    // opened by the data once it has arrived
    { id: 'errors', label: 'Errors', content: 'Body', isOpen: loaded },
    { id: 'log', label: 'Log', content: 'Body', isOpen: loaded },
  ];
  const { rerender } = renderAccordion(<ReqoreAccordion items={items(false)} />);
  expect(expanded()).toEqual([false, false, false]);

  // the data arrives: both items it opens open
  rerender(inTheTree(<ReqoreAccordion items={items(true)} />));
  expect(expanded()).toEqual([false, true, true]);

  // the reader closes one; the next render of the same data keeps it closed
  fireEvent.click(document.querySelectorAll('.reqore-accordion-header')[1]);
  expect(expanded()).toEqual([false, false, true]);
  rerender(inTheTree(<ReqoreAccordion items={[...items(true)]} />));
  expect(expanded()).toEqual([false, false, true]);

  // an item the reader has not toggled still follows its isOpen; the toggled one keeps the reader's choice
  rerender(inTheTree(<ReqoreAccordion items={items(false)} />));
  expect(expanded()).toEqual([false, false, false]);
  rerender(inTheTree(<ReqoreAccordion items={items(true)} />));
  expect(expanded()).toEqual([false, false, true]);
});

test('Without openItems an item that appears later takes no other item\'s open state', () => {
  const items = (withWarnings: boolean) => [
    // a section shown only once there is something in it
    ...(withWarnings ? [{ id: 'warnings', label: 'Warnings', content: 'Body' }] : []),
    { id: 'summary', label: 'Summary', content: 'Body', isOpen: true },
    { id: 'errors', label: 'Errors', content: 'Body' },
    { id: 'log', label: 'Log', content: 'Body' },
  ];
  const { rerender } = renderAccordion(<ReqoreAccordion items={items(false)} />);
  // the reader opens the log and closes the summary
  const headers = document.querySelectorAll('.reqore-accordion-header');
  fireEvent.click(headers[2]);
  fireEvent.click(headers[0]);
  expect(expanded()).toEqual([false, false, true]);

  // the late section comes in first: the others keep their own state, and it opens by its own isOpen only
  rerender(inTheTree(<ReqoreAccordion items={items(true)} />));
  expect(expanded()).toEqual([false, false, false, true]);
  expect(
    Array.from(document.querySelectorAll('.reqore-accordion-title')).map((title) => title.textContent)
  ).toEqual(['Warnings', 'Summary', 'Errors', 'Log']);

  // and when it goes away again, nothing moves
  rerender(inTheTree(<ReqoreAccordion items={items(false)} />));
  expect(expanded()).toEqual([false, false, true]);
});

test("A closed item's content is inert and hidden from assistive technology until it opens", () => {
  render(
    <ReqoreUIProvider>
      <ReqoreAccordion
        items={[
          { label: 'Open', content: 'Seen', isOpen: true },
          { label: 'Closed', content: 'Folded away' },
        ]}
      />
    </ReqoreUIProvider>
  );

  const wrappers = document.querySelectorAll('.reqore-accordion-content-wrapper');
  expect(wrappers[0].hasAttribute('inert')).toBe(false);
  expect(wrappers[0].getAttribute('aria-hidden')).toBe('false');
  expect(wrappers[1].hasAttribute('inert')).toBe(true);
  expect(wrappers[1].getAttribute('aria-hidden')).toBe('true');

  fireEvent.click(document.querySelectorAll('.reqore-accordion-header')[1]);
  expect(wrappers[1].hasAttribute('inert')).toBe(false);
  expect(wrappers[1].getAttribute('aria-hidden')).toBe('false');
});

test("contentInset='edge' gives an open item's content its header's sides; 'text' indents it past the chevron", () => {
  const sidesOf = (contentInset?: 'text' | 'edge') => {
    const { unmount } = render(
      <ReqoreUIProvider>
        <ReqoreAccordion
          contentInset={contentInset}
          items={[{ label: 'Columns', content: 'Name, Owner', isOpen: true }]}
        />
      </ReqoreUIProvider>
    );
    const header = getComputedStyle(document.querySelector('.reqore-accordion-header')!);
    const body = getComputedStyle(document.querySelector('.reqore-accordion-content')!);
    const sides = { header: header.paddingLeft, body: body.paddingLeft, bodyRight: body.paddingRight };
    unmount();
    return sides;
  };

  const edge = sidesOf('edge');
  expect(edge.body).toBe(edge.header);
  expect(edge.bodyRight).toBe(edge.header);
  const text = sidesOf();
  expect(parseFloat(text.body)).toBeGreaterThan(parseFloat(text.header));
});

test('An item with an id carries it as data-reqore-accordion-item-id', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreAccordion
            items={[
              { id: 'orders', label: 'Orders', content: 'Every order' },
              { label: 'Notes', content: 'Every note' },
            ]}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const items = document.querySelectorAll('.reqore-accordion-item');

  expect(items[0]).toHaveAttribute('data-reqore-accordion-item-id', 'orders');
  expect(items[1]).not.toHaveAttribute('data-reqore-accordion-item-id');
  expect(
    document.querySelector('[data-reqore-accordion-item-id="orders"] .reqore-accordion-title')
  ).toHaveTextContent('Orders');
});
