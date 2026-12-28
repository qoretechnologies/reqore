import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { noop } from 'lodash';
import {
  ReqoreContent,
  ReqoreControlGroup,
  ReqoreLayoutContent,
  ReqoreTag,
  ReqoreTagGroup,
  ReqoreUIProvider,
} from '../src';

test('Renders <Tag /> properly', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreControlGroup minimal>
            <ReqoreTag icon='24HoursLine' rightIcon='4kLine' onClick={noop} onRemoveClick={noop} />
            <ReqoreTag
              icon='24HoursLine'
              rightIcon='4kLine'
              onClick={noop}
              onRemoveClick={noop}
              size='big'
            />
            <ReqoreTag
              icon='24HoursLine'
              rightIcon='4kLine'
              onClick={noop}
              onRemoveClick={noop}
              size='small'
            />
          </ReqoreControlGroup>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-tag').length).toBe(3);
});

test('Does not forward tag layout props to DOM elements', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreTagGroup wrap fluid align='center' gapSize='small'>
        <ReqoreTag label='Wrapped tag' wrap width='180px' />
      </ReqoreTagGroup>
    </ReqoreUIProvider>
  );

  expect(document.querySelector('[wrap]')).toBeNull();
  expect(document.querySelector('[haswidth]')).toBeNull();
  expect(document.querySelector('[gapsize]')).toBeNull();
  expect(document.querySelector('[fluid]')).toBeNull();
  expect(document.querySelector('[align]')).toBeNull();
});

test('Renders <Tag /> group properly', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreControlGroup minimal>
            <ReqoreTagGroup>
              <ReqoreTag
                icon='24HoursLine'
                rightIcon='4kLine'
                onClick={noop}
                onRemoveClick={noop}
                label='Label'
              />
              <ReqoreTag
                icon='24HoursLine'
                rightIcon='4kLine'
                onClick={noop}
                onRemoveClick={noop}
                size='big'
              />
              <ReqoreTag
                icon='24HoursLine'
                rightIcon='4kLine'
                onClick={noop}
                onRemoveClick={noop}
                size='small'
                label='Wazzup'
              />
            </ReqoreTagGroup>
          </ReqoreControlGroup>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-tag').length).toBe(3);
  expect(document.querySelectorAll('.reqore-tag-group').length).toBe(1);
});

test('Renders <Tag /> without remove button if disabled', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreControlGroup minimal>
            <ReqoreTagGroup>
              <ReqoreTag
                icon='24HoursLine'
                rightIcon='4kLine'
                onClick={noop}
                onRemoveClick={noop}
                label='Label'
                disabled
              />
            </ReqoreTagGroup>
          </ReqoreControlGroup>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(document.querySelectorAll('.reqore-tag-remove').length).toBe(0);
});

test('Fires onClick and onRemoveClick <Tag /> events', () => {
  const clickFn = vi.fn();
  const removeClickFn = vi.fn();

  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreControlGroup minimal>
            <ReqoreTagGroup>
              <ReqoreTag
                icon='24HoursLine'
                rightIcon='4kLine'
                label='Test'
                onClick={clickFn}
                onRemoveClick={removeClickFn}
              />
            </ReqoreTagGroup>
          </ReqoreControlGroup>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  fireEvent.click(document.querySelector('.reqore-tag-content'));

  expect(clickFn).toHaveBeenCalledTimes(1);
  expect(removeClickFn).not.toHaveBeenCalled();

  fireEvent.click(document.querySelector('.reqore-tag-remove'));

  expect(clickFn).toHaveBeenCalledTimes(1);
  expect(removeClickFn).toHaveBeenCalledTimes(1);
});

test('Renders <Tag /> with the label key', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreControlGroup minimal>
            <ReqoreTagGroup>
              <ReqoreTag icon='24HoursLine' rightIcon='4kLine' label='Label' labelKey='label key' />
            </ReqoreTagGroup>
          </ReqoreControlGroup>
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // Get the label key by text from screen
  expect(screen.getByText('label key')).toBeTruthy();
});

test('Renders <Tag /> with a monospace font family from the effect', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='data.items[0].sku' effect={{ fontFamily: 'mono' }} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // The tag declares `font-family: system-ui` of its own, so this asserts the effect
  // actually wins the cascade — the reason ReqoreDataView had to reach for a
  // descendant override before this existed.
  const tag = document.querySelector('.reqore-tag');

  expect(getComputedStyle(tag).fontFamily).toContain('ui-monospace');
  expect(getComputedStyle(tag).fontFamily).not.toContain('system-ui');
});

test('Renders <Tag /> with its own font family when the effect asks for none', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(getComputedStyle(document.querySelector('.reqore-tag')).fontFamily).toContain(
    'system-ui'
  );
});

test('Renders <Tag /> raised, and not raised when it already has a border', () => {
  const { rerender } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' raised />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(getComputedStyle(document.querySelector('.reqore-tag')).boxShadow).toContain('inset');

  // `flat={false}` draws a real border, and the inset highlight is a second way of
  // drawing the same edge — the guard every other RaisedElement consumer applies.
  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' raised flat={false} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(getComputedStyle(document.querySelector('.reqore-tag')).boxShadow).not.toContain('inset');
});

test('Renders <Tag /> with configurable vertical padding', () => {
  const { rerender } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  // The default reproduces the 4px the tag hardcoded before this was configurable, so
  // no existing consumer moves.
  const content = () => document.querySelector('.reqore-tag-content > *') as HTMLElement;

  expect(getComputedStyle(content()).paddingTop).toBe('4px');
  expect(getComputedStyle(content()).paddingBottom).toBe('4px');

  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' paddingSize='micro' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(getComputedStyle(content()).paddingTop).toBe('0px');
});

test('Renders <Tag /> aligned to the text baseline on request', () => {
  const { rerender } = render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(getComputedStyle(document.querySelector('.reqore-tag')).verticalAlign).toBe('middle');

  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='Label' verticalAlign='baseline' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(getComputedStyle(document.querySelector('.reqore-tag')).verticalAlign).toBe('baseline');
});

const renderTag = (props: Record<string, unknown>) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag {...props} />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const tag = () => document.querySelector('.reqore-tag') as HTMLElement;
const tagContent = () => document.querySelector('.reqore-tag-content') as HTMLElement;
const tagLabel = () => document.querySelector('.reqore-tag-label') as HTMLElement;

test('Renders <Tag /> capped at maxWidth', () => {
  renderTag({ label: 'https://host/webhooks/paddle-notifications', maxWidth: '20ch' });

  expect(getComputedStyle(tag()).maxWidth).toBe('20ch');
});

test('Renders <Tag /> label in its own box so it can ellipsize', () => {
  // text-overflow needs a block box. The label used to be an anonymous flex item of
  // StyledTagContent, which cannot take it — the tag clipped instead of ellipsizing.
  renderTag({ label: 'a-very-long-label-that-will-not-fit', maxWidth: '10ch' });

  const label = tagLabel();

  expect(label).toBeTruthy();
  expect(label.textContent).toBe('a-very-long-label-that-will-not-fit');
  expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
  expect(getComputedStyle(label).overflow).toBe('hidden');
  expect(getComputedStyle(label).whiteSpace).toBe('nowrap');
});

test('Lets a capped <Tag /> shrink below its label', () => {
  // Both halves of the flexbox fix: the wrapper refuses to shrink by default, and a
  // flex item's min-width:auto keeps it at its content width even when it can.
  // Without either, the tag's overflow:hidden clips the CENTRED label at both ends.
  renderTag({ label: 'a-very-long-label-that-will-not-fit', maxWidth: '10ch' });

  const content = getComputedStyle(tagContent());

  expect(content.flexShrink).toBe('1');
  expect(content.minWidth).toBe('0px');
  expect(content.justifyContent).toBe('flex-start');
});

test('Sizes an uncapped <Tag /> to its label, ending it in an ellipsis in a narrower box', () => {
  // An uncapped tag still sizes to its label: its wrapper does not shrink in a row, so
  // nothing that relies on a tag being as wide as its label moves. It is held to its
  // container (max-width: 100%), and there a label longer than the box used to be cut
  // at both ends, its start hidden. The label now has a box of its own that may go
  // below its text, so it ends in an ellipsis with its start whole.
  renderTag({ label: 'a-very-long-label-that-will-not-fit' });

  const wrapper = getComputedStyle(tagContent());
  const label = tagLabel();

  expect(getComputedStyle(tag()).maxWidth).toBe('100%');
  expect(wrapper.flexShrink).toBe('0');
  expect(wrapper.minWidth).toBe('0px');
  expect(label.textContent).toBe('a-very-long-label-that-will-not-fit');
  expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
  expect(getComputedStyle(label).whiteSpace).toBe('nowrap');
});

test('Clips a truncating <Tag /> label at its end only, never a glyph below its line', () => {
  // The label hides its overflow at its padding edge, and its line is 1.1 times its text:
  // the tail of a "g" and the underscore of "_id" hang below that line and were cut off. Room above and below,
  // given back by a negative margin, keeps it whole without moving the label.
  renderTag({ label: '_id' });

  const label = getComputedStyle(tagLabel()!);

  expect(label.paddingTop).toBe('0.2em');
  expect(label.paddingBottom).toBe('0.2em');
  expect(label.marginTop).toBe('-0.2em');
  expect(label.marginBottom).toBe('-0.2em');
});

test('Leaves an uncapped <Tag /> with a key, or a fixed one, as it was', () => {
  // A key splits the tag evenly between itself and the label, and a fixed tag has asked
  // to keep its label whole: neither gets the label box, so both keep the DOM they had.
  const { rerender } = renderTag({ labelKey: 'POST', label: 'https://host/webhooks/x' });

  expect(tagLabel()).toBeNull();
  expect(getComputedStyle(tagContent()).minWidth).not.toBe('0px');

  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='a-very-long-label-that-will-not-fit' fixed />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(tagLabel()).toBeNull();
});

test('Does not truncate a <Tag /> that wraps or has a fixed width', () => {
  // `wrap` asks for more lines rather than fewer characters, and `width` has already
  // fixed the box; honouring a cap as well would mean guessing which the caller meant.
  const { rerender } = renderTag({ label: 'long label here', maxWidth: '10ch', wrap: true });

  expect(tagLabel()).toBeNull();

  rerender(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag label='long label here' maxWidth='10ch' width='300px' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  expect(tagLabel()).toBeNull();
});

test('Keeps a capped <Tag /> label key whole', () => {
  // The key is the part a reader cannot reconstruct: a truncated "POST" says nothing,
  // while a shortened URL still shows what kind of thing it is.
  renderTag({ labelKey: 'POST', label: 'https://host/webhooks/x', maxWidth: '16ch' });

  const key = document.querySelector('.reqore-tag-key-content') as HTMLElement;

  expect(key.textContent).toBe('POST');
  expect(getComputedStyle(key).flexShrink).toBe('0');
});

test('Drops the middle of a capped <Tag /> label on request', () => {
  // Values that share a prefix and differ at the end — URLs on one host, ids in one
  // namespace — all render identically when the tail is what goes.
  renderTag({
    label: 'https://host/webhooks/paddle-notifications',
    maxWidth: '20ch',
    truncate: 'middle',
  });

  const head = document.querySelector('.reqore-tag-label-head') as HTMLElement;
  const tail = document.querySelector('.reqore-tag-label-tail') as HTMLElement;

  expect(head).toBeTruthy();
  expect(tail).toBeTruthy();

  // The whole value is still in the DOM, in order: the tag stays copyable, findable
  // and readable in full. A JS shortener deletes the characters it hides.
  expect(`${head.textContent}${tail.textContent}`).toBe(
    'https://host/webhooks/paddle-notifications'
  );

  // The head ellipsizes; the tail is the part that is kept, so it never shrinks.
  expect(getComputedStyle(head).textOverflow).toBe('ellipsis');
  expect(getComputedStyle(head).minWidth).toBe('0px');
  expect(getComputedStyle(tail).flexShrink).toBe('0');
});

test('Splits a middle-truncated <Tag /> label at the last third', () => {
  renderTag({ label: '123456789012', maxWidth: '6ch', truncate: 'middle' });

  expect(document.querySelector('.reqore-tag-label-head').textContent).toBe('12345678');
  expect(document.querySelector('.reqore-tag-label-tail').textContent).toBe('9012');
});

test('Keeps a middle-truncated <Tag /> label whole when there is no third to drop', () => {
  // Two characters have no meaningful halves; pinning one of them would put an
  // ellipsis in the middle of a value that fits.
  renderTag({ label: 'ab', maxWidth: '20ch', truncate: 'middle' });

  expect(document.querySelector('.reqore-tag-label-head').textContent).toBe('ab');
  expect(document.querySelector('.reqore-tag-label-tail').textContent).toBe('');
});

test('Truncates a <Tag /> at the end by default', () => {
  renderTag({ label: 'https://host/webhooks/paddle-notifications', maxWidth: '20ch' });

  expect(document.querySelector('.reqore-tag-label')).toBeTruthy();
  expect(document.querySelector('.reqore-tag-label-head')).toBeNull();
});

test('Ends an uncapped <Tag /> at its end even when asked to truncate in the middle', () => {
  // A middle cut keeps a tail of a known share of a known box, which only a cap gives.
  // Without one the label is not split into two elements; it ends in an ellipsis if
  // its container is narrower than it, as every uncapped label does.
  renderTag({ label: 'https://host/webhooks/paddle-notifications', truncate: 'middle' });

  expect(tagLabel()).toBeTruthy();
  expect(document.querySelector('.reqore-tag-label-head')).toBeNull();
  expect(document.querySelector('.reqore-tag-label-tail')).toBeNull();
});

test('Does not split a numeric <Tag /> label', () => {
  // A number has no head and tail worth telling apart, and Array.from would have to
  // be handed a string anyway.
  renderTag({ label: 1234567890, maxWidth: '4ch', truncate: 'middle' });

  expect(document.querySelector('.reqore-tag-label-head')).toBeNull();
  expect(document.querySelector('.reqore-tag-label').textContent).toBe('1234567890');
});

test('Splits a middle-truncated <Tag /> label even when it fits', () => {
  // CSS cannot know whether the label overflows without measuring, which is the whole
  // point of doing this in CSS — so the split is unconditional. The rendered text is
  // unchanged; only the node boundary is new, and a consumer querying by text has to
  // match across it.
  renderTag({ label: 'short', maxWidth: '40ch', truncate: 'middle' });

  const label = document.querySelector('.reqore-tag-label') as HTMLElement;

  expect(label.textContent).toBe('short');
  expect(document.querySelector('.reqore-tag-label-head')).toBeTruthy();
});

test('Gives a capped <Tag /> label the room its key does not need', () => {
  // A key normally grows to share the tag with the label, which is right when the tag
  // sizes to its content. Under a cap it starved the label: the key took half the
  // width to render four characters, and the tail — which is not allowed to shrink —
  // ran out past the tag's edge, leaving a hole where the key's unused half was.
  renderTag({
    labelKey: 'POST',
    label: 'https://host:8011/webhooks/paddle-notifications',
    maxWidth: '30ch',
    truncate: 'middle',
  });

  expect(getComputedStyle(document.querySelector('.reqore-tag-key-content')).flexGrow).toBe('0');
});

test('Still splits an uncapped key/value <Tag /> evenly', () => {
  // The even split is the whole point of a key/value tag; only a cap changes it.
  renderTag({ labelKey: 'Key', label: 'value' });

  expect(getComputedStyle(document.querySelector('.reqore-tag-key-content')).flexGrow).toBe('1');
});

test('A minimal tag with a grey intent does not label itself black on a dark wash', () => {
  /* A minimal tag paints its colour at 20% alpha, so the label sits on mostly
     the surface underneath — not on the colour. For a chromatic colour the
     label is a light tint of it; for an ACHROMATIC one there is no tint to
     take, and it used to fall through to the readable colour for that colour at
     FULL strength. `muted` is near-white, so that returned BLACK, and the tag
     rendered black text on a 20% wash over a near-black page.

     Reported as "black text on a dark grey background; it's very hard to read",
     and true of every minimal tag with a grey intent. */
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag minimal intent='muted' label='spans several interfaces' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

  const tag = document.querySelector('.reqore-tag') as HTMLElement;
  const color = getComputedStyle(tag).color;

  expect(color).not.toBe('rgb(0, 0, 0)');
  expect(color).not.toBe('#000000');
});

describe('appearance', () => {
  const renderTags = (tags: React.ReactNode, main?: `#${string}`) =>
    render(
      <ReqoreUIProvider theme={main ? { main } : undefined}>
        <ReqoreLayoutContent>
          <ReqoreContent>{tags}</ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

  const tagStyle = (index = 0) =>
    window.getComputedStyle(document.querySelectorAll('.reqore-tag')[index]);

  test('solid is the default and is what a tag without the prop renders', () => {
    renderTags(
      <>
        <ReqoreTag intent='success' label='Default' />
        <ReqoreTag intent='success' label='Solid' appearance='solid' />
      </>
    );

    expect(tagStyle(0).backgroundColor).toBe(tagStyle(1).backgroundColor);
    expect(tagStyle(0).color).toBe(tagStyle(1).color);
    // The solid tag is filled with the intent colour (#0A6640).
    expect(tagStyle(0).backgroundColor).toBe('rgb(10, 102, 64)');
  });

  test('soft draws a ring and a 20% wash of the colour, and colours the label', () => {
    renderTags(<ReqoreTag intent='success' label='Soft' appearance='soft' />);

    expect(tagStyle().backgroundColor).toBe('rgba(10, 102, 64, 0.2)');
    expect(tagStyle().boxShadow).toContain('inset 0 0 0 1px');
    // The label keeps the hue: green, not the white a solid tag would use.
    const [r, g, b] = tagStyle().color.match(/\d+/g).map(Number);
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
  });

  test('text colours only the label: no background and no ring', () => {
    renderTags(<ReqoreTag intent='danger' label='Text' appearance='text' />);

    expect(tagStyle().backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(tagStyle().boxShadow).toBe('none');
    const [r, g, b] = tagStyle().color.match(/\d+/g).map(Number);
    expect(r).toBeGreaterThan(g);
    expect(r).toBeGreaterThan(b);
  });

  test('the label is darkened on a light theme and lightened on a dark one', () => {
    renderTags(<ReqoreTag intent='pending' label='Light' appearance='text' />, '#f4f4f4');
    const onLight = tagStyle().color;
    cleanup();

    renderTags(<ReqoreTag intent='pending' label='Dark' appearance='text' />, '#222222');
    const onDark = tagStyle().color;

    const lightness = (color: string) =>
      color
        .match(/\d+/g)
        .slice(0, 3)
        .map(Number)
        .reduce((sum, value) => sum + value, 0);

    expect(lightness(onLight)).toBeLessThan(lightness(onDark));
  });

  test('a tag group hands its appearance to tags that do not set their own', () => {
    renderTags(
      <ReqoreTagGroup appearance='text'>
        <ReqoreTag intent='info' label='From group' />
        <ReqoreTag intent='info' label='Own' appearance='solid' />
      </ReqoreTagGroup>
    );

    expect(tagStyle(0).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(tagStyle(1).backgroundColor).toBe('rgb(7, 118, 203)');
  });

  test('effect.color is the colour when there is no intent or color', () => {
    renderTags(
      <ReqoreTag label='Effect' appearance='soft' effect={{ color: '#8e44ad' }} />
    );

    expect(tagStyle().backgroundColor).toBe('rgba(142, 68, 173, 0.2)');
  });
});

describe('ReqoreTag inline', () => {
  afterEach(cleanup);

  const renderInSentence = (inline?: boolean) =>
    render(
      <ReqoreUIProvider>
        <ReqoreLayoutContent>
          <ReqoreContent>
            <p>
              The key is order-
              <ReqoreTag
                inline={inline}
                icon='PriceTag3Line'
                label='Receive order › Customer › Shipping address › Postal code'
              />
              -suffix.
            </p>
          </ReqoreContent>
        </ReqoreLayoutContent>
      </ReqoreUIProvider>
    );

  test('a tag inside a sentence is inline all the way down, so it wraps with the words', () => {
    renderInSentence(true);
    const tag = document.querySelector<HTMLElement>('.reqore-tag')!;
    const style = window.getComputedStyle(tag);

    expect(style.display).toBe('inline');
    expect(style.whiteSpace).toBe('normal');
    expect(window.getComputedStyle(tag.querySelector('.reqore-tag-content')!).display).toBe(
      'inline'
    );
    // the leading icon stays one small box on the line, not a line of its own
    expect(window.getComputedStyle(tag.querySelector('.reqore-tag-key-content')!).display).toBe(
      'inline-flex'
    );
    // its whole label is there, and the flag is not an attribute of the element
    expect(tag.textContent).toContain('Postal code');
    expect(tag.hasAttribute('inline')).toBe(false);
  });

  test('without inline a tag stays the one box it always was', () => {
    renderInSentence();
    const tag = document.querySelector<HTMLElement>('.reqore-tag')!;

    expect(window.getComputedStyle(tag).display).toBe('inline-flex');
  });
});

test('labelRef reaches the element that cuts the label, and no attribute', () => {
  const LONG = 'https://host/webhooks/payment-notifications';
  const end = React.createRef<HTMLSpanElement>();

  renderTag({ label: LONG, maxWidth: '20ch', labelRef: end });
  expect(end.current).toBe(tagLabel());
  expect(tag()).not.toHaveAttribute('labelref');
  expect(tag()).not.toHaveAttribute('labelRef');
  cleanup();

  const middle = React.createRef<HTMLSpanElement>();

  renderTag({ label: LONG, maxWidth: '20ch', truncate: 'middle', labelRef: middle });
  expect(middle.current).toBe(document.querySelector('.reqore-tag-label-head'));
  cleanup();

  // a keyed tag draws its label in its own box, which cuts it
  const keyed = React.createRef<HTMLSpanElement>();

  renderTag({ label: 'Orders', labelKey: 'Kind', labelRef: keyed });
  expect(keyed.current).toHaveTextContent('Orders');
  expect(keyed.current?.parentElement).toHaveClass('reqore-tag-content');
});
