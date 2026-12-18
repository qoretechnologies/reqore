import { nanoid } from 'nanoid';
import { rgba } from 'polished';
import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-components';
import { ReqoreDropdown, useReqoreTheme } from '../..';
import { reqoreMedia } from '../../constants/breakpoints';
import { CONTROL_ICON_OPACITY } from '../../constants/colors';
import {
  resolveRadius,
  SIZE_TO_PX,
  TEXTAREA_PADDING_FROM_SIZE,
  TSizes,
} from '../../constants/sizes';
import { getControlTextSize } from '../../helpers/typeScale';
import { IReqoreTheme } from '../../constants/theme';
import { changeLightness, getFocusRingColor, getReadableColor } from '../../helpers/colors';
import styled, {
  listReqoreStyleProps,
  omitStyleProps,
  REQORE_CONTROL_GROUP_CHILD_PROPS,
  TReqoreStylePropKeys,
} from '../../helpers/styled';
import { IReqoreAutoFocusRules, useAutoFocus } from '../../hooks/useAutoFocus';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useReqoreProperty } from '../../hooks/useReqoreContext';
import useAutosizeTextArea from '../../hooks/useTextareaAutoSize';
import {
  ActiveIconScale,
  DisabledElement,
  InactiveIconScale,
  ReadOnlyElement,
  TapAreaRoom,
  TReqoreTapArea,
} from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IReqoreReadOnly,
  IWithReqoreCustomTheme,
  IWithReqoreEffect,
  IWithReqoreTooltip,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { IReqoreDropdownProps } from '../Dropdown';
import { StyledEffect, TReqoreEffectColor } from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import { IReqoreInputStyle } from '../Input';
import ReqoreInputClearButton from '../InputClearButton';
import { ReqoreKeyboardShortcut } from '../KeyboardShortcut';
import { IPopoverControls } from '../Popover';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export interface IReqoreFormTemplates extends IReqoreDropdownProps {}

/**
 * Every `<textarea>` attribute (`name`, `required`, `maxLength`, `minLength`, `form`, `wrap`,
 * `autoComplete`, …) reaches the element, so the field posts with the form it sits in.
 */
export interface IReqoreTextareaProps
  extends
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    IReqoreReadOnly,
    IReqoreDisabled,
    IWithReqoreCustomTheme,
    IWithReqoreTooltip,
    IReqoreIntent,
    IWithReqoreEffect {
  autoFocus?: boolean;
  placeholder?: string;
  width?: number;
  height?: number;
  scaleWithContent?: boolean;
  size?: TSizes;
  minimal?: boolean;
  fluid?: boolean;
  value?: string;
  /** Minimum visible line count. With `scaleWithContent` the textarea starts at
   * this many rows and grows with the content (never shrinking below it). */
  rows?: number;
  cols?: number;
  rounded?: boolean;
  /**
   * Override the size used to derive the textarea's border-radius. Defaults to the
   * textarea's size.
   */
  radiusSize?: TSizes;
  flat?: boolean;
  fixed?: boolean;
  onClearClick?: () => any;
  /** What the clear button is called, for a screen reader and a test (`Clear` unless given): a host's own words. */
  clearLabel?: string;
  /**
   * The clear button's area for a finger, where the primary pointer is coarse (its `tapArea`:
   * `true` for 44px each way, or px of its own). The field stops clipping there, so the area
   * reaches past its edge; with a mouse nothing changes.
   */
  clearButtonTapArea?: TReqoreTapArea;
  wrapperStyle?: React.CSSProperties;
  focusRules?: IReqoreAutoFocusRules;
  /**
   * Whether to render a badge-style hint for the `focusRules` keyboard shortcut.
   * Defaults to `true`, unless globally disabled via the `shortcutHints` UI option.
   */
  shortcutHint?: boolean;
  templates?: IReqoreFormTemplates;
  /**
   * Keeps the template list open while the author types, instead of dismissing it on the first
   * keystroke.
   *
   * The default is to dismiss: a list that stays put covers the text being written, and having
   * typed, the author has answered the question the list was asking. Set this where the field
   * exists to insert MANY templates in a row — there, re-opening the list by clicking back into
   * the input between every insertion is the greater cost.
   */
  keepTemplatesOpenWhileTyping?: boolean;
  transparent?: boolean;
  as?: React.ElementType;
  /**
   * An icon inside the field at its leading edge, on its first line, as `ReqoreInput`'s `icon`:
   * the text and the placeholder start past it. A rich-text editor takes it too.
   */
  icon?: IReqoreIconName;
  /** The icon's colour. */
  iconColor?: TReqoreEffectColor;
  /**
   * Props for the icon (`ReqoreIcon`): its `icon` or `image` draws one where `icon` is not given.
   */
  iconProps?: IReqoreIconProps;
}

export interface IReqoreTextareaStyle extends IReqoreTextareaProps {
  theme: IReqoreTheme;
  hasClearButton?: boolean;
  _size?: TSizes;
  /** Room past the field's edge for its clear button's tap area. */
  $tapArea?: TReqoreTapArea;
  /** An icon at the leading edge: the text starts past it. */
  $hasIcon?: boolean;
}

// `width` and `height` size the wrapper through its styles; a `div` has neither attribute.
export const StyledTextareaWrapper = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('height', 'width'),
})<IReqoreTextareaStyle>`
  height: ${({ height }) => (height ? `${height}px` : undefined)};
  min-height: ${({ _size }) => SIZE_TO_PX[_size]}px;
  max-height: 100%;
  width: ${({ width, fluid }) => (fluid ? '100%' : width ? `${width}px` : 'auto')};
  /* \`fluid\` is the host's whole width, never its height: 100% wide, stretched across a column, shrinking to share a
     row, and never growing along the host's main axis. \`flex: 1\` grew a fluid textarea to a column host's full
     height. Its height is its own (\`height\`, its rows, or what it is scaled to). */
  flex: ${({ fluid, fixed }) => (fixed ? '0 0 auto' : fluid ? '0 1 auto' : '0 0 auto')};
  align-self: ${({ fixed, fluid }) => (fixed ? 'flex-start' : fluid ? 'stretch' : undefined)};
  position: relative;
  overflow: hidden;
  border-radius: ${({ minimal, rounded = true, _size = 'normal' as TSizes, radiusSize }) =>
    minimal || !rounded ? 0 : resolveRadius(_size, radiusSize)}px;

  &:focus-within {
    .reqore-clear-input-button {
      display: flex;
    }

    outline: 2px solid ${({ theme }) => getFocusRingColor(theme)};
    outline-offset: -2px;

    .reqore-textarea-icon {
      ${ActiveIconScale}
    }
  }

  ${({ $tapArea }) => TapAreaRoom($tapArea)}
`;

/* The icon at the leading edge, as wide as an input's and as tall as the field's first line with
   its border and padding above and below it, so the icon sits on that line at every size. Drawn
   after the field, so it is above it where the field is positioned (a rich-text editor's is), and
   a press on it goes through to the field. */
const StyledTextareaIcon = styled.div<{ $size: TSizes; $lineBox: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${({ $size }) => SIZE_TO_PX[$size]}px;
  height: ${({ $lineBox }) => $lineBox}px;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: none;

  ${InactiveIconScale}
`;

/**
 * Every textarea prop that only styles or configures the field. None of them reaches the
 * rendered element — the `<textarea>`, or a component given as `as` (Slate's editable in
 * `ReqoreRichTextEditor`, which writes the props it does not know onto its `div`). Its own props
 * (`renderElement`, `renderLeaf`, `decorate`, ...) and every `<textarea>` attribute still do. The
 * compiler checks the record against `IReqoreTextareaStyle`, so a new prop that is not added
 * here fails the build instead of leaking.
 */
export const REQORE_TEXTAREA_STYLE_PROPS = listReqoreStyleProps<
  TReqoreStylePropKeys<IReqoreTextareaStyle, React.TextareaHTMLAttributes<HTMLTextAreaElement>>
>({
  clearButtonTapArea: true,
  clearLabel: true,
  customTheme: true,
  effect: true,
  fixed: true,
  flat: true,
  fluid: true,
  focusRules: true,
  hasClearButton: true,
  height: true,
  icon: true,
  iconColor: true,
  iconProps: true,
  inheritCustomTheme: true,
  intent: true,
  keepTemplatesOpenWhileTyping: true,
  minimal: true,
  onClearClick: true,
  radiusSize: true,
  rounded: true,
  scaleWithContent: true,
  shortcutHint: true,
  size: true,
  _size: true,
  templates: true,
  theme: true,
  tooltip: true,
  transparent: true,
  width: true,
  wrapperStyle: true,
});

export const StyledTextarea = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(
    ...REQORE_TEXTAREA_STYLE_PROPS,
    ...REQORE_CONTROL_GROUP_CHILD_PROPS
  ),
})<IReqoreTextareaStyle>`
  width: 100%;
  max-width: 100%;
  max-height: 100%;
  /* The page's font (or the theme's), not the browser's monospace: a textarea is prose unless it
     says otherwise. One that holds code or data asks for monospace (\`effect={{ fontFamily:
     'mono' }}\`), as the export dialog and the tree's value editor do (per use,
     not monospace everywhere because there may be code). */
  font-family: inherit;
  font-size: ${({ _size = 'normal', theme }) => getControlTextSize(theme, _size as TSizes)}px;
  margin: 0;
  padding: ${({ _size = 'normal' }) => TEXTAREA_PADDING_FROM_SIZE[_size]}px;
  padding-right: ${({ hasClearButton, _size = 'normal' }) =>
    hasClearButton ? `${SIZE_TO_PX[_size]}px` : undefined};
  padding-left: ${({ $hasIcon, _size = 'normal' }) =>
    $hasIcon ? `${SIZE_TO_PX[_size]}px` : undefined};
  min-height: ${({ _size = 'normal' }) => SIZE_TO_PX[_size]}px;
  line-height: ${({ _size = 'normal', theme }) =>
    SIZE_TO_PX[_size] - getControlTextSize(theme, _size as TSizes)}px;
  vertical-align: middle;
  /* Height only. The textarea fills its wrapper, so the browser's default
     \`resize: both\` let a drag narrow the textarea while the wrapper — border,
     focus outline, clear button — kept the full width, and it could never grow
     wider than that. */
  resize: vertical;

  background-color: ${({ theme, minimal, transparent }: IReqoreTextareaStyle) =>
    minimal || transparent ? 'transparent' : rgba(theme.main, 0.1)};
  color: ${({ theme }: IReqoreInputStyle) =>
    getReadableColor(theme, undefined, undefined, true, theme.originalMain)};

  &:active,
  &:focus {
    outline: none;
    background-color: ${({ theme, minimal, transparent }: IReqoreTextareaStyle) =>
      minimal || transparent ? 'transparent' : rgba(theme.main, 0.15)};
  }

  border-radius: inherit;
  border: ${({ minimal, theme, flat }) =>
    !minimal && !flat ? `1px solid ${changeLightness(theme.main, 0.13)}` : 0};
  border-bottom: ${({ minimal, theme, flat }) =>
    minimal && !flat ? `0.5px solid ${changeLightness(theme.main, 0.13)}` : undefined};

  ${({ disabled, readOnly }) =>
    !disabled && !readOnly
      ? css`
          &:active,
          &:focus {
            outline: none;
            border-color: ${({ theme }) => changeLightness(theme.main, 0.35)};
          }

          @media ${reqoreMedia.hover} {
            &:hover {
              outline: none;
              border-color: ${({ theme }) => changeLightness(theme.main, 0.35)};
            }
          }
        `
      : undefined}

  &::placeholder {
    color: ${({ theme }) =>
      rgba(getReadableColor(theme, undefined, undefined, true, theme.originalMain), 0.3)};
  }

  &:focus {
    &::placeholder {
      color: ${({ theme }) =>
        rgba(getReadableColor(theme, undefined, undefined, true, theme.originalMain), 0.5)};
    }
  }

  ${({ readOnly }) => readOnly && ReadOnlyElement};
  ${({ disabled }) => disabled && DisabledElement};

  &:disabled {
    ${DisabledElement};
  }
`;

const StyledTextareaShortcutWrapper = styled.div`
  position: absolute;
  top: 6px;
  right: 6px;
  display: flex;
  align-items: center;
  pointer-events: none;
`;

function Textarea<T>(
  {
    width,
    height,
    scaleWithContent,
    size = 'normal',
    className,
    onClearClick,
    clearLabel,
    clearButtonTapArea,
    fluid,
    tooltip,
    customTheme,
    inheritCustomTheme,
    intent,
    rounded = true,
    radiusSize,
    wrapperStyle,
    value,
    onChange,
    fixed,
    focusRules,
    shortcutHint,
    templates,
    keepTemplatesOpenWhileTyping,
    rows = 1,
    icon,
    iconColor,
    iconProps,
    ...rest
  }: T & IReqoreTextareaProps,
  ref
) {
  const { setRef }: any = useCombinedRefs(ref);
  const [inputRef, setInputRef] = useState<HTMLTextAreaElement>(null);
  const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);
  const shortcutHintsEnabled = useReqoreProperty('shortcutHints');
  const showShortcutHint =
    !!focusRules?.shortcut &&
    shortcutHint !== false &&
    shortcutHintsEnabled !== false &&
    !rest.readOnly &&
    !rest.disabled;
  const [_value, setValue] = useState(value || '');
  const [popoverData, setPopoverData] = useState<IPopoverControls>(null);
  const uuid = useRef(nanoid());
  const hasIcon = !!(icon || iconProps?.icon || iconProps?.image);
  /* The field's first line with its top border and padding on both sides: the box the icon is
     centred in. Its line is its own, or one its style gives (a rich-text editor's, in px). */
  const ownLineHeight = rest.style?.lineHeight;
  const iconLineBox = useMemo(() => {
    const textSize = getControlTextSize(theme, size);
    const line =
      typeof ownLineHeight === 'number'
        ? ownLineHeight * textSize
        : typeof ownLineHeight === 'string' && ownLineHeight.endsWith('px')
          ? parseFloat(ownLineHeight)
          : SIZE_TO_PX[size] - textSize;
    const topBorder = !rest.minimal && !rest.flat ? 1 : 0;

    return 2 * (topBorder + TEXTAREA_PADDING_FROM_SIZE[size]) + line;
  }, [ownLineHeight, theme, size, rest.minimal, rest.flat]);

  useEffect(() => {
    setValue(value || '');
  }, [value]);

  useAutosizeTextArea(inputRef, _value, scaleWithContent);
  useAutoFocus(inputRef, rest.readOnly || rest.disabled ? undefined : focusRules, onChange);

  const handleItemSelect = useCallback(
    (item) => {
      if (!inputRef || !item || !item.value) {
        return;
      }
      // Add the value of the selected item to the current value at the cursor position
      const value = `${_value.slice(0, inputRef.selectionStart)}${item.value}${_value.slice(
        inputRef.selectionEnd
      )}`;

      setValue(value);
      // Trigger the onChange event
      onChange?.({ target: { value } } as any);
    },
    [inputRef, _value]
  );

  const handleBlur = useCallback(
    (e) => {
      // `relatedTarget` is `null` when focus leaves the element without
      // moving to another focusable element — e.g. clicking the
      // background, switching tabs, pressing Escape, or focus loss to
      // browser chrome. Without this guard, `.closest()` throws a
      // TypeError and the popover never closes.
      //
      // Focus that moves WITHIN the field - from a rich-text editor to a chip in it and back, as a
      // click on the chip does - has not left it, and a press inside the field is not one that puts
      // the list away (`closeOnTargetClick={false}`).
      const field = (e.target as Element | null)?.closest?.('.reqore-textarea');
      if (field && e.relatedTarget && field.contains(e.relatedTarget)) {
        return;
      }
      if (!e.relatedTarget || e.relatedTarget.closest(`#id-${uuid.current}`) === null) {
        popoverData?.close();
      }
    },
    [popoverData]
  );

  const handlePassPopoverData = useCallback((data) => {
    setPopoverData(data);
  }, []);

  /* The author comes into the field from the keyboard: the templates are listed, as a click lists them.
     Focus brought by a pointer is the click's to answer - opening for it too would close the
     list again on the click - and focus that comes back from the list (a template picked) or from nowhere
     opens nothing. Nor does focus that moves within the field: a click on a chip in a rich-text field
     moves the focus from the editor to the chip, and the editor is not outside the field. Taken for
     an entry, it opened the list, the list's keep-below rule scrolled the page by its height, and the
     chip, handing the focus back to the editor, closed the list: the page jumped and showed nothing.

     A press brings the focus only to a field that does not have it: one on the field already focused
     brings none, and its mark would be left for the next focus, from the keyboard, to be taken for a
     pointer's. And a press ends in a click, after the focus it brings, with a mouse and a touch alike:
     the mark goes with it, whatever became of the focus.

     Not every press ends in a click. A touch that scrolls the page from the field is cancelled - no
     focus, no click - and a mouse let go outside the window may click nothing; either left the mark
     for the next keyboard entry, which then opened nothing. So a cancel ends the press too, and so
     does a mouse's release: a mouse brings the focus as it is pressed, before it is let go. A
     finger's release does not end it: a tap brings the focus after the release, with the click it
     makes. */
  const focusByPointer = useRef(false);
  const handlePointerDownCapture = useCallback(
    (event: React.PointerEvent<HTMLTextAreaElement>) => {
      focusByPointer.current = !event.currentTarget.contains(document.activeElement);
      rest.onPointerDownCapture?.(event);
    },
    [rest.onPointerDownCapture]
  );
  useEffect(() => {
    if (!templates) {
      return undefined;
    }
    const pressEnded = () => {
      focusByPointer.current = false;
    };
    const released = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        pressEnded();
      }
    };
    // after the click's own handlers: the bubble phase of the document, the last to hear it
    document.addEventListener('click', pressEnded);
    document.addEventListener('pointercancel', pressEnded);
    document.addEventListener('pointerup', released);
    return () => {
      document.removeEventListener('click', pressEnded);
      document.removeEventListener('pointercancel', pressEnded);
      document.removeEventListener('pointerup', released);
    };
  }, [templates]);
  const handleFocusCapture = useCallback(
    (event: React.FocusEvent<HTMLTextAreaElement>) => {
      const byPointer = focusByPointer.current;
      focusByPointer.current = false;
      const from = event.relatedTarget as Element | null;
      if (
        templates &&
        !byPointer &&
        from &&
        !event.currentTarget.contains(from) &&
        !from.closest('.reqore-popover-content') &&
        popoverData &&
        !popoverData.isOpen?.()
      ) {
        popoverData.open();
      }
      rest.onFocusCapture?.(event);
    },
    [templates, popoverData, rest.onFocusCapture]
  );

  /* Typing is declining the offer.

     The template list is anchored to the field, and a long enough list covers
     the very text being typed. Reported on an app's reference field:
     clicking in to place a cursor opened a 29-item list whose entries
     each carry a paragraph of prose, and it then sat on top of the editor
     while the author typed — the warning under it updated as they went, and
     the list did not.

     `closeOnTargetClick={false}` deliberately keeps the list up through the
     clicks that place a cursor, which is right. What was missing is the other
     half: an author who starts writing a value instead of picking one has
     answered the question the list was asking.

     Only keys that CHANGE the text count. Navigation, modifiers and `Enter`
     are left alone so arrowing to an item and choosing it still works. */
  const handleTypingClosesTemplates = useCallback(
    (event: React.KeyboardEvent) => {
      if (!popoverData?.isOpen?.()) {
        return;
      }

      // The caller wants the list to survive typing - see the prop's doc.
      if (keepTemplatesOpenWhileTyping) {
        return;
      }

      /* The toolbar shares this surface, and it goes too.
      
         `RichTextEditor` renders its styling / undo / redo buttons as
         `customElements` of the SAME popover as the template list, so there is
         no way to dismiss one without the other. Exempting surfaces that carry
         controls was tried and is worse: every rich-text field of the app this
         was written for passes `actions={{redo, undo}}`, so the exemption held
         the list open on every field it was written for — it disabled the fix exactly where it was
         needed. Dismissing on a keystroke is the behaviour asked for; the
         controls come back with the surface on the next click. */

      const { key, ctrlKey, metaKey, altKey } = event;
      const changesText =
        (key?.length === 1 && !ctrlKey && !metaKey && !altKey) ||
        key === 'Backspace' ||
        key === 'Delete';

      if (changesText) {
        popoverData.close();
      }
    },
    // `templates` is not read here — only whether the popover is open matters.
    [popoverData, keepTemplatesOpenWhileTyping]
  );

  /* Text written without a key goes the same way. An on-screen keyboard (a phone, a tablet) sends
     no keydown for a character - only the input it makes - so on a touch device the list stayed
     open over what was being written, and over the completion list a typed `@` or `$` opens beside
     it. Heard natively: React's `onBeforeInput` is a composite of its own, not this
     event.

     Composition text counts when it has text in it. An Android keyboard (Gboard) writes ordinary
     letters as a composition (its keydown is `Unidentified`, its input `insertCompositionText`), so
     leaving composition out left the list over the text until a word was committed. Composition
     text with nothing in it (a composition cleared or cancelled) writes nothing, and leaves the
     list alone, as a key that changes nothing does. */
  const latestTypingState = useRef({ popoverData, keepTemplatesOpenWhileTyping });
  latestTypingState.current = { popoverData, keepTemplatesOpenWhileTyping };
  useEffect(() => {
    if (!inputRef || !templates) {
      return undefined;
    }
    const handleBeforeInput = (event: Event) => {
      const { popoverData: controls, keepTemplatesOpenWhileTyping: keep } = latestTypingState.current;
      const { inputType = '', data } = event as InputEvent;
      const writes =
        inputType === 'insertCompositionText' ? !!data : /^(insert|delete)/.test(inputType);
      if (writes && !keep && controls?.isOpen?.()) {
        controls.close();
      }
    };
    inputRef.addEventListener('beforeinput', handleBeforeInput);
    return () => inputRef.removeEventListener('beforeinput', handleBeforeInput);
  }, [inputRef, templates]);

  /* Chains rather than replaces: the Slate editable passes its own `onKeyDown`
     through here, and dismissing the template list must not swallow it. Held
     at the component's top level so the identity is stable — built inside the
     render body it was a fresh closure every time, which made memoising the
     handler it wraps buy nothing. */
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      handleTypingClosesTemplates(event);
      (rest as { onKeyDown?: (e: React.KeyboardEvent) => void }).onKeyDown?.(event);
    },
    [handleTypingClosesTemplates, rest.onKeyDown]
  );

  const renderChildren = () => {
    return (
      <>
        <StyledTextarea
          {...rest}
          effect={{
            interactive: !rest?.disabled && !rest.readOnly,
            ...rest?.effect,
          }}
          onChange={(e) => {
            setValue(e.target.value);
            onChange?.(e);
          }}
          as={rest.as || 'textarea'}
          // After `{...rest}` so it wins — see `handleKeyDown`.
          onKeyDown={handleKeyDown}
          // and so do these, which call the caller's own - see `handleFocusCapture`
          onPointerDownCapture={handlePointerDownCapture}
          onFocusCapture={handleFocusCapture}
          className={`${className || ''} reqore-control reqore-textarea`}
          _size={size}
          // The setter itself, which keeps its identity: an arrow made here was a new ref on every render, so React
          // called it with null and then the element each time, two updates for nothing.
          ref={setInputRef}
          theme={theme}
          rounded={rounded}
          rows={rows}
          value={_value}
          readOnly={rest?.readOnly}
          tabIndex={rest?.disabled ? -1 : 0}
          hasClearButton={!rest?.readOnly && !rest?.disabled && !!(onClearClick && onChange)}
          $hasIcon={hasIcon}
        />
        {hasIcon && (
          <StyledTextareaIcon
            className='reqore-textarea-icon'
            $size={size}
            $lineBox={iconLineBox}
          >
            <ReqoreIcon
              size={size}
              color={iconColor}
              effect={{ opacity: CONTROL_ICON_OPACITY }}
              {...iconProps}
              icon={icon || iconProps?.icon}
            />
          </StyledTextareaIcon>
        )}
        <ReqoreInputClearButton
          enabled={!rest?.readOnly && !rest?.disabled && !!(onClearClick && onChange)}
          show={_value && _value !== ''}
          onClick={onClearClick}
          label={clearLabel}
          size={size}
          tapArea={clearButtonTapArea}
        />
        {showShortcutHint && (
          <StyledTextareaShortcutWrapper>
            <ReqoreKeyboardShortcut shortcut={focusRules.shortcut} size={size} compact />
          </StyledTextareaShortcutWrapper>
        )}
      </>
    );
  };

  if (templates && !rest?.readOnly && !rest?.disabled) {
    return (
      <ReqoreDropdown<Omit<IReqoreTextareaStyle & { ref: any }, 'content'>>
        component={StyledTextareaWrapper}
        disabled={rest.disabled}
        readOnly={rest.readOnly}
        className={`${className || ''} reqore-control-wrapper`}
        width={width}
        filterable
        height={height}
        fluid={fluid}
        fixed={fixed}
        _size={size}
        theme={theme}
        style={wrapperStyle}
        ref={setRef}
        onItemSelect={handleItemSelect}
        closeOnTargetClick={false}
        /* A template list belongs UNDER the field it writes into. Flipped, it
           covers the form the field is part of — which is exactly what the
           author is reading to decide what to pick — and a tall field (one
           carrying a validation message, say) sits low enough to make Popper
           flip it every time. Held below, the list covers the rows already
           passed instead, and the field is scrolled up when there is no room.
           A caller can still override it through `templates`. */
        keepPlacement
        {...templates}
        popoverId={`id-${uuid.current}`}
        onBlur={handleBlur}
        passPopoverData={handlePassPopoverData}
      >
        {renderChildren()}
      </ReqoreDropdown>
    );
  }

  return (
    <ReqoreTooltipComponent
      Component={StyledTextareaWrapper}
      tooltip={tooltip}
      className={`${className || ''} reqore-control-wrapper`}
      width={width}
      height={height}
      fluid={fluid}
      fixed={fixed}
      _size={size}
      radiusSize={radiusSize}
      rounded={rounded}
      $tapArea={clearButtonTapArea}
      theme={theme}
      style={wrapperStyle}
      ref={setRef}
    >
      {renderChildren()}
    </ReqoreTooltipComponent>
  );
}

const ReqoreTextarea = forwardRef(Textarea);

export default ReqoreTextarea;
