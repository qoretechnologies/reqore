import {
  getLocalTimeZone,
  isSameDay,
  now,
  Time,
  toCalendarDateTime,
  toZoned,
  ZonedDateTime,
} from '@internationalized/date';
import { rgba } from 'polished';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePickerProps,
  DateSegment,
  I18nProvider,
  DatePicker as RADatePicker,
  TimeField,
} from 'react-aria-components';
import { ReqoreErrorBoundary, ReqorePanel, ReqorePopover } from '../..';
import { changeLightness, getReadableColor } from '../../helpers/colors';
import {
  formatDateToType,
  isUnreadableDate,
  TDateFormat,
  toDate,
  toPlainDate,
} from '../../helpers/dates';
import { resolveLocale } from '../../helpers/locale';
import styled, { omitStyleProps } from '../../helpers/styled';
import { useComponentTooltip } from '../../hooks/useComponentTooltip';
import { useReqoreTheme } from '../../hooks/useTheme';
import { DisabledElement, TReqoreTapArea } from '../../styles';
import {
  IReqoreComponent,
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreMinimal,
  IWithReqoreSize,
  IWithReqoreTooltip,
} from '../../types/global';
import ReqoreButton, { IReqoreButtonProps } from '../Button';
import ReqoreControlGroup from '../ControlGroup';
import { IReqoreTextEffectProps } from '../Effect';
import ReqoreInput from '../Input';
import { IReqorePanelProps } from '../Panel';
import { IPopoverControls, IReqorePopoverProps } from '../Popover';
import { YearMonthDropdowns } from './MonthYearDropdowns';

export type TDateValue = string | Date | null;
export interface IDatePickerProps<T extends TDateValue>
  extends
    Omit<
      DatePickerProps<ZonedDateTime>,
      'value' | 'onChange' | 'defaultValue' | 'minValue' | 'maxValue'
    >,
    IWithReqoreSize,
    IWithReqoreTooltip,
    IWithReqoreFlat,
    IWithReqoreMinimal,
    IWithReqoreFluid,
    IWithReqoreCustomTheme,
    IReqoreIntent,
    IReqoreComponent {
  value: T;
  onChange(value: T): void;

  dateType?: TDateFormat;

  rounded?: boolean;
  pill?: boolean;
  isClearable?: boolean;
  onClearClick?(): void;

  closeOnSelect?: boolean;

  popoverProps?: Partial<IReqorePopoverProps>;
  inputProps?: IReqoreTextEffectProps;
  timeInputProps?: IReqoreTextEffectProps;
  pickerProps?: IReqorePanelProps;
  calendarProps?: React.ComponentProps<typeof Calendar>;
  timeFieldProps?: React.ComponentProps<typeof TimeField<Time>>;
  pickerDayProps?: IReqoreButtonProps;
  pickerActiveDayProps?: IReqoreButtonProps;
  /** Spread onto the month / year pickers. Their `value` is the picker's own date. */
  yearMonthPickerProps?: Omit<IReqoreButtonProps, 'value'>;

  minValue?: TDateValue;
  maxValue?: TDateValue;
  readOnlyInputOnTouch?: boolean;
  /** BCP 47 locale string (e.g. 'cs', 'en-US') used to format dates.
   * Defaults to the first non-English entry in navigator.languages, falling
   * back to navigator.language. Pass explicitly to override. A POSIX locale
   * name (`cs_CZ.UTF-8`, `C`) is read as the tag it stands for, and one that
   * names no locale `Intl` can format with falls back to the browser's. */
  locale?: string;
  /** When true, renders a button trigger instead of a text input.
   *  The date can only be selected via the calendar popover — no manual typing. */
  selectOnly?: boolean;
  /** What an empty picker says ("Pick a day"): on the button trigger (`selectOnly`), and in a field that takes typing,
   *  in the placeholder colour, until it is focused, when its segments ("yyyy - mm - dd") appear for typing. */
  placeholder?: string;
  /** Props for the button trigger. Only used when `selectOnly` is true. */
  buttonProps?: IReqoreButtonProps;
  /** Overrides the locale-provided punctuation between the date and time.
   * Pass a single space to render an ISO-style date and time without a comma.
   * The locale-provided separator is preserved when this prop is undefined. */
  dateTimeSeparator?: string;
  /**
   * `aria-label` for the date input. Defaults to `'Date'`. Override to
   * translate the accessibility label read to assistive tech users.
   */
  dateAriaLabel?: string;
  /**
   * `aria-label` for the time field inside the calendar popover. Defaults to
   * `'Time'`. Override to translate the accessibility label.
   */
  timeAriaLabel?: string;
  /**
   * Localised month names shown in the month dropdown of the year/month
   * header (12 entries, January-first). Defaults to the built-in English
   * month names.
   */
  monthNames?: string[];
  /**
   * Fallback label for the month dropdown trigger when no month is selected.
   * Defaults to `'Month'`. Override to translate.
   */
  monthLabel?: string;
  /**
   * The name of the clear button an `isClearable` picker with a value shows (its tooltip and
   * accessible name: the button is an icon alone). Defaults to `'Clear'`.
   */
  clearLabel?: string;
  /**
   * The clear button's area for a finger, where the primary pointer is coarse: `true` for 44px
   * each way, or px of its own (the button's `tapArea`, or the field's `clearButtonTapArea`).
   */
  clearButtonTapArea?: TReqoreTapArea;
  /**
   * A plain date: a day, with no time and no time zone, read and written as `YYYY-MM-DD` (a test's rows, a
   * birthday, a due day). The picker shows the day and no time, and gives back the day picked, whatever zone the
   * browser is in. Without it a value is an instant, written as ISO in UTC, so a day picked east of UTC came back as
   * the day before (`2026-10-17` picked in Auckland was `2026-10-16T11:00:00.000Z`). A value given as an instant is
   * read as the day it falls on in the browser's zone.
   */
  plainDate?: boolean;
}

const StyledRADatePicker: typeof RADatePicker = styled(RADatePicker)`
  &[data-fluid='false'] {
    min-width: 220px;
    width: fit-content;
  }
`;
const StyledDateSegment: typeof DateSegment = styled(DateSegment)`
  padding: 2px;

  &:focus {
    background-color: ${(props) => changeLightness(props.theme.main, 0.1)};
    outline: none;
    border-radius: 4px;
  }
`;
/* Rendered by `ReqoreInput` (its `as`), which hands it the field's `value` for the clear
   button. The value belongs to the date field around it; `DateInput` would write it onto
   its segment group. */
const StyledDateInput: typeof DateInput = styled(DateInput).withConfig({
  shouldForwardProp: omitStyleProps('value'),
})`
  display: inline-flex;
  align-items: center;

  /* An empty field that takes typing says its placeholder (\`data-placeholder-text\`) until it is focused: its segments'
     template ("yyyy - mm - dd") read as a date already given. The segments stay where they are, unseen, so a click
     or a tab still lands in one; a segment typed into keeps them all shown. */
  &[data-placeholder-text]:not(:focus-within):not(
      :has([data-type]:not([data-type='literal']):not([data-placeholder]))
    ) {
    position: relative;

    & > [data-type] {
      color: transparent;
    }

    &::before {
      content: attr(data-placeholder-text);
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      padding: inherit;
      display: flex;
      align-items: center;
      overflow: hidden;
      white-space: nowrap;
      pointer-events: none;
      color: ${({ theme }) =>
        theme?.main
          ? rgba(getReadableColor(theme, undefined, undefined, true, theme.originalMain), 0.3)
          : undefined};
    }
  }
`;
const StyledCalendarGrid = styled(CalendarGrid)`
  width: 100%;
`;
const StyledTimeField: typeof TimeField = styled(TimeField)`
  display: flex;
  flex: 1 auto;
`;
const StyledCalendarCell: typeof CalendarCell = styled(CalendarCell)`
  &[data-disabled='true']:not([data-selected='true']) {
    ${DisabledElement}
  }
  &:focus {
    outline: none;
  }
`;

const DATE_SEGMENT_TYPES = new Set(['day', 'month', 'year']);
const TIME_SEGMENT_TYPES = new Set(['dayPeriod', 'hour', 'minute', 'second', 'timeZoneName']);
const DIRECTIONAL_FORMATTING_CHARACTERS = /[\u200e\u200f\u2066-\u2069]/g;

const hasVisibleCharacters = (value: string): boolean =>
  value.replace(DIRECTIONAL_FORMATTING_CHARACTERS, '').length > 0;

const createDateSegmentRenderer = (
  dateTimeSeparator?: string
): React.ComponentProps<typeof DateInput>['children'] => {
  const renderedDateSegmentTypes = new Set<string>();
  let replaceNextVisibleLiteral = false;

  return (segment) => {
    if (DATE_SEGMENT_TYPES.has(segment.type)) {
      if (renderedDateSegmentTypes.has(segment.type)) {
        renderedDateSegmentTypes.clear();
      }

      renderedDateSegmentTypes.add(segment.type);
      replaceNextVisibleLiteral = renderedDateSegmentTypes.size === DATE_SEGMENT_TYPES.size;
    } else if (TIME_SEGMENT_TYPES.has(segment.type)) {
      renderedDateSegmentTypes.clear();
      replaceNextVisibleLiteral = false;
    }

    if (
      dateTimeSeparator !== undefined &&
      segment.type === 'literal' &&
      replaceNextVisibleLiteral &&
      hasVisibleCharacters(segment.text)
    ) {
      replaceNextVisibleLiteral = false;

      return <StyledDateSegment segment={segment}>{dateTimeSeparator}</StyledDateSegment>;
    }

    return <StyledDateSegment segment={segment} />;
  };
};

const formatDateWithSeparator = (
  date: Date,
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
  dateTimeSeparator?: string
): string => {
  const formatter = new Intl.DateTimeFormat(locale, options);

  if (dateTimeSeparator === undefined || options.hour === undefined) {
    return formatter.format(date);
  }

  const parts = formatter.formatToParts(date);
  let lastDatePart = -1;

  parts.forEach((part, index) => {
    if (DATE_SEGMENT_TYPES.has(part.type)) {
      lastDatePart = index;
    }
  });

  const firstTimePart = parts.findIndex(
    (part, index) => index > lastDatePart && TIME_SEGMENT_TYPES.has(part.type)
  );
  let separatorRendered = false;

  return parts
    .map((part, index) => {
      if (
        index > lastDatePart &&
        index < firstTimePart &&
        part.type === 'literal' &&
        hasVisibleCharacters(part.value)
      ) {
        if (separatorRendered) {
          return '';
        }

        separatorRendered = true;
        return dateTimeSeparator;
      }

      return part.value;
    })
    .join('');
};

interface ITriggerPopoverProps extends Partial<IReqoreButtonProps> {
  buttonProps?: IReqoreButtonProps;
  label?: React.HTMLAttributes<HTMLButtonElement>['children'];
  closeOnOutsideClick: boolean;
  passPopoverData: (data: IPopoverControls) => void;
  onToggleChange?: (isOpen: boolean) => void;
  popoverProps?: Partial<IReqorePopoverProps>;
  calendarContent: JSX.Element | string;
}

const TriggerPopover = ({
  buttonProps,
  label,
  closeOnOutsideClick,
  passPopoverData,
  onToggleChange,
  popoverProps,
  calendarContent,
  // The rest are injected by ReqoreControlGroup (style, rounded, size, etc.)
  // and forwarded into componentProps so they reach the inner ReqoreButton.
  ...controlGroupProps
}: ITriggerPopoverProps) => (
  <ReqorePopover
    component={ReqoreButton}
    componentProps={{
      icon: 'CalendarLine',
      ...buttonProps,
      ...controlGroupProps,
      label,
    }}
    closeOnOutsideClick={closeOnOutsideClick}
    closeOnAnyClick={false}
    closeOnInsideClick={false}
    passPopoverData={passPopoverData}
    noWrapper
    handler='click'
    placement='auto-start'
    noArrow
    isReqoreComponent
    onToggleChange={onToggleChange}
    {...popoverProps}
    content={calendarContent}
  />
);

export const DatePicker = <T extends TDateValue>({
  value: _value,
  onChange,
  fluid = true,
  flat,
  rounded,
  minimal,
  size = 'normal',
  pill,
  intent,
  customTheme,
  inheritCustomTheme,
  granularity: granularityProp = 'minute',
  hourCycle = 24,
  hideTimeZone = true,
  shouldForceLeadingZeros = true,
  onClearClick,
  closeOnSelect = true,
  isClearable,
  tooltip,
  popoverProps,
  inputProps,
  pickerProps,
  timeInputProps,
  timeFieldProps,
  pickerActiveDayProps,
  pickerDayProps,
  yearMonthPickerProps,
  minValue,
  maxValue,
  readOnlyInputOnTouch = true,
  dateType = 'iso',
  errorBoundaryOptions,
  locale,
  selectOnly,
  placeholder,
  buttonProps,
  dateTimeSeparator,
  dateAriaLabel = 'Date',
  timeAriaLabel = 'Time',
  monthNames,
  monthLabel = 'Month',
  clearLabel = 'Clear',
  clearButtonTapArea,
  plainDate,
  ...props
}: IDatePickerProps<T>) => {
  // a plain date is a day: no time to pick
  const granularity = plainDate ? 'day' : granularityProp;
  /* What the field shows: the date as `readDate` reads it - with no zone, as local time - or nothing for a value it
     cannot read, which never throws from the render. Such a value is said the way the field says one out of its
     bounds: it is invalid (and drawn in the danger intent). */
  const value = useMemo(() => (_value ? (toDate(_value) ?? null) : null), [_value]);
  const unreadable = useMemo(() => isUnreadableDate(_value), [_value]);
  const fieldIntent = unreadable ? 'danger' : intent;
  // save time in separate state because date can be cleared and equals to null
  const [time, setTime] = useState<Time>(() => {
    if (!value) return undefined;
    return new Time(
      value?.hour ?? 0,
      value?.minute ?? 0,
      value?.second ?? 0,
      value?.millisecond ?? 0
    );
  });
  const [focusedValue, setFocusedValue] = useState(value);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [hasTouchPrimaryInput, setHasTouchPrimaryInput] = useState(false);

  const ref = useRef(null);

  const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);
  const popoverData = useRef({} as IPopoverControls);
  // use ref to save value type since datepicker can have null values
  const isStringRef = useRef(typeof _value === 'string');

  useLayoutEffect(() => {
    if (value) {
      isStringRef.current = typeof _value === 'string';
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const updateTouchPrimaryInput = () => {
      const hasCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
      const hasNoHover = window.matchMedia?.('(hover: none)').matches;
      const hasTouchPoints =
        typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
          ? navigator.maxTouchPoints > 0
          : false;

      setHasTouchPrimaryInput(Boolean(hasCoarsePointer || (hasNoHover && hasTouchPoints)));
    };

    updateTouchPrimaryInput();

    const coarsePointerQuery = window.matchMedia?.('(pointer: coarse)');
    const noHoverQuery = window.matchMedia?.('(hover: none)');

    coarsePointerQuery?.addEventListener?.('change', updateTouchPrimaryInput);
    noHoverQuery?.addEventListener?.('change', updateTouchPrimaryInput);

    return () => {
      coarsePointerQuery?.removeEventListener?.('change', updateTouchPrimaryInput);
      noHoverQuery?.removeEventListener?.('change', updateTouchPrimaryInput);
    };
  }, []);

  const showTime = granularity === 'minute' || granularity === 'second' || granularity === 'hour';

  const handleDateChange = (value: ZonedDateTime, close = true) => {
    // a plain date gives back the day picked, as it is, never through UTC
    if (plainDate) {
      onChange?.((value ? toPlainDate(value) : null) as T);
      setFocusedValue(value);

      if (closeOnSelect && close) {
        popoverData.current?.close();
      }

      return;
    }

    let date: Date;
    // if previous value is null apply saved time state
    if (!_value && time) {
      date = toZoned(toCalendarDateTime(value, time), getLocalTimeZone()).toDate();
    } else {
      // set date and time from changed value
      date = value ? value.toDate() : null;
      if (date) setTime(new Time(value?.hour, value?.minute, value?.second, value?.millisecond));
    }

    onChange?.((isStringRef.current ? date?.toISOString() : formatDateToType(date, dateType)) as T);
    setFocusedValue(value);

    if (closeOnSelect && !showTime && close) {
      popoverData.current?.close();
    }
  };

  const onTimeChange = (time: Time | null) => {
    if (!time) return;

    setTime(time);
    if (value) {
      const date = toZoned(toCalendarDateTime(value, time), getLocalTimeZone());
      handleDateChange?.(date);
    }
  };

  const handleClearClick = () => {
    if (value) onChange(null);
    if (time) setTime(new Time(0, 0, 0, 0));
    onClearClick?.();
  };

  const onMonthYearChange = (date) => {
    handleDateChange(date, false);
  };

  const onToggleChange = (open: boolean) => {
    // reset focused value state on popover close
    if (!open) {
      setFocusedValue(null);
    }
  };

  const handleCalendarDateChange = (date: ZonedDateTime) => {
    handleDateChange(
      value && !plainDate ? toZoned(toCalendarDateTime(date, time), getLocalTimeZone()) : date
    );
  };

  const { Component, props: finalProps } = useComponentTooltip<any>(
    {
      value,
      onChange: handleDateChange,
      granularity,
      tooltip,
      hideTimeZone,
      shouldForceLeadingZeros,
      hourCycle,
      'data-fluid': fluid,
      'aria-label': dateAriaLabel,
      // a bound it cannot read is no bound
      minValue: toDate(minValue),
      maxValue: toDate(maxValue),
      ...props,
      isInvalid: unreadable || props.isInvalid,
    },
    StyledRADatePicker,
    ref
  );

  /* A tag `Intl` can format with, as `Intl` and the date fields are given it: one it cannot use
     threw a RangeError and the picker drew nothing. Chromium on Linux reports its language as
     `en-US@posix` when its environment's locale is C or POSIX (LANG=C.UTF-8, or no LANG), and a
     host may pass a POSIX name of its own (`cs_CZ.UTF-8`). See `resolveLocale`. */
  const resolvedLocale = useMemo(
    () =>
      resolveLocale(
        locale,
        ...(typeof navigator !== 'undefined'
          ? [navigator.languages?.find((l) => !l.startsWith('en')), navigator.language]
          : [])
      ),
    [locale]
  );

  const formattedDate = useMemo(() => {
    if (!value) return undefined;
    const dateObj = value.toDate();
    const options: Intl.DateTimeFormatOptions =
      granularity === 'day'
        ? { year: 'numeric', month: 'short', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return formatDateWithSeparator(dateObj, resolvedLocale, options, dateTimeSeparator);
  }, [value, granularity, resolvedLocale, dateTimeSeparator]);

  const renderDateSegment = useMemo(
    () => createDateSegmentRenderer(dateTimeSeparator),
    [dateTimeSeparator]
  );

  const calendarContent = useMemo(
    () => (
      <Calendar<ZonedDateTime>
        defaultFocusedValue={value}
        onChange={handleCalendarDateChange}
        /* always a date: react-aria reads a focused value of null as none given, so the calendar was
           uncontrolled until the first date was focused and then controlled, and warned. With none
           focused yet, it is the date the calendar opens on: the value's, or today's. */
        focusedValue={focusedValue ?? value ?? now(getLocalTimeZone())}
        onFocusChange={(date) => setFocusedValue(toZoned(date, getLocalTimeZone()))}
        minValue={toDate(minValue)}
        maxValue={toDate(maxValue)}
      >
        <ReqorePanel
          responsiveActionsWrapperProps={{ fluid: false }}
          minimal
          size='small'
          responsiveTitle={false}
          intent={intent}
          label={
            <YearMonthDropdowns
              value={focusedValue}
              onValueChange={onMonthYearChange}
              setIsMonthDropdownOpen={setIsMonthDropdownOpen}
              setIsYearDropdownOpen={setIsYearDropdownOpen}
              minValue={minValue}
              maxValue={maxValue}
              intent={intent}
              customTheme={theme}
              monthNames={monthNames}
              monthLabel={monthLabel}
              {...yearMonthPickerProps}
            />
          }
          {...pickerProps}
          actions={[
            {
              group: [
                {
                  as: ReqoreButton,
                  props: {
                    as: Button,
                    customTheme: theme,
                    slot: 'previous',
                    icon: 'ArrowLeftFill',
                    size: 'normal',
                    compact: true,
                  },
                },
                {
                  as: ReqoreButton,
                  props: {
                    as: Button,
                    customTheme: theme,
                    slot: 'next',
                    icon: 'ArrowRightFill',
                    size: 'normal',
                    compact: true,
                  },
                },
              ],
            },
          ]}
        >
          <StyledCalendarGrid>
            {(date) => {
              const isSelected = value && isSameDay(date, value);
              return (
                <StyledCalendarCell data-selected={isSelected} date={date}>
                  <ReqoreButton
                    key={date.toString()}
                    customTheme={isSelected ? theme : { main: 'transparent' }}
                    label={date.day}
                    active={isSelected}
                    textAlign='center'
                    circle
                    minimal
                    flat
                    compact
                    {...(isSelected ? pickerActiveDayProps : pickerDayProps)}
                  />
                </StyledCalendarCell>
              );
            }}
          </StyledCalendarGrid>
          {showTime && (
            <ReqoreControlGroup fluid>
              <StyledTimeField
                /* controlled from the first render: with no time yet it is `null`, not `undefined`, which
                   react-aria reads as uncontrolled, so picking the first date switched the field over and
                   it warned */
                value={time ?? null}
                onChange={onTimeChange}
                granularity={granularity}
                hideTimeZone={hideTimeZone}
                shouldForceLeadingZeros={shouldForceLeadingZeros}
                hourCycle={hourCycle}
                aria-label={timeAriaLabel}
                {...timeFieldProps}
              >
                <ReqoreInput
                  icon='TimeLine'
                  fluid
                  as={StyledDateInput}
                  flat={flat}
                  rounded={rounded}
                  minimal={minimal}
                  size={size}
                  pill={pill}
                  intent={intent}
                  theme={theme}
                  {...timeInputProps}
                >
                  {(segment) => <StyledDateSegment segment={segment} />}
                </ReqoreInput>
              </StyledTimeField>
            </ReqoreControlGroup>
          )}
        </ReqorePanel>
      </Calendar>
    ),
    [value, !isMonthDropdownOpen && !isYearDropdownOpen, focusedValue, time]
  );

  if (selectOnly) {
    const triggerProps: ITriggerPopoverProps = {
      buttonProps: {
        fluid,
        size,
        intent: fieldIntent,
        flat,
        minimal,
        rounded,
        ...buttonProps,
      },
      fluid,
      size,
      intent: fieldIntent,
      flat,
      minimal,
      pill,
      rounded,
      label: formattedDate ?? placeholder ?? buttonProps?.label,
      closeOnOutsideClick: !isMonthDropdownOpen && !isYearDropdownOpen,
      passPopoverData: (data) => (popoverData.current = data),
      onToggleChange,
      popoverProps,
      calendarContent,
    };

    return (
      <ReqoreErrorBoundary {...errorBoundaryOptions}>
        <I18nProvider locale={resolvedLocale}>
          <ReqoreControlGroup fluid={fluid} size={size} stack>
            {isClearable && value ? (
              <>
                <TriggerPopover {...triggerProps} />
                <ReqoreButton
                  fixed
                  icon='CloseLine'
                  // An icon alone named nothing for a screen reader.
                  tooltip={clearLabel}
                  aria-label={clearLabel}
                  className='reqore-datepicker-clear'
                  size={size}
                  intent={intent}
                  flat={flat}
                  minimal={minimal}
                  rounded={rounded}
                  onClick={handleClearClick}
                  tapArea={clearButtonTapArea}
                />
              </>
            ) : (
              <TriggerPopover {...triggerProps} />
            )}
          </ReqoreControlGroup>
        </I18nProvider>
      </ReqoreErrorBoundary>
    );
  }

  return (
    <ReqoreErrorBoundary {...errorBoundaryOptions}>
      <I18nProvider locale={resolvedLocale}>
        <Component {...finalProps}>
          <ReqorePopover
            component={ReqoreInput}
            componentProps={{
              as: StyledDateInput,
              onClearClick: handleClearClick,
              clearButtonTapArea,
              fluid,
              value,
              readOnly: readOnlyInputOnTouch && hasTouchPrimaryInput,
              // Read-only for a finger so that no keyboard opens over the calendar; its date is still
              // the reader's to clear.
              clearWhileReadOnly: hasTouchPrimaryInput,
              inputMode: readOnlyInputOnTouch && hasTouchPrimaryInput ? 'none' : undefined,
              rounded,
              size,
              pill,
              minimal,
              intent: fieldIntent,
              flat,
              customTheme: theme,
              icon: 'CalendarLine',
              'data-placeholder-text': placeholder || undefined,
              ...inputProps,
            }}
            closeOnOutsideClick={!isMonthDropdownOpen && !isYearDropdownOpen}
            closeOnAnyClick={false}
            closeOnInsideClick={false}
            passPopoverData={(data) => (popoverData.current = data)}
            isReqoreComponent
            noWrapper
            handler='click'
            placement='auto-start'
            noArrow
            onToggleChange={onToggleChange}
            {...popoverProps}
            content={calendarContent}
          >
            {renderDateSegment}
          </ReqorePopover>
        </Component>
      </I18nProvider>
    </ReqoreErrorBoundary>
  );
};
