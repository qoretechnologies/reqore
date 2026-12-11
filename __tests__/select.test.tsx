import { act, fireEvent, render, screen, within } from '@testing-library/react';
import React from 'react';
import { ReqoreSelect, ReqoreUIProvider } from '../src';
import { IReqoreSelectSingleProps } from '../src/components/Select';
import { MultiSelectItems } from '../src/mock/multiSelect';

beforeAll(() => {
  vi.setConfig({ testTimeout: 30000 });
  vi.useFakeTimers();
});

const SelectTestComponent = ({
  onValueChange,
  value,
  ...rest
}: Partial<IReqoreSelectSingleProps>) => {
  const [selected, setSelected] = React.useState<string | undefined>(value);

  return (
    <ReqoreUIProvider>
      <ReqoreSelect
        {...rest}
        value={selected}
        onValueChange={(value) => {
          setSelected(value);
          onValueChange?.(value);
        }}
      />
    </ReqoreUIProvider>
  );
};

test('Renders empty <ReqoreSelect />', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} />);
  });

  vi.advanceTimersByTime(1);

  expect(screen.getByText('No value selected')).toBeTruthy();
  expect(document.querySelectorAll('.reqore-input')?.length).toBe(1);
  expect(document.querySelector('.reqore-input')?.getAttribute('disabled')).toBe(null);
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(0);
  // The "nothing selected" tag
  expect(document.querySelectorAll('.reqore-tag').length).toBe(1);
});

test('Renders <ReqoreSelect /> with a value as a single chip', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} value='Existing item 3' />);
  });

  vi.advanceTimersByTime(1);

  expect(document.querySelectorAll('.reqore-tag').length).toBe(1);
  expect(screen.getByText('Existing item 3')).toBeTruthy();
  expect(screen.queryByText('No value selected')).toBe(null);
});

test('Renders <ReqoreSelect /> with a value that is not among the items', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} value='$.create.body.sku' />);
  });

  vi.advanceTimersByTime(1);

  // A value with no matching item still gets a chip; without it the value is
  // held but nothing is drawn, which reads as "nothing is selected".
  expect(document.querySelectorAll('.reqore-tag').length).toBe(1);
  expect(screen.getByText('$.create.body.sku')).toBeTruthy();
});

test('Renders <ReqoreSelect /> and clears the value by removing the chip', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        value='Existing item 3'
        onValueChange={onValueChange}
      />
    );
  });

  vi.advanceTimersByTime(1);

  // The chip is removable by default, unlike the multi select's
  fireEvent.click(document.querySelector('.reqore-tag-remove')!);

  expect(onValueChange).toHaveBeenNthCalledWith(1, undefined);
  expect(screen.getByText('No value selected')).toBeTruthy();
});

test('Renders <ReqoreSelect /> and REPLACES the value when another item is picked', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        value='Existing item 3'
        onValueChange={onValueChange}
      />
    );
  });

  // the list opens at a press on the box, not at a focus

  fireEvent.focus(document.querySelector('.reqore-input')!);

  fireEvent.click(document.querySelector('.reqore-input')!);

  vi.advanceTimersByTime(1);

  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(1);

  fireEvent.click(screen.getAllByText('Existing item 1').at(-1)!);

  // A scalar, not a list, and the previous value is gone
  expect(onValueChange).toHaveBeenNthCalledWith(1, 'Existing item 1');
  expect(document.querySelectorAll('.reqore-tag').length).toBe(1);
  expect(screen.getByText('Existing item 1')).toBeTruthy();
  // The list closes once a value is picked, unlike the multi select's
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(0);
});

test('Renders <ReqoreSelect /> and deselects the value by picking it again', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        value='Existing item 3'
        onValueChange={onValueChange}
      />
    );
  });

  // the list opens at a press on the box, not at a focus

  fireEvent.focus(document.querySelector('.reqore-input')!);

  fireEvent.click(document.querySelector('.reqore-input')!);

  vi.advanceTimersByTime(1);

  fireEvent.click(screen.getAllByText('Existing item 3').at(-1)!);

  expect(onValueChange).toHaveBeenNthCalledWith(1, undefined);
  expect(screen.getByText('No value selected')).toBeTruthy();
});

test('Renders <ReqoreSelect /> and does not select a disabled item', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} onValueChange={onValueChange} />);
  });

  // the list opens at a press on the box, not at a focus

  fireEvent.focus(document.querySelector('.reqore-input')!);

  fireEvent.click(document.querySelector('.reqore-input')!);

  vi.advanceTimersByTime(1);

  fireEvent.click(screen.getAllByText('Disabled item').at(-1)!);

  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByText('No value selected')).toBeTruthy();
});

test('Renders disabled <ReqoreSelect /> when there are no items and none can be created', () => {
  act(() => {
    render(<SelectTestComponent />);
  });

  // the list opens at a press on the box, not at a focus

  fireEvent.focus(document.querySelector('.reqore-input')!);

  fireEvent.click(document.querySelector('.reqore-input')!);

  expect(document.querySelector('.reqore-input')?.getAttribute('disabled')).toBe('');
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(0);
});

test('Renders <ReqoreSelect /> that can create a value outside the item list', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        canCreateItems
        onValueChange={onValueChange}
      />
    );
  });

  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: '$.create.body.sku' },
  });

  vi.advanceTimersByTime(1);

  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(1);
  expect(screen.getAllByText('Create new "$.create.body.sku"')).toBeTruthy();

  fireEvent.click(screen.getAllByText('Create new "$.create.body.sku"').at(-1)!);

  expect(onValueChange).toHaveBeenNthCalledWith(1, '$.create.body.sku');
  expect(document.querySelectorAll('.reqore-tag').length).toBe(1);
  expect(screen.getByText('$.create.body.sku')).toBeTruthy();
});

test('Renders <ReqoreSelect /> without a divider when nothing matched', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} canCreateItems />);
  });

  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: 'nothing matches this' },
  });

  vi.advanceTimersByTime(1);

  expect(screen.getAllByText('Create new "nothing matches this"')).toBeTruthy();
  expect(screen.getAllByText('No existing value found')).toBeTruthy();
  // The divider would head a section whose only content says it is empty
  expect(screen.queryByText('Values matching your query')).toBe(null);
});

/** The row of the dropdown that carries the given words. */
const listRow = (label: string) =>
  screen.getAllByText(label).at(-1)!.closest('.reqore-menu-item') as HTMLElement;

test('Renders <ReqoreSelect /> offering the typed text in green by default', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} canCreateItems />);
  });

  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: 'nothing matches this' },
  });

  vi.advanceTimersByTime(1);

  expect(getComputedStyle(listRow('Create new "nothing matches this"')).backgroundImage).toContain(
    'gradient'
  );
});

test('Renders <ReqoreSelect /> offering the typed text as its consumer words and draws it', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        canCreateItems
        enterKeySelects
        onValueChange={onValueChange}
        // an answer in the person's own words: not a new record, so not green, and said as using the text
        createItemProps={(query) => ({ label: `Use “${query}”`, icon: 'CornerDownLeftLine', effect: undefined })}
        showNoMatchWhileCreating={false}
      />
    );
  });

  fireEvent.focus(document.querySelector('.reqore-input')!);
  fireEvent.click(document.querySelector('.reqore-input')!);
  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: 'Orders come from the shop' },
  });

  vi.advanceTimersByTime(1);

  const offer = listRow('Use “Orders come from the shop”');
  expect(offer).toBeTruthy();
  expect(getComputedStyle(offer).backgroundImage).not.toContain('gradient');
  // the offer is the only thing said: no line about values that do not exist
  expect(screen.queryByText('No existing value found')).toBe(null);
  expect(screen.queryByText(/^Create new/)).toBe(null);

  fireEvent.keyDown(document.querySelector('.reqore-input')!, { key: 'Enter' });

  expect(onValueChange).toHaveBeenNthCalledWith(1, 'Orders come from the shop');
});

test('Renders <ReqoreSelect /> keeping the no-match line when the typed text is NOT offered', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} showNoMatchWhileCreating={false} />);
  });

  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: 'nothing matches this' },
  });

  vi.advanceTimersByTime(1);

  // nothing else would say why the list is empty
  expect(screen.getAllByText('No existing value found')).toBeTruthy();
});

test('Renders <ReqoreSelect /> with a divider above the values that DID match', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} canCreateItems />);
  });

  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: 'Existing item' },
  });

  vi.advanceTimersByTime(1);

  expect(screen.getAllByText('Create new "Existing item"')).toBeTruthy();
  expect(screen.getByText('Values matching your query')).toBeTruthy();
});

test('Renders <ReqoreSelect /> that creates a value with the ENTER key', () => {
  const onValueChange = vi.fn();

  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        canCreateItems
        enterKeySelects
        onValueChange={onValueChange}
      />
    );
  });

  // the list opens at a press on the box, not at a focus

  fireEvent.focus(document.querySelector('.reqore-input')!);

  fireEvent.click(document.querySelector('.reqore-input')!);
  fireEvent.change(document.querySelector('.reqore-input')!, {
    target: { value: '$.create.status' },
  });

  vi.advanceTimersByTime(1);

  fireEvent.keyDown(document.querySelector('.reqore-input')!, { key: 'Enter' });

  expect(onValueChange).toHaveBeenNthCalledWith(1, '$.create.status');
  expect(screen.getByText('$.create.status')).toBeTruthy();
});

test('Renders <ReqoreSelect /> with an empty string as no selection', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} value='' />);
  });

  vi.advanceTimersByTime(1);

  // An empty value cannot be seen and cannot be removed, so it must not read
  // as a selection
  expect(screen.getByText('No value selected')).toBeTruthy();
});

test('Renders <ReqoreSelect /> with a non-removable chip', () => {
  act(() => {
    render(
      <SelectTestComponent
        items={MultiSelectItems}
        value='Existing item 3'
        canRemoveItems={false}
      />
    );
  });

  vi.advanceTimersByTime(1);

  expect(document.querySelectorAll('.reqore-tag').length).toBe(1);
  expect(document.querySelectorAll('.reqore-tag-remove').length).toBe(0);
});

test('Renders <ReqoreSelect multi /> holding many values', () => {
  const onValueChange = vi.fn();

  const MultiTestComponent = () => {
    const [selected, setSelected] = React.useState<string[]>(['Existing item 1']);

    return (
      <ReqoreUIProvider>
        <ReqoreSelect
          multi
          items={MultiSelectItems}
          canRemoveItems
          value={selected}
          onValueChange={(value) => {
            setSelected(value);
            onValueChange(value);
          }}
        />
      </ReqoreUIProvider>
    );
  };

  act(() => {
    render(<MultiTestComponent />);
  });

  // the list opens at a press on the box, not at a focus

  fireEvent.focus(document.querySelector('.reqore-input')!);

  fireEvent.click(document.querySelector('.reqore-input')!);

  vi.advanceTimersByTime(1);

  fireEvent.click(screen.getAllByText('Existing item 3').at(-1)!);

  // `multi` ADDS rather than replaces, and hands back an array — the whole
  // point of the discriminant
  expect(onValueChange).toHaveBeenNthCalledWith(1, ['Existing item 1', 'Existing item 3']);
  expect(document.querySelectorAll('.reqore-tag').length).toBe(2);
});

test('Renders <ReqoreSelect multi /> with the multi labels, not the single ones', () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <ReqoreSelect multi items={MultiSelectItems} value={[]} onValueChange={vi.fn()} />
      </ReqoreUIProvider>
    );
  });

  vi.advanceTimersByTime(1);

  // The single-value defaults must not leak into the multi path — that path is
  // a pure rename of ReqoreMultiSelect and has to render exactly as before
  expect(screen.getByText('No items selected')).toBeTruthy();
  expect(screen.queryByText('No value selected')).toBe(null);
});

test('A focus alone leaves the list closed; a key or a press on the box opens it', () => {
  act(() => {
    render(<SelectTestComponent items={MultiSelectItems} />);
  });

  const box = document.querySelector('.reqore-input') as HTMLInputElement;

  // a form puts the caret in its first field: that is no request for the list
  act(() => {
    box.focus();
    fireEvent.focus(box);
  });
  vi.advanceTimersByTime(1);
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(0);

  // the keyboard asks for it
  act(() => {
    fireEvent.keyDown(box, { key: 'ArrowDown' });
  });
  vi.advanceTimersByTime(1);
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(1);

  act(() => {
    fireEvent.keyDown(document, { key: 'Escape' });
  });
  vi.advanceTimersByTime(1);
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(0);

  // and so does a press
  act(() => {
    fireEvent.click(box);
  });
  vi.advanceTimersByTime(1);
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(1);
});

test('A pick from the list gives the focus back to the box, and the list stays closed', () => {
  let container!: HTMLElement;
  act(() => {
    ({ container } = render(<SelectTestComponent items={MultiSelectItems} />));
  });

  const box = container.querySelector('.reqore-input') as HTMLInputElement;
  act(() => {
    box.focus();
    fireEvent.click(box);
  });
  vi.advanceTimersByTime(1);

  const list = document.querySelector('.reqore-popover-content') as HTMLElement;
  const choice = within(list).getAllByText('Existing item 3')[0];
  act(() => {
    (choice.closest('button') ?? choice).focus();
    fireEvent.click(choice);
  });
  act(() => {
    vi.advanceTimersByTime(50);
  });

  expect(document.activeElement).toBe(box);
  expect(document.querySelectorAll('.reqore-popover-content').length).toBe(0);
});

test('selectedItemWrap lets every chosen chip wrap, a typed value no item offers too, unless the item says otherwise', () => {
  const typed = 'warehouse/eu-central/returns/awaiting-inspection/second-pass';
  const chipOf = (text: string) => screen.getByText(text).closest('.reqore-tag') as HTMLElement;
  const type = (text: string) => {
    fireEvent.focus(document.querySelector('.reqore-input')!);
    fireEvent.click(document.querySelector('.reqore-input')!);
    fireEvent.change(document.querySelector('.reqore-input')!, { target: { value: text } });
    vi.advanceTimersByTime(1);
    fireEvent.keyDown(document.querySelector('.reqore-input')!, { key: 'Enter' });
  };

  // a typed value: its chip wraps instead of ending in an ellipsis
  let view: ReturnType<typeof render>;
  act(() => {
    view = render(
      <SelectTestComponent
        items={MultiSelectItems}
        canCreateItems
        enterKeySelects
        selectedItemWrap
      />
    );
  });
  type(typed);
  expect(chipOf(typed).querySelector('.reqore-tag-label')).toBeNull();
  expect(
    getComputedStyle(chipOf(typed).querySelector('.reqore-tag-content') as HTMLElement).whiteSpace
  ).not.toBe('nowrap');
  act(() => view.unmount());

  // without it the same chip ends in an ellipsis, as before
  act(() => {
    view = render(<SelectTestComponent items={MultiSelectItems} canCreateItems enterKeySelects />);
  });
  type(typed);
  expect(chipOf(typed).querySelector('.reqore-tag-label')).not.toBeNull();
  act(() => view.unmount());

  // an item's own wrap wins
  act(() => {
    render(
      <SelectTestComponent
        items={[{ value: 'Existing item 1', wrap: false }]}
        value='Existing item 1'
        selectedItemWrap
      />
    );
  });
  vi.advanceTimersByTime(1);
  expect(chipOf('Existing item 1').querySelector('.reqore-tag-label')).not.toBeNull();
});
