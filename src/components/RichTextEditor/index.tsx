import isPropValid from '@emotion/is-prop-valid';
import { map, size } from 'lodash';
import {
  forwardRef,
  KeyboardEvent as ReactKeyboardEvent,
  memo,
  MutableRefObject,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { BaseEditor, BaseSelection, createEditor, Descendant, Editor, Range, Transforms } from 'slate';
import { HistoryEditor, withHistory } from 'slate-history';
import {
  Editable,
  ReactEditor,
  Slate,
  useReadOnly,
  useSelected,
  useSlate,
  useSlateStatic,
  withReact,
} from 'slate-react';
import {
  EditableProps,
  RenderElementProps,
  RenderLeafProps,
} from 'slate-react/dist/components/editable';
import { rgba } from 'polished';
import { ReqoreButton, ReqoreControlGroup, ReqorePanel, ReqoreTextarea } from '../..';
import { getReadableColor } from '../../helpers/colors';
import {
  BADGE_SIZE_TO_PX,
  SIZE_TO_PX,
  TEXTAREA_PADDING_FROM_SIZE,
  TSizes,
} from '../../constants/sizes';
import { IReqoreTheme } from '../../constants/theme';
import { getControlTextSize } from '../../helpers/typeScale';
import { getOneLessSize } from '../../helpers/utils';
import { useReqoreTheme } from '../../hooks/useTheme';
import { IReqoreDropdownProps } from '../Dropdown';
import { IReqoreDropdownItemProps } from '../Dropdown/item';
import { IReqorePanelAction, IReqorePanelProps } from '../Panel';
import { ReqoreP } from '../Paragraph';
import { IReqoreSpanProps, ReqoreSpan } from '../Span';
import ReqoreTag, { IReqoreTagProps } from '../Tag';
import { IReqoreTextareaProps } from '../Textarea';

type CustomElement = {
  type: 'paragraph' | 'tag';
  value?: string | number;
  label?: string | number;
  metadata?: Record<string, any>;
  children: CustomText[];
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  code?: boolean;
  text?: string;
};
type CustomText =
  | CustomElement
  | { text: string; bold?: boolean; italic?: boolean; underline?: boolean; code?: boolean };

declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}

export interface IReqoreRichTextEditorProps
  extends Omit<IReqoreTextareaProps, 'value' | 'onChange'> {
  value: CustomElement[];
  onChange: (value: CustomElement[]) => void;
  tags?: {
    [key: string]: Partial<IReqoreDropdownItemProps> & {
      items?: IReqoreDropdownProps['items'];
    };
  };
  customRenderLeaf?: (props: RenderLeafProps) => JSX.Element;
  /**
   * Slate `decorate` function. Receives a `[Node, Path]` entry and returns
   * `Range[]` with custom properties applied to each range. Each range's
   * properties are then passed to `renderLeaf` / `customRenderLeaf` as leaf
   * marks, which is the standard Slate way to overlay syntax highlighting,
   * search highlights, error underlines, etc. on top of the document without
   * mutating it.
   */
  decorate?: EditableProps['decorate'];
  /**
   * The props of a tag (a chip) in the text. A `size` given here is the chip's size; without one, a chip is one
   * size less than the editor, or `small` in an editor given no size.
   */
  getTagProps?: (tag: CustomElement) => IReqoreTagProps;
  onTagClick?: (tag: CustomElement) => void;
  /** Props every tag in the text gets, under what `getTagProps` gives it; a `size` here is every chip's size. */
  tagsProps?: IReqoreTagProps;
  tagsListProps?: Omit<IReqoreDropdownProps, 'items'> & EditableProps;
  panelProps?: IReqorePanelProps;

  placeholderProps?: IReqoreSpanProps;
  actions?: {
    styling?: boolean;
    undo?: boolean;
    redo?: boolean;
  };
}

/* Stable identities for the optional props' defaults.
 *
 * Written as literals in the destructuring (`tagsProps = {}`,
 * `getTagProps = () => ({})`) they were rebuilt on EVERY render, which put a
 * new identity into `renderElement`'s dependency list every time — and
 * slate-react's own `ElementComponent` memo compares `renderElement` by
 * identity. So an unstable default made every element in the document
 * re-render on every keystroke, including chips nothing had touched. Hoisting
 * them costs nothing and is the whole fix for the common case, where the
 * consumer passes neither prop. */
/** A chip's own controls: a click on them is not a click on the chip's body. */
const CHIP_CONTROLS = '.reqore-tag-remove, .reqore-tag-action';
/* The editor's line height, as a multiple of its text size, but never more than its box has room for: a
   one-line editor is as tall as the other controls of its size. A theme's type scale can set a control's
   text large enough that one and a half times it overflowed the box (13px small text: a 19.5px line in a
   small box with room for 19, half a pixel taller than the button beside it). A line is this tall whatever
   sits in it: the text and the chips are placed so that neither makes it taller (see the leaf and
   `composeTagProps`). The 2 is the box's border, top and bottom. */
const LINE_HEIGHT = 1.5;
const getLineHeightPx = (theme: IReqoreTheme, editorSize: TSizes): number =>
  Math.min(
    getControlTextSize(theme, editorSize) * LINE_HEIGHT,
    SIZE_TO_PX[editorSize] - TEXTAREA_PADDING_FROM_SIZE[editorSize] * 2 - 2
  );
/* A leaf is text in the line, so it sits on the line's baseline. A Reqore inline span is centred
   (vertical-align: middle), which raised its box past the line's and made a one-line editor about a pixel
   taller than the controls of its size beside it. */
const LEAF_STYLE = { verticalAlign: 'baseline' } as const;
const NO_TAG_PROPS = (): IReqoreTagProps => ({});
/** How many reported values the editor keeps for a host that never hands its value back. */
const REPORTED_LIMIT = 50;
const EMPTY_TAG_PROPS: IReqoreTagProps = {};
const EMPTY_TAGS_LIST_PROPS: IReqoreRichTextEditorProps['tagsListProps'] = {};

export const TemplateElement = memo((props: RenderElementProps & { tagProps: IReqoreTagProps }) => {
  const selected = useSelected();
  const editor = useSlateStatic();
  const theme = useReqoreTheme();
  /* A chip in the selection is a chosen value, and keeps its own colour (its source's, or the plain chip) with a
     ring in the text's colour around it: it was painted blue, which says only that a filter is on. */
  const tagStyle = useMemo(
    () =>
      selected
        ? {
            ...props.tagProps?.style,
            boxShadow: `0 0 0 2px ${rgba(getReadableColor(theme, undefined, undefined, true), 0.6)}`,
          }
        : props.tagProps?.style,
    [selected, props.tagProps?.style, theme]
  );
  /* Slate's own answer, which is the editor's `readOnly` — it reaches `Editable`
     as a DOM-valid prop and Slate reads it back. It is NOT the whole answer: the
     editor's `disabled` never reaches Slate, so `composeTagProps` marks the chip
     read-only for that case and this takes whichever of the two says so. */
  const slateReadOnly = useReadOnly();
  const readOnly = slateReadOnly || !!props.tagProps?.readOnly;

  /* A chip is an inline VOID: it holds no text of its own, so a click on it has
     no text position to land in and the browser places the cursor nowhere. This
     handler used to `preventDefault()` + `stopPropagation()` and stop there,
     which made the chip a dead spot.

     That is not merely a missing convenience. A field whose entire value is one
     reference renders as one chip and nothing else, so the chip IS the control:
     with no way to get a cursor into the editor, nothing could be typed into it
     at all. In such a field, a path deeper than any offered candidate — the
     case the rich-text control exists for — could not be written by hand.

     The cursor goes AFTER the chip, which is where a walk is continued
     (`$.order.id` -> `$.order.id.value`). Both calls above are kept and are
     load-bearing: `preventDefault` stops the browser racing us to a position of
     its own, and `stopPropagation` keeps the click from reaching a host row that
     treats a click as "collapse me". The selection is then set explicitly rather
     than left to the browser, so where the cursor lands does not depend on which
     pixel of the chip was hit.

     Removing a chip is unaffected: that is the tag's own `×`
     (`onRemoveClick`), not a click on its body. */
  const handleClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();

      // The consumer's own handler still runs: the editor composes `onTagClick`
      // and any `getTagProps().onClick` into the `tagProps.onClick` below, and
      // this element used to be overridden by it rather than run alongside it.
      props.tagProps?.onClick?.(e);

      // A read-only surface has no cursor to give.
      if (readOnly) {
        return;
      }

      try {
        const path = ReactEditor.findPath(editor, props.element);
        // From the void's END, and skipping voids. Asking for the point after
        // the void's PATH can resolve to a point INSIDE its own empty text
        // child, where typing is silently ignored — the cursor reads as placed
        // (the DOM selection is real and inside the editor) and the editor
        // still accepts nothing, which is a worse failure than an obvious one.
        // The fallback covers a void that ends the document with no text node
        // after it; a well-formed document always has one.
        const point =
          Editor.after(editor, Editor.end(editor, path), { voids: false }) ??
          Editor.end(editor, []);
        // Focus BEFORE selecting. `ReactEditor.focus` restores the editor's
        // previous selection as it takes focus, so focusing afterwards throws
        // away the point just set — which cost the FIRST character typed after
        // a chip click and nothing else, the kind of loss that reads as a
        // flaky keyboard rather than a bug.
        ReactEditor.focus(editor);
        Transforms.select(editor, point);
      } catch {
        // The element can be gone between render and click (a re-render that
        // replaced the value). Losing the cursor is the right outcome then, and
        // it must not take the click handler down with it.
      }
    },
    [editor, props.element, props.tagProps, readOnly]
  );

  return (
    <>
      <ReqoreTag
        {...props.attributes}
        compact
        flat={false}
        asBadge
        fixed='key'
        tooltip={props.element.value?.toString()}
        label={props.element.label}
        {...props.tagProps}
        // AFTER the spread on purpose: `tagProps` carries an `onClick` of its
        // own, so declaring this before it meant this handler never ran at all.
        onClick={handleClick}
        /* And `readOnly` with it, because winning the spread cost the chip the
           one signal that said it could not be pressed. `composeTagProps`
           withholds its `onClick` on a read-only surface; overriding that put a
           handler back unconditionally, and a tag with a handler paints itself
           pressable — pointer cursor, hover lift, a tab stop — for a click this
           element then declines. The handler stays (it still runs the
           consumer's own `onClick`), and this is what says the cursor is not on
           offer. */
        readOnly={readOnly}
        /* Not a tab stop of its own. The editor is the tab stop, and a chip in
           it is reached with the caret, as any character is. As a tab stop it
           was where Tab from the text went NEXT — into the editor's own chip —
           and what was typed after that went to the chip, which writes nothing:
           the text field looked focused and took no typing. */
        tabIndex={-1}
        contentEditable={false}
        style={tagStyle}
        className={
          selected
            ? `${props.tagProps?.className ?? ''} reqore-tag-selected`.trim()
            : props.tagProps?.className
        }
      />
      {props.children}
    </>
  );
});

export const withTemplates = (editor: HistoryEditor & ReactEditor) => {
  const { isInline, isVoid, markableVoid } = editor;

  editor.isInline = (element) => {
    return element.type === 'tag' ? true : isInline(element);
  };

  editor.isVoid = (element) => {
    return element.type === 'tag' ? true : isVoid(element);
  };

  editor.markableVoid = (element) => {
    return element.type === 'tag' || markableVoid(element);
  };

  return editor;
};

/** Slate's own test (it does not export it): its Android input manager keeps time of its own. */
const IS_ANDROID = typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent);

/**
 * Draws each change to the document before the next key is handled.
 *
 * Slate tells React of a change after the key that made it, so React draws it in a task of its own, and a key can
 * come first: a fast typist, a held key, a scanner typing a code, a host that takes long to draw. The page then
 * lags the document, and Slate, which types a letter through the page at the caret the page shows, put the key
 * where the page still had the caret (out of order), or, where the page did not show that place yet, threw
 * ("Cannot resolve a DOM point from Slate point") and the key was lost. A key's own change is drawn before the
 * next key, so Slate's is drawn as soon as Slate reports it. Not on Android, where Slate's input manager draws
 * on a schedule of its own.
 */
const withRedrawBeforeTheNextKey = <T extends Editor>(editor: T): T => {
  if (IS_ANDROID) {
    return editor;
  }
  const { onChange } = editor;

  editor.onChange = (options) => {
    flushSync(() => onChange(options));
  };

  return editor;
};

/** Where the page has the caret: the DOM nodes and offsets of a selection's two ends. */
interface ICaretSpot {
  anchorNode: Node | null;
  anchorOffset: number;
  focusNode: Node | null;
  focusOffset: number;
}

const caretSpotOf = (selection: Selection | null | undefined): ICaretSpot | undefined =>
  selection
    ? {
        anchorNode: selection.anchorNode,
        anchorOffset: selection.anchorOffset,
        focusNode: selection.focusNode,
        focusOffset: selection.focusOffset,
      }
    : undefined;

const isSameCaretSpot = (a?: ICaretSpot, b?: ICaretSpot) =>
  !!a &&
  !!b &&
  a.anchorNode === b.anchorNode &&
  a.anchorOffset === b.anchorOffset &&
  a.focusNode === b.focusNode &&
  a.focusOffset === b.focusOffset;

/**
 * The page's selection in the editor's window; none before the editable is first drawn, since slate-react learns
 * the window only then and throws when asked for it sooner.
 */
const pageSelectionOf = (editor: ReactEditor): Selection | null => {
  try {
    return ReactEditor.getWindow(editor).getSelection();
  } catch {
    return null;
  }
};

/** The caret the page showed after the editable last redrew, and the document and selection it showed. */
interface IShownCaret {
  spot?: ICaretSpot;
  document: Descendant[];
  selection: BaseSelection;
}

/**
 * Takes the caret the page has into the editor's selection, as slate-react's own `selectionchange` handler would,
 * only sooner. The same test that handler applies before it takes a caret: one slate-react itself would accept,
 * and never while composing (an IME owns the selection then). Throws where the page's caret is no point of the
 * document; a caller catches it.
 */
const takeThePageCaret = (editor: ReactEditor) => {
  const domSelection = ReactEditor.getWindow(editor).getSelection();
  const { anchorNode, focusNode } = domSelection ?? {};

  if (
    domSelection &&
    domSelection.rangeCount > 0 &&
    anchorNode &&
    focusNode &&
    !ReactEditor.isComposing(editor) &&
    ReactEditor.hasSelectableTarget(editor, anchorNode) &&
    ReactEditor.hasSelectableTarget(editor, focusNode)
  ) {
    const range = ReactEditor.toSlateRange(editor, domSelection, {
      exactMatch: false,
      suppressThrow: true,
    });

    if (range && !(editor.selection && Range.equals(editor.selection, range))) {
      Transforms.select(editor, range);
    }
  }
};

/**
 * Whether an input deletes from the editor's own selection. slate-react takes the range of every other input from
 * the event (`getTargetRanges`), and so does a cut or a drag (`deleteBy…`); a delete it measures from the editor's
 * selection itself (a character, a word or a line from the caret, or the whole of a range).
 */
const deletesFromTheSelection = (inputType: string) =>
  inputType.startsWith('delete') &&
  !inputType.startsWith('deleteBy') &&
  inputType !== 'deleteCompositionText';

/**
 * Rendered just before the editable: takes a caret the page moved before the editable redraws.
 *
 * slate-react takes a caret the page moved (a click, a tap, a selection handle, a test putting it) on the
 * `selectionchange` that follows, at most every 100 ms. The editable, each time it redraws, puts the page's caret
 * back where its own selection is. A redraw in between (the host passing new props, a value coming back) put the
 * caret back where it was before the move, and the next key went there: a key typed at the start of a text, where
 * a click had just put the caret, landed at its end. This takes the move first, when the page's caret has moved
 * since the editable last showed it and the editor's document and selection are the ones it showed. A selection
 * the editor moved itself since (a click on a chip puts the caret after it, a value from the host, a transform)
 * is the newer, and stays the editor's to show. Not on Android, where Slate's input manager keeps the caret.
 */
const ReadTheCaretBeforeRedrawing = ({ shown }: { shown: MutableRefObject<IShownCaret | undefined> }) => {
  const editor = useSlate();
  // where the page has the caret as this redraw begins, before it changes the page
  const atRender = caretSpotOf(pageSelectionOf(editor));

  useLayoutEffect(() => {
    const before = shown.current;

    if (
      IS_ANDROID ||
      !before ||
      before.document !== editor.children ||
      before.selection !== editor.selection ||
      ReactEditor.isReadOnly(editor) ||
      !ReactEditor.isFocused(editor) ||
      isSameCaretSpot(atRender, before.spot) ||
      // moved again since this redraw began, or moved by the redraw itself: not a move to take
      !isSameCaretSpot(atRender, caretSpotOf(pageSelectionOf(editor)))
    ) {
      return;
    }

    try {
      takeThePageCaret(editor);
    } catch {
      // nothing to take: slate-react's own handler still runs
    }
  });

  return null;
};

/** Rendered just after the editable: notes where the page shows the caret once the editable has redrawn. */
const NoteTheShownCaret = ({ shown }: { shown: MutableRefObject<IShownCaret | undefined> }) => {
  const editor = useSlate();

  useLayoutEffect(() => {
    shown.current = {
      spot: caretSpotOf(pageSelectionOf(editor)),
      document: editor.children,
      selection: editor.selection,
    };
  });

  return null;
};

const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }

  if (leaf.code) {
    children = <code>{children}</code>;
  }

  if (leaf.italic) {
    children = <em>{children}</em>;
  }

  if (leaf.underline) {
    children = <u>{children}</u>;
  }

  return (
    <ReqoreSpan
      inline
      {...attributes}
      style={LEAF_STYLE}
      effect={{
        weight: leaf.bold ? 'bold' : 'normal',
        italic: leaf.italic,
        underline: leaf.underline,
      }}
    >
      {children}
    </ReqoreSpan>
  );
};

export const DefaultElement = (
  props: RenderElementProps & { placeholder?: string; placeholderProps?: IReqoreSpanProps }
) => (
  <ReqoreP {...props.attributes} style={{ position: 'relative' }}>
    {props.placeholder && (
      <ReqoreSpan
        inline
        effect={{ opacity: 0.3 }}
        {...props.placeholderProps}
        contentEditable={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          ...props.placeholderProps?.style,
        }}
      >
        {props.placeholder}
      </ReqoreSpan>
    )}
    {props.children}
  </ReqoreP>
);

const insertTag = (
  editor: Editor,
  value: string | number,
  label: string | number,
  metadata: CustomElement['metadata']
) => {
  const mention: CustomElement = {
    type: 'tag',
    value,
    label,
    metadata,
    children: [{ text: '' }],
  };

  Transforms.insertNodes(editor, mention);
  Transforms.move(editor);
};

export type TReqoreRichTextEditorRef = BaseEditor & ReactEditor & HistoryEditor;

/**
 * Slate props that are not DOM attributes and must survive the filter below.
 *
 * `isPropValid` only knows HTML/SVG attributes, so without this list the very
 * props that make the editor work -- the renderers, the decorator -- would be
 * dropped along with Reqore's styling props.
 */
const SLATE_EDITABLE_PROPS = new Set<string>([
  'as',
  'decorate',
  'disableDefaultStyles',
  'onDOMBeforeInput',
  'renderElement',
  'renderLeaf',
  'renderPlaceholder',
  'scrollSelectionIntoView',
]);

/**
 * Props that survive `isPropValid` but that Slate's editable cannot use.
 *
 * `EditableProps` widens to `TextareaHTMLAttributes`, so `rows` / `cols` /
 * `value` read as valid DOM props -- but the element underneath is a
 * contenteditable `div`, where the first two mean nothing and `value` writes
 * the entire serialized document into an attribute on every keystroke.
 * Reqore's `fill` (a flex instruction a control group injects into every child)
 * survives for a different reason: it is a real SVG paint attribute, and this
 * element is not an SVG.
 */
// `disabled` styles the field and reaches Slate as `readOnly` (`RefSafeSlateEditable`); a `div`
// has no such attribute.
const NON_EDITABLE_PROPS = new Set<string>(['cols', 'disabled', 'fill', 'rows', 'value']);

/**
 * `ReqoreTextarea` is polymorphic and attaches an input ref to its rendered component. Slate's
 * `Editable` owns its DOM node through `ReactEditor` and intentionally does not accept a React
 * ref. Present a ref-capable boundary to the polymorphic textarea while leaving Slate in charge
 * of its DOM mapping; rich-text focus and selection are handled through `ReactEditor` below.
 *
 * The boundary also filters props, because this is the one place where Reqore's
 * styling props reach an element Reqore does not render. `omitStyleProps`
 * deliberately forwards everything when the styled target is a component rather
 * than a tag -- that is what keeps `renderElement` / `renderLeaf` / `decorate`
 * working -- but `Editable` is a pass-through: whatever it does not recognise
 * lands on its `div`. So `transparent`, `flat`, `rounded` and `spaceBetween`
 * reached the DOM and React warned about each one on every mount, while
 * `theme`, `effect`, `_size` and the serialized Slate `value` were written out
 * silently. Apply the same rule styled-components applies for a tag target,
 * plus the Slate props it has no way to know about.
 */
const RefSafeSlateEditable = memo(
  forwardRef<HTMLDivElement, EditableProps & { disabled?: boolean }>((props, ref) => {
    // Accept the polymorphic input's DOM-ref contract without passing it to
    // Slate's function component. Slate owns this element through ReactEditor.
    void ref;

    // Not memoised: `memo` above already skips the re-render when the props are
    // shallow-equal, so every render that reaches here has new props to filter.
    const editableProps = Object.keys(props).reduce<Record<string, unknown>>((acc, key) => {
      if (!NON_EDITABLE_PROPS.has(key) && (SLATE_EDITABLE_PROPS.has(key) || isPropValid(key))) {
        acc[key] = props[key];
      }

      return acc;
    }, {});

    // A disabled editor takes no typing. Slate has no `disabled`: its `readOnly` is what stops
    // input, so a disabled field is read-only to Slate while the field keeps its disabled look.
    // The mouse never reached it, but its editable element could still be focused from the
    // keyboard and typed into. And it takes no focus, from a script either: any `tabIndex` makes
    // an element focusable, `-1` too, and a disabled field drew the ring of a focused one.
    if (props.disabled) {
      editableProps.readOnly = true;
      delete editableProps.tabIndex;
    }

    return <Editable {...editableProps} />;
  })
);

RefSafeSlateEditable.displayName = 'RefSafeSlateEditable';

export const ReqoreRichTextEditor = forwardRef<
  TReqoreRichTextEditorRef,
  IReqoreRichTextEditorProps
>(
  (
    {
      value = [
        {
          type: 'paragraph',
          children: [{ text: '' }],
        },
      ],
      onChange,
      tags,
      getTagProps = NO_TAG_PROPS,
      tagsProps = EMPTY_TAG_PROPS,
      onTagClick,
      tagsListProps = EMPTY_TAGS_LIST_PROPS,
      panelProps,
      actions,
      customRenderLeaf,
      decorate,
      placeholder,
      placeholderProps,
      onFocus,
      onFocusCapture,
      onBlurCapture,
      ...rest
    }: IReqoreRichTextEditorProps,
    ref
  ) => {
    // Create a Slate editor object that won't change across renders.
    const [editor] = useState(() =>
      withRedrawBeforeTheNextKey(withTemplates(withReact(withHistory(createEditor()))))
    );

    useImperativeHandle(ref, () => editor, [editor]);
    const [target, setTarget] = useState<Range | undefined>();
    const theme = useReqoreTheme();
    const lineHeightPx = getLineHeightPx(theme, (rest.size ?? 'normal') as TSizes);

    /* The value is compared with the document as it is committed - in a layout effect, which runs before
       the browser handles another key. A passive effect ran after painting and, under load, after the next
       key: a value that matched the document when it was rendered was then compared with a document that
       had a key more, taken as a value from outside, and put in its place - the key was lost and the caret
       went to the end ("arr.for" typed came out "arr.fr"). */
    const valueKey = JSON.stringify(value);
    const mounted = useRef(false);
    /* The documents the editor has reported to its host and not had back yet, as `valueKey` spells them. A host
       that hands the value back late (it waits for a pause, or passes it through a form of its own) gives the
       editor its own earlier text while a newer one is shown. Taken as a value from outside, that text replaced
       the document: the keys typed since were lost, the caret went to the end, and Slate threw for a caret the
       page did not show yet ("Cannot resolve a DOM point from Slate point"). Such a value is the host catching
       up: it acknowledges that report and every earlier one, and the document stays as it is. A value the
       editor never reported is a change from outside and replaces the document. (The one value it cannot tell
       from an echo: a host setting, on purpose, a text the editor reported a moment ago whose echo is still on
       its way. The editor keeps what it shows.)
       A document is recorded as the host is told of it, before the host can change it. A host may change the
       document while it is told (it draws a reference typed out in full as a chip), and the document it was told
       of is the one it hands back until it is told of the change. Recorded after the host had changed it, that
       document was taken as a value from outside: it replaced the chips and put the caret at the end, so a key
       typed between a pair of brackets the editor had just closed came after them. */
    const reported = useRef<string[]>([]);
    // the document recorded last: a move of the caret tells the host of the same document again
    const lastRecorded = useRef<Descendant[] | undefined>(undefined);
    const recordReported = useCallback((document: Descendant[]) => {
      if (document === lastRecorded.current) {
        return;
      }
      lastRecorded.current = document;
      reported.current.push(JSON.stringify(document));
      if (reported.current.length > REPORTED_LIMIT) {
        reported.current.shift();
      }
    }, []);
    useLayoutEffect(() => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      // The host holds what is shown: every report has come back
      if (valueKey === JSON.stringify(editor.children)) {
        reported.current = [];
        return;
      }
      const echoed = reported.current.indexOf(valueKey);
      if (echoed !== -1) {
        reported.current = reported.current.slice(echoed + 1);
        return;
      }
      // A value of the host's own: nothing reported before it will come back
      reported.current = [];
      // Use Slate transforms instead of direct mutation
      try {
        Editor.withoutNormalizing(editor, () => {
          // Deselect before replacing content
          Transforms.deselect(editor);
          // Remove all existing top-level nodes
          while (editor.children.length) {
            Transforms.removeNodes(editor, { at: [0] });
          }
          // Insert new content
          Transforms.insertNodes(editor, value, { at: [0] });
          // Move selection to end
          Transforms.select(editor, Editor.end(editor, []));
        });
      } catch (error) {
        // Fallback to direct mutation if transforms fail
        editor.selection = null;
        editor.children = value;
      }
    }, [valueKey]);

    const isEmpty = useMemo(() => {
      return size(value) === 1 && size(value[0].children) === 1 && value[0].children[0].text === '';
    }, [value]);

    /**
     * The composed chip props, cached PER ELEMENT.
     *
     * Composing them inline in `renderElement` built a new object — and two new
     * closures — every time it ran, for every chip in the document. That object
     * is `TemplateElement`'s only non-trivial prop, so `memo()` on it could
     * never bail out, and `handleClick`'s `useCallback` inside it, which lists
     * `props.tagProps`, could never hit: every chip re-rendered and re-bound its
     * handlers on every keystroke, on the hot path of a control whose whole job
     * is to be typed into.
     *
     * A `WeakMap` keyed by the element is the right cache because Slate's
     * documents are immutable: an untouched node keeps its identity across an
     * edit, and an edited one becomes a new object, which misses and recomposes.
     * Entries are dropped with the elements themselves.
     *
     * The cache is thrown away and rebuilt whenever anything the composition
     * reads changes, so `getTagProps` identity is the invalidation signal — a
     * `useCallback`-stable one is a promise that its answer for a given element
     * is stable too. A `getTagProps` that has to react to something else (a
     * hover, a selection held outside the editor) must list it, exactly as it
     * already must for `renderElement` to see the change at all.
     */
    const tagPropsCache = useMemo(
      () => new WeakMap<CustomElement, IReqoreTagProps>(),
      [editor, getTagProps, tagsProps, onTagClick, rest.size, rest.readOnly, rest.disabled, lineHeightPx]
    );

    const composeTagProps = useCallback(
      (element: CustomElement): IReqoreTagProps => {
        const cached = tagPropsCache.get(element);

        if (cached) {
          return cached;
        }

        const finalProps: IReqoreTagProps = {
          ...tagsProps,
          ...getTagProps(element),
        };
        const interactive = !rest.readOnly && !rest.disabled;
        /* A chip is one size less than its editor, unless it says its own size: then it is that size. The
           editor's size won over the chip's, so a chip that has to be `small` to be pressed by a finger was
           `tiny` in a `small` editor, its label taller than its box. */
        const chipSize: TSizes = finalProps.size ?? (rest.size ? getOneLessSize(rest.size) : 'small');
        /* A chip keeps the line as tall as it is. It is drawn from the line's top with margins that make
           its outer box exactly one line: a chip shorter than the line is centred in it, and one as tall or
           taller (a chip of its editor's size, or a small one under a type scale whose text is small)
           reaches over the line's edges into the editor's padding by the same amount at each end. Centred
           on the text instead, it pushed the line apart, and a one-line editor with a chip was taller than
           one without and than a button of its size beside it. */
        /* A chip that asks for its own alignment is placed as it asks, without these margins. */
        const chipMargin = finalProps.verticalAlign
          ? undefined
          : `${(lineHeightPx - BADGE_SIZE_TO_PX[chipSize]) / 2}px`;
        const composed: IReqoreTagProps = {
          ...finalProps,
          size: chipSize,
          verticalAlign: finalProps.verticalAlign ?? 'top',
          style: chipMargin
            ? { marginTop: chipMargin, marginBottom: chipMargin, ...finalProps.style }
            : finalProps.style,
          /* Says "not choosable" to the chip itself, which withholding the
             handlers below cannot: `TemplateElement` binds a click of its own to
             place the cursor, so an uninteractive editor still hands the tag a
             handler and a tag with a handler paints itself pressable. This is
             the flag that keeps the cursor, the hover effect and the tab stop
             honest — and it is the ONLY route by which the editor's `disabled`
             reaches the chip, since `disabled` never reaches Slate and
             `useReadOnly()` therefore cannot see it. */
          readOnly: !interactive || finalProps.readOnly,
          onClick: interactive
            ? (event) => {
                onTagClick?.(element);
                finalProps.onClick?.(event);
              }
            : undefined,
          onRemoveClick: interactive
            ? () => {
                try {
                  const path = ReactEditor.findPath(editor, element);
                  Transforms.removeNodes(editor, { at: path });
                } catch (error) {
                  // Element may no longer be in the editor
                  console.warn('Failed to remove tag:', error);
                }
              }
            : undefined,
        };

        tagPropsCache.set(element, composed);

        return composed;
      },
      [
        tagPropsCache,
        editor,
        getTagProps,
        tagsProps,
        onTagClick,
        rest.size,
        rest.readOnly,
        rest.disabled,
        lineHeightPx,
      ]
    );

    const renderElement = useCallback(
      (props) => {
        switch (props.element.type) {
          case 'tag': {
            return <TemplateElement {...props} tagProps={composeTagProps(props.element)} />;
          }
          default:
            return (
              <DefaultElement
                {...props}
                placeholder={isEmpty ? placeholder : undefined}
                placeholderProps={isEmpty ? placeholderProps : undefined}
              />
            );
        }
      },
      // All values read inside the callback must be listed here. Everything
      // the chip composition reads now hangs off `composeTagProps`, which
      // carries those dependencies itself — so this list is short on purpose,
      // and that matters: slate-react's `ElementComponent` memo compares
      // `renderElement` BY IDENTITY, so a dependency that churns re-renders
      // every element in the document, not just the chips.
      //
      // Consumers that pass non-stable callbacks (`getTagProps`, `onTagClick`)
      // or a fresh `placeholderProps` object as inline literals put that churn
      // back; pass stable refs (`useCallback` / `useMemo`) for best
      // performance.
      [isEmpty, placeholder, placeholderProps, composeTagProps]
    );

    const handleFocus = useCallback(
      (event) => {
        // Firefox does not always create a DOM selection when an empty Slate
        // editor contains an absolutely positioned, non-editable placeholder.
        // Establish the corresponding Slate selection before the first key
        // event so keyboard input is not discarded.
        if (isEmpty && !editor.selection && !rest.readOnly && !rest.disabled) {
          Transforms.select(editor, Editor.start(editor, []));
        }
        // Chain any consumer-provided focus handlers. Slate's `Editable`
        // gates its internal `onFocus` wrapper behind editable-target/selection
        // checks and does not reliably forward a passed-through `onFocus`, so
        // both handlers are invoked explicitly here to guarantee they run.
        onFocusCapture?.(event);
        onFocus?.(event);
      },
      [editor, isEmpty, onFocus, onFocusCapture, rest.disabled, rest.readOnly]
    );

    /* The editor knows that the focus has left it, always.

       slate-react ignores a blur while it puts the page's selection in place, which it says it does until a timer
       after the redraw has run. A menu opened by a click in that instant took the focus, the editor went on
       believing it had it, and its next redraw selected its own text again, which takes the focus back: what was
       typed to search the menu went into the text. Before Slate's own handler, which then does the rest. */
    const handleBlur = useCallback(
      (event: React.FocusEvent<HTMLTextAreaElement>) => {
        const editable = event.currentTarget;
        const { relatedTarget } = event;
        const root = editable.getRootNode() as Document | ShadowRoot;

        // still the active element: the window lost the focus, and hands it back to the editor
        if (!editable.contains(relatedTarget as Node | null) && root.activeElement !== editable) {
          ReactEditor.blur(editor);
        }
        onBlurCapture?.(event);
      },
      [editor, onBlurCapture]
    );

    /* A delete deletes what the page shows selected.

       slate-react deletes from the editor's selection, which it takes from the page on the `selectionchange`
       after a move. Before a delete it takes a move still waiting for that, but a busy page can handle the key
       before the browser has sent `selectionchange` for the move before it: nothing waits then, and the delete
       went where the caret had been. Ctrl+A and Backspace in a field just clicked into took the one character
       before the click's caret, not the text the page showed selected, and the text typed next went beside
       what was left. So the page's selection is taken before a delete: on the key (slate-react deletes a chip
       on the key, before any `beforeinput`) and on the input (a delete with no key: a phone's keyboard, a menu).
       The same rule as every other take (`takeThePageCaret`); not on Android, where Slate's input manager keeps
       the selection. */
    const takeThePageSelection = useCallback(() => {
      if (IS_ANDROID) {
        return;
      }

      try {
        takeThePageCaret(editor);
      } catch {
        // nothing to take: Slate deletes from its own selection
      }
    }, [editor]);

    const takeThePageSelectionBeforeADelete = useCallback(
      (event: InputEvent) => {
        if (deletesFromTheSelection(event.inputType)) {
          takeThePageSelection();
        }
      },
      [takeThePageSelection]
    );

    const { onKeyDown } = rest;
    const handleKeyDown = useCallback(
      (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Backspace' || event.key === 'Delete') {
          takeThePageSelection();
        }

        onKeyDown?.(event);
      },
      [onKeyDown, takeThePageSelection]
    );

    /* A click on a chip's body is the chip's: it puts the cursor after it (see `TemplateElement`).
       It is not a click that lists the templates. The list's click listener is on the field around
       the editor, so it hears the chip's click before the chip's own handler can stop it; it is
       told here. The chip's controls (its remove button, its actions) are not its body, and a click
       on them lists the templates as it always has. Every other way in lists them too: a click in
       the text, and coming into the field from the keyboard (which opens without a pointer
       event). */
    const tagsListBeforeOpen = tagsListProps?.onBeforeOpen;
    const handleTemplatesBeforeOpen = useCallback(
      (
        popoverData: Parameters<IReqoreDropdownProps['onBeforeOpen']>[0],
        e?: MouseEvent | KeyboardEvent
      ) => {
        if (
          e?.target instanceof Element &&
          e.target.closest('[data-slate-void="true"]') &&
          !e.target.closest(CHIP_CONTROLS)
        ) {
          return false;
        }
        return tagsListBeforeOpen ? tagsListBeforeOpen(popoverData, e) : true;
      },
      [tagsListBeforeOpen]
    );

    const renderLeaf = useCallback(
      (props: RenderLeafProps) =>
        customRenderLeaf ? customRenderLeaf(props) : <Leaf {...props} />,
      [customRenderLeaf]
    );

    const isMarkActive = useCallback((editor: Editor, format: string) => {
      const marks = Editor.marks(editor);
      return marks ? marks[format] === true : false;
    }, []);

    const toggleMark = useCallback(
      (editor: Editor, format: string) => {
        const isActive = isMarkActive(editor, format);

        if (isActive) {
          Editor.removeMark(editor, format);
        } else {
          Editor.addMark(editor, format, true);
        }
      },
      [isMarkActive]
    );

    const panelActions = useMemo<IReqorePanelAction[]>(() => {
      const _actions: IReqorePanelAction[] = [...(panelProps?.actions || [])];

      if (!actions) {
        return _actions;
      }

      if (actions.styling) {
        _actions.push({
          group: [
            {
              icon: 'Bold',
              compact: true,
              active: isMarkActive(editor, 'bold') ? true : undefined,
              onMouseDown: () => {
                toggleMark(editor, 'bold');
              },
            },
            {
              icon: 'Italic',
              compact: true,
              active: isMarkActive(editor, 'italic') ? true : undefined,
              onMouseDown: () => {
                toggleMark(editor, 'italic');
              },
            },
            {
              icon: 'Underline',
              compact: true,
              active: isMarkActive(editor, 'underline') ? true : undefined,
              onMouseDown: () => {
                toggleMark(editor, 'underline');
              },
            },
          ],
        });
      }

      if (actions.undo || actions.redo) {
        const undoRedoActions: IReqorePanelAction = {
          fixed: true,
          group: [],
        };

        if (actions.undo) {
          undoRedoActions.group.push({
            disabled: editor.history.undos.length === 0,
            compact: true,
            fixed: true,
            icon: 'ArrowGoBackLine',
            onClick: () => {
              editor.undo();
            },
          });
        }

        if (actions.redo) {
          undoRedoActions.group.push({
            disabled: editor.history.redos.length === 0,
            compact: true,
            fixed: true,
            icon: 'ArrowGoForwardLine',
            onClick: () => {
              editor.redo();
            },
          });
        }

        _actions.push(undoRedoActions);
      }

      return _actions;
    }, [actions, value, target, Editor.marks(editor), editor]);

    const items: IReqoreDropdownProps['items'] = useMemo(() => {
      if (size(tags)) {
        return map(tags, ({ items, ...tag }, key) => ({
          label: tag.label || key,
          ...tag,
          items,
        }));
      }

      return undefined;
    }, [tags]);

    /* A caret in the empty text BESIDE a chip is a dead cursor.
       
       The position itself is legitimate — it is the point `TemplateElement`
       deliberately moves to when the chip is clicked, and typing works from
       there. What breaks is arriving by clicking the empty text directly: the
       BROWSER owns the DOM caret then, and it resolves the first keystroke back
       into the chip's own text child, where Slate silently ignores it.

       Measured on the reported case: selection `[0,2]` before the key,
       `[0,1,0]` after it, document unchanged, `onChange` fired twice.

       Re-selecting through Slate alone does not help, because Slate's selection
       is ALREADY the right point — `Transforms.select` to the same range is a
       no-op and never re-syncs the DOM. So the DOM range is set explicitly,
       which is the thing the next keystroke actually resolves from.

       Collapsed selections only: a RANGE spanning a chip is how it gets
       selected for deletion and must be left alone. */
    // where the page showed the caret after the editable last redrew (`ReadTheCaretBeforeRedrawing`)
    const shownCaret = useRef<IShownCaret | undefined>(undefined);

    const repairCaretBesideVoid = useCallback(() => {
      if (rest.readOnly || rest.disabled) {
        return;
      }

      /* Adopt the caret this click placed BEFORE reading it.

         slate-react takes the browser's caret into `editor.selection` from a
         `selectionchange` handler throttled to 100ms, so at mouseup Slate may
         still have no selection at all. This handler then used to return
         without repairing anything — and the gap is worse than a missed
         repair: a re-render of the editable in that window sees a browser caret
         with no Slate selection, treats it as stale and REMOVES it, which is
         itself a selection change and spends the throttle window. The click's
         own change is deferred to the trailing edge, a key pressed before then
         is dropped, and by the time the handler runs there is no caret left to
         adopt — the field reads as frozen.

         Measured in an app's editor: Slate's selection `null` at the first
         keystroke while the browser caret sat correctly beside the chip; the
         same story passed only when the key happened to land more than 100ms
         after the last throttled call.

         Only a caret slate-react itself would accept is taken, and never while
         composing — an IME owns the selection then. */
      try {
        takeThePageCaret(editor);
      } catch {
        // Nothing to adopt is not an error; the throttled handler still runs.
      }

      const { selection } = editor;

      if (!selection || !Range.isCollapsed(selection)) {
        return;
      }

      try {
        /* Either already inside a void (`voids: true`, or the void the point
           is inside is not matched at all), or in the empty text immediately
           after one. `Editor.void` / `Editor.leaf` rather than `Editor.nodes`:
           the latter returns a generator, which this build target cannot
           destructure (TS2802). */
        const inside = Editor.void(editor, { at: selection, voids: true });

        let voidPath = inside?.[1];

        if (!voidPath) {
          const textEntry = Editor.leaf(editor, selection);

          if (!textEntry) {
            return;
          }

          const [textNode, textPath] = textEntry;

          if ((textNode as any).text !== '') {
            return;
          }

          const previous = Editor.previous(editor, { at: textPath });

          if (!previous || !Editor.isVoid(editor, previous[0] as any)) {
            return;
          }

          voidPath = previous[1];
        }

        // The same point `TemplateElement` uses: from the void's END and
        // skipping voids, so it cannot resolve back into another one.
        const point =
          Editor.after(editor, Editor.end(editor, voidPath), { voids: false }) ??
          Editor.end(editor, []);
        const range = { anchor: point, focus: point };

        Transforms.select(editor, range);

        const domRange = ReactEditor.toDOMRange(editor, range);
        const domSelection = ReactEditor.getWindow(editor).getSelection();

        if (domSelection) {
          domSelection.removeAllRanges();
          domSelection.addRange(domRange);
        }
      } catch {
        // A selection can reference a path a concurrent re-render has removed,
        // and `toDOMRange` throws for a point it cannot resolve. Leaving the
        // cursor where it is beats throwing out of an event handler.
      }
    }, [editor, rest.readOnly, rest.disabled]);

    return (
      /* An invisible container (flat, minimal, transparent): it must not round its corners. A rounded panel
         clips with `overflow: hidden`, so a theme's larger panel radius cut the editable box's own smaller
         corners (and its focus ring) off, leaving a stub at each end. A consumer that makes it visible can
         round it through `panelProps`. */
      <ReqorePanel flat padded={false} minimal transparent rounded={false} size='small' {...panelProps}>
        <Slate
          editor={editor}
          initialValue={value as any}
          onChange={(data) => {
            // before the host is told: it may change the document while it is (`reported` above)
            recordReported(data);
            const { selection } = editor;

            setTarget(selection);
            onChange?.(data as CustomElement[]);
          }}
        >
          <ReadTheCaretBeforeRedrawing shown={shownCaret} />
          <ReqoreTextarea<
            Pick<EditableProps, 'renderElement' | 'renderLeaf' | 'decorate' | 'onDOMBeforeInput'>
          >
            {...rest}
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            decorate={decorate}
            onDOMBeforeInput={takeThePageSelectionBeforeADelete}
            onKeyDown={handleKeyDown}
            onFocusCapture={handleFocus}
            onBlurCapture={handleBlur}
            onMouseUp={repairCaretBesideVoid}
            as={RefSafeSlateEditable}
            style={{
              lineHeight: `${lineHeightPx}px`,
              outline: 'none',
            }}
            onClearClick={
              isEmpty
                ? undefined
                : () => {
                    Transforms.delete(editor, {
                      at: {
                        anchor: Editor.start(editor, []),
                        focus: Editor.end(editor, []),
                      },
                    });
                    // Focus the editor
                    try {
                      ReactEditor.focus(editor);
                    } catch (error) {
                      // Editor may not be mounted
                    }
                  }
            }
            value={JSON.stringify(value || [])}
            onChange={useCallback(() => {}, [])}
            templates={{
              customElements: size(panelActions)
                ? [
                    <ReqoreControlGroup spaceBetween size='small' key={0} fixed>
                      {panelActions.map((action, index) => {
                        if (action.group) {
                          return (
                            <ReqoreControlGroup stack key={index}>
                              {action.group?.map((action, index) => (
                                <ReqoreButton
                                  key={index}
                                  customTheme={tagsListProps?.listCustomTheme}
                                  intent={tagsListProps?.listIntent}
                                  {...action}
                                />
                              ))}
                            </ReqoreControlGroup>
                          );
                        }

                        return (
                          <ReqoreButton
                            key={index}
                            customTheme={tagsListProps?.listCustomTheme}
                            intent={tagsListProps?.listIntent}
                            {...action}
                          />
                        );
                      })}
                    </ReqoreControlGroup>,
                  ]
                : undefined,
              /* The templates as rows in one card: each was drawn as it asked,
                 and an item that asks for an edge was a card per template. A host can still ask
                 for cards (`tagsListProps.listAsRows: false`). */
              listAsRows: true,
              ...tagsListProps,
              items,
              onBeforeOpen: handleTemplatesBeforeOpen,
              closeOnInsideClick: false,
              onItemSelect: (item) => {
                if (item.value) {
                  try {
                    // Use current selection or fallback to end of document
                    const selection = editor.selection || {
                      anchor: Editor.end(editor, []),
                      focus: Editor.end(editor, []),
                    };
                    Transforms.select(editor, selection);
                    insertTag(editor, item.value, item.label, item.metadata);
                    ReactEditor.focus(editor);
                  } catch (error) {
                    // Fallback: just insert at current position
                    try {
                      insertTag(editor, item.value, item.label, item.metadata);
                    } catch (e) {
                      console.warn('Failed to insert tag:', e);
                    }
                  }
                }
              },
            }}
          />
          <NoteTheShownCaret shown={shownCaret} />
        </Slate>
      </ReqorePanel>
    );
  }
);
