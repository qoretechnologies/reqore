import { StoryObj } from '@storybook/react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  IReqoreAccordionItem,
  IReqoreAccordionProps,
  ReqoreAccordion,
} from '../../components/Accordion';
import { ReqoreButton, ReqoreControlGroup } from '../../index';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { StoryMeta } from '../utils';
import { PHONE_STORY } from '../utils/touchScreen';
import {
  expectBadgesBesideTitle,
  expectBadgesUnderTitle,
  expectTitleWhole,
} from '../utils/titleBadges';

import { ThemedSurfaceComparison } from '../utils/themedSurface';
const meta = {
  title: 'Navigation/Accordion',
  component: ReqoreAccordion,
  argTypes: {
    items: { control: false },
    onItemToggle: { control: false },
    effect: { control: false },
  },
  parameters: {
    docs: {
      source: { type: 'code' },
    },
  },
} as StoryMeta<typeof ReqoreAccordion>;

export default meta;
type Story = StoryObj<typeof meta>;

const basicItems: IReqoreAccordionItem[] = [
  {
    label: 'What is ReQore?',
    content: 'ReQore is a themeable, modular UI library for React.',
  },
  {
    label: 'How do I install it?',
    content: 'You can install ReQore via npm or yarn: yarn add @qoretechnologies/reqore',
  },
  {
    label: 'Is it open source?',
    content: 'Yes! ReQore is open source and available on GitHub.',
  },
];

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion in its default configuration.',
      },
    },
  },
  args: {
    items: basicItems,
  },
};

export const WithDefaultOpen: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with the first item open by default.',
      },
    },
  },
  args: {
    items: [{ ...basicItems[0], isOpen: true }, basicItems[1], basicItems[2]],
  },
};

export const SingleExpand: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion in single-expand mode — only one item can be open at a time.',
      },
    },
  },
  args: {
    items: [{ ...basicItems[0], isOpen: true }, basicItems[1], basicItems[2]],
    allowMultiple: false,
  },
};

export const WithIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with icons on the items.',
      },
    },
  },
  args: {
    items: [
      {
        label: 'Getting Started',
        content: 'Install the package and wrap your app with ReqoreUIProvider.',
        icon: 'RocketLine',
        isOpen: true,
      },
      {
        label: 'Theming',
        content: 'Customize colors, fonts, and intents through the theme system.',
        icon: 'PaletteLine',
      },
      {
        label: 'Components',
        content: 'Over 40 components available: buttons, tables, modals, and more.',
        icon: 'LayoutGridLine',
      },
    ],
  },
};

export const WithBadges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with multiple badges.',
      },
    },
  },
  args: {
    items: [
      {
        label: 'Inbox',
        content: 'Your inbox messages appear here.',
        icon: 'InboxLine',
        badge: 12,
        isOpen: true,
      },
      {
        label: 'Notifications',
        content: 'System notifications and alerts.',
        icon: 'Notification2Line',
        badge: [
          { label: '3 new', intent: 'info' },
          { label: '1 urgent', intent: 'danger' },
        ],
      },
      {
        label: 'Archive',
        content: 'Archived items are stored here.',
        icon: 'ArchiveLine',
        badge: 0,
      },
    ],
  },
};

export const WithIntents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion across a set of intents.',
      },
    },
  },
  render: (args) => (
    <ReqoreAccordion
      {...args}
      items={[
        {
          label: 'Info section',
          content: 'This section has info intent.',
          icon: 'InformationLine',
          intent: 'info',
          isOpen: true,
        },
        {
          label: 'Success section',
          content: 'This section has success intent.',
          icon: 'CheckLine',
          intent: 'success',
        },
        {
          label: 'Warning section',
          content: 'This section has warning intent.',
          icon: 'AlertLine',
          intent: 'warning',
        },
        {
          label: 'Danger section',
          content: 'This section has danger intent.',
          icon: 'ErrorWarningLine',
          intent: 'danger',
        },
      ]}
    />
  ),
};

export const GlobalIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with an intent applied globally.',
      },
    },
  },
  args: {
    items: basicItems.map((item, i) => ({ ...item, isOpen: i === 0 })),
    intent: 'info',
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: (args) => {
    const sizes = ['tiny', 'small', 'normal', 'big', 'huge'] as const;

    return (
      <ReqoreControlGroup gapSize='big' vertical>
        {sizes.map((size) => (
          <div key={size}>
            <h4 style={{ marginBottom: '8px' }}>{size}</h4>
            <ReqoreAccordion
              {...args}
              size={size}
              items={[
                {
                  label: `${size} accordion item`,
                  content: `This is content for the ${size} size.`,
                  icon: 'InformationLine',
                  isOpen: true,
                },
                {
                  label: 'Another item',
                  content: 'More content here.',
                },
              ]}
            />
          </div>
        ))}
      </ReqoreControlGroup>
    );
  },
};

export const Flat: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion in its flat variant.',
      },
    },
  },
  args: {
    items: basicItems.map((item, i) => ({ ...item, isOpen: i === 0 })),
    flat: true,
  },
};

export const Minimal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion in its minimal variant.',
      },
    },
  },
  args: {
    items: basicItems.map((item, i) => ({ ...item, isOpen: i === 0 })),
    minimal: true,
  },
};

export const MinimalWithIntents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion in the minimal variant across a set of intents.',
      },
    },
  },
  args: {
    minimal: true,
    items: [
      {
        label: 'happy-path',
        content: '3 failing',
        intent: 'danger',
      },
      {
        label: 'rejects-missing-customer',
        content: '2 failing',
        intent: 'danger',
      },
      {
        label: 'info section',
        content: 'Some info content',
        intent: 'info',
      },
      {
        label: 'success section',
        content: 'Success content',
        intent: 'success',
      },
    ],
  },
};

export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with fluid set so it fills the available horizontal space.',
      },
    },
  },
  args: {
    items: basicItems.map((item, i) => ({ ...item, isOpen: i === 0 })),
    fluid: true,
  },
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion in its disabled state.',
      },
    },
  },
  args: {
    items: basicItems,
    disabled: true,
  },
};

export const DisabledItems: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with individual items marked disabled.',
      },
    },
  },
  args: {
    items: [
      { ...basicItems[0], isOpen: true },
      { ...basicItems[1], disabled: true },
      basicItems[2],
    ],
  },
};

export const CustomContent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Accordion with custom React content passed in.',
      },
    },
  },
  render: (args) => (
    <ReqoreAccordion
      {...args}
      items={[
        {
          label: 'With action buttons',
          icon: 'Settings3Line',
          isOpen: true,
          content: (
            <ReqoreControlGroup vertical gapSize='big'>
              <p>This section has custom React content with action buttons.</p>
              <ReqoreControlGroup>
                <ReqoreButton icon='SaveLine' intent='success'>
                  Save
                </ReqoreButton>
                <ReqoreButton icon='CloseLine'>Cancel</ReqoreButton>
              </ReqoreControlGroup>
            </ReqoreControlGroup>
          ),
        },
        {
          label: 'With a list',
          icon: 'ListCheck2',
          content: (
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li>First item</li>
              <li>Second item</li>
              <li>Third item</li>
            </ul>
          ),
        },
      ]}
    />
  ),
};

export const FAQExample: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a FAQ-style composition using Accordion.',
      },
    },
  },
  render: (args) => (
    <ReqoreAccordion
      {...args}
      fluid
      items={[
        {
          label: 'How do I reset my password?',
          icon: 'LockLine',
          content:
            'Go to the login page and click "Forgot password". ' +
            'You will receive an email with a reset link.',
        },
        {
          label: 'Can I change my subscription plan?',
          icon: 'ExchangeDollarLine',
          content:
            'Yes, you can upgrade or downgrade your plan at any time ' +
            'from the billing settings page.',
        },
        {
          label: 'How do I contact support?',
          icon: 'CustomerService2Line',
          content:
            'You can reach our support team via email at support@example.com ' +
            'or through the in-app chat widget.',
          isOpen: true,
        },
        {
          label: 'Is there a free trial?',
          icon: 'GiftLine',
          content:
            'Yes! We offer a 14-day free trial with full access to all features. ' +
            'No credit card required.',
        },
      ]}
    />
  ),
};

export const SettingsExample: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a settings-page composition using Accordion — general, security, notifications, and a danger zone.',
      },
    },
  },
  render: (args) => (
    <ReqoreAccordion
      {...args}
      fluid
      allowMultiple={false}
      items={[
        {
          label: 'General',
          icon: 'Settings3Line',
          isOpen: true,
          content: (
            <ReqoreControlGroup vertical gapSize='normal'>
              <p>Application name, language, and timezone settings.</p>
              <ReqoreButton icon='EditLine' size='small'>
                Edit settings
              </ReqoreButton>
            </ReqoreControlGroup>
          ),
        },
        {
          label: 'Security',
          icon: 'ShieldLine',
          badge: { label: 'Action needed', intent: 'warning', icon: 'AlertLine' },
          content: (
            <ReqoreControlGroup vertical gapSize='normal'>
              <p>Password, two-factor authentication, and session management.</p>
              <ReqoreButton icon='LockLine' intent='warning' size='small'>
                Enable 2FA
              </ReqoreButton>
            </ReqoreControlGroup>
          ),
        },
        {
          label: 'Notifications',
          icon: 'Notification2Line',
          content: 'Configure email, push, and in-app notification preferences.',
        },
        {
          label: 'Danger Zone',
          icon: 'ErrorWarningLine',
          intent: 'danger',
          content: (
            <ReqoreControlGroup vertical gapSize='normal'>
              <p>Permanently delete your account and all associated data.</p>
              <ReqoreButton icon='DeleteBinLine' intent='danger' size='small'>
                Delete account
              </ReqoreButton>
            </ReqoreControlGroup>
          ),
        },
      ]}
    />
  ),
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders an accordion on the default and on the themed surface: with `theme.panel` set the items sit on the panel surface, edged with the hairline.',
      },
    },
  },
  render: () => (
    <ThemedSurfaceComparison>
      <ReqoreAccordion
        items={[
          { label: 'What does the theme change?', content: 'The surface and the hairline.', isOpen: true },
          { label: 'Does an intent still win?', content: 'Yes.' },
        ]}
      />
    </ThemedSurfaceComparison>
  ),
};

const BADGED_ITEMS: IReqoreAccordionItem[] = [
  {
    label: 'Delivery retries',
    content: 'How often a failed delivery is tried again.',
    icon: 'RepeatLine',
    badge: [
      { label: '2 failing', intent: 'danger', appearance: 'soft', icon: 'AlertLine' },
      { label: 'since Monday', appearance: 'text' },
    ],
  },
  {
    label: 'Notifications',
    content: 'Who hears about a failure.',
    icon: 'Notification2Line',
    badge: { label: 'Last 30 days', appearance: 'text' },
  },
];

export const BadgesGiveWayToTheHeading: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same two accordion items at 220px and at 560px, each heading with badges ("⚠ 2 failing" and "since Monday", then "Last 30 days"). At 220px the badges do not fit beside the heading, so they move to a line under it, on its left edge (a text badge by its words), and the heading stays on one line. At 560px they sit beside it, on the heading\'s baseline (the one with an icon too).',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      {[220, 560].map((width) => (
        <div key={width} data-width={width} style={{ width }}>
          <ReqoreAccordion items={BADGED_ITEMS} />
        </div>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const headers = (width: number) =>
      Array.from(
        canvasElement.querySelectorAll<HTMLElement>(
          `[data-width="${width}"] .reqore-accordion-header`
        )
      );

    for (const header of headers(220)) {
      await expectBadgesUnderTitle(header);
      await expectTitleWhole(header);
      // Whole on one line: the badges moved before the heading wrapped.
      const range = document.createRange();

      range.selectNodeContents(header.querySelector('.reqore-accordion-title') as HTMLElement);
      expect(
        new Set(
          Array.from(range.getClientRects())
            .filter((rect) => rect.width > 0)
            .map((rect) => Math.round(rect.top))
        ).size
      ).toBe(1);
    }

    for (const header of headers(560)) {
      await expectBadgesBesideTitle(header);
    }
  },
};

const STEPS: IReqoreAccordionItem[] = [
  {
    id: 'table',
    label: 'Pick a table',
    description: 'Where the imported rows come from.',
    content: 'Choose one of the tables the connection can read.',
  },
  {
    id: 'columns',
    label: 'Map the columns',
    description: (
      <>
        Each column to a field of the record, <code>id</code> first.
      </>
    ),
    content: 'Every column the table has is listed, with the field it fills.',
  },
  {
    id: 'result',
    label: 'Check the result',
    description: 'The first rows as they will be written, every field filled in, before anything is saved.',
    content: 'Ten rows from the table, mapped.',
  },
];

/** The description's lines are under the heading's, inside its header. */
const expectDescriptionUnderLabel = (header: HTMLElement) => {
  const label = header.querySelector('.reqore-accordion-title') as HTMLElement;
  const description = header.querySelector('.reqore-accordion-description') as HTMLElement;
  const labelBox = label.getBoundingClientRect();
  const descriptionBox = description.getBoundingClientRect();
  const headerBox = header.getBoundingClientRect();
  expect(descriptionBox.top).toBeGreaterThanOrEqual(labelBox.bottom - 1);
  expect(Math.abs(descriptionBox.left - labelBox.left)).toBeLessThan(1);
  expect(descriptionBox.bottom).toBeLessThanOrEqual(headerBox.bottom);
  expect(descriptionBox.right).toBeLessThanOrEqual(headerBox.right);
};

export const WithDescriptions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three steps, the first open, each with a description under its label in the secondary text colour, the second holding a word in code. The descriptions show in the headers of the closed steps too.',
      },
    },
  },
  args: {
    items: [{ ...STEPS[0], isOpen: true }, STEPS[1], STEPS[2]],
  },
  play: async ({ canvasElement }) => {
    const headers = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.reqore-accordion-header')
    );
    await expect(headers).toHaveLength(3);
    for (const header of headers) {
      expectDescriptionUnderLabel(header);
    }
    await expect(headers[1].querySelector('.reqore-accordion-description code')).toHaveTextContent(
      'id'
    );
  },
};

export const WithDescriptionsOnAPhone: Story = {
  ...WithDescriptions,
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders the same three steps on a phone (390 px): a description longer than the header is wide wraps onto more lines under the label, inside the header, and nothing reaches past the screen.',
      },
    },
  },
  play: async (context) => {
    await WithDescriptions.play!(context);
    const longest = context.canvasElement.querySelectorAll<HTMLElement>(
      '.reqore-accordion-description'
    )[2];
    // two lines or more: one line of text is about 1.2 font sizes high
    const fontSize = parseFloat(getComputedStyle(longest).fontSize);
    await expect(longest.getBoundingClientRect().height).toBeGreaterThan(fontSize * 2);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

const COLUMNS = ['Name', 'Owner', 'Status', 'Updated', 'Created', 'Size'];

export const ContentToTheEdgeOnAPhone: Story = {
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders an accordion on a phone (390 px) whose content takes the width (`contentInset="edge"`): the open item\'s row of column choices starts and ends where its header\'s words do at the sides, not indented past the chevron. A closed item\'s button is out of reach: it cannot take the keyboard focus.',
      },
    },
  },
  args: {
    fluid: true,
    contentInset: 'edge',
    items: [
      {
        id: 'columns',
        label: 'Columns',
        isOpen: true,
        content: (
          <ReqoreControlGroup wrap>
            {COLUMNS.map((column) => (
              <ReqoreButton key={column} fixed>
                {column}
              </ReqoreButton>
            ))}
          </ReqoreControlGroup>
        ),
      },
      {
        id: 'filters',
        label: 'Filters',
        content: <ReqoreButton fixed>Clear filters</ReqoreButton>,
      },
      {
        id: 'sort',
        label: 'Sort',
        content: 'Newest first',
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const headers = canvasElement.querySelectorAll<HTMLElement>('.reqore-accordion-header');
    const bodies = canvasElement.querySelectorAll<HTMLElement>('.reqore-accordion-content');
    const wrappers = canvasElement.querySelectorAll<HTMLElement>(
      '.reqore-accordion-content-wrapper'
    );
    await waitFor(() => expect(headers[0].getAttribute('aria-expanded')).toBe('true'));

    // the open item's content has its header's sides
    const header = getComputedStyle(headers[0]);
    const body = getComputedStyle(bodies[0]);
    await expect(body.paddingLeft).toBe(header.paddingLeft);
    await expect(body.paddingRight).toBe(header.paddingRight);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

    // a closed item's content is out of the tab order and the accessibility tree
    await expect(wrappers[0].hasAttribute('inert')).toBe(false);
    await expect(wrappers[0].getAttribute('aria-hidden')).toBe('false');
    await expect(wrappers[1].hasAttribute('inert')).toBe(true);
    await expect(wrappers[1].getAttribute('aria-hidden')).toBe('true');
    // The browser keeps the focus off anything inside an inert box (testing-library's emulated Tab
    // does not know `inert`, so the play asks the button itself).
    const hiddenButton = wrappers[1].querySelector<HTMLElement>('.reqore-button')!;
    headers[1].focus();
    hiddenButton.focus();
    await expect(document.activeElement).toBe(headers[1]);
    headers[1].blur();
  },
};

/** Whether each header in the frame is open, in order. */
const expandedHeaders = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('.reqore-accordion-header')).map(
    (header) => header.getAttribute('aria-expanded') === 'true'
  );

const ControlledSteps = (args: Partial<IReqoreAccordionProps>) => {
  const [open, setOpen] = useState<(string | number)[]>(['table']);
  const items = STEPS.map((step, index) => ({
    ...step,
    content: (
      <ReqoreControlGroup vertical>
        {step.content}
        {index < STEPS.length - 1 ? (
          <ReqoreButton fixed onClick={() => setOpen([STEPS[index + 1].id!])}>
            Continue
          </ReqoreButton>
        ) : null}
      </ReqoreControlGroup>
    ),
  }));

  return (
    <ReqoreAccordion
      {...args}
      items={items}
      allowMultiple={false}
      openItems={open}
      onItemToggle={(index, isOpen, id) => {
        args.onItemToggle?.(index, isOpen, id);
        setOpen(isOpen ? [id ?? index] : []);
      }}
    />
  );
};

export const OpenItemsKeptByThePage: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three steps whose open step the page keeps (`openItems`), the first open. Continue opens the next step and closes this one; a click on a step\'s header opens it, and on the open step\'s header closes it. The accordion reports each click, with the step\'s id, and follows what the page decides.',
      },
    },
  },
  args: {
    items: STEPS,
    onItemToggle: fn(),
  },
  render: (args) => <ControlledSteps {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const expanded = () => expandedHeaders(canvasElement);
    await waitFor(() => expect(expanded()).toEqual([true, false, false]));
    // Continue: the page moves on, the accordion follows (a closed step's Continue is in the
    // page too, folded away, so the open step's own is clicked)
    const steps = canvasElement.querySelectorAll<HTMLElement>('.reqore-accordion-item');
    await userEvent.click(within(steps[0]).getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(expanded()).toEqual([false, true, false]));
    // a header asks for its step, with its id
    await userEvent.click(canvas.getByText('Check the result'));
    await expect(args.onItemToggle).toHaveBeenLastCalledWith(2, true, 'result');
    await waitFor(() => expect(expanded()).toEqual([false, false, true]));
    // the open step's header closes it
    await userEvent.click(canvas.getByText('Check the result'));
    await expect(args.onItemToggle).toHaveBeenLastCalledWith(2, false, 'result');
    await waitFor(() => expect(expanded()).toEqual([false, false, false]));
    // and the first step again, to leave the frame with a step open
    await userEvent.click(canvas.getByText('Pick a table'));
    await waitFor(() => expect(expanded()).toEqual([true, false, false]));
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

const RUN_ERRORS = 'Row 12: the email address is not valid. Row 40: the order has no lines.';

const LateRunSections = (args: Partial<IReqoreAccordionProps>) => {
  const [loaded, setLoaded] = useState(false);
  const items: IReqoreAccordionItem[] = [
    { id: 'summary', label: 'Summary', content: loaded ? '120 rows read, 118 written.' : 'Loading…' },
    {
      id: 'errors',
      label: 'Errors',
      badge: loaded ? 2 : undefined,
      // opened by the data: a run with errors shows them
      isOpen: loaded,
      content: loaded ? RUN_ERRORS : 'Loading…',
    },
    { id: 'log', label: 'Log', content: loaded ? 'Started at 09:00, finished at 09:02.' : 'Loading…' },
  ];

  return (
    <ReqoreControlGroup vertical>
      <ReqoreButton fixed disabled={loaded} onClick={() => setLoaded(true)}>
        Load the run
      </ReqoreButton>
      <ReqoreAccordion {...args} items={items} />
    </ReqoreControlGroup>
  );
};

export const LateDataOpensASection: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a run's three sections before its data has arrived, all closed. Load the run brings the data, and the Errors section opens by itself because the run has errors; Summary and Log stay closed.",
      },
    },
  },
  args: {
    items: [],
  },
  render: (args) => <LateRunSections {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(expandedHeaders(canvasElement)).toEqual([false, false, false]));
    await userEvent.click(canvas.getByRole('button', { name: 'Load the run' }));
    // the item's isOpen, set by the data after the first render, opens it
    await waitFor(() => expect(expandedHeaders(canvasElement)).toEqual([false, true, false]));
    await expect(canvas.getByText(RUN_ERRORS)).toBeVisible();
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

const OptionalRunSections = (args: Partial<IReqoreAccordionProps>) => {
  const [withWarnings, setWithWarnings] = useState(false);
  const items: IReqoreAccordionItem[] = [
    // a section shown only once there is something in it
    ...(withWarnings
      ? [
          {
            id: 'warnings',
            label: 'Warnings',
            badge: 1,
            content: 'Row 7: the phone number has no country code.',
          },
        ]
      : []),
    { id: 'summary', label: 'Summary', isOpen: true, content: '120 rows read, 118 written.' },
    { id: 'errors', label: 'Errors', content: RUN_ERRORS },
    { id: 'log', label: 'Log', content: 'Started at 09:00, finished at 09:02.' },
  ];

  return (
    <ReqoreControlGroup vertical>
      <ReqoreButton fixed disabled={withWarnings} onClick={() => setWithWarnings(true)}>
        Add a warning
      </ReqoreButton>
      <ReqoreAccordion {...args} items={items} />
    </ReqoreControlGroup>
  );
};

export const ALateSectionKeepsTheOthersAsTheyWere: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three sections, Summary open. The reader opens Log and closes Summary; Add a warning then brings in a Warnings section above them, closed, and every other section keeps the state the reader gave it: only Log is open.',
      },
    },
  },
  args: {
    items: [],
  },
  render: (args) => <OptionalRunSections {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(expandedHeaders(canvasElement)).toEqual([true, false, false]));
    await userEvent.click(canvas.getByText('Log'));
    await userEvent.click(canvas.getByText('Summary'));
    await waitFor(() => expect(expandedHeaders(canvasElement)).toEqual([false, false, true]));
    await userEvent.click(canvas.getByRole('button', { name: 'Add a warning' }));
    // the new section comes first and closed; the others keep their state by their ids
    await waitFor(() =>
      expect(expandedHeaders(canvasElement)).toEqual([false, false, false, true])
    );
    await expect(
      Array.from(canvasElement.querySelectorAll('.reqore-accordion-title')).map(
        (title) => title.textContent
      )
    ).toEqual(['Warnings', 'Summary', 'Errors', 'Log']);
    await expect(canvas.getByText('Started at 09:00, finished at 09:02.')).toBeVisible();
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

const NAMED_SECTIONS = [
  'Overview',
  'Orders',
  'Invoices',
  'Payments',
  'Refunds',
  'Returns',
  'Shipping',
  'Inventory',
  'Partners',
  'Reports',
];

/* A page that shows one section on request: it opens the item it keeps open by id, then finds the
   item by its data-reqore-accordion-item-id and scrolls it to the top of the box. */
const SectionsShownByName = () => {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<(string | number)[]>([]);
  const items = useMemo<IReqoreAccordionItem[]>(
    () =>
      NAMED_SECTIONS.map((name) => ({
        id: name.toLowerCase(),
        label: name,
        content: `Everything about ${name.toLowerCase()}.`,
      })),
    []
  );

  useLayoutEffect(() => {
    const [id] = open;

    if (id === undefined) {
      return;
    }
    const item = box.current?.querySelector<HTMLElement>(`[data-reqore-accordion-item-id="${id}"]`);

    // the box alone scrolls: scrollIntoView would move the page too
    if (box.current && item) {
      box.current.scrollTop +=
        item.getBoundingClientRect().top - box.current.getBoundingClientRect().top;
    }
  }, [open]);

  return (
    <ReqoreControlGroup vertical>
      <ReqoreButton fixed onClick={() => setOpen(['returns'])}>
        Show returns
      </ReqoreButton>
      <div
        ref={box}
        className='story-sections'
        style={{ width: 360, height: 240, overflowY: 'auto' }}
      >
        <ReqoreAccordion
          items={items}
          openItems={open}
          onItemToggle={(_index, isOpen, id) => setOpen(isOpen && id ? [id] : [])}
        />
      </div>
    </ReqoreControlGroup>
  );
};

export const AHostFindsAnItemByItsId: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders ten sections in a box that scrolls, each with an id. Show returns opens the Returns section and scrolls it to the top of the box: the page finds it by its `data-reqore-accordion-item-id`.',
      },
    },
  },
  render: () => <SectionsShownByName />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole('button', { name: 'Show returns' }));

    const box = canvasElement.querySelector<HTMLElement>('.story-sections')!;
    const returns = () =>
      canvasElement.querySelector<HTMLElement>('[data-reqore-accordion-item-id="returns"]')!;

    await waitFor(() =>
      expect(returns().querySelector('.reqore-accordion-header')).toHaveAttribute(
        'aria-expanded',
        'true'
      )
    );
    await expect(box.scrollTop).toBeGreaterThan(0);
    // the section's header is at the top of the box
    const header = returns().querySelector('.reqore-accordion-header')!.getBoundingClientRect();
    const shown = box.getBoundingClientRect();

    await expect(Math.abs(header.top - shown.top)).toBeLessThan(2);
    (document.activeElement as HTMLElement | null)?.blur();
  },
};
