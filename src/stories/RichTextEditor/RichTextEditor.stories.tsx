import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { StoryObj } from '@storybook/react';
import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Editor, NodeEntry, Range, Text, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { RenderLeafProps } from 'slate-react/dist/components/editable';
import { ReqoreSpan } from '../../components/Span';
import { useMount } from 'react-use';
import { _testsClickButton, _testsWaitForText } from '../../../__tests__/utils';
import { ReqoreRichTextEditor, TReqoreRichTextEditorRef } from '../../components/RichTextEditor';
import { IReqoreTagProps } from '../../components/Tag';
import ReqoreButton from '../../components/Button';
import ReqoreContent from '../../components/Content';
import ReqoreControlGroup from '../../components/ControlGroup';
import ReqoreInput from '../../components/Input';
import ReqoreLayoutContent from '../../components/Layout/content';
import { SIZE_TO_PX } from '../../constants/sizes';
import { IReqoreTheme, IReqoreTypeScale } from '../../constants/theme';
import ReqoreUIProvider from '../../containers/UIProvider';
import { sleep } from '../../helpers/utils';
import { StoryMeta } from '../utils';
import { FlatArg, IconArg, MinimalArg, SizeArg } from '../utils/args';
import { STORY_LOGO } from '../utils/images';

const meta = {
  title: 'Form/RichTextEditor',
  component: ReqoreRichTextEditor,
  render: (args) => {
    const [value, setValue] = useState(args.value);

    return (
      <ReqoreRichTextEditor
        {...args}
        value={value}
        onChange={(val) => {
          setValue(val);
          args.onChange?.(val);
        }}
      />
    );
  },
  argTypes: {
    ...MinimalArg,
    ...FlatArg,
    ...SizeArg,
    ...IconArg('icon', 'Icon'),
  },
} as StoryMeta<typeof ReqoreRichTextEditor>;
type Story = StoryObj<typeof meta>;

export default meta;
export const Empty: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor in its empty state.',
      },
    },
  },};
export const WithPlaceholder: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with a placeholder set.',
      },
    },
  },
  args: {
    placeholder: 'Type something here...',
  },
};
export const WithDefaultValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with a default value pre-set.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [
          { text: 'This is a template ' },
          {
            type: 'tag',
            value: '$data:{id:1}',
            label: 'Discord Message Content',
            children: [{ text: '' }],
          },
          { text: ' inline with text' },
        ],
      },

      {
        type: 'paragraph',
        children: [{ text: 'This is already a new paragraph.' }],
      },
    ],
  },
};

/**
 * Clicking a chip gives the editor a cursor.
 *
 * A chip is an inline VOID — it holds no text of its own — so a click on it has
 * no text position to land in and the browser puts the cursor nowhere. When the
 * whole value IS one chip, as it is for a field holding a single reference,
 * that made the editor impossible to type into at all: the chip covers the
 * control, and clicking it did nothing.
 *
 * In such a field, a path deeper than any offered candidate — the case a
 * rich-text control exists for — could not be written by hand.
 *
 * The cursor lands AFTER the chip, which is where a walk is continued.
 */
export const ClickingATagPlacesTheCursor: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Clicks a chip that is the entire value and types — the cursor must land after the chip so the text is appended to it.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [
          { text: '' },
          {
            type: 'tag',
            value: '$.order.id',
            label: 'id',
            children: [{ text: '' }],
          },
          { text: '' },
        ],
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el).toBeTruthy();
      return el!;
    });

    // Slate wraps a void in its own span and the tag that carries the click
    // handler is a CHILD of it, so a click dispatched on the wrapper never
    // reaches it — events bubble up, not down. Click the tag's LABEL: on a
    // short label the chip's geometric centre is its `×`, which removes the
    // chip and would make this pass or fail for the wrong reason.
    const chip = await waitFor(() => {
      const wrapper = doc.querySelector<HTMLElement>('[data-slate-void="true"]');
      expect(wrapper).toBeTruthy();
      const label = Array.from(wrapper!.querySelectorAll<HTMLElement>('*')).find(
        (el) =>
          el.textContent === 'id' && !el.className.toString().includes('reqore-tag-remove')
      );
      expect(label).toBeTruthy();
      return label!;
    });

    await userEvent.click(chip);
    await userEvent.keyboard('.value');

    // Appended to the chip, not inserted before it: the reference is extended.
    // Appended to the chip, not inserted before it: the reference is extended.
    // The chip and the typed run are separate DOM nodes, so `innerText` puts
    // layout whitespace between them; the ORDER is what is being asserted.
    await waitFor(() =>
      expect(editor.innerText.replace(/[\s\uFEFF]/g, '')).toContain('id.value')
    );
  },
};

/** A computed color's channels. */
const channelsOf = (color: string) => (color.match(/[\d.]+/g) || []).map(Number);

/** Whether a color is a grey: its channels within a few steps of each other. */
const isGrey = (color: string) => {
  const [r, g, b] = channelsOf(color);
  return Math.max(r, g, b) - Math.min(r, g, b) <= 12;
};

export const ASelectedChipKeepsItsLook: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Selects the whole text, a chip with it. The chip in the selection keeps its own look, the plain chip, with a ring in the text colour around it: it was painted blue, and blue says only that a filter is on.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [
          { text: 'Order ' },
          { type: 'tag', value: '$.order.id', label: 'id', children: [{ text: '' }] },
          { text: ' was received' },
        ],
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el).toBeTruthy();
      return el!;
    });
    const chip = () => {
      // Slate's void attributes are spread onto the tag itself
      const tag = doc.querySelector<HTMLElement>(
        '.reqore-tag[data-slate-void="true"], [data-slate-void="true"] .reqore-tag'
      );
      expect(tag, 'the chip').toBeTruthy();
      return tag!;
    };
    const unselected = getComputedStyle(await waitFor(chip)).backgroundColor;

    await userEvent.click(editor);
    await userEvent.keyboard('{Control>}a{/Control}');
    await waitFor(() => expect(chip().classList.contains('reqore-tag-selected')).toBe(true));

    const { backgroundColor, boxShadow } = getComputedStyle(await waitFor(chip));
    await expect(backgroundColor, 'the chip keeps its own surface').toBe(unselected);
    await expect(isGrey(backgroundColor), `the chip is not blue: ${backgroundColor}`).toBe(true);
    // the ring that says it is chosen, in the text colour
    await expect(boxShadow).not.toBe('none');
    await expect(isGrey(boxShadow), `the ring is not blue: ${boxShadow}`).toBe(true);
  },
};

export const WithCustomStyle: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with custom inline styling.',
      },
    },
  },
  args: {
    ...WithDefaultValue.args,
    size: 'small',
    intent: 'warning',
    minimal: true,
  },
};

export const Readonly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor in its read-only state.',
      },
    },
  },
  args: {
    ...WithDefaultValue.args,
    readOnly: true,
  },
};

export const WithCustomTags: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with custom tag content.',
      },
    },
  },
  args: {
    actions: {
      styling: true,
      undo: true,
      redo: true,
    },
    value: [
      {
        type: 'paragraph',
        children: [
          { text: 'This is a template ' },
          {
            type: 'tag',
            value: '$data:{id:1}',
            label: 'Discord Message Content',
            children: [{ text: '' }],
          },
          {
            type: 'tag',
            value: '$data:{id:3}',
            label: 'Item With Metadata',
            metadata: {
              image: STORY_LOGO,
              labelKey: 'Qore',
            },
            children: [{ text: '' }],
          },
          { text: ' inline with text' },
        ],
      },

      {
        type: 'paragraph',
        children: [{ text: 'This is already a new paragraph.' }],
      },

      {
        type: 'paragraph',
        children: [
          {
            type: 'tag',
            value: '$data:{id:2}',
            label: 'Discord Message Embed',
            children: [{ text: '' }],
          },
        ],
      },

      {
        type: 'paragraph',
        children: [
          { text: 'Another paragraph with a custom tag ' },
          {
            type: 'tag',
            value: '@test',
            label: 'Someone Mentioned',
            children: [{ text: '' }],
          },
        ],
      },
    ],
    getTagProps: (tag): IReqoreTagProps => {
      if (tag.value.toString().startsWith('@')) {
        return {
          intent: 'success',
          icon: 'AtLine',
        };
      } else {
        if (tag.metadata) {
          return {
            intent: 'warning',
            icon: 'AtLine',
            leftIconProps: {
              image: tag.metadata.image,
            },
            labelKey: tag.metadata.labelKey,
          };
        }

        return {
          intent: 'info',
          icon: 'MoneyDollarCircleLine',
        };
      }
    },
    tagsProps: {
      icon: 'UserLine',
    },
    tags: {
      template: {
        label: 'Templates',
        icon: 'MoneyDollarCircleLine',
        description: 'Templates to be used in the editor',
        items: [
          {
            label: 'Discord Message Content',
            value: '$data:{id:1}',
          },
          {
            label: 'Discord Message Embed',
            value: '$data:{id:2}',
          },
          {
            label: 'Item With Metadata',
            value: '$data:{id:3}',
            metadata: {
              image: STORY_LOGO,
              labelKey: 'Qore',
            },
          },
        ],
      },
      mention: {
        label: 'Mentions',
        icon: 'AtLine',
        description: 'Mentions to be used in the editor',
        items: [
          {
            label: 'Brad Pitt',
            value: '@brad',
          },
          {
            label: 'Angelina Jolie',
            value: '@angelina',
          },
          {
            label: 'Tom Cruise',
            value: '@tom',
          },
        ],
      },
    },
  },
  play: async () => {
    await expect(document.querySelectorAll('.reqore-tag')).toHaveLength(4);
    await userEvent.click(document.querySelectorAll('.reqore-tag-remove')[1]);
    await expect(document.querySelectorAll('.reqore-tag')).toHaveLength(3);
    await _testsClickButton({ label: 'Mentions' });
    await userEvent.click(document.querySelector('div[contenteditable]'));
    await sleep(500);
    await _testsClickButton({ label: 'Brad Pitt' });
    await sleep(500);
    await expect(document.querySelectorAll('.reqore-tag')).toHaveLength(4);
  },
};

/** One line holding a chip, for the editors below. */
const A_LINE_WITH_A_CHIP = [
  {
    type: 'paragraph' as const,
    children: [
      { text: 'Send to ' },
      {
        type: 'tag' as const,
        value: '$data:{id:1}',
        label: 'Customer name',
        children: [{ text: '' }],
      },
      { text: ' when the order ships' },
    ],
  },
];

const CHIP_SAYS_SMALL = (): IReqoreTagProps => ({ size: 'small', intent: 'info' });
const CHIP_SAYS_NO_SIZE = (): IReqoreTagProps => ({ intent: 'info' });

/**
 * A chip that says its own size is that size; one that does not is a size less than its editor. The editor's
 * size used to win: a chip that has to be `small` for a finger to press it was `tiny` in a `small` editor, its
 * label taller than its box (a reference chip).
 */
export const AChipKeepsTheSizeItAsksFor: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders two small editors holding the same line and chip, "Customer name". The first chip asks to be small and is small, 20px tall; the second asks for no size and is a size less than its editor, tiny, 17px tall (the editor draws its chips as badges).',
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}>
      <div className='story-chip-asks-small'>
        <ReqoreRichTextEditor
          size='small'
          value={A_LINE_WITH_A_CHIP}
          onChange={() => undefined}
          getTagProps={CHIP_SAYS_SMALL}
        />
      </div>
      <div className='story-chip-asks-no-size'>
        <ReqoreRichTextEditor
          size='small'
          value={A_LINE_WITH_A_CHIP}
          onChange={() => undefined}
          getTagProps={CHIP_SAYS_NO_SIZE}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const chipIn = (editor: string) =>
      canvasElement.querySelector<HTMLElement>(`.${editor} .reqore-tag`);
    await waitFor(() => expect(chipIn('story-chip-asks-small')).toBeTruthy());
    // asked to be small: small, whatever the editor's size
    await expect(chipIn('story-chip-asks-small')!.getBoundingClientRect().height).toBe(20);
    // asked for no size: a size less than the small editor
    await expect(chipIn('story-chip-asks-no-size')!.getBoundingClientRect().height).toBe(17);
  },
};

/** A type scale whose small controls set 13px text, as an app's own theme can. */
const LINE_TYPE_SCALE: IReqoreTypeScale = {
  text: { micro: 11, tiny: 12, small: 13, normal: 14, big: 16, huge: 20, massive: 28 },
  control: { micro: 11, tiny: 12, small: 13, normal: 14, big: 15, huge: 18, massive: 21 },
  tag: { micro: 10, tiny: 11, small: 12, normal: 13, big: 15, huge: 18, massive: 21 },
  lineHeight: 1.45,
};
const LINE_THEME: Partial<IReqoreTheme> = { main: '#121212', typeScale: LINE_TYPE_SCALE };
const A_LINE_WITHOUT_A_CHIP = [
  { type: 'paragraph' as const, children: [{ text: 'Send to the customer when the order ships' }] },
];
const CHIP_SAYS_ITS_EDITORS_SIZE = {
  small: (): IReqoreTagProps => ({ size: 'small', intent: 'info' }),
  normal: (): IReqoreTagProps => ({ size: 'normal', intent: 'info' }),
};
const LINE_ROWS = [
  { name: 'no-chip', value: A_LINE_WITHOUT_A_CHIP, getTagProps: undefined },
  { name: 'chip-one-less', value: A_LINE_WITH_A_CHIP, getTagProps: CHIP_SAYS_NO_SIZE },
  { name: 'chip-its-size', value: A_LINE_WITH_A_CHIP, getTagProps: 'own' as const },
];

/**
 * A chip sits in its line and does not make it taller: a one-line editor with a chip is as tall as one without,
 * and as tall as a button of its size beside it. A chip as tall as the line or taller reaches over the line's
 * edges into the editor's padding instead.
 */
export const AChipDoesNotMakeTheLineTaller: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders small and normal one-line editors under a theme type scale (13px small controls, line height 1.45), each beside a button of its size: one without a chip, one with a chip a size less, one with a chip of its own size. Every editor is as tall as the button beside it.',
      },
    },
  },
  render: () => (
    <ReqoreUIProvider theme={LINE_THEME}>
      <ReqoreLayoutContent>
        <ReqoreContent style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 24, maxWidth: 560 }}>
          {(['small', 'normal'] as const).map((editorSize) =>
            LINE_ROWS.map(({ name, value, getTagProps }) => (
              <ReqoreControlGroup key={`${editorSize}-${name}`} className={`story-line-${editorSize}-${name}`}>
                <ReqoreRichTextEditor
                  size={editorSize}
                  value={value}
                  onChange={() => undefined}
                  getTagProps={getTagProps === 'own' ? CHIP_SAYS_ITS_EDITORS_SIZE[editorSize] : getTagProps}
                />
                <ReqoreButton size={editorSize} fixed>
                  Use a value
                </ReqoreButton>
              </ReqoreControlGroup>
            ))
          )}
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  ),
  play: async ({ canvasElement }) => {
    for (const editorSize of ['small', 'normal'] as const) {
      for (const { name, value } of LINE_ROWS) {
        const row = `.story-line-${editorSize}-${name}`;
        const editor = await waitFor(() => {
          const found = canvasElement.querySelector<HTMLElement>(`${row} [data-slate-editor]`);
          expect(found).toBeTruthy();
          if (value === A_LINE_WITH_A_CHIP) {
            expect(found!.querySelector('.reqore-tag')).toBeTruthy();
          }
          return found!;
        });
        const button = canvasElement.querySelector<HTMLElement>(`${row} .reqore-button`)!;
        // The line is one line tall, chip or not (a normal editor's box is taller than its line, so this is
        // what shows a chip pushing the line apart there).
        await expect(
          editor.firstElementChild!.getBoundingClientRect().height,
          `${editorSize} editor, ${name}: one line`
        ).toBe(parseFloat(getComputedStyle(editor).lineHeight));
        await expect(
          editor.getBoundingClientRect().height,
          `${editorSize} editor, ${name}: as tall as its button`
        ).toBe(button.getBoundingClientRect().height);
        await expect(button.getBoundingClientRect().height).toBe(SIZE_TO_PX[editorSize]);
      }
    }
  },
};

export const ListWithCustomTheme: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor list with a custom theme applied.',
      },
    },
  },
  ...WithCustomTags,
  args: {
    ...WithCustomTags.args,
    tagsListProps: {
      listCustomTheme: {
        main: '#160437',
      },
    },
  },
  play: async () => {
    await expect(document.querySelectorAll('.reqore-tag')).toHaveLength(4);
    await userEvent.click(document.querySelectorAll('.reqore-tag-remove')[1]);
  },
};

export const ListWithCustomIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor list with a custom intent.',
      },
    },
  },
  ...WithCustomTags,
  args: {
    ...WithCustomTags.args,
    tagsListProps: {
      listIntent: 'success',
    },
  },
  play: async () => {
    await expect(document.querySelectorAll('.reqore-tag')).toHaveLength(4);
    await userEvent.click(document.querySelectorAll('.reqore-tag-remove')[1]);
  },
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story: `Renders RichTextEditor in its disabled state. It takes no focus, from the keyboard or from a script, so it draws no focus ring; typing changes nothing and no change is reported.`,
      },
    },
  },
  args: {
    ...WithCustomTags.args,
    disabled: true,
    onChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const editor = await waitFor(() => {
      const el = canvasElement.ownerDocument.querySelector<HTMLElement>(
        '[data-slate-editor="true"]'
      );
      expect(el).toBeTruthy();
      return el!;
    });
    const before = editor.innerText;

    // The mouse never reaches a disabled field, and neither does the focus.
    editor.focus();
    await expect(editor).not.toHaveFocus();
    await userEvent.tab();
    await expect(editor).not.toHaveFocus();
    await userEvent.keyboard('abc');

    await expect(editor).toHaveAttribute('contenteditable', 'false');
    await expect(editor.innerText).toBe(before);
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const WithActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with action buttons attached.',
      },
    },
  },
  args: {
    actions: {
      styling: true,
      undo: true,
      redo: true,
    },
    onChange: (val) => console.log(val),
  },
  play: async () => {
    await userEvent.click(document.querySelector('div[contenteditable]'));
    await userEvent.click(document.querySelector('div[contenteditable]'));
    await userEvent.keyboard('Papa', { delay: 100 });

    /* Typing dismisses the surface these buttons live on — the toolbar shares
       one popover with the template list, and the list has to go away when an
       author writes a value instead of picking one. So it is reopened before
       reaching for undo, which is what a person does too. */
    await userEvent.click(document.querySelector('div[contenteditable]'));
    await sleep(300);

    await expect(document.querySelectorAll('.reqore-button')[3]).toBeEnabled();
    await expect(document.querySelectorAll('.reqore-button')[4]).toBeDisabled();

    await userEvent.click(document.querySelectorAll('.reqore-button')[3]);

    await sleep(1000);

    await expect(document.querySelectorAll('.reqore-button')[3]).toBeDisabled();
    await expect(document.querySelectorAll('.reqore-button')[4]).toBeEnabled();

    await userEvent.click(document.querySelectorAll('.reqore-button')[4]);

    await sleep(1000);

    await expect(document.querySelector('.reqore-textarea')).toHaveTextContent('Papa');
  },
};

export const WithStyling: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with additional inline styling.',
      },
    },
  },
  args: {
    actions: {
      styling: true,
    },
    value: [
      {
        type: 'paragraph',
        children: [{ text: 'This is a styled text', bold: true, italic: true, underline: true }],
      },
    ],
    onChange: (val) => console.log(val),
  },
  play: async () => {
    await userEvent.click(document.querySelector('div[contenteditable]'));
    await userEvent.click(document.querySelector('div[contenteditable]'));
  },
};

export const UpdatesFromInside: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor and updates it from inside the component.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [{ text: 'This is the default text' }],
      },
    ],
    onChange: fn(),
  },
  play: async ({ args }) => {
    await userEvent.click(document.querySelector('div[contenteditable]'));
    await sleep(500);
    // Press left arrow key a few times
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}', {
      delay: 100,
    });
    console.log(args);
    // Type "UPDATED" and a space using the keyboard
    await userEvent.keyboard('UPDATED ', { delay: 100 });
    await sleep(500);
    await expect(args.onChange).toHaveBeenLastCalledWith([
      {
        type: 'paragraph',
        children: [{ text: 'This is the default UPDATED text' }],
      },
    ]);
  },
};

/**
 * Demonstrates the `decorate` prop, used to overlay syntax-highlighting-style
 * marks on top of the document without mutating it. The decorate function
 * receives a `[Node, Path]` entry and returns `Range[]` with custom mark
 * properties; those marks are then read by `customRenderLeaf` to apply
 * styling. This is the standard Slate pattern for syntax highlighting,
 * search highlights, error underlines, etc.
 */
export const WithDecorate: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with the decorate transform applied.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);

    // Highlight occurrences of "TODO" and "ERROR" — the classic
    // syntax-highlighting-via-decorate pattern.
    const decorate = useCallback(([node, path]: NodeEntry): Range[] => {
      const ranges: Range[] = [];
      if (!Text.isText(node)) {
        return ranges;
      }
      const text = node.text;
      const pattern = /\b(TODO|ERROR)\b/g;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(text)) !== null) {
        ranges.push({
          anchor: { path, offset: match.index },
          focus: { path, offset: match.index + match[0].length },
          highlight: match[1] === 'TODO' ? 'todo' : 'error',
        } as Range & { highlight: string });
      }
      return ranges;
    }, []);

    const customRenderLeaf = useCallback(
      ({ attributes, children, leaf }: RenderLeafProps & { leaf: { highlight?: string } }) => (
        <ReqoreSpan
          inline
          {...attributes}
          style={{
            backgroundColor:
              leaf.highlight === 'todo'
                ? 'rgba(255, 217, 0, 0.25)'
                : leaf.highlight === 'error'
                ? 'rgba(255, 60, 60, 0.25)'
                : undefined,
            fontWeight: leaf.highlight ? 600 : undefined,
          }}
        >
          {children}
        </ReqoreSpan>
      ),
      []
    );

    return (
      <ReqoreRichTextEditor
        {...args}
        value={value}
        onChange={(val) => {
          setValue(val);
          args.onChange?.(val);
        }}
        decorate={decorate}
        customRenderLeaf={customRenderLeaf}
      />
    );
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [{ text: 'TODO: ship this feature. ERROR if not done by Friday.' }],
      },
      {
        type: 'paragraph',
        children: [{ text: 'Plain second paragraph with no highlights.' }],
      },
    ],
  },
  play: async () => {
    // Confirm the editor mounted and the document contains the source text;
    // the decorate ranges are applied by Slate as React reconciles, so the
    // text content survives intact.
    await expect(document.querySelector('div[contenteditable]')).toBeInTheDocument();
    await expect(document.querySelector('div[contenteditable]')).toHaveTextContent('TODO');
    await expect(document.querySelector('div[contenteditable]')).toHaveTextContent('ERROR');
  },
};

export const WithCustomRenderLeaf: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor with a custom leaf renderer for the rich-text editor.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [
          { text: 'Normal text, ' },
          { text: 'bold text', bold: true },
          { text: ', and ' },
          { text: 'italic text', italic: true },
          { text: '.' },
        ],
      },
    ],
    customRenderLeaf: ({ attributes, children, leaf }: RenderLeafProps) => (
      <ReqoreSpan
        inline
        {...attributes}
        style={{
          fontWeight: leaf.bold ? 900 : undefined,
          fontStyle: leaf.italic ? 'italic' : undefined,
          color: leaf.bold ? '#ff6b6b' : leaf.italic ? '#4ecdc4' : undefined,
          letterSpacing: leaf.bold ? '0.05em' : undefined,
        }}
      >
        {children}
      </ReqoreSpan>
    ),
  },
  play: async () => {
    await expect(document.querySelector('div[contenteditable]')).toBeInTheDocument();
  },
};

export const UpdatesFromOutside: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor and updates it from outside via the ref/props.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);

    useMount(() => {
      setTimeout(() => {
        setValue([
          {
            type: 'paragraph',
            children: [
              { text: 'This is a NEW UPDATED TEXT', bold: true, italic: true, underline: true },
            ],
          },
        ]);
      }, 1000);
    });

    return (
      <ReqoreRichTextEditor
        {...args}
        value={value}
        onChange={(val) => {
          setValue(val);
          args.onChange?.(val);
        }}
      />
    );
  },
  args: {
    actions: {
      styling: true,
    },
    value: [
      {
        type: 'paragraph',
        children: [
          {
            text: 'This is a styled text that is longer than the one that will be here soon',
            bold: true,
            italic: true,
            underline: true,
          },
        ],
      },
    ],
    onChange: (val) => console.log(val),
  },
  play: async () => {
    await _testsWaitForText('This is a NEW UPDATED TEXT');
  },
};

/**
 * Two clicks, then typing, on a value that already holds a tag.
 *
 * A field holding a `$.result` reference: the author clicks once to focus and
 * again to put the cursor after the template, and the control was then frozen —
 * nothing typed, and the template did not go away either.
 *
 * The existing typing stories miss this shape. `WithActions` double-clicks an
 * EMPTY editor, `UpdatesFromInside` types into one holding only plain text, and
 * `ClickingATagPlacesTheCursor` clicks the chip ITSELF rather than the empty
 * text after it. This one is text + tag + the trailing empty text node, which
 * is where a click past the chip puts the caret.
 */
export const TypingAfterTwoClicksWithATag: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Clicks twice to place the cursor and types — a value that already holds a tag must still accept keyboard input.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [
          { text: 'cvcvcvcv' },
          {
            type: 'tag',
            value: '$.result',
            label: 'result',
            children: [{ text: '' }],
          },
          { text: '' },
        ],
      },
    ],
    onChange: fn(),
  },
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el).toBeTruthy();
      return el!;
    });

    // Exactly as reported: one click to focus, a second to place the cursor.
    await userEvent.click(editor);
    await userEvent.click(editor);

    await userEvent.keyboard('abc');

    // The typed run must actually arrive. Whitespace is stripped because the
    // chip and the typed text are separate DOM nodes and `innerText` puts
    // layout whitespace between them.
    await waitFor(() =>
      expect(editor.innerText.replace(/[\s﻿]/g, '')).toContain('abc')
    );
  },
};

/**
 * Clicking AFTER the tag, then typing.
 *
 * "Trying to position the cursor after the template" is the reported action,
 * and it is not the same click as the ones already covered. `userEvent.click`
 * on the editor lands in its geometric centre — which, on this value, is the
 * text BEFORE the chip. The caret the author is actually asking for goes in the
 * empty text node that follows the void, and that is the position under test.
 *
 * This began as a reproduction of an open defect: the caret was placed in the
 * empty text AFTER the chip (`[0,2]`) and the first keystroke pulled it INTO
 * the chip's own text child (`[0,1,0]`), where typing is silently ignored — the
 * cursor read as placed, `onChange` fired, and the document never changed. The
 * control read as frozen.
 *
 * It is a GUARD now. `repairCaretBesideVoid` on the editable's `onMouseUp`
 * moves the selection out of the void as the click lands, so the keystroke is
 * handled from a position that accepts it. The story fails if that repair is
 * removed or stops reaching this case.
 */
export const TypingAfterClickingPastTheTag: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Clicks the empty text after the chip to place the cursor there, then types — the keystrokes must arrive.',
      },
    },
  },
  args: {
    value: [
      {
        type: 'paragraph',
        children: [
          { text: 'cvcvcvcv' },
          {
            type: 'tag',
            value: '$.result',
            label: 'result',
            children: [{ text: '' }],
          },
          { text: '' },
        ],
      },
    ],
    onChange: fn(),
  },
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el).toBeTruthy();
      return el!;
    });

    await userEvent.click(editor);

    // The leaf that FOLLOWS the void — the position "after the template".
    const trailing = await waitFor(() => {
      const voidEl = doc.querySelector<HTMLElement>('[data-slate-void="true"]');
      expect(voidEl).toBeTruthy();
      let n: Element | null = voidEl!.nextElementSibling;
      while (n && !n.querySelector('[data-slate-leaf="true"]') && !n.matches('[data-slate-leaf="true"]')) {
        n = n.nextElementSibling;
      }
      expect(n).toBeTruthy();
      return n as HTMLElement;
    });

    await userEvent.click(trailing);
    await userEvent.keyboard('abc');

    // The typed run must actually arrive. Whitespace is stripped because the
    // chip and the typed text are separate DOM nodes and `innerText` puts
    // layout whitespace between them.
    await waitFor(() =>
      expect(editor.innerText.replace(/[\s\uFEFF]/g, '')).toContain('abc')
    );
  },
};

/** A value that is one chip and nothing else, as a field holding only a reference is. */
const oneChipValue = [
  {
    type: 'paragraph',
    children: [
      { text: '' },
      { type: 'tag', value: '$.order.id', label: 'id', children: [{ text: '' }] },
      { text: '' },
    ],
  },
];

/** The editor and its chip (Slate's void attributes are on the tag itself). */
const editorAndChip = async (canvasElement: HTMLElement) => {
  const doc = canvasElement.ownerDocument;
  return waitFor(() => {
    const editor = doc.querySelector<HTMLElement>('[contenteditable="true"]');
    const chip = editor?.querySelector<HTMLElement>('.reqore-tag');
    expect(editor).toBeTruthy();
    expect(chip).toBeTruthy();
    return { editor: editor!, chip: chip! };
  });
};

export const TabFromTheTextDoesNotStopOnItsChip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Tab from the text leaves the editor; it does not stop on a chip inside it. The editor is the tab stop and a chip is reached with the caret. A chip that was a tab stop of its own took the focus from the text, and what was typed next was lost.',
      },
    },
  },
  args: { value: oneChipValue as never },
  play: async ({ canvasElement }) => {
    const { editor, chip } = await editorAndChip(canvasElement);

    editor.focus();
    await waitFor(() => expect(canvasElement.ownerDocument.activeElement).toBe(editor));
    await userEvent.tab();

    expect(canvasElement.ownerDocument.activeElement).not.toBe(chip);
    expect(editor.contains(canvasElement.ownerDocument.activeElement)).toBe(false);
  },
};

/** How long the host of the story below takes to hand a value back: longer than the gap between two keys. */
const LATE_ECHO_MS = 120;
/** A reference followed by text: the value the story below starts from. */
const chipThenText = (text: string) => [
  {
    type: 'paragraph',
    children: [
      { text: '' },
      { type: 'tag', value: '$.order.id', label: 'id', children: [{ text: '' }] },
      { text },
    ],
  },
];

export const TypingOnWhileTheValueComesBackLate: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor holding a chip and a slash, in a host that hands each value back 120 ms after the editor reports it. Typed on without waiting for it, a key at a time and then several at once, every key stays where it was typed and the host ends up holding the whole text. A value that was the editor\'s own earlier text, arriving late, used to replace the document: the keys typed since were lost and the caret went to the end.',
      },
    },
    // Interaction-only: the play is the guard, and `ClickingATagPlacesTheCursor` pictures a chip with text after it.
    qlip: { skip: true },
  },
  args: { value: chipThenText('/') as never, onChange: fn() },
  render: (args) => {
    const [value, setValue] = useState(args.value);

    return (
      <ReqoreRichTextEditor
        {...args}
        value={value}
        onChange={(next) => {
          args.onChange?.(next);
          setTimeout(() => setValue(next), LATE_ECHO_MS);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el?.querySelector('.reqore-tag')).toBeTruthy();
      return el!;
    });
    // the caret after the slash, where a click past the line's end puts it
    editor.focus();
    const spots = editor.querySelectorAll('[data-slate-string], [data-slate-zero-width]');
    const last = doc.createTreeWalker(spots[spots.length - 1], NodeFilter.SHOW_TEXT).nextNode() as globalThis.Text;
    doc.getSelection()?.collapse(last, last.length);

    // a key every 40 ms, three keys to an echo; then six keys at once; never waiting for the value to come back
    await userEvent.keyboard('order', { delay: 40 });
    await userEvent.keyboard('-1042X', { delay: null });

    const typed = () => editor.textContent?.replace(/﻿/g, '');
    await waitFor(() => expect(typed()).toMatch(/\/order-1042X$/));
    // every echo has come back, and none of them took a key away
    await sleep(LATE_ECHO_MS * 3);
    expect(typed()).toMatch(/\/order-1042X$/);
    expect(args.onChange).toHaveBeenLastCalledWith(chipThenText('/order-1042X'));
  },
};

/** A tag typed out in full: `#`, its name and a space. */
const TYPED_TAG = /#(\w+) /;
/** Text, a chip, and text: the document of the story below. */
const textChipText = (before: string, tag: string, after: string) => [
  {
    type: 'paragraph',
    children: [
      { text: before },
      { type: 'tag', value: tag, label: tag, children: [{ text: '' }] },
      { text: after },
    ],
  },
];

export const TypingOnWhileTheHostDrawsATypedTagAsAChip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor holding a pair of brackets, in a host that draws a tag typed out in full (`#id` and a space) as a chip the moment it is told of it, and hands back the value it was told of. `#id x` typed between the brackets: the tag becomes a chip and the x stays between the brackets. The value handed back, the text before the chip was drawn, used to replace the document: the chip went back to text and the caret to the end, so the x came after the closing bracket.',
      },
    },
    // Interaction-only: the play is the guard, and `ClickingATagPlacesTheCursor` pictures a chip with text after it.
    qlip: { skip: true },
  },
  args: { value: [{ type: 'paragraph', children: [{ text: '()' }] }] as never, onChange: fn() },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    const editorRef = useRef<TReqoreRichTextEditorRef>(null);

    return (
      <ReqoreRichTextEditor
        {...args}
        ref={editorRef}
        value={value}
        onChange={(next) => {
          args.onChange?.(next);
          setValue(next);
          const editor = editorRef.current;
          if (!editor) {
            return;
          }
          // a tag typed out in full is drawn as a chip at once, while the host is told of the change
          for (const [node, path] of Editor.nodes(editor, { at: [], match: Text.isText })) {
            const typed = TYPED_TAG.exec((node as Text).text);
            if (typed) {
              const offset = typed.index;
              Transforms.delete(editor, {
                at: {
                  anchor: { path, offset },
                  focus: { path, offset: offset + typed[0].length - 1 },
                },
              });
              Transforms.insertNodes(
                editor,
                { type: 'tag', value: typed[1], label: typed[1], children: [{ text: '' }] } as never,
                { at: { path, offset } }
              );
              return;
            }
          }
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el?.querySelector('[data-slate-string]')).toBeTruthy();
      return el!;
    });
    // the caret between the brackets, as a click there puts it
    editor.focus();
    const brackets = doc
      .createTreeWalker(editor.querySelector('[data-slate-string]')!, NodeFilter.SHOW_TEXT)
      .nextNode() as globalThis.Text;
    doc.getSelection()?.collapse(brackets, 1);

    await userEvent.keyboard('#id x');

    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith(textChipText('(', 'id', ' x)')));
    expect(editor.querySelector('.reqore-tag')).toBeTruthy();
  },
};

/** The editor of the story below, for its play to move the caret in. */
const editorLosingTheFocus: { current: TReqoreRichTextEditorRef | null } = { current: null };

export const AFieldFocusedWhileTheCaretIsPutInPlaceKeepsTheFocus: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor above a search field. The search field takes the focus in the same instant the editor puts its caret in place, and the editor redraws after it: the search field keeps the focus and gets what is typed. The editor used to take the focus back, so the keys went into its text.',
      },
    },
    // Interaction-only: the play is the guard, and `WithDefaultValue` pictures the editor.
    qlip: { skip: true },
  },
  args: { value: [{ type: 'paragraph', children: [{ text: 'order' }] }] as never, onChange: fn() },
  render: (args) => (
    <ReqoreControlGroup vertical fluid>
      <ReqoreRichTextEditor {...args} ref={editorLosingTheFocus} />
      <ReqoreInput aria-label='Search' />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const editable = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el?.querySelector('[data-slate-string]')).toBeTruthy();
      return el!;
    });
    const search = doc.querySelector<HTMLInputElement>('input[aria-label="Search"]')!;
    const editor = editorLosingTheFocus.current!;
    const putTheCaretAt = (offset: number) =>
      flushSync(() => Transforms.select(editor, { path: [0, 0], offset }));

    await userEvent.click(editable);
    await waitFor(() => expect(ReactEditor.isFocused(editor)).toBe(true));
    // the timer that ends slate-react's work on the selection has run
    await sleep(50);

    // one task: the caret is put in place, and the focus leaves before that timer runs
    putTheCaretAt(1);
    await Promise.resolve();
    search.focus();
    expect(search).toHaveFocus();

    // the editor redraws with its caret elsewhere, now and once the timer has run
    putTheCaretAt(3);
    expect(search).toHaveFocus();
    await sleep(50);
    putTheCaretAt(2);
    expect(search).toHaveFocus();

    await userEvent.keyboard('id');
    expect(search).toHaveValue('id');
    expect(editable).toHaveTextContent('order');
    expect(ReactEditor.isFocused(editor)).toBe(false);
  },
};

/** Redraws the host of the story below at once; set while the host renders, called from the play. */
let redrawTheCaretHost: (() => void) | undefined;

export const TypingWhereTheCaretWasJustPutWhileTheHostRedraws: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor holding a chip and some text, in a host that redraws it. The caret is put at the start of the text, as a click there puts it, the host redraws before the editor has read that move, and a key is typed: it goes where the caret was put. The redraw used to put the caret back where the editor last had it, so the key went to the end.',
      },
    },
    // Interaction-only: the play is the guard, and `ClickingATagPlacesTheCursor` pictures a chip with text after it.
    qlip: { skip: true },
  },
  args: { value: chipThenText('order') as never, onChange: fn() },
  render: (args) => {
    const [, setRedraws] = useState(0);
    redrawTheCaretHost = () => flushSync(() => setRedraws((count) => count + 1));

    return <ReqoreRichTextEditor {...args} />;
  },
  play: async ({ canvasElement, args }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el?.querySelector('.reqore-tag')).toBeTruthy();
      return el!;
    });
    const textAfterTheChip = () =>
      doc
        .createTreeWalker(
          [...editor.querySelectorAll('[data-slate-string]')].pop()!,
          NodeFilter.SHOW_TEXT
        )
        .nextNode() as globalThis.Text;
    // typed on at the end, so the editor has its caret there
    editor.focus();
    doc.getSelection()?.collapse(textAfterTheChip(), textAfterTheChip().length);
    await userEvent.keyboard('-1042');
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith(chipThenText('order-1042')));

    // the caret put at the start of the text, and the host redrawn before the editor has read that move
    doc.getSelection()?.collapse(textAfterTheChip(), 0);
    redrawTheCaretHost!();
    await userEvent.keyboard('X');

    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith(chipThenText('Xorder-1042')));
  },
};

/** The text the two stories below select and delete: a shop's domain, as a field asks for one. */
const SHOP_DOMAIN = 'shop.example.com';
const textOnly = (text: string) => [{ type: 'paragraph', children: [{ text }] }];

/**
 * Leaves the editor, clicks back into it, selects all its text with Ctrl+A and deletes it with `key` straight
 * after. On a light page the browser reports the selection Ctrl+A made before the next key; a busy page (a host
 * that is still drawing the click) handles the key first. The key is handed over in the same task as Ctrl+A,
 * which is what that page does.
 */
const selectAllThenDelete =
  (key: '{Backspace}' | '{Delete}'): Story['play'] =>
  async ({ canvasElement, args }) => {
    const doc = canvasElement.ownerDocument;
    const editor = await waitFor(() => {
      const el = doc.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(el?.textContent).toBe(SHOP_DOMAIN);
      return el!;
    });
    const shownText = () => editor.textContent?.replace(/﻿/g, '');

    // into the field, out of it, and back in with a click: the editor has the caret the click put
    await userEvent.click(editor);
    await userEvent.tab();
    await waitFor(() => expect(editor.contains(doc.activeElement)).toBe(false));
    await userEvent.click(editor);
    await waitFor(() => expect(doc.activeElement).toBe(editor));
    await sleep(200);

    // a delete at the caret still deletes one character
    await userEvent.keyboard('{Backspace}');
    await waitFor(() => expect(shownText()).toBe('shop.example.co'));
    await sleep(200);

    await userEvent.keyboard(`{Control>}a{/Control}${key}`, { delay: null });

    await waitFor(() => expect(shownText()).toBe(''));
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith(textOnly('')));
  };

export const SelectAllAndBackspaceEmptiesTheField: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor holding a domain. The field is left and clicked back into, its text selected with Ctrl+A and Backspace pressed straight after: the field is empty. The editor used to delete one character at the caret the click had put, when the key came before the page reported the selection.',
      },
    },
    // Interaction-only: the play is the guard, and `Empty` pictures an empty editor.
    qlip: { skip: true },
  },
  args: { value: textOnly(SHOP_DOMAIN) as never, onChange: fn() },
  play: selectAllThenDelete('{Backspace}'),
};

export const SelectAllAndDeleteEmptiesTheField: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders RichTextEditor holding a domain. The field is left and clicked back into, its text selected with Ctrl+A and Delete pressed straight after: the field is empty, as with Backspace.',
      },
    },
    // Interaction-only: the play is the guard, and `Empty` pictures an empty editor.
    qlip: { skip: true },
  },
  args: { value: textOnly(SHOP_DOMAIN) as never, onChange: fn() },
  play: selectAllThenDelete('{Delete}'),
};


export const AnIconAtTheLeadingEdge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders an empty 320px rich-text editor with a search icon at its leading edge and a placeholder. The icon sits on the first line, and the placeholder and the text start past it.',
      },
    },
  },
  args: {
    icon: 'Search2Line',
    placeholder: 'Search templates',
    width: 320,
  },
  play: async ({ canvasElement }) => {
    const editor = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('[contenteditable="true"]');
      expect(found?.querySelector('[contenteditable="false"]')).toBeTruthy();
      return found!;
    });
    const glyph = canvasElement.querySelector<HTMLElement>('.reqore-textarea-icon .reqore-icon');
    const placeholder = editor.querySelector<HTMLElement>('[contenteditable="false"]')!;

    expect(glyph).toBeTruthy();

    const icon = glyph!.getBoundingClientRect();
    const words = placeholder.getBoundingClientRect();

    expect(words.left).toBeGreaterThanOrEqual(icon.right);
    // on the placeholder's line
    expect(Math.abs((icon.top + icon.bottom) / 2 - (words.top + words.bottom) / 2)).toBeLessThan(
      1
    );
  },
};
