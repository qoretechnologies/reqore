import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { StoryObj } from '@storybook/react';
import { getLuminance } from 'polished';
import { Fragment, useState } from 'react';
import { _testsClickButton, _testsWaitForText } from '../../../__tests__/utils';
import ReqoreControlGroup from '../../components/ControlGroup';
import { DatePicker } from '../../components/DatePicker';
import { DEFAULT_INTENTS, TReqoreIntent } from '../../constants/theme';
import { StoryMeta } from '../utils';
import { requiredElement } from '../utils/required';
import { FlatArg, IntentArg, MinimalArg, SizeArg } from '../utils/args';

const meta = {
  title: 'Form/DatePicker',
  component: DatePicker,
  // run again in a browser whose locale is POSIX: the picker hands the browser's language to Intl
  tags: ['posix-locale'],
  argTypes: {
    ...MinimalArg,
    ...FlatArg,
    ...SizeArg,
    ...IntentArg,
  },
  parameters: {
    chromatic: {
      viewports: [1440],
    },
    mockdate: new Date('2024-04-10T08:00:00.000Z'),
  },
  args: {
    fluid: false,
    value: new Date(2024, 3, 10, 8, 0, 0),
    popoverProps: { openOnMount: true },
    'aria-label': 'Datepicker',
  },
  render(args) {
    const [value, setValue] = useState<Date | string>(args.value);

    return (
      <DatePicker
        {...args}
        value={value}
        onChange={(v) => {
          setValue(v);
          args.onChange?.(v);
        }}
      />
    );
  },
} as StoryMeta<typeof DatePicker>;
type Story = StoryObj<typeof meta>;

const getDateElements = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  const month = await canvas.findByLabelText('month, Datepicker');
  const day = await canvas.findByLabelText('day, Datepicker');
  const year = await canvas.findByLabelText('year, Datepicker');
  const hour = await canvas.findByLabelText('hour, Datepicker');
  const minute = await canvas.findByLabelText('minute, Datepicker');
  const popover = await canvasElement.querySelector('reqore-popover-content');
  const input = await canvasElement.querySelector('input');

  return {
    month,
    day,
    year,
    hour,
    minute,
    popover,
    input,
    canvas,
  };
};
const getPopoverElements = async (canvasElement: HTMLElement) => {
  const popover = canvasElement.querySelector('.reqore-popover-content');
  const popoverCanvas = within(popover as HTMLElement);
  const previousMonth = canvasElement.querySelector('button[aria-label="Previous"]');
  const nextMonth = canvasElement.querySelector('button[aria-label="Next"]');
  const hourTimeField = popoverCanvas.getByLabelText('hour, Time');
  const minuteTimeField = popoverCanvas.getByLabelText('minute, Time');
  const titleCanvas = within(canvasElement.querySelector('.reqore-panel-title'));

  return {
    popoverCanvas,
    popover,
    previousMonth,
    nextMonth,
    hourTimeField,
    minuteTimeField,
    titleCanvas,
  };
};
export default meta;
export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in its default configuration.',
      },
    },
  },
  args: {
    value: new Date(2024, 4, 10, 8, 0, 0),
  },
  async play({ canvasElement }) {
    const { month, year, day, hour, minute, input } = await getDateElements(canvasElement);

    await expect(month).toBeInTheDocument();
    await expect(day).toBeInTheDocument();
    await expect(year).toBeInTheDocument();
    await expect(hour).toBeInTheDocument();
    await expect(minute).toBeInTheDocument();
    await expect(input).toBeInTheDocument();

    await expect(month).toHaveTextContent('05');
    await expect(day).toHaveTextContent('10');
    await expect(year).toHaveTextContent('2024');
    await expect(hour).toHaveTextContent('08');
    await expect(minute).toHaveTextContent('00');
  },
};
export const WithMinMaxValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with explicit min and max values.',
      },
    },
  },
  args: { minValue: new Date(2000, 0, 1), maxValue: new Date(2030, 11, 31) },
};
export const WithDefaultISOValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with a default ISO-formatted value pre-set.',
      },
    },
  },
  args: {
    value: '2024-04-10T08:00:00.000Z',
  },
};
export const ValuesWithoutAZoneOrUnreadable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three date pickers given values a server may send. When the value is a date-time without a zone ("2026-06-02T08:00:00"), it shows that wall-clock time, local. When it is a date alone ("2026-10-17"), it shows that day at midnight. When it is text that is no date, the field is empty and drawn as invalid, in the danger intent; none of them throws.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical>
      <DatePicker
        value='2026-06-02T08:00:00'
        onChange={() => undefined}
        locale='en-CA'
        fluid={false}
      />
      <DatePicker value='2026-10-17' onChange={() => undefined} locale='en-CA' fluid={false} />
      <DatePicker value='not a date' onChange={() => undefined} locale='en-CA' fluid={false} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const fields = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-type="day"]')).map(
      (day) => day.parentElement?.textContent?.replace(/[\u200e\u200f\u2066-\u2069]/g, '') ?? ''
    );
    await expect(fields[0]).toContain('2026-06-02, 08:00');
    await expect(fields[1]).toContain('2026-10-17, 00:00');
    await expect(fields[2]).not.toMatch(/\d/);
    await expect(canvasElement.querySelectorAll('[data-invalid="true"]').length).toBeGreaterThan(0);
  },
};
export const WithCustomDateTimeSeparator: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with a custom separator between date and time.',
      },
    },
  },
  args: {
    value: new Date(2024, 3, 10, 8, 0, 0),
    locale: 'en-CA',
    dateTimeSeparator: ' ',
    popoverProps: {},
  },
  async play({ canvasElement }) {
    const { day } = await getDateElements(canvasElement);
    const dateInput = day.parentElement;

    await expect(dateInput).not.toHaveTextContent(',');
    await expect(dateInput?.textContent?.replace(/[\u200e\u200f\u2066-\u2069]/g, '')).toContain(
      '2024-04-10 08:00'
    );
  },
};
export const WithAM_PM: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in 12-hour mode with AM/PM markers.',
      },
    },
  },
  args: {
    hourCycle: 12,
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    const AM_PM = await canvas.findByLabelText('AM/PM, Datepicker');

    await expect(AM_PM).toBeInTheDocument();
  },
};
export const WithoutDefaultValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker without a default value pre-selected.',
      },
    },
  },
  args: {
    value: null,
    popoverProps: {},
  },
  async play({ canvasElement }) {
    const { month, year, day, hour, minute, input } = await getDateElements(canvasElement);
    await expect(month).toHaveTextContent('mm');
    await expect(day).toHaveTextContent('d');
    await expect(year).toHaveTextContent('yyyy');
    await expect(hour).toHaveTextContent('––');
    await expect(minute).toHaveTextContent('––');

    await userEvent.click(input);
    const { hourTimeField, minuteTimeField } = await getPopoverElements(canvasElement);
    await expect(hourTimeField).toHaveTextContent('––');
    await expect(minuteTimeField).toHaveTextContent('––');
  },
};

/** The field that takes typing, and whether it draws its placeholder in place of its segments. */
const placeholderOf = (canvasElement: HTMLElement) => {
  const field = requiredElement<HTMLElement>(
    '[data-placeholder-text]',
    'the field that takes typing',
    canvasElement
  );
  const content = getComputedStyle(field, '::before').content;

  return { field, shown: content !== 'none' && content !== 'normal' };
};

/** A segment drawn in no colour: there, for a click or a tab, but not seen. */
const isUnseen = (element: HTMLElement) => getComputedStyle(element).color === 'rgba(0, 0, 0, 0)';

export const AnEmptyTypedPickerSaysItsPlaceholder: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders an empty date picker that takes typing, with the placeholder Pick a day. Until it is focused it says Pick a day in the placeholder colour; its segments (mm/dd/yyyy) are there for a click or a tab, but not seen.',
      },
    },
  },
  args: {
    value: null,
    popoverProps: {},
    granularity: 'day',
    placeholder: 'Pick a day',
  },
  async play({ canvasElement }) {
    const year = await within(canvasElement).findByLabelText('year, Datepicker');
    await waitFor(() => expect(placeholderOf(canvasElement).shown).toBe(true));
    await expect(isUnseen(year)).toBe(true);
  },
};

export const AnEmptyTypedPickerShowsItsSegmentsWhenFocused: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The same empty picker, focused: its segments appear for typing and the placeholder goes. A year typed in keeps the segments shown after the field loses the focus, so nothing typed is hidden.',
      },
    },
  },
  args: {
    value: null,
    popoverProps: {},
    granularity: 'day',
    placeholder: 'Pick a day',
  },
  async play({ canvasElement }) {
    const year = await within(canvasElement).findByLabelText('year, Datepicker');
    await waitFor(() => expect(placeholderOf(canvasElement).shown).toBe(true));

    year.focus();
    await waitFor(() => expect(placeholderOf(canvasElement).shown).toBe(false));
    await expect(isUnseen(year)).toBe(false);

    await userEvent.keyboard('2026');
    year.blur();
    await waitFor(() => expect(document.activeElement).not.toBe(year));
    await expect(placeholderOf(canvasElement).shown).toBe(false);
    await expect(year).toHaveTextContent('2026');
    await expect(isUnseen(year)).toBe(false);
  },
};

export const WithoutTimePicker: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker without the time picker portion.',
      },
    },
  },
  args: {
    granularity: 'day',
    popoverProps: { openOnMount: true },
  },
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    const hour = await canvas.queryByLabelText('hour, Datepicker');
    const minute = await canvas.queryByLabelText('minute, Datepicker');
    const timefield = canvasElement.querySelector('.reqore-popover-content .reqore-input');

    await expect(hour).toBeNull();
    await expect(minute).toBeNull();
    await expect(timefield).toBeNull();
  },
};
export const WithIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with an intent applied.',
      },
    },
  },
  args: {
    popoverProps: {
      openOnMount: false,
    },
  },
  render(args, ctx) {
    return (
      <ReqoreControlGroup gapSize='big' vertical>
        {Object.keys(DEFAULT_INTENTS)
          .filter((key) => !key.includes('custom'))
          .reverse()
          .map((intent) => (
            <Fragment key={intent}>
              {meta.render(
                {
                  ...args,
                  intent: intent as TReqoreIntent,
                  pickerActiveDayProps: {
                    intent: intent as TReqoreIntent,
                  },
                  popoverProps: {
                    openOnMount: intent === 'info',
                  },
                },
                ctx
              )}
            </Fragment>
          ))}
      </ReqoreControlGroup>
    );
  },
};

export const WithEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with its calendar open on a light blue gradient. The month, the year and the chosen day are translucent grey buttons that let the gradient show, and their words are dark, read against that blue rather than against the dark theme.',
      },
    },
  },
  args: {
    intent: 'muted',
    pickerProps: {
      contentEffect: {
        gradient: {
          colors: 'info',
        },
      },
    },
  },
  play: async () => {
    await waitFor(() => {
      const buttons = Array.from(
        document.querySelectorAll<HTMLElement>('.reqore-popover-content .reqore-dropdown-control')
      );

      expect(buttons.length).toBeGreaterThanOrEqual(2);
      // dark words on the light blue: white ones were 2.5:1 there
      buttons.forEach((button) =>
        expect(getLuminance(getComputedStyle(button).color)).toBeLessThan(0.1)
      );
    });
  },
};
export const Minimal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in its minimal variant.',
      },
    },
  },
  args: { minimal: true },
};
export const Pill: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in its pill shape.',
      },
    },
  },
  args: { pill: true },
};
export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with fluid set so it fills the available horizontal space.',
      },
    },
  },
  args: { fluid: true },
};
export const FluidWithSelect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in a fluid layout with a select control.',
      },
    },
  },
  args: { fluid: true, selectOnly: true, placeholder: 'Select date' },
};
export const WithTooltip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with a tooltip attached.',
      },
    },
  },
  args: {
    tooltip: {
      content: `Tooltip content`,
      placement: 'right',
      openOnMount: true,
    },
  },
};

export const ValueCanBeCleared: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker and clears the value via the clear control.',
      },
    },
    chromatic: { disableSnapshot: true },
  },

  async play({ canvasElement }) {
    const { month, year, day, hour, minute } = await getDateElements(canvasElement);
    const clearBtn = await canvasElement.querySelector('.reqore-clear-input-button');
    await expect(clearBtn).toBeInTheDocument();
    await userEvent.click(clearBtn);
    await expect(month).toHaveTextContent('mm');
    await expect(day).toHaveTextContent('dd');
    await expect(year).toHaveTextContent('yyyy');
    await expect(hour).toHaveTextContent('––');
    await expect(minute).toHaveTextContent('––');
  },
};
export const ValueCanBeChosenFromPopover: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker and picks a value from the popover.',
      },
    },
    chromatic: { disableSnapshot: true },
  },
  args: {
    popoverProps: {},
  },
  async play({ canvasElement }) {
    const { month, year, day, hour, minute, input, canvas } = await getDateElements(canvasElement);
    await userEvent.click(input);
    const { popover, popoverCanvas, titleCanvas } = await getPopoverElements(canvasElement);
    await expect(popover).toBeInTheDocument();

    await userEvent.click(titleCanvas.getByText('April'));
    await userEvent.click(canvas.getByText('May'));
    await userEvent.click(titleCanvas.getByText('2024'));
    await userEvent.click(canvas.getByText('2020'));

    const cell = popoverCanvas.getByText('25');
    await userEvent.click(cell);
    await expect(month).toHaveTextContent('05');
    await expect(day).toHaveTextContent('25');
    await expect(year).toHaveTextContent('2020');
    await expect(hour).toHaveTextContent('00');
    await expect(minute).toHaveTextContent('00');
  },
};
export const YearMonthShouldBeDisabledIfOutOfRange: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker and proves the year/month controls are disabled when the value is out of range.',
      },
    },
  },
  args: {
    popoverProps: {},
    minValue: new Date(2000, 1, 1),
    maxValue: new Date(2030, 1, 31),
  },
  async play({ canvasElement }) {
    const { input, canvas } = await getDateElements(canvasElement);
    await userEvent.click(input);
    const { popover, titleCanvas } = await getPopoverElements(canvasElement);
    await expect(popover).toBeInTheDocument();

    await userEvent.click(titleCanvas.getByText('2024'));
    await expect(canvas.getByText('2030').closest('button[value="2030"]')).toBeDisabled();
    await userEvent.click(canvas.getByText('2000'));

    await userEvent.click(titleCanvas.getByText('April'));
    await expect(canvas.getByText('January').closest('button[value="January"]')).toBeDisabled();
  },
};
export const CurrentCalendarMonthCanBeChanged: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker and changes the current calendar month via the picker controls.',
      },
    },
    chromatic: { disableSnapshot: true },
  },
  args: {
    popoverProps: {},
  },
  async play({ canvasElement }) {
    const { input } = await getDateElements(canvasElement);
    await userEvent.click(input);
    const { popover, nextMonth, previousMonth, titleCanvas } = await getPopoverElements(
      canvasElement
    );

    await expect(popover).toBeInTheDocument();
    await userEvent.click(nextMonth);
    let heading = titleCanvas.queryByText('May');
    await expect(heading).toBeInTheDocument();

    await userEvent.click(previousMonth);

    await _testsWaitForText('April');

    await userEvent.click(titleCanvas.queryByText('April'));
    await _testsClickButton({ label: 'June' });

    await _testsWaitForText('June');
  },
};

export const TimeCanBeChangedFromPopover: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker and changes the time from the popover controls.',
      },
    },
  },
  args: {
    popoverProps: {},
  },
  async play({ canvasElement }) {
    const { input, hour, minute } = await getDateElements(canvasElement);
    await userEvent.click(input);
    const { hourTimeField, minuteTimeField } = await getPopoverElements(canvasElement);

    await userEvent.type(hourTimeField, '10');
    await userEvent.type(minuteTimeField, '15');

    await expect(hour).toHaveTextContent('10');
    await expect(minute).toHaveTextContent('15');
  },
};
export const ShouldSaveTimeWhenDateValueIsNull: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker and proves that time is preserved when the date value becomes null.',
      },
    },
    chromatic: { disableSnapshot: true },
  },
  args: {
    value: null,
    popoverProps: {},
  },
  async play({ canvasElement }) {
    const { input } = await getDateElements(canvasElement);

    await userEvent.click(input);
    const { month, day, year, hour, minute } = await getDateElements(canvasElement);
    const { hourTimeField, minuteTimeField } = await getPopoverElements(canvasElement);
    await userEvent.type(hourTimeField, '08');
    await userEvent.type(minuteTimeField, '15');
    await userEvent.click(canvasElement);
    await userEvent.click(input);
    await expect(hourTimeField).toHaveTextContent('08');
    await expect(minuteTimeField).toHaveTextContent('15');

    const { popoverCanvas } = await getPopoverElements(canvasElement);

    const cell = popoverCanvas.getByText('25');
    await userEvent.click(cell);
    await expect(month).toHaveTextContent('04');
    await expect(day).toHaveTextContent('25');
    await expect(year).toHaveTextContent('2024');
    await expect(hour).toHaveTextContent('08');
    await expect(minute).toHaveTextContent('15');
  },
};

/** Czech locale — segments should be ordered day / month / year (d.M.yyyy),
 *  not month/day/year as in en-US. */
export const WithCzechLocale: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with the Czech locale applied to prove locale switching works.',
      },
    },
  },
  args: {
    locale: 'cs',
    granularity: 'day',
    value: new Date(2024, 3, 10),
    popoverProps: {},
  },
};

/** Side-by-side comparison: en-US (month first) vs cs (day first). */
export const LocaleComparison: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker at two locales side by side for comparison.',
      },
    },
    chromatic: { disableSnapshot: true },
  },
  args: {
    granularity: 'day',
    value: new Date(2024, 3, 10),
    popoverProps: {},
  },
  render(args) {
    const [valueEn, setValueEn] = useState<Date | string>(args.value);
    const [valueCs, setValueCs] = useState<Date | string>(args.value);
    return (
      <ReqoreControlGroup vertical gapSize='big'>
        <DatePicker {...args} value={valueEn} onChange={setValueEn} locale='en-US' fluid={false} />
        <DatePicker {...args} value={valueCs} onChange={setValueCs} locale='cs' fluid={false} />
      </ReqoreControlGroup>
    );
  },
};

/** Locales given as POSIX names (`cs_CZ.UTF-8`, `C.UTF-8`), beside the tags they stand for. */
const POSIX_LOCALE_PAIRS = [
  { name: 'cs_CZ.UTF-8', tag: 'cs-CZ' },
  { name: 'C.UTF-8', tag: 'en-US' },
];

const DIRECTIONAL_FORMATTING_CHARACTERS = /[\u200e\u200f\u2066-\u2069]/g;

/** The date a picker shows in its typed segments, from its day segment. */
const shownDate = (day: Element): string =>
  (day.parentElement?.textContent ?? '').replace(DIRECTIONAL_FORMATTING_CHARACTERS, '');

export const LocalesGivenAsPosixNames: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker with locales given as POSIX names, as a Linux environment or a server names them (`cs_CZ.UTF-8`, `C.UTF-8`), each beside the tag it stands for (`cs-CZ`, `en-US`). Each shows the date as its tag does: a POSIX name is no BCP 47 tag, and the picker used to throw on one and show nothing.',
      },
    },
  },
  args: {
    granularity: 'day',
    value: new Date(2024, 3, 10),
    popoverProps: {},
  },
  render(args) {
    return (
      <ReqoreControlGroup vertical gapSize='big'>
        {POSIX_LOCALE_PAIRS.map(({ name, tag }) => (
          <ReqoreControlGroup key={name} gapSize='big'>
            <div className={`story-locale-${name.replace(/[._]/g, '-')}`}>
              <DatePicker {...args} locale={name} fluid={false} />
            </div>
            <div className={`story-locale-${tag}`}>
              <DatePicker {...args} locale={tag} fluid={false} />
            </div>
          </ReqoreControlGroup>
        ))}
      </ReqoreControlGroup>
    );
  },
  play: async ({ canvasElement }) => {
    for (const { name, tag } of POSIX_LOCALE_PAIRS) {
      const named = requiredElement(
        `.story-locale-${name.replace(/[._]/g, '-')} [data-type="day"]`,
        `the date the picker given ${name} shows`,
        canvasElement
      );
      const tagged = requiredElement(
        `.story-locale-${tag} [data-type="day"]`,
        `the date the picker given ${tag} shows`,
        canvasElement
      );
      await expect(shownDate(tagged)).toMatch(/2024/);
      await expect(shownDate(named), `${name} shows the date as ${tag} does`).toBe(
        shownDate(tagged)
      );
    }
  },
};

/** `selectOnly` — renders a button trigger; the date can only be picked from the calendar. */
export const SelectOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in select-only mode.',
      },
    },
  },
  args: {
    selectOnly: true,
    granularity: 'day',
    popoverProps: {},
  },
};

/** `selectOnly` with no initial value — button shows placeholder until a date is picked. */
export const SelectOnlyEmpty: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in select-only mode with no items.',
      },
    },
  },
  args: {
    selectOnly: true,
    granularity: 'day',
    value: null,
    placeholder: 'Select date',
    popoverProps: {},
  },
};

/** `selectOnly` with `isClearable` — the component renders its own clear button. */
export const SelectOnlyClearable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders DatePicker in select-only mode with a clear control.',
      },
    },
  },
  args: {
    selectOnly: true,
    granularity: 'day',
    value: new Date(2024, 3, 10),
    rounded: true,
    isClearable: true,
    placeholder: 'Select date',
    popoverProps: {},
  },
};

export const APlainDateKeepsItsDay: Story = {
  // run again in a browser east of UTC, where a day sent through UTC is the day before
  tags: ['east-of-utc'],
  parameters: {
    docs: {
      description: {
        story:
          'Renders a plain-date picker holding 17 Oct 2026, with no time. Picking the 20th gives back "2026-10-20", a day with no time and no zone, in any zone the browser is in (it runs again in Auckland, east of UTC).',
      },
    },
  },
  args: {
    plainDate: true,
    value: '2026-10-17',
    popoverProps: {},
    onChange: fn(),
  },
  async play({ canvasElement, args }) {
    const canvas = within(canvasElement);

    // the day it holds, read in this zone, and no time
    await expect(await canvas.findByLabelText('day, Datepicker')).toHaveTextContent('17');
    await expect(await canvas.findByLabelText('month, Datepicker')).toHaveTextContent('10');
    await expect(canvas.queryByLabelText('hour, Datepicker')).toBeNull();

    await userEvent.click(canvasElement.querySelector('input') as HTMLElement);
    // the calendar, with no time field under it
    const popover = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('.reqore-popover-content');
      expect(found).toBeTruthy();
      return found as HTMLElement;
    });
    await expect(within(popover).queryByLabelText('hour, Time')).toBeNull();
    await userEvent.click(within(popover).getByText('20'));

    // the day picked, as a plain date
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith('2026-10-20'));
    await expect(await canvas.findByLabelText('day, Datepicker')).toHaveTextContent('20');
  },
};
