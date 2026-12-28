import { omit } from 'lodash';
import { rgba } from 'polished';
import React, { forwardRef, useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import { CONTROL_ICON_OPACITY } from '../../constants/colors';
import {
  PADDING_FROM_SIZE,
  PILL_RADIUS_MODIFIER,
  resolveRadius,
  SIZE_TO_PX,
  TSizes,
} from '../../constants/sizes';
import { getControlTextSize } from '../../helpers/typeScale';
import { IReqoreTheme } from '../../constants/theme';
import { changeLightness, getFocusRingColor, getReadableColor } from '../../helpers/colors';
import styled, { omitStyleProps } from '../../helpers/styled';
import { IReqoreAutoFocusRules, useAutoFocus } from '../../hooks/useAutoFocus';
import { useCombinedRefs } from '../../hooks/useCombinedRefs';
import { useReqoreProperty } from '../../hooks/useReqoreContext';
import { useReqoreTheme } from '../../hooks/useTheme';
import {
  ActiveIconScale,
  controlHeight,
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
  IWithReqoreLoading,
  IWithReqoreTooltip,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import ReqoreButton from '../Button';
import { StyledEffect, TReqoreEffectColor } from '../Effect';
import ReqoreIcon, { IReqoreIconProps } from '../Icon';
import ReqoreInputClearButton from '../InputClearButton';
import { ReqoreKeyboardShortcut } from '../KeyboardShortcut';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export interface IReqoreInputProps
  extends Omit<React.ComponentPropsWithoutRef<'input'>, 'size' | 'children'>,
    IReqoreDisabled,
    IReqoreReadOnly,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreEffect,
    IWithReqoreLoading,
    IWithReqoreTooltip {
  autoFocus?: boolean;
  placeholder?: string;
  width?: number;
  size?: TSizes;
  minimal?: boolean;
  fluid?: boolean;
  fixed?: boolean;
  value?: string | number;
  onClearClick?: () => void;
  /** What the clear button is called, for a screen reader and a test (`Clear` unless given): a host's own words. */
  clearLabel?: string;
  /**
   * The clear button's area for a finger, where the primary pointer is coarse (its `tapArea`:
   * `true` for 44px each way, or px of its own). The field stops clipping there, so the area
   * reaches past its edge; with a mouse nothing changes.
   */
  clearButtonTapArea?: TReqoreTapArea;
  /**
   * Keeps the clear button of a read-only field: one whose value is picked, not typed (a date field on a touch
   * screen), can still be emptied. Default `false`: a read-only field is not the reader's to change.
   */
  clearWhileReadOnly?: boolean;
  maxLength?: number;
  icon?: IReqoreIconName;
  rightIcon?: IReqoreIconName;
  flat?: boolean;
  transparent?: boolean;
  rounded?: boolean;
  /**
   * Override the size used to derive the input's border-radius. Defaults to the
   * input's size. Useful when the input's text scale should differ from its corner
   * roundness (e.g. a normal-size input with a generous pill-like radius).
   */
  radiusSize?: TSizes;
  type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url';
  step?: number;
  wrapperStyle?: React.CSSProperties;
  iconColor?: TReqoreEffectColor;
  rightIconColor?: TReqoreEffectColor;
  focusRules?: IReqoreAutoFocusRules;
  /**
   * Whether to render a badge-style hint for the `focusRules` keyboard shortcut.
   * Defaults to `true`, unless globally disabled via the `shortcutHints` UI option.
   */
  shortcutHint?: boolean;

  leftIconProps?: IReqoreIconProps;
  rightIconProps?: IReqoreIconProps;

  pill?: boolean;

  /**
   * With `type='password'`, adds a button at the end of the field that shows and hides the
   * password. It is a real `type='button'` (it never submits the form the field is in), takes
   * a tab stop, says what it does in its `aria-label` and points at the field with
   * `aria-controls`; `aria-pressed` tells whether the password is shown. Clicking it does not
   * take the focus from the field, and the value and the caret stay where they were.
   *
   * `true` uses English labels; pass an object to translate them.
   */
  passwordToggle?: boolean | IReqoreInputPasswordToggle;

  children?: React.ReactNode | ((props: any) => React.ReactNode);
  as?: string | React.ElementType;
}

export interface IReqoreInputPasswordToggle {
  /** `aria-label` while the password is hidden. Defaults to `'Show password'`. */
  showLabel?: string;
  /** `aria-label` while the password is shown. Defaults to `'Hide password'`. */
  hideLabel?: string;
  /** Called with `true` when the password is shown, `false` when it is hidden again. */
  onToggle?: (visible: boolean) => void;
}

export interface IReqoreInputStyle extends IReqoreInputProps {
  theme: IReqoreTheme;
  _size?: TSizes;
  clearable?: boolean;
  hasIcon?: boolean;
  hasShortcutHint?: boolean;
  hasPasswordToggle?: boolean;
  /** Room past the field's edge for its clear button's tap area. */
  $tapArea?: TReqoreTapArea;
}

// `width` is the field's CSS width; on a `div` it is not an attribute.
export const StyledInputWrapper = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('width'),
})<IReqoreInputStyle>`
  /* Never shorter than its size in a column host, where it may shrink (\`flex: 0 1 auto\`). */
  ${({ _size }) => controlHeight(SIZE_TO_PX[_size])}
  width: ${({ width }) => (width ? `${width}px` : 'auto')};
  max-width: ${({ fluid, fixed }) => (fluid && !fixed ? '100%' : undefined)};
  min-width: 60px;
  flex: ${({ fluid, fixed }) => (fixed ? '0 auto' : fluid ? '1 auto' : '0 1 auto')};
  align-self: ${({ fixed, fluid }) => (fixed ? 'flex-start' : fluid ? 'stretch' : undefined)};
  font-size: ${({ _size, theme }) => getControlTextSize(theme, _size)}px;
  position: relative;
  overflow: hidden;
  border-radius: ${({ minimal, rounded, _size, radiusSize, pill }) =>
    minimal || rounded === false
      ? 0
      : resolveRadius(_size, radiusSize) * (pill ? PILL_RADIUS_MODIFIER : 1)}px;

  ${InactiveIconScale}

  &:focus-within {
    .reqore-clear-input-button {
      display: flex;
    }

    outline: 2px solid ${({ theme }) => getFocusRingColor(theme)};
    outline-offset: -2px;

    ${ActiveIconScale}
  }

  ${({ $tapArea }) => TapAreaRoom($tapArea)}
`;

const StyledIconWrapper = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('offset'),
})<IReqoreInputStyle & { offset?: number }>`
  position: absolute;
  height: ${({ _size }) => SIZE_TO_PX[_size]}px;
  width: ${({ _size }) => SIZE_TO_PX[_size]}px;
  right: ${({ position, offset = 0 }) => (position === 'right' ? `${offset}px` : undefined)};
  top: 0;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const StyledShortcutWrapper = styled.div.withConfig({
  shouldForwardProp: omitStyleProps('offset'),
})<{ _size: TSizes; offset: number }>`
  position: absolute;
  height: 100%;
  top: 0;
  right: ${({ offset }) => offset}px;
  display: flex;
  align-items: center;
  pointer-events: none;
`;

/* The input's styling flags must stop here (`StyledEffect` already stops `theme`, `effect` and
   the rest of its own). A DOM `input` drops most of them on its own, but not `fill` (an SVG
   attribute), and a component given as `as` — the DatePicker's react-aria `DateInput` —
   receives every prop and writes them onto its own element. */
export const StyledInput = styled(StyledEffect).withConfig({
  shouldForwardProp: omitStyleProps(
    '_size',
    'clearable',
    'fill',
    'fixed',
    'flat',
    'fluid',
    'hasIcon',
    'hasPasswordToggle',
    'hasRightIcon',
    'hasShortcutHint',
    'minimal',
    'pill',
    'rounded',
    'spaceBetween',
    'stack',
    'tooltip',
    'transparent'
  ),
})<IReqoreInputStyle>`
  height: 100%;
  width: 100%;
  flex: 1;
  margin: 0;
  padding: ${({ _size }) => PADDING_FROM_SIZE[_size] / 2}px 7px;
  padding-right: ${({ clearable, hasRightIcon, hasShortcutHint, hasPasswordToggle, _size }) => {
    let padding = 7;

    if (clearable || hasRightIcon || hasPasswordToggle) {
      padding = 0;
      padding += clearable ? SIZE_TO_PX[_size] : 0;
      padding += hasRightIcon ? SIZE_TO_PX[_size] : 0;
      padding += hasPasswordToggle ? SIZE_TO_PX[_size] : 0;
    }

    // Reserve room so typed text / placeholder doesn't slide under the hint badge.
    if (hasShortcutHint) {
      padding += SIZE_TO_PX[_size];
    }

    return padding;
  }}px;

  padding-left: ${({ hasIcon, _size }) => (hasIcon ? SIZE_TO_PX[_size] : 7)}px;
  /* The page's font (or the theme's), not the browser's form-control font. */
  font-family: inherit;
  font-size: ${({ _size, theme }) => getControlTextSize(theme, _size)}px;
  transition: all 0.2s ease-out;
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
            border-color: ${({ theme }) => changeLightness(theme.main, 0.35)};
          }

          @media ${reqoreMedia.hover} {
            &:hover {
              border-color: ${({ theme }) => changeLightness(theme.main, 0.35)};
            }
          }
        `
      : undefined}

  background-color: ${({ theme, minimal, transparent }: IReqoreInputStyle) =>
    minimal || transparent ? 'transparent' : rgba(theme.main, 0.1)};
  color: ${({ theme }: IReqoreInputStyle) =>
    getReadableColor(theme, undefined, undefined, true, theme.originalMain)};

  transition: all 0.2s ease-out;

  &:active,
  &:focus {
    outline: none;
    background-color: ${({ theme, minimal, transparent }: IReqoreInputStyle) =>
      minimal || transparent ? 'transparent' : rgba(theme.main, 0.15)};
  }

  &::placeholder {
    transition: all 0.2s ease-out;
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

  &:disabled {
    ${DisabledElement};
  }
`;

const ReqoreInput = forwardRef<HTMLDivElement, IReqoreInputProps>(
  (
    {
      width,
      size = 'normal',
      fluid,
      fixed,
      className,
      onClearClick,
      clearLabel,
      clearButtonTapArea,
      clearWhileReadOnly = false,
      icon,
      rightIcon,
      iconColor,
      rightIconColor,
      flat,
      rounded,
      radiusSize,
      minimal,
      readOnly,
      customTheme,
        inheritCustomTheme,
      intent,
      wrapperStyle,
      focusRules,
      shortcutHint,
      leftIconProps = {},
      rightIconProps = {},
      pill,
      loading,
      loadingIconType,
      passwordToggle,
      ...rest
    }: IReqoreInputProps,
    ref
  ) => {
    const { setRef } = useCombinedRefs(ref);
    const [inputRef, setInputRef] = useState<HTMLInputElement>(null);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const generatedId = useId();
    // The caret to put back once the field has changed type (see `togglePassword`).
    const selectionToRestore = useRef<[number, number] | null>(null);
    const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);
    const shortcutHintsEnabled = useReqoreProperty('shortcutHints');

    useAutoFocus(inputRef, readOnly || rest.disabled ? undefined : focusRules, rest.onChange);

    const hasLeftIcon = icon || leftIconProps?.image;
    const hasRightIcon = rightIcon || rightIconProps?.image;
    const clearable =
      !rest?.disabled &&
      (!readOnly || clearWhileReadOnly) &&
      !!(onClearClick && (rest.as || rest.children || rest?.onChange));
    const showShortcutHint =
      !!focusRules?.shortcut &&
      shortcutHint !== false &&
      shortcutHintsEnabled !== false &&
      !readOnly &&
      !rest.disabled;
    const leftIcon: IReqoreIconName = loading
      ? `Loader${loadingIconType || ''}Line`
      : icon || leftIconProps?.icon;

    const hasPasswordToggle = rest.type === 'password' && !!passwordToggle;
    const passwordToggleConfig: IReqoreInputPasswordToggle =
      typeof passwordToggle === 'object' ? passwordToggle : {};
    const inputId = rest.id ?? (hasPasswordToggle ? `reqore-input-${generatedId}` : undefined);
    const passwordToggleOnToggle = passwordToggleConfig.onToggle;

    /* Changing an input's `type` can reset its selection, so the caret is read before the
       swap and put back after it. The value is never touched: it is the same element. */
    const togglePassword = useCallback(() => {
      if (inputRef) {
        selectionToRestore.current = [inputRef.selectionStart ?? 0, inputRef.selectionEnd ?? 0];
      }

      setPasswordVisible(!passwordVisible);
      passwordToggleOnToggle?.(!passwordVisible);
    }, [inputRef, passwordVisible, passwordToggleOnToggle]);

    useLayoutEffect(() => {
      const selection = selectionToRestore.current;

      if (inputRef && selection) {
        selectionToRestore.current = null;
        inputRef.setSelectionRange(selection[0], selection[1]);
      }
    }, [passwordVisible, inputRef]);

    // A pointer press on the toggle must not pull the focus out of the field being typed in.
    const keepFocusInField = useCallback((event: React.MouseEvent) => {
      event.preventDefault();
    }, []);

    // Room at the right edge, from the edge inwards: the toggle, the right icon, the clear button.
    const passwordToggleWidth = hasPasswordToggle ? SIZE_TO_PX[size] : 0;

    return (
      <ReqoreTooltipComponent
        Component={StyledInputWrapper}
        className='reqore-control-wrapper'
        fluid={fluid}
        fixed={fixed}
        width={width}
        flat={flat}
        theme={theme}
        rounded={rounded}
        radiusSize={radiusSize}
        minimal={minimal}
        _size={size}
        ref={setRef}
        readOnly={readOnly || loading}
        disabled={rest.disabled}
        style={wrapperStyle}
        pill={pill}
        tooltip={rest.tooltip}
        $tapArea={clearButtonTapArea}
      >
        {hasLeftIcon && (
          <StyledIconWrapper _size={size}>
            <ReqoreIcon
              size={size}
              color={iconColor}
              effect={{ opacity: CONTROL_ICON_OPACITY }}
              {...leftIconProps}
              icon={leftIcon}
              animation={loading ? 'spin' : leftIconProps?.animation}
            />
          </StyledIconWrapper>
        )}
        <StyledInput
          as='input'
          {...omit(rest, ['children'])}
          id={inputId}
          type={hasPasswordToggle && passwordVisible ? 'text' : rest.type}
          effect={{
            interactive: !rest?.disabled && !readOnly,
            ...rest?.effect,
          }}
          onChange={!readOnly && !rest?.disabled ? rest?.onChange : undefined}
          // The setter itself, which keeps its identity: an arrow made here was a new ref on every render, so React
          // called it with null and then the element each time, two updates for nothing.
          ref={setInputRef}
          theme={theme}
          _size={size}
          minimal={minimal}
          flat={flat}
          rounded={rounded}
          hasIcon={!!icon}
          hasRightIcon={!!rightIcon}
          hasShortcutHint={showShortcutHint}
          hasPasswordToggle={hasPasswordToggle}
          clearable={clearable}
          className={`${className || ''} reqore-control reqore-input`}
          readOnly={readOnly || loading}
          pill={pill}
        >
          {rest?.children}
        </StyledInput>
        <ReqoreInputClearButton
          enabled={clearable}
          onClick={onClearClick}
          label={clearLabel}
          hasRightIcon={!!rightIcon}
          rightOffset={passwordToggleWidth}
          size={size}
          tapArea={clearButtonTapArea}
          show={rest?.value && rest.value !== '' ? true : false}
        />
        {hasRightIcon && (
          <StyledIconWrapper _size={size} position='right' offset={passwordToggleWidth}>
            <ReqoreIcon
              size={size}
              icon={rightIcon}
              color={rightIconColor}
              effect={{ opacity: CONTROL_ICON_OPACITY }}
              {...rightIconProps}
            />
          </StyledIconWrapper>
        )}
        {hasPasswordToggle && (
          <StyledIconWrapper _size={size} position='right'>
            <ReqoreButton
              type='button'
              className='reqore-input-password-toggle'
              size={size}
              icon={passwordVisible ? 'EyeOffLine' : 'EyeLine'}
              minimal
              flat
              transparent
              compact
              square
              rounded={false}
              disabled={rest.disabled}
              aria-label={
                passwordVisible
                  ? passwordToggleConfig.hideLabel ?? 'Hide password'
                  : passwordToggleConfig.showLabel ?? 'Show password'
              }
              aria-controls={inputId}
              aria-pressed={passwordVisible}
              onMouseDown={keepFocusInField}
              onClick={togglePassword}
            />
          </StyledIconWrapper>
        )}
        {showShortcutHint && (
          <StyledShortcutWrapper
            _size={size}
            offset={
              (hasRightIcon ? SIZE_TO_PX[size] : 0) +
              (clearable ? SIZE_TO_PX[size] : 0) +
              passwordToggleWidth +
              7
            }
          >
            <ReqoreKeyboardShortcut shortcut={focusRules.shortcut} size={size} compact />
          </StyledShortcutWrapper>
        )}
      </ReqoreTooltipComponent>
    );
  }
);

export default ReqoreInput;
