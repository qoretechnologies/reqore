import { StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test';
import ReqoreControlGroup from '../../components/ControlGroup';
import ReqoreEntityRow, { IReqoreEntityRowProps } from '../../components/EntityRow';
import { ReqoreP } from '../../components/Paragraph';
import ReqoreTag from '../../components/Tag';
import { TOUCH_TARGET_PX, TSizes } from '../../constants/sizes';
import { StoryMeta } from '../utils';
import { expectControlsInside } from '../utils/controlsInside';
import { expectGlowsWhole, GlowingDot } from '../utils/glowingDot';
import {
  expectRowActionsMenuClosed,
  expectRowActionsMenuItems,
  openRowActionsMenuItems,
  rowActionsMenuButtons,
} from '../utils/rowActionsMenu';
import {
  expectEqualBoxesEqualRows,
  expectLoneActionSpansTheRow,
  expectRowsFillTheirBoxes,
  rowContainerIsPhoneWidth,
  StoryRowBox,
} from '../utils/rowBoxes';
import { buttonSays } from '../utils/buttonSays';
import { PHONE_STORY, withTouchScreen } from '../utils/touchScreen';
import { withViewport } from '../utils/viewport';

import { ThemedSurfaceComparison } from '../utils/themedSurface';
import { STORY_LOGO, STORY_PORTRAIT } from '../utils/images';
const meta = {
  title: 'Display/Entity Row',
  component: ReqoreEntityRow,
} as StoryMeta<typeof ReqoreEntityRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow in its default configuration.',
      },
    },
  },
  args: {
    label: 'Process Incoming Order',
    description: 'Routes incoming Shopify orders into the warehouse pipeline',
    metadata: 'Last run: success · just now · 384ms',
    icon: 'PlayCircleLine',
    actions: [{ label: 'Run', icon: 'PlayLine' }],
  },
};

export const WithBadge: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with a badge.',
      },
    },
  },
  args: {
    label: 'Reconcile Payments',
    description: 'Daily reconciliation between Stripe and the ledger',
    metadata: 'Last run: failed · 1.5s',
    icon: 'ErrorWarningLine',
    intent: 'danger',
    badge: { label: 'Failed', intent: 'danger' },
    actions: [{ label: 'Investigate', intent: 'danger' }],
  },
};

export const WithMultipleBadges: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with multiple badges.',
      },
    },
  },
  args: {
    label: 'Process Incoming Order',
    description: 'Routes incoming Shopify orders into the warehouse pipeline',
    metadata: 'Last run: success · just now',
    icon: 'PlayCircleLine',
    intent: 'success',
    badge: [
      { label: 'v2', minimal: true },
      { label: 'on-demand', intent: 'info', minimal: true },
    ],
    actions: [{ label: 'Run', icon: 'PlayLine' }],
  },
};

export const WithIntents: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow across a set of intents.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      <ReqoreEntityRow
        {...args}
        label='Process Incoming Order'
        description='Routes Shopify orders to warehouse'
        metadata='Last run: success · just now'
        icon='CheckLine'
        intent='success'
        actions={[{ label: 'Run', icon: 'PlayLine' }]}
      />
      <ReqoreEntityRow
        {...args}
        label='Reconcile Payments'
        description='Daily reconciliation between Stripe and the ledger'
        metadata='Last run: failed · 1.5s'
        icon='ErrorWarningLine'
        intent='danger'
        badge={{ label: 'Failed', intent: 'danger' }}
        actions={[{ label: 'Investigate', intent: 'danger' }]}
      />
      <ReqoreEntityRow
        {...args}
        label='Onboard New Customer'
        description='Creates downstream accounts and welcome email'
        metadata='Last run: success · 2 hours ago'
        icon='UserAddLine'
        intent='info'
        actions={[{ label: 'Run', icon: 'PlayLine' }]}
      />
    </ReqoreControlGroup>
  ),
};

export const WithImage: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with a picture in its icon tile: a drawn logo for a payment provider integration.',
      },
    },
  },
  args: {
    label: 'Payment provider integration',
    description: 'OAuth2 connected · Last sync 5 minutes ago',
    iconImage: STORY_LOGO,
    actions: [{ label: 'Manage' }],
  },
};

export const WithoutIcon: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow without an icon.',
      },
    },
  },
  args: {
    label: 'Plain row, no icon tile',
    description: 'Useful for very compact lists where the entity speaks for itself',
    metadata: 'just now',
    actions: [{ icon: 'ArrowRightSLine', minimal: true, flat: true }],
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders EntityRow at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {(['tiny', 'small', 'normal', 'big'] as const).map((size) => (
        <ReqoreEntityRow
          key={size}
          size={size}
          label={`${size[0].toUpperCase()}${size.slice(1)} entity row`}
          description='Description scales with size'
          metadata='Metadata scales too'
          icon='SettingsLine'
          intent='info'
          actions={[{ label: 'Open' }]}
        />
      ))}
    </ReqoreControlGroup>
  ),
};

export const Bordered: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with a border applied.',
      },
    },
  },
  args: {
    label: 'Bordered entity row',
    description: 'flat={false} renders an intent-coloured border',
    metadata: 'just now',
    icon: 'SettingsLine',
    intent: 'info',
    flat: false,
  },
};

export const Square: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders EntityRow in square (chip) mode — a fixed-size slot with no horizontal padding.',
      },
    },
  },
  args: {
    label: 'Square entity row',
    description: 'rounded={false} removes the corner radius',
    metadata: 'just now',
    icon: 'SettingsLine',
    intent: 'success',
    rounded: false,
  },
};

export const WithEffects: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with a set of visual effects applied to different items.',
      },
    },
  },
  args: {
    label: 'Effects on label, description, metadata',
    description: 'Description with custom italic effect',
    metadata: 'Metadata with custom uppercase effect',
    icon: 'SparklingLine',
    intent: 'info',
    labelEffect: { weight: 'bold', uppercase: true, spaced: 1 },
    descriptionEffect: { italic: true, opacity: 0.8 },
    metadataEffect: { uppercase: true, spaced: 2, opacity: 0.6 },
    effect: {
      gradient: {
        colors: { 0: 'info:darken:5', 100: 'transparent' },
        direction: 'to right',
      },
    },
  },
};

export const Clickable: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow in a clickable variant so hover and press states are exercised.',
      },
    },
  },
  args: {
    label: 'Inventory Reorder Trigger',
    description: 'Watches stock thresholds and fires reorder workflows',
    metadata: 'Last run: success · 16 hours ago',
    icon: 'StackLine',
    onClick: () => alert('Row clicked'),
    actions: [{ icon: 'ArrowRightSLine', minimal: true, flat: true }],
  },
};

const onTappedRowClick = fn();

export const ClickableAfterATapOnATouchScreen: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders a clickable row on a phone (390 px). A tap opens the row once, and once the finger is lifted the row is drawn as it was before the tap: no hover wash stays on what was touched.',
      },
    },
  },
  args: {
    label: 'Inventory Reorder Trigger',
    description: 'Watches stock thresholds and fires reorder workflows',
    metadata: 'Last run: success · 16 hours ago',
    icon: 'StackLine',
    onClick: onTappedRowClick,
  },
  play: async ({ canvasElement }) => {
    onTappedRowClick.mockClear();
    await withTouchScreen(async (touch) => {
      const row = await waitFor(() => {
        const element = canvasElement.querySelector<HTMLElement>('.reqore-entity-row');
        expect(element).toBeTruthy();
        return element!;
      });
      const atRest = getComputedStyle(row).backgroundColor;

      await touch.tap(row);
      await waitFor(() => expect(onTappedRowClick).toHaveBeenCalledTimes(1));
      if (touch.real) {
        // a finger's tap leaves :hover on the row it touched, which is what this story is about
        expect(row.matches(':hover')).toBe(true);
      }
      await waitFor(() => expect(getComputedStyle(row).backgroundColor).toBe(atRest));
    });
  },
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow in its disabled state.',
      },
    },
  },
  args: {
    label: 'Archived integration',
    description: 'This automation has been archived',
    icon: 'ArchiveLine',
    disabled: true,
    actions: [{ label: 'Restore' }],
  },
};

export const NoWrap: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The same long content in the same 360px column, with `wrap` off and on, because the truncation only makes sense next to the thing it is opting out of. `wrap` defaults to **true**: description and metadata flow onto as many lines as they need, which is what the second row shows. Passing `wrap={false}` trades that for a fixed row height and an ellipsis — right for a dense list where every row must be the same height, wrong when the text is the point. Nothing else has to change to get the wrapped version; it is the default. Each row\'s one action, Run, is under the label and the row\'s width: a 360px column is a phone\'s width or narrower.',
      },
    },
  },
  render: () => (
    <div style={{ width: 360 }}>
      <ReqoreControlGroup vertical gapSize='big'>
        <ReqoreP size='small'>wrap={'{false}'} — one line each, ellipsis</ReqoreP>
        <ReqoreEntityRow
          label='Process Incoming Order'
          description='Routes incoming Shopify orders into the warehouse pipeline with full validation against the SKU registry'
          metadata='Last run: success · just now · 384ms · attempt 1 of 3'
          icon='PlayCircleLine'
          intent='success'
          wrap={false}
          actions={[{ label: 'Run', icon: 'PlayLine' }]}
        />
        <ReqoreP size='small'>wrap (default) — flows onto as many lines as it needs</ReqoreP>
        <ReqoreEntityRow
          label='Process Incoming Order'
          description='Routes incoming Shopify orders into the warehouse pipeline with full validation against the SKU registry'
          metadata='Last run: success · just now · 384ms · attempt 1 of 3'
          icon='PlayCircleLine'
          intent='success'
          actions={[{ label: 'Run', icon: 'PlayLine' }]}
        />
      </ReqoreControlGroup>
    </div>
  ),
};

export const Transparent: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with a transparent background.',
      },
    },
  },
  args: {
    label: 'Transparent entity row',
    description:
      'Even with intent set, the background stays transparent — the icon tile is hidden by default so the bare icon does not sit on a tinted square that fights transparency.',
    icon: 'SettingsLine',
    intent: 'info',
    transparent: true,
    actions: [{ label: 'Open' }],
  },
};

export const TransparentWithIconTile: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow in the transparent variant with an icon tile.',
      },
    },
  },
  args: {
    label: 'Transparent with explicit tile',
    description: 'Pass `iconHasBackground` to force the tile back even on a transparent row.',
    icon: 'SettingsLine',
    intent: 'info',
    transparent: true,
    iconHasBackground: true,
    actions: [{ label: 'Open' }],
  },
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with the raised effect.',
      },
    },
  },
  args: {
    label: 'Raised entity row',
    description: 'Inset top highlight + bottom shadow give the surface tactile depth.',
    metadata: 'Last run: success · just now',
    icon: 'PlayCircleLine',
    intent: 'success',
    raised: true,
    actions: [{ label: 'Run', icon: 'PlayLine' }],
  },
};

const ENTITY_ROW_SIZES: TSizes[] = ['tiny', 'small', 'normal', 'big', 'huge'];

const renderEntityRowMatrix = (variantArgs: Partial<IReqoreEntityRowProps>) =>
  ENTITY_ROW_SIZES.map((size) => (
    <ReqoreEntityRow
      key={size}
      label={`size=${size}`}
      description='Compact summary line'
      metadata='Last run: success · just now'
      icon='PlayCircleLine'
      size={size}
      {...variantArgs}
    />
  ));

export const IconWithoutBackground: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with an icon rendered without a background.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderEntityRowMatrix({ iconHasBackground: false })}
    </ReqoreControlGroup>
  ),
};

export const Unpadded: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with no padding.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderEntityRowMatrix({ padded: false })}
    </ReqoreControlGroup>
  ),
};

export const PaddedHorizontalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with padding only on the horizontal axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderEntityRowMatrix({ padded: 'horizontal' })}
    </ReqoreControlGroup>
  ),
};

export const PaddedVerticalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with padding only on the vertical axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {renderEntityRowMatrix({ padded: 'vertical' })}
    </ReqoreControlGroup>
  ),
};

export const CustomPaddingSize: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with a custom padding size.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small' style={{ width: 600 }}>
      {ENTITY_ROW_SIZES.map((size) => (
        <ReqoreEntityRow
          key={size}
          label={`size=${size}, paddingSize='small'`}
          description='Padding scales independently from text/icon size'
          icon='PlayCircleLine'
          size={size}
          paddingSize='small'
        />
      ))}
    </ReqoreControlGroup>
  ),
};

/**
 * An action carrying `actions` becomes an overflow menu rather than a button — the
 * same contract as `ReqorePanel`'s actions. This is how a row gets a "three dots"
 * menu without the consumer hand-rolling a dropdown next to the row.
 *
 * The menu stops its own click, so a row that is itself clickable does not fire when
 * the menu is opened.
 */
export const WithOverflowMenu: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Renders EntityRow with the overflow menu enabled.',
      },
    },
  },
  args: {
    label: 'order-sync:1.0',
    description: 'Referenced in the ticket description',
    metadata: 'workflow',
    icon: 'GitBranchLine',
    actions: [
      { icon: 'ArrowRightUpLine', tooltip: 'Open' },
      {
        icon: 'More2Line',
        tooltip: 'More actions',
        actions: [
          { label: 'Show in chat', icon: 'Chat1Line' },
          { label: 'Copy name', icon: 'FileCopyLine' },
          { divider: true, line: true },
          { label: 'Remove reference', icon: 'DeleteBinLine', intent: 'danger' },
          // entries can be hidden without the consumer filtering the array itself
          { label: 'Never rendered', show: false },
        ],
      },
    ],
  },
};

/* A narrow row's actions, as ReqoreSeverityRow's and a narrow table's. The row measures its
   OWN container - not the viewport, because the case this exists for is a narrow drawer / sidebar / split
   panel on a wide screen - and below 480px of it its actions move under the label, as a row of buttons.
   A row can opt into `narrowActions='menu'` instead: two or more actions are then one menu button at the
   end of the label's line, so the label keeps the row's width and a list of rows does not grow by a line
   per action; an action that is itself a menu becomes a submenu there. */

const onRun = fn();
const onShowInChat = fn();
const onEntityRowClick = fn();

const ORDER_ACTIONS: IReqoreEntityRowProps['actions'] = [
  { label: 'Run', icon: 'PlayLine', compact: true, size: 'small', onClick: onRun },
  {
    icon: 'More2Line',
    tooltip: 'More actions',
    minimal: true,
    flat: true,
    compact: true,
    size: 'small',
    actions: [
      { label: 'Show in chat', icon: 'Chat1Line', onClick: onShowInChat },
      { label: 'Copy name', icon: 'FileCopyLine' },
    ],
  },
];

const OrderRow = ({ clickable }: { clickable?: boolean }) => (
  <ReqoreEntityRow
    label='Process Incoming Order · order-intake-workflow'
    description='Last run 4m ago · 1,204 executions today'
    metadata='workflow'
    icon='GitBranchLine'
    fluid
    narrowActions='menu'
    onClick={clickable ? onEntityRowClick : undefined}
    actions={ORDER_ACTIONS}
  />
);

/** The row in `root`, once its own observer has found it narrow. */
const narrowEntityRow = async (root: ParentNode) =>
  (await waitFor(() => {
    const row = root.querySelector('.reqore-entity-row') as HTMLElement;
    expect(row?.getAttribute('data-narrow')).toBe('true');
    return row;
  })) as HTMLElement;

/** One menu button at the end of the label's line, inside the row, where the actions were. */
const expectEntityActionsFolded = async (row: HTMLElement) => {
  await waitFor(() => expect(row.getAttribute('data-actions')).toBe('menu'));
  await waitFor(() => {
    expect(row.querySelectorAll('.reqore-entity-row-actions .reqore-button')).toHaveLength(1);
    const [button] = rowActionsMenuButtons(row);
    const label = (row.querySelector('.reqore-entity-row-label') as HTMLElement).getBoundingClientRect();
    const box = button.getBoundingClientRect();
    // on the label's line, after it
    expect(box.top).toBeLessThan(label.bottom);
    expect(box.left).toBeGreaterThanOrEqual(label.right - 0.5);
  });
  await expectControlsInside(row);
};

export const NarrowContainerActionsMenu: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders the same row (`narrowActions='menu'`) in two framed containers of different widths, each named above it: in the 720px one Run and the More actions menu sit side by side as always; in the 400px one they are one menu button at the end of the label's line, named for its row (\"Actions: Process Incoming Order · order-intake-workflow\"). Each row fills its frame exactly. Clicked, the menu names Run and More actions with their icons, More actions holding Show in chat and Copy name; Escape puts it away with the focus on the button, and Run chosen runs and closes it without opening the row.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <StoryRowBox
        className='wide-row-box'
        width={720}
        caption='A 720px container: the actions side by side'
      >
        <OrderRow />
      </StoryRowBox>
      <StoryRowBox
        className='narrow-row-box'
        width={400}
        caption='A 400px container: the actions in one menu'
      >
        <OrderRow clickable />
      </StoryRowBox>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    [onRun, onShowInChat, onEntityRowClick].forEach((spy) => spy.mockClear());
    const wide = (await waitFor(() => {
      const row = canvasElement.querySelector('.wide-row-box .reqore-entity-row') as HTMLElement;
      expect(row).toBeTruthy();
      return row;
    })) as HTMLElement;
    const narrow = await narrowEntityRow(canvasElement.querySelector('.narrow-row-box')!);
    // the two rows differ in width because their containers do, and each says which it is
    expect(canvasElement.querySelectorAll('.story-row-box-caption')).toHaveLength(2);
    expectRowsFillTheirBoxes(canvasElement, '.reqore-entity-row');

    // wide: the actions as they always were
    expect(wide.getAttribute('data-narrow')).toBeNull();
    expect(wide.querySelectorAll('.reqore-entity-row-actions > .reqore-button')).toHaveLength(2);
    expect(rowActionsMenuButtons(wide)).toHaveLength(0);

    await expectEntityActionsFolded(narrow);
    const [button] = rowActionsMenuButtons(narrow);
    // named for its row, so a list of rows is not a list of buttons all called "Actions"
    expect(button).toHaveAttribute(
      'aria-label',
      'Actions: Process Incoming Order · order-intake-workflow'
    );

    // the keyboard: Enter opens it, Escape puts it away, the focus stays on the button
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expectRowActionsMenuItems(['Run', 'More actions']);
    await userEvent.keyboard('{Escape}');
    await expectRowActionsMenuClosed();
    expect(document.activeElement).toBe(button);

    await userEvent.click(button);
    await expectRowActionsMenuItems(['Run', 'More actions']);
    await userEvent.click(openRowActionsMenuItems()[0]);
    await waitFor(() => expect(onRun).toHaveBeenCalledTimes(1));
    await expectRowActionsMenuClosed();
    expect(onEntityRowClick).not.toHaveBeenCalled();
    await userEvent.unhover(button);
  },
};

export const ActionDoesNotFireTheRow: Story = {
  parameters: {
    /* No snapshot: what this story demonstrates is what happens ACROSS two
       clicks, and a still frame of the counters afterwards tells a reviewer
       nothing. The behaviour is asserted by the play test below and by
       __tests__/EntityRow.test.tsx. */
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'The row and its actions are both clickable, and a click on an action must not read as a click on the row. Both counters below are wired: pressing **Run** increments only the action, pressing the row itself increments only the row. Without the guard both fire, and an action that toggles what the row toggles cancels itself out — which is what made a disclosure caret look dead in an app. Applied even to an action with no handler of its own.',
      },
    },
  },
  render: () => {
    const [rowClicks, setRowClicks] = useState(0);
    const [actionClicks, setActionClicks] = useState(0);

    return (
      <div style={{ width: 560, maxWidth: '100%' }}>
        <ReqoreEntityRow
          label='Process Incoming Order'
          description='Click the row, then click Run — each counts once, and only once.'
          icon='GitBranchLine'
          fluid
          onClick={() => setRowClicks((count) => count + 1)}
          actions={[
            {
              label: 'Run',
              icon: 'PlayLine',
              compact: true,
              size: 'small',
              onClick: () => setActionClicks((count) => count + 1),
            },
            { label: 'Inert', compact: true, size: 'small' },
          ]}
        />
        <ReqoreP size='small' className='entity-row-click-readout' style={{ marginTop: 12 }}>
          row: <span data-row-clicks={rowClicks}>{rowClicks}</span> · action:{' '}
          <span data-action-clicks={actionClicks}>{actionClicks}</span>
        </ReqoreP>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const find = async <T extends HTMLElement>(selector: string): Promise<T> =>
      waitFor(() => {
        const node = canvasElement.querySelector(selector) as T | null;
        expect(node).toBeTruthy();
        return node as T;
      });

    const readout = await find<HTMLElement>('.entity-row-click-readout');
    const counts = () => ({
      row: readout.querySelector('[data-row-clicks]')!.getAttribute('data-row-clicks'),
      action: readout.querySelector('[data-action-clicks]')!.getAttribute('data-action-clicks'),
    });

    // The action runs, the row underneath it does not.
    fireEvent.click(await find<HTMLElement>('.reqore-entity-row-actions .reqore-button'));
    await waitFor(() => expect(counts()).toEqual({ row: '0', action: '1' }));

    // ...and the row still works on its own, so the guard has not simply
    // broken clicking altogether.
    fireEvent.click(await find<HTMLElement>('.reqore-entity-row-label'));
    await waitFor(() => expect(counts()).toEqual({ row: '1', action: '1' }));
  },
};

/* A connection row in a card on a phone: three actions, the last an icon whose tooltip is its name. By
   default they are one menu button; a row whose actions are what it is there for keeps them in sight with
   `narrowActions='stack'` - under the label, one to a line (each the row's width on a phone), its label whole
   (kept on one line that does not wrap, they reached past the row). */

const onTestConnection = fn();
const onOpenSettings = fn();
const onRemove = fn();

// One array for every render: the row is memoized.
const NARROW_CONNECTION_ACTIONS: IReqoreEntityRowProps['actions'] = [
  // what it says at the end of a narrow row's label line, where its label takes the line's room
  {
    label: 'Test the connection',
    shortLabel: 'Test',
    intent: 'info',
    icon: 'PulseLine',
    onClick: onTestConnection,
  },
  { label: 'Open its settings', icon: 'Settings3Line', onClick: onOpenSettings },
  {
    icon: 'DeleteBinLine',
    tooltip: 'Remove',
    intent: 'danger',
    minimal: true,
    onClick: onRemove,
  },
];

const NarrowConnectionRow = ({ narrowActions }: Pick<IReqoreEntityRowProps, 'narrowActions'>) => (
  <div style={{ width: 320, maxWidth: '100%' }}>
    <ReqoreEntityRow
      label='orders-db · PostgreSQL'
      description='Last checked 2 minutes ago · 14 ms'
      fluid
      narrowActions={narrowActions}
      onClick={onEntityRowClick}
      actions={NARROW_CONNECTION_ACTIONS}
    />
  </div>
);

const clearConnectionSpies = () =>
  [onTestConnection, onOpenSettings, onRemove, onEntityRowClick].forEach((spy) => spy.mockClear());

/** The rows of a narrow list, each different: as many actions as a menu takes, one action, stacked, none, a long name. */
const EQUAL_BOX_ENTITY_ROWS: Array<Pick<IReqoreEntityRowProps, 'label' | 'actions' | 'narrowActions'>> = [
  { label: 'Process Incoming Order · order-intake-workflow', actions: ORDER_ACTIONS, narrowActions: 'menu' },
  { label: 'Sync Inventory', actions: ORDER_ACTIONS.slice(0, 1) },
  { label: 'Export Ledger', actions: ORDER_ACTIONS, narrowActions: 'stack' },
  { label: 'Nightly Cleanup' },
  {
    label: 'process-incoming-order-order-intake-workflow-production-eu-west-1',
    actions: ORDER_ACTIONS,
    narrowActions: 'menu',
  },
];

const EqualBoxEntityRows = () => (
  <ReqoreControlGroup vertical gapSize='big'>
    {EQUAL_BOX_ENTITY_ROWS.map((row, index) => (
      <StoryRowBox key={index} width={400} caption='A 400px container'>
        <ReqoreEntityRow
          description='Last run 4m ago · 1,204 executions today'
          metadata='workflow'
          icon='GitBranchLine'
          {...row}
        />
      </StoryRowBox>
    ))}
  </ReqoreControlGroup>
);

export const NarrowRowsInEqualContainersAreEqual: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders five narrow rows, each in its own framed 400px container: two actions (one menu), one action, actions stacked, no actions, and a long unbroken name. Each row fills its frame, so all five are the same width; a lone or stacked action is the row\'s width, as a 400px container is a phone\'s width or narrower. At a phone\'s width (390px) the frames narrow together and the rows stay equal.',
      },
    },
  },
  render: () => <EqualBoxEntityRows />,
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('.reqore-entity-row[data-narrow="true"]')).toHaveLength(
        EQUAL_BOX_ENTITY_ROWS.length
      )
    );
    expectRowsFillTheirBoxes(canvasElement, '.reqore-entity-row');
    expectEqualBoxesEqualRows(canvasElement, '.reqore-entity-row');
    await withViewport(390, 844, async (narrowed) => {
      if (narrowed) {
        await waitFor(() => {
          expectRowsFillTheirBoxes(canvasElement, '.reqore-entity-row');
          expectEqualBoxesEqualRows(canvasElement, '.reqore-entity-row');
        });
      }
    });
  },
};

/** The row's one action, at the end of the label's line, inside the row: where a menu of two or more would be. */
const LONE_ACTION: IReqoreEntityRowProps['actions'] = ORDER_ACTIONS.slice(0, 1);

export const NarrowContainerLoneActionInMenuMode: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a row with one action, Run, that folds two or more into a menu (`narrowActions='menu'`), in a 400px container. A 400px container is a phone's width or narrower, so Run is not kept at the end of the label's line: it goes under the label, on a line of its own the row's width, the easiest target there is - on a desktop as on a phone.",
      },
    },
  },
  render: () => (
    <StoryRowBox className='narrow-row-box' width={400} caption='A 400px container: one action'>
      <ReqoreEntityRow
        label='Sync Inventory · inventory-sync-workflow'
        description='Last run 9m ago · 312 executions today'
        icon='GitBranchLine'
        fluid
        narrowActions='menu'
        actions={LONE_ACTION}
      />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    const row = await narrowEntityRow(canvasElement.querySelector('.narrow-row-box')!);
    expect(row.getAttribute('data-actions')).not.toBe('end');
    await expectLoneActionSpansTheRow(row, 'entity');
    await expectControlsInside(row);
  },
};

export const NarrowContainerLoneActionInMenuModeOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders a connection row with one action, Test the connection, that folds two or more into a menu (`narrowActions='menu'`), in a 320px card on a phone (390 px). On a phone the action goes under the label, on a line of its own the row's width, and says its label, “Test the connection”: the easiest target for a finger. It is a finger's height (44px), and a tap on it runs it without opening the row.",
      },
    },
  },
  render: () => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <ReqoreEntityRow
        label='orders-db · PostgreSQL'
        description='Last checked 2 minutes ago · 14 ms'
        fluid
        narrowActions='menu'
        onClick={onEntityRowClick}
        actions={NARROW_CONNECTION_ACTIONS.slice(0, 1)}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    clearConnectionSpies();
    await withTouchScreen(async (touch) => {
      const row = await narrowEntityRow(canvasElement);
      expect(row.getAttribute('data-actions')).not.toBe('end');
      await expectLoneActionSpansTheRow(row, 'entity');
      const button = row.querySelector<HTMLElement>('.reqore-entity-row-actions .reqore-button')!;
      // on a line of its own, it says its label
      expect(buttonSays(button)).toBe('Test the connection');
      expect(button).toHaveAccessibleName('Test the connection');
      if (touch.real) {
        await waitFor(() => {
          const box = button.getBoundingClientRect();
          expect(box.width).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
          expect(box.height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
        });
      }
      await touch.tap(button);
      await waitFor(() => expect(onTestConnection).toHaveBeenCalledTimes(1));
      expect(onEntityRowClick).not.toHaveBeenCalled();
    });
  },
};

export const LoneActionKeepsItsWidthJustWiderThanAPhone: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a row with one action, Run, in a 500px container on a wide screen, just wider than a phone: the row is not narrow, and Run stays at the end of the row, as wide as its label. A lone action spans its row only where its container is a phone's width or narrower.",
      },
    },
  },
  render: () => (
    <StoryRowBox
      className='just-wider-box'
      width={500}
      caption='A 500px container, just wider than a phone: one action'
    >
      <ReqoreEntityRow
        label='Sync Inventory · inventory-sync-workflow'
        description='Last run 9m ago · 312 executions today'
        icon='GitBranchLine'
        fluid
        actions={LONE_ACTION}
      />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    const row = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('.just-wider-box .reqore-entity-row');
      expect(found).toBeTruthy();
      return found!;
    });
    await waitFor(() => {
      expect(rowContainerIsPhoneWidth(row)).toBe(false);
      expect(row.getAttribute('data-narrow')).toBeNull();
      const label = (row.querySelector('.reqore-entity-row-label') as HTMLElement).getBoundingClientRect();
      const run = (
        row.querySelector('.reqore-entity-row-actions .reqore-button') as HTMLElement
      ).getBoundingClientRect();
      // at the end of the row, beside the label, as wide as its label
      expect(run.left).toBeGreaterThanOrEqual(label.right - 0.5);
      expect(run.width).toBeLessThan(row.getBoundingClientRect().width / 3);
    });
    await expectControlsInside(row);
  },
};

export const LoneActionSpansTheRowOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders a connection row with one action, Test the connection, in a 320px card on a phone (390 px), with no `narrowActions` set. The action goes under the label, on a line of its own the row's width, the easiest target for a finger, and says its label. A tap on it runs it without opening the row.",
      },
    },
  },
  render: () => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <ReqoreEntityRow
        label='orders-db · PostgreSQL'
        description='Last checked 2 minutes ago · 14 ms'
        fluid
        onClick={onEntityRowClick}
        actions={NARROW_CONNECTION_ACTIONS.slice(0, 1)}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    clearConnectionSpies();
    await withTouchScreen(async (touch) => {
      const row = await narrowEntityRow(canvasElement);
      expect(row.getAttribute('data-actions')).toBe('row');
      await expectLoneActionSpansTheRow(row, 'entity');
      const button = row.querySelector<HTMLElement>('.reqore-entity-row-actions .reqore-button')!;
      expect(buttonSays(button)).toBe('Test the connection');
      if (touch.real) {
        await waitFor(() =>
          expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX)
        );
      }
      await touch.tap(button);
      await waitFor(() => expect(onTestConnection).toHaveBeenCalledTimes(1));
      expect(onEntityRowClick).not.toHaveBeenCalled();
    });
  },
};

/* Rows of one action each: with a short label, with an icon and a tooltip but no short label, and with neither.
   An entity row is narrow only where its container is a phone's width or narrower, where its one action is a line
   of its own under the label, the row's width, saying its full label: it draws a short label nowhere. */
const ONE_ACTION_ROWS: Array<Pick<IReqoreEntityRowProps, 'label' | 'actions'>> = [
  {
    label: 'orders-db · PostgreSQL',
    actions: NARROW_CONNECTION_ACTIONS.slice(0, 1),
  },
  {
    label: 'billing-db · PostgreSQL',
    actions: [
      {
        label: 'Open its settings',
        icon: 'Settings3Line',
        tooltip: 'Settings',
        onClick: onOpenSettings,
      },
    ],
  },
  {
    label: 'Sync Inventory · inventory-sync-workflow',
    actions: ORDER_ACTIONS.slice(0, 1),
  },
];

const OneActionRows = () => (
  <ReqoreControlGroup vertical gapSize='big'>
    {[720, 400].map((width) => (
      <StoryRowBox
        key={width}
        className={width > 480 ? 'wide-row-box' : 'narrow-row-box'}
        width={width}
        caption={`A ${width}px container: one action each`}
      >
        <ReqoreControlGroup vertical fluid>
          {ONE_ACTION_ROWS.map(({ label, actions }, index) => (
            <ReqoreEntityRow
              key={index}
              label={label}
              description='Last checked 2 minutes ago · 14 ms'
              fluid
              narrowActions='menu'
              actions={actions}
            />
          ))}
        </ReqoreControlGroup>
      </StoryRowBox>
    ))}
  </ReqoreControlGroup>
);

export const NarrowContainerLoneActionSpansTheRowWithItsFullLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders three rows (`narrowActions='menu'`), each with one action - Test the connection, which has a short label (Test); Open its settings, which has an icon and a tooltip; and Run, which has neither - in a 720px container and a 400px one. In the 720px container each action is at the end of the row, beside the label, as wide as its label. In the 400px container, a phone's width or narrower, each goes under the label, on a line of its own the row's width, and says its full label: not its short label, not its icon alone. An entity row is narrow only at a phone's width, so it draws its actions' short labels nowhere (a severity row draws them in a container between 480 and 640px).",
      },
    },
  },
  render: () => <OneActionRows />,
  play: async ({ canvasElement }) => {
    const rowsIn = (box: string) =>
      Array.from(canvasElement.querySelectorAll<HTMLElement>(`.${box} .reqore-entity-row`));
    await waitFor(() => {
      expect(
        rowsIn('narrow-row-box').every((row) => row.getAttribute('data-narrow') === 'true')
      ).toBe(true);
      expect(rowsIn('narrow-row-box')).toHaveLength(ONE_ACTION_ROWS.length);
    });
    // the first row's action has a short label it could say: the story shows it is not said
    expect(ONE_ACTION_ROWS[0].actions![0].shortLabel).toBe('Test');

    const wide = rowsIn('wide-row-box');
    const narrow = rowsIn('narrow-row-box');
    for (const [index, { actions }] of ONE_ACTION_ROWS.entries()) {
      const wideButton = wide[index].querySelector<HTMLElement>(
        '.reqore-entity-row-actions .reqore-button'
      )!;
      const narrowButton = narrow[index].querySelector<HTMLElement>(
        '.reqore-entity-row-actions .reqore-button'
      )!;
      expect(wide[index].getAttribute('data-narrow')).toBeNull();
      expect(rowContainerIsPhoneWidth(wide[index])).toBe(false);
      // wide: at the end of the row, beside the label, as wide as its label
      const wideLabel = (
        wide[index].querySelector('.reqore-entity-row-label') as HTMLElement
      ).getBoundingClientRect();
      const wideBox = wideButton.getBoundingClientRect();
      expect(wideBox.left).toBeGreaterThanOrEqual(wideLabel.right - 0.5);
      expect(wideBox.width).toBeLessThan(wide[index].getBoundingClientRect().width / 3);
      expect(buttonSays(wideButton)).toBe(actions![0].label);
      // narrow: under the label, the row's width, its full label
      await expectLoneActionSpansTheRow(narrow[index], 'entity');
      expect(buttonSays(narrowButton)).toBe(actions![0].label);
      expect(narrowButton).toHaveAccessibleName(actions![0].label as string);
    }
    expectRowsFillTheirBoxes(canvasElement, '.reqore-entity-row');
  },
};

export const NarrowContainerActionsMenuOnATouchScreen: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders a connection row with three actions (`narrowActions='menu'`) in a 320px card on a phone (390 px): they are one menu button at the end of the label's line. On a touch screen the button is a finger's size (44px each way); a tap opens the menu - Test the connection, Open its settings and Remove (the icon's tooltip), each with its icon and a finger's height - and a tap on Remove runs it and closes the menu without opening the row.",
      },
    },
  },
  render: () => <NarrowConnectionRow narrowActions='menu' />,
  play: async ({ canvasElement }) => {
    clearConnectionSpies();
    await withTouchScreen(async (touch) => {
      const row = await narrowEntityRow(canvasElement);
      await expectEntityActionsFolded(row);
      const [button] = rowActionsMenuButtons(row);
      if (touch.real) {
        await waitFor(() => {
          const box = button.getBoundingClientRect();
          expect(box.width).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
          expect(box.height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
        });
      }

      await touch.tap(button);
      await expectRowActionsMenuItems(['Test the connection', 'Open its settings', 'Remove']);
      if (touch.real) {
        await waitFor(() => {
          for (const item of openRowActionsMenuItems()) {
            expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
          }
        });
      }
      await touch.tap(openRowActionsMenuItems()[2]);
      await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(1));
      await expectRowActionsMenuClosed();
      expect(onTestConnection).not.toHaveBeenCalled();
      expect(onOpenSettings).not.toHaveBeenCalled();
      expect(onEntityRowClick).not.toHaveBeenCalled();

      if (touch.narrowed) {
        await waitFor(() =>
          expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth + 1)
        );
      }
    });
  },
};

const stackedEntityActions = (row: HTMLElement) =>
  Array.from(row.querySelectorAll<HTMLElement>('.reqore-entity-row-actions > .reqore-button'));

const expectEntityActionsStacked = async (canvasElement: HTMLElement) => {
  const row = await narrowEntityRow(canvasElement);
  expect(row.getAttribute('data-actions')).toBe('stack');
  expect(rowActionsMenuButtons(row)).toHaveLength(0);
  await expectControlsInside(row);
  // the row's container a phone's width or narrower: on a phone, or as narrow a container on any screen
  const atPhoneWidth = rowContainerIsPhoneWidth(row);
  await waitFor(() => {
    const column = row.querySelector('.reqore-entity-row-actions')!.getBoundingClientRect();
    const boxes = stackedEntityActions(row).map((button) => button.getBoundingClientRect());
    expect(boxes).toHaveLength(3);
    // one to a line
    boxes.slice(1).forEach((box, index) => {
      expect(box.top).toBeGreaterThanOrEqual(boxes[index].bottom - 0.5);
    });
    /* each the row's width at a phone's width, a finger's target; as wide as its label in a wider container. The
       last, Remove, destroys, and is one of the stack all the same: one group, one width. */
    boxes.forEach((box) => {
      if (atPhoneWidth) {
        expect(Math.abs(box.width - column.width)).toBeLessThan(1);
      } else {
        expect(box.width).toBeLessThan(column.width - 1);
      }
    });
  });
  // the icon-only Remove reads its tooltip as its label
  expect(row.querySelector('.reqore-entity-row-actions')?.textContent).toContain('Remove');
  return row;
};

/** The row's actions as a row of buttons under the label: none folded, none stretched, all inside the row. */
const expectEntityActionsInARow = async (canvasElement: HTMLElement) => {
  const row = await narrowEntityRow(canvasElement);
  expect(row.getAttribute('data-actions')).toBe('row');
  expect(rowActionsMenuButtons(row)).toHaveLength(0);
  await expectControlsInside(row);
  await waitFor(() => {
    const label = (row.querySelector('.reqore-entity-row-label') as HTMLElement).getBoundingClientRect();
    const column = row.querySelector('.reqore-entity-row-actions')!.getBoundingClientRect();
    const buttons = Array.from(row.querySelectorAll<HTMLElement>('.reqore-entity-row-actions > .reqore-button'));
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      const box = button.getBoundingClientRect();
      // under the label, each as wide as what it says
      expect(box.top).toBeGreaterThanOrEqual(label.bottom - 0.5);
      expect(box.width).toBeLessThan(column.width - 1);
    }
  });
  // the icon-only Remove is an icon, as at full width
  expect(row.querySelector('.reqore-entity-row-actions')?.textContent).not.toContain('Remove');
  return row;
};

export const NarrowContainerActionsRow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a connection row with three actions in a 320px container, with no `narrowActions` set: by default its actions move under the label as a row of buttons, each as wide as what it says (the Remove icon an icon), onto another line where they do not fit. None is folded into a menu, and none reaches past the row.",
      },
    },
  },
  render: () => <NarrowConnectionRow />,
  play: async ({ canvasElement }) => {
    await expectEntityActionsInARow(canvasElement);
  },
};

export const NarrowContainerActionsStack: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a row with three actions kept in sight (`narrowActions='stack'`) in a 320px container on a wide screen: they stack under the label, one to a line, each the row's width - a 320px container is a phone's width or narrower, where a control spans its row on any screen - Remove, which destroys, as wide as the others; the labels whole and the Remove icon labelled with its tooltip; none reaches past the row.",
      },
    },
  },
  render: () => <NarrowConnectionRow narrowActions='stack' />,
  play: async ({ canvasElement }) => {
    await expectEntityActionsStacked(canvasElement);
  },
};

/** An Export Ledger row whose actions stay in sight: Run, and More actions, which is a menu of its own. */
const StackedOrderRow = () => (
  <StoryRowBox width={320} caption='A 320px container: the actions stacked'>
    <ReqoreEntityRow
      label='Export Ledger'
      description='Last run 2h ago'
      fluid
      narrowActions='stack'
      actions={ORDER_ACTIONS}
    />
  </StoryRowBox>
);

/**
 * Run and the More actions menu, stacked: Run under the label, the row's width at a phone's width (as wide as its
 * label in a wider container); More actions, a menu with no words of its own, at the end of the label's line, its
 * icon alone.
 */
const expectStackedMenuAtTheLabelLineEnd = async (canvasElement: HTMLElement) => {
  await waitFor(() => {
    const row = canvasElement.querySelector('.reqore-entity-row') as HTMLElement;
    const actions = row.querySelector('.reqore-entity-row-actions') as HTMLElement;
    const [run, ...others] = Array.from(actions.children) as HTMLElement[];
    expect(run.textContent).toContain('Run');
    expect(others).toHaveLength(0);
    const column = actions.getBoundingClientRect().width;
    if (rowContainerIsPhoneWidth(row)) {
      expect(Math.abs(run.getBoundingClientRect().width - column)).toBeLessThan(1);
    } else {
      expect(run.getBoundingClientRect().width).toBeLessThan(column - 1);
    }
    const more = row.querySelector('.reqore-entity-row-actions-end .reqore-button') as HTMLElement;
    expect(more).toHaveAccessibleName('More actions');
    expect(more.textContent).not.toContain('More actions');
    // on the label's line, at the row's end, above Run
    const label = row.querySelector('.reqore-entity-row-label') as HTMLElement;
    expect(more.getBoundingClientRect().top).toBeLessThan(label.getBoundingClientRect().bottom);
    expect(more.getBoundingClientRect().bottom).toBeLessThanOrEqual(run.getBoundingClientRect().top + 0.5);
    expectLastGlyphOnTheContentEdge(row, more);
  });
};

export const NarrowStackedMenuStaysAtTheLabelLineEnd: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders an Export Ledger row whose actions stay in sight (`narrowActions='stack'`) in a 320px container: Run, and More actions, an icon-only action that opens a menu. Run is under the label, the row's width - a 320px container is a phone's width or narrower; More actions stays at the end of the label's line, its icon alone, named by its tooltip, so the row is not a line taller for a bar that only names a menu. Clicked, it opens Show in chat and Copy name. The same holds at a phone's width.",
      },
    },
  },
  render: () => <StackedOrderRow />,
  play: async ({ canvasElement }) => {
    await expectStackedMenuAtTheLabelLineEnd(canvasElement);
    await withViewport(390, 844, async (narrowed) => {
      if (narrowed) {
        await expectStackedMenuAtTheLabelLineEnd(canvasElement);
      }
    });
    await userEvent.click(
      canvasElement.querySelector('.reqore-entity-row-actions-end .reqore-button') as HTMLElement
    );
    await waitFor(() => expect(document.body).toHaveTextContent('Show in chat'));
  },
};

/** A nightly backup's actions, kept in sight: Run now and Pause, and a menu with no words of its own. */
const BACKUP_ACTIONS: IReqoreEntityRowProps['actions'] = [
  { label: 'Run now', icon: 'PlayLine', compact: true, size: 'small' },
  { label: 'Pause', icon: 'PauseLine', compact: true, size: 'small' },
  {
    icon: 'More2Line',
    tooltip: 'More actions',
    minimal: true,
    flat: true,
    compact: true,
    size: 'small',
    actions: [
      { label: 'Rename', icon: 'EditLine' },
      { label: 'Remove', icon: 'DeleteBinLine', intent: 'danger' },
    ],
  },
];

/** A nightly backup row whose actions stay in sight, with a badge and a description of a few lines. */
const BackupRow = () => (
  <StoryRowBox width={320} caption='A 320px container: the actions stacked'>
    <ReqoreEntityRow
      label='Nightly backup'
      badge={3}
      icon='Database2Line'
      description='Copies every customer table to cold storage each night, keeps thirty days of copies, and writes what changed to the audit log.'
      fluid
      narrowActions='stack'
      actions={BACKUP_ACTIONS}
    />
  </StoryRowBox>
);

/** How many lines an element's words take. */
const linesOf = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return new Set(Array.from(range.getClientRects()).map((line) => Math.round(line.top))).size;
};

/**
 * The menu at the end of the label's line takes room from that line alone: at the row's end, centred on the
 * label's line and above the first action, the label's words and badge ending before it, the description under
 * it running the row's full width, as wide as the stacked actions, and the label's line as tall as what it holds.
 */
const expectMenuLeavesTheDescriptionItsWidth = async (canvasElement: HTMLElement) => {
  await waitFor(() => {
    const row = canvasElement.querySelector('.reqore-entity-row') as HTMLElement;
    expect(row.getAttribute('data-line-end-menu')).toBe('true');
    const label = row.querySelector('.reqore-entity-row-label') as HTMLElement;
    const description = row.querySelector('.reqore-entity-row-description') as HTMLElement;
    const actions = row.querySelector('.reqore-entity-row-actions') as HTMLElement;
    const menu = row.querySelector<HTMLElement>('.reqore-entity-row-actions-end .reqore-button')!;
    const more = menu.getBoundingClientRect();
    const line = label.getBoundingClientRect();
    const words = description.getBoundingClientRect();
    const column = actions.getBoundingClientRect();
    const first = (actions.firstElementChild as HTMLElement).getBoundingClientRect();
    // centred on the label's line, at the row's end, above the first action
    expect(Math.abs((more.top + more.bottom) / 2 - (line.top + line.bottom) / 2)).toBeLessThanOrEqual(1);
    expectLastGlyphOnTheContentEdge(row, menu);
    expect(more.bottom).toBeLessThanOrEqual(first.top + 1);
    // the label's words and its badge end before it
    const labelEnd = Math.max(
      ...Array.from(label.children).map((child) => child.getBoundingClientRect().right)
    );
    expect(labelEnd).toBeLessThanOrEqual(more.left + 1);
    // the description runs the row's full width, on three lines or more
    expect(Math.abs(words.right - column.right)).toBeLessThanOrEqual(1);
    expect(linesOf(description)).toBeGreaterThanOrEqual(3);
    // the menu takes no height of the label's line: it is as tall as what the label holds
    const held = Math.max(...Array.from(label.children).map((child) => child.getBoundingClientRect().height));
    expect(Math.abs(line.height - held)).toBeLessThanOrEqual(0.5);
  });
};

export const NarrowStackedMenuLeavesTheDescriptionItsWidth: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a narrow row whose actions stay in sight (`narrowActions='stack'`) with a long description: the ⋯ sits at the end of the label's line only, centred on it, the label stops short of it, and the description runs the row's full width under it. The ⋯ takes no height of the label's line, which is as tall as the label and its badge. The same holds at a phone's width.",
      },
    },
  },
  render: () => <BackupRow />,
  play: async ({ canvasElement }) => {
    await expectMenuLeavesTheDescriptionItsWidth(canvasElement);
    await withViewport(390, 844, async (narrowed) => {
      if (narrowed) {
        await expectMenuLeavesTheDescriptionItsWidth(canvasElement);
      }
    });
  },
};

export const NarrowStackedMenuLeavesTheDescriptionItsWidthOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders the same row on a touch screen: the ⋯ keeps its drawn size at the end of the label's line and takes a finger's area around it, while the stacked actions under the description are a finger's height. A tap just outside the drawn ⋯ opens its menu.",
      },
    },
  },
  render: () => <BackupRow />,
  play: async ({ canvasElement }) => {
    await withTouchScreen(async (touch) => {
      await expectMenuLeavesTheDescriptionItsWidth(canvasElement);
      if (!touch.real) {
        return;
      }
      const button = canvasElement.querySelector(
        '.reqore-entity-row-actions-end .reqore-button'
      ) as HTMLElement;
      const more = button.getBoundingClientRect();
      // a finger that lands within 44px of the drawn button's middle, above, beside or under it, reaches it
      const reachDown = (TOUCH_TARGET_PX - more.height) / 2;
      const reachAcross = (TOUCH_TARGET_PX - more.width) / 2;
      expect(reachDown).toBeGreaterThan(2);
      const middle = { x: more.left + more.width / 2, y: more.top + more.height / 2 };
      for (const [x, y] of [
        [middle.x, more.top - reachDown + 1],
        [middle.x, more.bottom + reachDown - 1],
        [more.left - reachAcross + 1, middle.y],
      ]) {
        expect(button.contains(document.elementFromPoint(x, y))).toBe(true);
      }
      const stacked = canvasElement.querySelector(
        '.reqore-entity-row-actions .reqore-button'
      ) as HTMLElement;
      expect(stacked.getBoundingClientRect().height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
      await touch.tap({ x: middle.x, y: more.top - reachDown + 2 });
      await waitFor(() => expect(document.body).toHaveTextContent('Rename'));
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(document.body).not.toHaveTextContent('Rename'));
    });
  },
};

/* A row whose description runs to a few lines, in a container just wider than a phone: at the end of the row,
   its actions take a column of their own beside the words and leave the words a narrow one; under the words
   (`actionsPosition='below'`) the words keep the row's width. */

const ALERT_ROW_ACTIONS: IReqoreEntityRowProps['actions'] = [
  { label: 'Investigate', icon: 'SearchLine', size: 'small', onClick: onRun },
  { icon: 'PulseLine', tooltip: 'Test the connection', minimal: true, flat: true, size: 'small' },
  { icon: 'Settings3Line', tooltip: 'Open its settings', minimal: true, flat: true, size: 'small' },
  {
    icon: 'More2Line',
    tooltip: 'More actions',
    minimal: true,
    flat: true,
    size: 'small',
    actions: [
      { label: 'Show in chat', icon: 'Chat1Line', onClick: onShowInChat },
      { label: 'Copy name', icon: 'FileCopyLine' },
    ],
  },
];

/** Whether a button is drawn with no edge and no fill one can see. */
const hasNoEdge = (button: HTMLElement): boolean => {
  const { borderTopWidth, backgroundColor } = getComputedStyle(button);
  const alpha = Number(backgroundColor.match(/^rgba\(.*, ([\d.]+)\)$/)?.[1] ?? 1);
  return parseFloat(borderTopWidth) === 0 && alpha <= 0.2;
};

/** The top edge of the label's line, the icon tile and each action with an edge are one line, and it is in the row. */
const expectOneTopEdge = (row: HTMLElement) => {
  const top = (selector: string) => row.querySelector(selector)!.getBoundingClientRect().top;
  const says = row.textContent;
  const label = top('.reqore-entity-row-label');
  const buttons = Array.from(row.querySelectorAll<HTMLElement>('.reqore-entity-row-actions .reqore-button'));
  const [seen, unseen] = [false, true].map((edgeless) =>
    buttons.filter((button) => hasNoEdge(button) === edgeless)
  );
  expect(seen.length).toBeGreaterThan(0);

  const tile = row.querySelector('.reqore-entity-row-icon-tile')?.getBoundingClientRect();
  if (tile) {
    expect(Math.abs(tile.top - label), `${says}: the tile starts with the label`).toBeLessThanOrEqual(1);
  }
  for (const button of seen) {
    expect(
      Math.abs(button.getBoundingClientRect().top - label),
      `${says}: the button starts with the label`
    ).toBeLessThanOrEqual(1);
  }
  const tallest = seen
    .map((button) => button.getBoundingClientRect())
    .reduce((a, b) => (b.height > a.height ? b : a));
  for (const button of unseen) {
    const box = button.getBoundingClientRect();
    expect(
      Math.abs(box.top + box.height / 2 - (tallest.top + tallest.height / 2)),
      `${says}: an action with no edge is centred on the button`
    ).toBeLessThanOrEqual(1);
  }
};

/** What the last icon at the end of a row draws, in the page's px. */
const lastGlyphOf = (
  row: HTMLElement,
  button = Array.from(
    row.querySelectorAll<HTMLElement>(
      '.reqore-entity-row-actions-end .reqore-button, .reqore-entity-row-actions .reqore-button'
    )
  ).pop()!
): { glyph: DOMRect; button: DOMRect } => {
  const shapes = Array.from(button.querySelectorAll('svg path')).map((shape) => shape.getBoundingClientRect());
  return {
    glyph: shapes.reduce((a, b) => (b.right > a.right ? b : a)),
    button: button.getBoundingClientRect(),
  };
};

/** The last icon ends on the edge of the row's content; its box, and a finger's area around it, stay in the row. */
const expectLastGlyphOnTheContentEdge = (row: HTMLElement, last?: HTMLElement) => {
  const drawn = row.getBoundingClientRect();
  const { glyph, button } = lastGlyphOf(row, last);
  const style = getComputedStyle(row);
  const contentEnd = drawn.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
  const says = `${row.textContent} (${Math.round(drawn.height)}px)`;
  expect(Math.abs(glyph.right - contentEnd), `${says}: the icon ends on the content edge`).toBeLessThanOrEqual(1);
  expect(button.right - drawn.right, `${says}: the box stays in the row`).toBeLessThanOrEqual(0.5);

  const middle = button.top + button.height / 2;
  const past = document.elementFromPoint(drawn.right + 1.5, middle);
  expect(!!past?.closest('.reqore-button'), `${says}: a finger's area stays in the row`).toBe(false);
};

const AlertRow = ({ actionsPosition }: Pick<IReqoreEntityRowProps, 'actionsPosition'>) => (
  <ReqoreEntityRow
    label='orders-db · PostgreSQL'
    description='The host name in the address could not be found. Check the address in the settings for a typo. Used by Order sync and Nightly stock count.'
    metadata='5 minutes ago · 40 times since 3 hours ago'
    icon='Database2Line'
    size='small'
    verticalAlign='start'
    fluid
    actionsPosition={actionsPosition}
    narrowActions='stack'
    actions={ALERT_ROW_ACTIONS}
  />
);

export const ActionsUnderTheWordsOfAWideRow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders the same row - a description of three sentences and four actions (Investigate, two icon-only actions and a More actions menu) - twice in 520px containers, wider than a phone's. At the end of the row (the default) the actions take a column beside the words, which wrap in a narrow column; Investigate starts on the top edge of the label and the icon tile, and the icons with no edge are centred on it; with `actionsPosition='below'` the actions are a row of buttons under the words, which keep the row's width.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <StoryRowBox className='end-row-box' width={520} caption='Actions at the end of the row (default)'>
        <AlertRow />
      </StoryRowBox>
      <StoryRowBox className='below-row-box' width={520} caption="actionsPosition='below'">
        <AlertRow actionsPosition='below' />
      </StoryRowBox>
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const rowIn = (box: string) =>
      canvasElement.querySelector(`.${box} .reqore-entity-row`) as HTMLElement | null;
    await waitFor(() => {
      expect(rowIn('below-row-box')?.getAttribute('data-actions-position')).toBe('below');
      expect(rowIn('end-row-box')?.hasAttribute('data-actions-position')).toBe(false);
    });
    const below = rowIn('below-row-box')!;
    const body = (below.querySelector('.reqore-entity-row-body') as HTMLElement).getBoundingClientRect();
    const actions = (below.querySelector('.reqore-entity-row-actions') as HTMLElement).getBoundingClientRect();
    // under the words, from their left edge, on one line
    expect(actions.top).toBeGreaterThanOrEqual(body.bottom - 0.5);
    expect(Math.abs(actions.left - body.left)).toBeLessThan(1);
    // the words keep the row's width: wider than beside the actions at the end of the row
    const endBody = (
      rowIn('end-row-box')!.querySelector('.reqore-entity-row-body') as HTMLElement
    ).getBoundingClientRect();
    expect(body.width).toBeGreaterThan(endBody.width + 100);
    expectRowsFillTheirBoxes(canvasElement, '.reqore-entity-row');
    // beside the words, the button starts where the label and the icon tile do
    await waitFor(() => expectOneTopEdge(rowIn('end-row-box')!));
  },
};

export const NarrowContainerActionsStackOnTouch: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "The same stacked row on a phone with a finger (390 px): the three actions are one group of one width, the row's, Remove too; on a touch screen each is a finger's height (44px), and a tap on Open its settings runs it without opening the row.",
      },
    },
  },
  render: () => <NarrowConnectionRow narrowActions='stack' />,
  play: async ({ canvasElement }) => {
    clearConnectionSpies();
    await withTouchScreen(async (touch) => {
      const row = await expectEntityActionsStacked(canvasElement);
      if (touch.real) {
        await waitFor(() => {
          for (const button of stackedEntityActions(row)) {
            expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
          }
        });
      }
      await touch.tap(stackedEntityActions(row)[1]);
      await waitFor(() => expect(onOpenSettings).toHaveBeenCalledTimes(1));
      expect(onEntityRowClick).not.toHaveBeenCalled();
    });
  },
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders entity rows on the default and on the themed surface: with `theme.panel` set their edge is the panel hairline.',
      },
    },
  },
  render: () => (
    <ThemedSurfaceComparison>
      <ReqoreEntityRow
        label='Process Incoming Order'
        description='Routes incoming orders into the warehouse pipeline'
        metadata='Last run: success · just now'
        icon='PlayCircleLine'
        actions={[{ label: 'Run', icon: 'PlayLine' }]}
      />
    </ThemedSurfaceComparison>
  ),
};

const onDeleteChat = fn();

export const ADestructiveActionKeepsItsSizeOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders three chat rows in a 320px card on a phone (390 px): one whose only action is Delete chat (a bin with that tooltip, intent danger), one whose Delete chat is a red icon on a quiet button (marked `destructive`, no intent), and one whose only action is Open. Each Delete stays at the end of its row's label line, its bin alone at a finger's size, named Delete chat - the row is about the conversation. The Open still goes under the label and spans the row, the easiest target for a finger. Spanning, the bin had been written out as a red Delete chat bar under every row, a third of the row a destructive target under a thumb.",
      },
    },
  },
  render: () => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <ReqoreControlGroup vertical fluid>
        <ReqoreEntityRow
          className='chat-row-delete'
          label='Payment holds for over-limit payers'
          description='Yesterday · 12 messages'
          fluid
          onClick={onEntityRowClick}
          actions={[
            { icon: 'DeleteBinLine', tooltip: 'Delete chat', intent: 'danger', onClick: onDeleteChat },
          ]}
        />
        <ReqoreEntityRow
          className='chat-row-quiet-delete'
          label='Release timing for the EU payers'
          description='2 days ago · 7 messages'
          fluid
          onClick={onEntityRowClick}
          actions={[
            // a red icon on a quiet button, destructive by its marker, not its intent
            {
              icon: 'DeleteBinLine',
              tooltip: 'Delete chat',
              flat: true,
              transparent: true,
              iconColor: 'danger',
              destructive: true,
              onClick: onDeleteChat,
            },
          ]}
        />
        <ReqoreEntityRow
          className='chat-row-open'
          label='Inventory sync retries'
          description='2 days ago · 4 messages'
          fluid
          actions={[{ label: 'Open', icon: 'ArrowRightLine' }]}
        />
      </ReqoreControlGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    onDeleteChat.mockClear();
    onEntityRowClick.mockClear();
    await withTouchScreen(async (touch) => {
      const deleteRow = await waitFor(() => {
        const row = canvasElement.querySelector<HTMLElement>('.chat-row-delete[data-narrow="true"]');
        expect(row).toBeTruthy();
        return row!;
      });
      // at the end of the label's line, the bin alone, named by what it does
      expect(deleteRow.getAttribute('data-actions')).toBe('end');
      const bin = deleteRow.querySelector<HTMLElement>('.reqore-entity-row-actions .reqore-button')!;
      expect(bin.getAttribute('aria-label')).toBe('Delete chat');
      expect(bin.textContent?.trim()).toBe('');
      const rowWidth = deleteRow.getBoundingClientRect().width;
      expect(bin.getBoundingClientRect().width).toBeLessThan(rowWidth / 3);

      // a quiet row's delete, a red icon with no danger intent, is destructive by its marker and stays put too
      const quietRow = canvasElement.querySelector<HTMLElement>('.chat-row-quiet-delete')!;
      expect(quietRow.getAttribute('data-actions')).toBe('end');
      const quietBin = quietRow.querySelector<HTMLElement>('.reqore-entity-row-actions .reqore-button')!;
      expect(quietBin.getAttribute('aria-label')).toBe('Delete chat');
      expect(quietBin.hasAttribute('destructive')).toBe(false);
      expect(quietBin.getBoundingClientRect().width).toBeLessThan(quietRow.getBoundingClientRect().width / 3);

      // the other row's lone action still spans the row
      const openRow = canvasElement.querySelector<HTMLElement>('.chat-row-open')!;
      expect(openRow.getAttribute('data-actions')).toBe('row');
      await expectLoneActionSpansTheRow(openRow, 'entity');

      await touch.tap(bin);
      await waitFor(() => expect(onDeleteChat).toHaveBeenCalledTimes(1));
      expect(onEntityRowClick).not.toHaveBeenCalled();
    });
  },
};

export const AMembersListWithAvatars: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A list of a team\'s members, each row led by an avatar (`avatar`) in place of the icon tile: a member with a picture shows it in a circle, one without shows the person icon in a filled circle, and one asked for initials shows them. The avatar is named by the row\'s label and takes the row\'s size. A picture used to sit in a rounded icon tile, and a member without one was a bare icon.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical style={{ width: 480 }}>
      <ReqoreEntityRow
        label='Ada Lovelace'
        description='Owner'
        avatar={{ image: STORY_PORTRAIT }}
        actions={[{ icon: 'MoreLine', tooltip: 'Member actions' }]}
      />
      <ReqoreEntityRow label='Grace Hopper' description='Reviewer' avatar={{}} />
      <ReqoreEntityRow label='Alan Turing' description='Invited' avatar={{ initials: true }} />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const rows = Array.from(canvasElement.querySelectorAll<HTMLElement>('.reqore-entity-row'));
    await expect(rows.length).toBe(3);
    for (const row of rows) {
      const avatar = row.querySelector<HTMLElement>('.reqore-entity-row-avatar');
      await expect(avatar, 'each row is led by an avatar').toBeTruthy();
      await expect(row.querySelector('.reqore-entity-row-icon-tile'), 'not an icon tile').toBeNull();
      await expect(Math.round(avatar!.getBoundingClientRect().width), "at the row's size").toBe(32);
    }
    await expect(rows[0].querySelector('.reqore-avatar-image')).toBeTruthy();
    await expect(rows[1].querySelector('.reqore-avatar-icon')).toBeTruthy();
    await expect(rows[2].querySelector('.reqore-avatar-initials')?.textContent).toBe('AT');
    await expect(rows[2].querySelector('.reqore-entity-row-avatar')).toHaveAttribute('aria-label', 'Alan Turing');
  },
};

/** The mark and the actions on the label's line, however long the description runs. */
export const AlignedToTheFirstLine: Story = {
  parameters: {
    docs: {
      description: {
        story: `A row whose description runs to several lines, with \`verticalAlign='start'\`: the icon tile and the bordered actions start on the top edge of the label's line, not halfway down the text.`,
      },
    },
  },
  args: {
    verticalAlign: 'start',
    label: 'Process Incoming Order',
    description:
      'Routes incoming Shopify orders into the warehouse pipeline. It checks each order against the stock levels, reserves the items, and hands the shipment to the carrier with the address and the parcel sizes it worked out, so the warehouse only has to pack it.',
    icon: 'PlayCircleLine',
    actions: [
      { icon: 'MailCheckLine', tooltip: 'Mark read' },
      { icon: 'DeleteBin7Line', tooltip: 'Remove' },
    ],
    style: { maxWidth: 520 },
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expectOneTopEdge(canvasElement.querySelector<HTMLElement>('.reqore-entity-row')!));
  },
};

/** A row with a problem: the action that fixes it first, on its own; Edit and Test after it, joined. */
const GROUPED_ACTIONS: IReqoreEntityRowProps['actions'] = [
  { icon: 'ShareBoxLine', label: 'Authorize', intent: 'info' },
  {
    group: [
      { icon: 'Edit2Line', label: 'Edit' },
      { icon: 'SignalTowerLine', label: 'Test' },
    ],
  },
];

/** Authorize on its own, then Edit and Test as one group: touching, one outline. */
const expectGroupedActions = async (canvasElement: HTMLElement) => {
  await waitFor(() => {
    const group = canvasElement.querySelector('.reqore-entity-row-action-group') as HTMLElement;
    expect(group).not.toBeNull();
    const [edit, test] = Array.from(group.querySelectorAll('.reqore-button')) as HTMLElement[];
    expect([buttonSays(edit), buttonSays(test)]).toEqual(['Edit', 'Test']);
    // joined: no gap between the two
    expect(Math.abs(test.getBoundingClientRect().left - edit.getBoundingClientRect().right)).toBeLessThan(2);
    const authorize = canvasElement.querySelector('.reqore-entity-row-actions .reqore-button') as HTMLElement;
    expect(buttonSays(authorize)).toBe('Authorize');
    expect(group.contains(authorize)).toBe(false);
  });
};

export const AGroupOfActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a row with an action that stands on its own and a group action (`group`, as a panel’s): Authorize first, then Edit and Test joined, touching, with one outline, so the two read as one set and Authorize stands out from them.',
      },
    },
  },
  args: {
    label: 'Team calendar',
    description: 'Needs authorization',
    icon: 'CalendarLine',
    actions: GROUPED_ACTIONS,
    style: { maxWidth: 640 },
  },
  play: async ({ canvasElement }) => {
    await expectGroupedActions(canvasElement);
  },
};

export const AGroupOfActionsInANarrowContainer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same row in a 320px container: the actions move under the label as a row of buttons, Authorize on its own and Edit and Test still joined. With `narrowActions` set to `stack` or `menu`, a group’s actions are listed one by one instead.',
      },
    },
  },
  render: () => (
    <StoryRowBox width={320} caption='A 320px container: the group stays joined'>
      <ReqoreEntityRow
        label='Team calendar'
        description='Needs authorization'
        icon='CalendarLine'
        fluid
        actions={GROUPED_ACTIONS}
      />
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await expectGroupedActions(canvasElement);
  },
};

/** A stacked row whose one action is a ⋯ at the end of its label's line, then the same row with none. */
const LINE_END_MENU_ROW: IReqoreEntityRowProps = {
  label: 'Nightly backup',
  icon: 'Database2Line',
  description: 'Copies every customer table to cold storage.',
  fluid: true,
  narrowActions: 'stack',
};

const LineEndMenuRows = () => (
  <StoryRowBox width={360} caption='A 360px container: the row with its ⋯, then the same row with none'>
    <ReqoreControlGroup vertical gapSize='big' fluid>
      <ReqoreEntityRow
        {...LINE_END_MENU_ROW}
        actions={[
          {
            icon: 'More2Line',
            tooltip: 'More actions',
            minimal: true,
            flat: true,
            size: 'small',
            actions: [{ label: 'Run now' }, { label: 'Show history' }],
          },
        ]}
      />
      <ReqoreEntityRow {...LINE_END_MENU_ROW} />
    </ReqoreControlGroup>
  </StoryRowBox>
);

/** The ⋯ takes no height: the row is as tall as the same row with no actions, its label's line as its words. */
const expectLineEndMenuTakesNoHeight = async (canvasElement: HTMLElement) => {
  await waitFor(() => {
    const [withMenu, without] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.reqore-entity-row')
    );
    expect(withMenu.getAttribute('data-line-end-menu')).toBe('true');
    expect(without.hasAttribute('data-line-end-menu')).toBe(false);
    expect(
      Math.abs(withMenu.getBoundingClientRect().height - without.getBoundingClientRect().height)
    ).toBeLessThan(0.5);

    const label = withMenu.querySelector<HTMLElement>('.reqore-entity-row-label')!;
    const line = label.getBoundingClientRect();
    const words = label.firstElementChild!.getBoundingClientRect();
    expect(Math.abs(line.height - words.height)).toBeLessThan(0.5);

    // drawn at its own size, taller than the line, centred on it
    const more = withMenu
      .querySelector<HTMLElement>('.reqore-entity-row-actions-end .reqore-button')!
      .getBoundingClientRect();
    expect(more.height).toBeGreaterThan(line.height);
    expect(Math.abs((more.top + more.bottom) / 2 - (line.top + line.bottom) / 2)).toBeLessThanOrEqual(1);
    expectLastGlyphOnTheContentEdge(withMenu);
  });
};

export const ALineEndMenuTakesNoHeightOfItsOwn: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders, in a 360px container, a stacked row (`narrowActions='stack'`) whose one action is a ⋯ at the end of its label's line, over the same row with no actions. The ⋯ is centred on the label's line and takes no height of its own: the label's line is as tall as its words, and the two rows are the same height. Its dots end on the row's content edge, as far from it as the words start from the other.",
      },
    },
  },
  render: () => <LineEndMenuRows />,
  play: async ({ canvasElement }) => {
    await expectLineEndMenuTakesNoHeight(canvasElement);
  },
};

export const ALineEndMenuTakesNoHeightOfItsOwnOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders the same two rows on a touch screen (390px): the ⋯ keeps its drawn size and takes a finger's area around it, and still takes no height of the label's line, so the row with it is as tall as the row with none. Its dots end on the row's content edge, and the finger's area stays in the row.",
      },
    },
  },
  render: () => <LineEndMenuRows />,
  play: async ({ canvasElement }) => {
    await withTouchScreen(async () => {
      await expectLineEndMenuTakesNoHeight(canvasElement);
    });
  },
};

export const AStatusDotKeepsItsGlow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three rows whose status is a colored dot with a soft glow, then words: under the label, under a label whose status is too long for the row, and in the label itself. Each glow is round on every side, and the long status ends in an ellipsis.',
      },
    },
  },
  render: () => (
    <div className='glow-list' style={{ width: 340, maxWidth: '100%', overflowX: 'auto' }}>
      <ReqoreControlGroup vertical fluid gapSize='small'>
        <ReqoreEntityRow
          fluid
          wrap={false}
          label='Order 982144'
          metadata={<span><GlowingDot intent='danger' />Failed</span>}
          metadataEffect={{ opacity: 1 }}
        />
        <ReqoreEntityRow
          fluid
          wrap={false}
          label='Order 982145'
          metadata={
            <span className='glow-long'>
              <GlowingDot intent='warning' />
              Waiting for the supplier to answer the second request
            </span>
          }
          metadataEffect={{ opacity: 1 }}
        />
        <ReqoreEntityRow
          fluid
          wrap={false}
          label={<span><GlowingDot intent='success' />Order 982146</span>}
          description='Paid in full'
        />
      </ReqoreControlGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectGlowsWhole(canvasElement, '.reqore-entity-row');
  },
};

export const ATextTagStartsOnTheTitlesEdge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders two small rows in 14px text, each with an icon, a title and a status under it. The status is a text tag, a plain word in one row and with a dot in the other, and starts on the edge its title starts on. The icon is centered on the first line of the title.',
      },
    },
  },
  render: () => (
    <div style={{ width: 340, maxWidth: '100%', fontSize: 14 }}>
      <ReqoreControlGroup vertical fluid gapSize='small'>
        <ReqoreEntityRow
          fluid
          className='text-tag-row'
          verticalAlign='start'
          size='small'
          icon='TruckLine'
          iconHasBackground={false}
          label='Order dispatch'
          metadata={<ReqoreTag size='small' appearance='text' intent='success' label='Running' />}
          metadataEffect={{ opacity: 1 }}
        />
        <ReqoreEntityRow
          fluid
          className='text-tag-row'
          verticalAlign='start'
          size='small'
          icon='InboxLine'
          iconHasBackground={false}
          label='Order returns'
          metadata={
            <ReqoreTag
              size='small'
              appearance='text'
              intent='danger'
              label='Stopped'
              leftIconProps={{ icon: 'CircleFill', size: '8px' }}
            />
          }
          metadataEffect={{ opacity: 1 }}
        />
      </ReqoreControlGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const rows = await waitFor(() => {
      const found = Array.from(canvasElement.querySelectorAll<HTMLElement>('.text-tag-row'));
      expect(found).toHaveLength(2);
      return found;
    });

    for (const row of rows) {
      const words = document.createRange();
      words.selectNodeContents(row.querySelector('.reqore-entity-row-label span')!);
      const title = words.getBoundingClientRect();
      const tag = row.querySelector<HTMLElement>('.reqore-tag')!;
      const first = tag.querySelector('svg') ?? tag.querySelector('.reqore-tag-content') ?? tag;
      const drawn = document.createRange();
      drawn.selectNodeContents(first);
      const starts = first.tagName === 'svg' ? first.getBoundingClientRect() : drawn.getBoundingClientRect();
      expect(Math.abs(starts.left - title.left), 'one edge').toBeLessThanOrEqual(1);

      const icon = row.querySelector('.reqore-entity-row-icon svg')!.getBoundingClientRect();
      expect(
        Math.abs(icon.top + icon.height / 2 - (title.top + title.height / 2)),
        'the icon is on the line of the title'
      ).toBeLessThanOrEqual(1);
    }
  },
};

/** Rows whose actions sit on the first line of the label, in a box of each width. */
const FIRST_LINE_WORDS: Pick<IReqoreEntityRowProps, 'label' | 'description' | 'metadata'> = {
  label: 'Nightly backup',
  description: 'Copies every customer table to cold storage.',
  metadata: 'Last run 3 hours ago',
};
const FIRST_LINE_ACTION = { icon: 'PlayLine' as const, tooltip: 'Run now', minimal: true, flat: true };
const FIRST_LINE_ACTIONS = [
  FIRST_LINE_ACTION,
  { icon: 'Edit2Line' as const, tooltip: 'Edit', minimal: true, flat: true },
];

const FirstLineRows = ({ width, size }: { width: number; size: TSizes }) => {
  const row: Partial<IReqoreEntityRowProps> = {
    size,
    fluid: true,
    verticalAlign: 'start',
    narrowActions: 'menu',
    className: 'first-line-row',
  };
  const boxed = { ...row, icon: 'Database2Line' as const };

  return (
    <StoryRowBox width={width} caption={`${size}, a ${width}px container`}>
      <ReqoreControlGroup vertical fluid gapSize='big'>
        <div className='clipping-box' style={{ overflow: 'hidden' }}>
          <ReqoreEntityRow
            {...boxed}
            {...FIRST_LINE_WORDS}
            transparent
            padded={false}
            actions={FIRST_LINE_ACTIONS}
          />
          <ReqoreEntityRow
            {...boxed}
            {...FIRST_LINE_WORDS}
            transparent
            padded={false}
            actions={FIRST_LINE_ACTIONS}
          />
        </div>
        <ReqoreEntityRow {...boxed} {...FIRST_LINE_WORDS} actions={FIRST_LINE_ACTIONS} />
        <ReqoreEntityRow
          {...boxed}
          {...FIRST_LINE_WORDS}
          badge={12}
          actions={[
            { ...FIRST_LINE_ACTION, size: 'tiny' },
            { ...FIRST_LINE_ACTION, size: 'big' },
          ]}
        />
        <ReqoreEntityRow
          {...row}
          label='One line'
          padded={false}
          className='first-line-row one-line-row'
          actions={FIRST_LINE_ACTIONS}
        />
        <ReqoreEntityRow
          {...boxed}
          {...FIRST_LINE_WORDS}
          label={
            <span>
              <GlowingDot intent='success' />A label of its own
            </span>
          }
          actions={FIRST_LINE_ACTIONS}
        />
      </ReqoreControlGroup>
    </StoryRowBox>
  );
};

/** The first line of the words in an element, as it is drawn. */
const firstLineOf = (element: Element): DOMRect => {
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let text = texts.nextNode();
  while (text && !text.textContent?.trim()) {
    text = texts.nextNode();
  }
  const range = document.createRange();
  range.selectNodeContents(text!);
  return range.getClientRects()[0];
};

/** Every action is centred on the first line of its row's label, and a row of one line is no taller than its button. */
const expectActionsOnTheFirstLine = async (canvasElement: HTMLElement, count: number) => {
  await waitFor(() => {
    const rows = Array.from(canvasElement.querySelectorAll<HTMLElement>('.first-line-row'));
    expect(rows).toHaveLength(count);

    for (const row of rows) {
      const line = firstLineOf(row.querySelector('.reqore-entity-row-label')!);
      const middle = line.top + line.height / 2;
      const buttons = Array.from(
        row.querySelectorAll<HTMLElement>('.reqore-entity-row-actions .reqore-button')
      );
      expect(buttons.length).toBeGreaterThan(0);

      const icon = row.querySelector('.reqore-entity-row-icon svg')?.getBoundingClientRect();
      if (icon) {
        expect(
          Math.abs(icon.top + icon.height / 2 - middle),
          `${row.textContent}: the icon is on the line of the label`
        ).toBeLessThanOrEqual(1);
      }

      for (const button of buttons) {
        const box = button.getBoundingClientRect();
        expect(
          Math.abs(box.top + box.height / 2 - middle),
          `${row.textContent}: the action is on the line of the label`
        ).toBeLessThanOrEqual(1);

        const drawn = row.getBoundingClientRect();
        expect(drawn.top - box.top, 'the button stays in the row').toBeLessThanOrEqual(0.5);
        expect(box.bottom - drawn.bottom, 'the button stays in the row').toBeLessThanOrEqual(0.5);

        if (row.classList.contains('one-line-row')) {
          expect(Math.abs(drawn.height - box.height), 'as tall as its button').toBeLessThanOrEqual(1);
        }
      }
    }
  });
};

export const ActionsAreCenteredOnTheFirstLine: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders rows with `verticalAlign='start'` whose actions are icons with no edge, small and normal, in a wide and in a narrow container: with a description, with a badge and actions of two sizes, with no padding in a box that clips, of one line, and with a label that is a node of its own. The middle of every action, and of an icon with no tile, is on the middle of the label's first line, no action reaches past its row, and a row of one line is as tall as its button.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup wrap gapSize='huge' verticalAlign='flex-start'>
      {[560, 340].flatMap((width) =>
        (['small', 'normal'] as const).map((size) => (
          <FirstLineRows key={`${width}-${size}`} width={width} size={size} />
        ))
      )}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await expectActionsOnTheFirstLine(canvasElement, 24);
  },
};

export const ActionsAreCenteredOnTheFirstLineOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders the same rows, small and normal, on a touch screen (390px), their actions folded into a menu button a finger's height: the button is centered on the label's first line, and a row of one line is as tall as the button.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      <FirstLineRows width={340} size='small' />
      <FirstLineRows width={340} size='normal' />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await withTouchScreen(async () => {
      await expectActionsOnTheFirstLine(canvasElement, 12);
    });
  },
};

const ROW_SIZES = ['small', 'normal', 'big'] as const;
const EDGED_ACTIONS: IReqoreEntityRowProps['actions'] = [
  { label: 'Run', icon: 'PlayLine' },
  { icon: 'Edit2Line', tooltip: 'Edit', minimal: true, flat: true },
  { icon: 'More2Line', tooltip: 'More actions', minimal: true, flat: true },
];

export const AButtonStartsWhereTheWordsDo: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders rows with `verticalAlign='start'` and a bordered Run beside two icons with no edge, small, normal and big: with a tile, with no padding, with an icon of no tile, and with a label alone. Run starts on the top edge of the label's line and of the tile, the icons are centred on it, and a label lower than Run is centred on it, with the same space above and below.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup wrap gapSize='huge' verticalAlign='flex-start'>
      {ROW_SIZES.map((size) => (
        <StoryRowBox key={size} width={560} caption={size}>
          <ReqoreControlGroup vertical fluid gapSize='big'>
            {[
              {},
              { padded: false, transparent: true, iconHasBackground: true },
              { iconHasBackground: false },
            ].map((props, index) => (
              <ReqoreEntityRow
                key={index}
                className='words-row'
                size={size}
                verticalAlign='start'
                icon='Database2Line'
                actions={EDGED_ACTIONS}
                {...FIRST_LINE_WORDS}
                {...props}
              />
            ))}
            {[{}, { iconHasBackground: false }].map((props, index) => (
              <ReqoreEntityRow
                key={index}
                className='low-row'
                size={size}
                verticalAlign='start'
                icon='Database2Line'
                label='A label alone'
                actions={EDGED_ACTIONS}
                {...props}
              />
            ))}
          </ReqoreControlGroup>
        </StoryRowBox>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const words = Array.from(canvasElement.querySelectorAll<HTMLElement>('.words-row'));
      expect(words).toHaveLength(9);
      words.forEach(expectOneTopEdge);

      const low = Array.from(canvasElement.querySelectorAll<HTMLElement>('.low-row'));
      expect(low).toHaveLength(6);
      for (const row of low) {
        const drawn = row.getBoundingClientRect();
        const middle = drawn.top + drawn.height / 2;
        const parts = row.querySelectorAll(
          '.reqore-entity-row-label, .reqore-entity-row-mark, .reqore-entity-row-actions .reqore-button'
        );
        expect(parts).toHaveLength(5);
        for (const part of Array.from(parts)) {
          const box = part.getBoundingClientRect();
          expect(
            Math.abs(box.top + box.height / 2 - middle),
            `${part.className}: as much space above as below`
          ).toBeLessThanOrEqual(1);
        }
      }
    });
  },
};

export const AButtonLowerThanItsNeighbourStartsWithIt: Story = {
  parameters: {
    // the play is the check: `AButtonStartsWhereTheWordsDo` pictures the look
    qlip: { skip: true },
    docs: {
      description: {
        story:
          "Renders small, normal and big rows with `verticalAlign='start'` and a tiny bordered button before a bordered button of the row's size. Both start on the top edge of the label's line and of the icon tile.",
      },
    },
  },
  render: () => (
    <StoryRowBox width={560} caption='A 560px container'>
      <ReqoreControlGroup vertical fluid gapSize='big'>
        {ROW_SIZES.map((size) => (
          <ReqoreEntityRow
            key={size}
            className='words-row'
            size={size}
            verticalAlign='start'
            icon='Database2Line'
            actions={[{ label: 'Log', size: 'tiny' }, ...EDGED_ACTIONS!]}
            {...FIRST_LINE_WORDS}
          />
        ))}
      </ReqoreControlGroup>
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const rows = Array.from(canvasElement.querySelectorAll<HTMLElement>('.words-row'));
      expect(rows).toHaveLength(3);
      for (const row of rows) {
        expectOneTopEdge(row);
        const [low, tall] = Array.from(row.querySelectorAll('.reqore-entity-row-actions .reqore-button'));
        expect(low.getBoundingClientRect().height).toBeLessThan(tall.getBoundingClientRect().height);
      }
    });
  },
};

const LINE_END_SIZES = ['micro', 'tiny', 'small', 'normal', 'big', 'huge', 'massive'] as const;

/** A row of every size that ends in a menu's dots, with no edge. */
const LineEndRows = ({ narrowActions }: Pick<IReqoreEntityRowProps, 'narrowActions'>) => (
  <ReqoreControlGroup vertical fluid gapSize='big'>
    {LINE_END_SIZES.map((size) => (
      <ReqoreEntityRow
        key={`${size}-menu`}
        className='glyph-row'
        size={size}
        narrowActions={narrowActions}
        label={`Backup, ${size}`}
        icon='Database2Line'
        actions={[
          {
            icon: 'More2Line',
            tooltip: 'More actions',
            minimal: true,
            flat: true,
            actions: [{ label: 'Run now' }],
          },
        ]}
      />
    ))}
  </ReqoreControlGroup>
);

export const TheLastIconEndsOnTheContentEdge: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders wide rows of every size that end in a ⋮ menu with no edge, then rows that end in a bin with no edge, and one that ends in a bordered button. The dots and the bin end on the edge of the row's content, as far from the row's edge as the icon tile on the other side, their unseen boxes reaching into the padding; the bordered button has its own edge there.",
      },
    },
  },
  render: () => (
    <StoryRowBox width={560} caption='A 560px container'>
      <ReqoreControlGroup vertical fluid gapSize='big'>
        <LineEndRows />
        {ROW_SIZES.map((size) => (
          <ReqoreEntityRow
            key={size}
            className='glyph-row'
            size={size}
            label={`Report, ${size}`}
            icon='FileList2Line'
            actions={[
              { label: 'Open' },
              { icon: 'DeleteBin7Line', tooltip: 'Remove', minimal: true, flat: true },
            ]}
          />
        ))}
        <ReqoreEntityRow
          className='edge-row'
          label='A bordered action'
          icon='FileList2Line'
          actions={[{ icon: 'DeleteBin7Line', tooltip: 'Remove' }]}
        />
      </ReqoreControlGroup>
    </StoryRowBox>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const rows = Array.from(canvasElement.querySelectorAll<HTMLElement>('.glyph-row'));
      expect(rows).toHaveLength(10);
      rows.forEach((row) => expectLastGlyphOnTheContentEdge(row));

      const row = canvasElement.querySelector<HTMLElement>('.edge-row')!;
      const end = row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight);
      expect(Math.abs(lastGlyphOf(row).button.right - end)).toBeLessThanOrEqual(1);
    });
  },
};

export const TheLastIconEndsOnTheContentEdgeOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders rows of every size on a touch screen (390px) that end in a ⋮ at the end of the label's line, then two whose actions are folded into a menu button a finger's size. The dots end on the edge of the row's content, and the finger's area around them stays in the row.",
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical fluid gapSize='big'>
      <LineEndRows narrowActions='stack' />
      {(['small', 'normal'] as const).map((size) => (
        <ReqoreEntityRow
          key={size}
          className='glyph-row'
          size={size}
          label={`Folded, ${size}`}
          icon='Database2Line'
          narrowActions='menu'
          actions={[{ label: 'Run' }, { label: 'Edit' }]}
        />
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await withTouchScreen(async () => {
      await waitFor(() => {
        const rows = Array.from(canvasElement.querySelectorAll<HTMLElement>('.glyph-row'));
        expect(rows).toHaveLength(9);
        rows.forEach((row) => expectLastGlyphOnTheContentEdge(row));
      });
    });
  },
};
