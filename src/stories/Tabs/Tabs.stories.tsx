import { expect, fireEvent, waitFor, within } from 'storybook/test';
import { StoryFn, StoryObj } from '@storybook/react';
import { Suspense, useCallback, useRef, useState } from 'react';
import { _testsWaitForText } from '../../../__tests__/utils';
import { IReqoreTabsProps } from '../../components/Tabs';
import {
  ReqoreButton,
  ReqoreControlGroup,
  ReqoreH3,
  ReqoreP,
  ReqoreTabs,
  ReqoreTabsContent,
} from '../../index';
import { StoryMeta } from '../utils';
import { IntentArg, SizeArg, argManager } from '../utils/args';

const tabs = [
  {
    label: 'Tab 1',
    id: 'tab1',
    icon: 'Home3Line',
    tooltip: 'Hooooooome!',
    badge: 5,
  },
  {
    label: 'Tab 2',
    id: 'tab2',
    icon: 'Settings6Line',
    as: 'a',
    props: {
      href: 'https://google.com',
    },
    badge: {
      rightIcon: 'ExternalLinkLine',
      label: 'Link',
      intent: 'info',
    },
  },
  {
    label: 'Really long tab name with tooltip',
    id: 3,
    icon: 'FileSettingsLine',
    tooltip: 'Click to go to page 3!',
    iconColor: 'info:lighten:3',
  },
  {
    id: 'tab4',
    icon: 'LightbulbLine',
    intent: 'success',
    onCloseClick: (id) => {
      alert(`${id} close click`);
    },
    closeIcon: 'DeleteBinFill',
  },
  {
    label: 'Tab 5',
    id: 'tab5',
    icon: 'Polaroid2Line',
    disabled: true,
    onCloseClick: (id) => {
      alert(`${id} close click`);
    },
  },
  {
    label: 'Lorem Ipsum',
    id: 'tab6',
    icon: 'DragMoveLine',
    intent: 'danger',
  },
  {
    label: 'Hidden Tab',
    id: 'hidden',
    icon: 'WalkFill',
    intent: 'warning',
    show: false,
  },
  {
    label: 'Hey I am another long tab',
    id: 'tab7',
    icon: 'LeafFill',
    onCloseClick: (id) => {
      alert(`${id} close click`);
    },
    customTheme: {
      main: '#00e3e8',
    },
  },
  {
    label: 'With Effect',
    id: 'tab8',
    icon: 'MapPin3Line',
    flat: false,
    effect: {
      gradient: {
        colors: {
          0: 'info',
          100: 'danger',
        },
      },
    },
  },
  {
    label: 'With another effect',
    id: 'tab9',
    icon: 'EjectLine',
    effect: {
      glow: {
        color: 'warning',
        blur: 16,
        size: -5,
      },
      spaced: 3,
      uppercase: true,
      weight: 'thick',
      textSize: 'small',
    },
  },
] satisfies IReqoreTabsProps['tabs'];

const { createArg } = argManager<IReqoreTabsProps>();

const meta = {
  title: 'Navigation/Tabs',
  component: ReqoreTabs,
  args: {
    flat: true,
    fill: false,
    fillParent: false,
    wrapTabNames: false,
    vertical: false,
  },
  argTypes: {
    ...SizeArg,
    ...IntentArg,
    ...createArg('flat', {
      type: 'boolean',
      name: 'Flat',
      description: 'Whether the tabs should be flat or not',
    }),
    ...createArg('fill', {
      type: 'boolean',
      name: 'Fill',
      description: 'If the tabs should fill the container',
    }),
    ...createArg('fillParent', {
      type: 'boolean',
      name: 'Fill Parent',
      description: 'If the tabs should fill the parent container',
    }),
    ...createArg('wrapTabNames', {
      type: 'boolean',
      name: 'Wrap Tab Names',
      description: 'If the tab names should wrap',
    }),
    ...createArg('vertical', {
      type: 'boolean',
      name: 'Vertical',
      description: 'If the tabs should be vertical',
    }),
  },
} as StoryMeta<typeof ReqoreTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<IReqoreTabsProps> = (args) => {
  return (
    <ReqoreTabs {...args} tabs={tabs}>
      <ReqoreTabsContent tabId='tab1'>
        <ReqoreH3>Tab 1</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab2'>
        <ReqoreH3>Tab 2</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId={3} padded='vertical'>
        <ReqoreH3>Tab 3</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab4'>
        <ReqoreH3>Tab 4</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='hidden'>
        <ReqoreH3>I am not really here</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab5'>
        <ReqoreH3>Tab 5</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab6'>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur vitae nisi ligula. Proin
        laoreet vitae risus sed pretium. Sed eu elit non tortor congue molestie vel ut elit. Duis id
        turpis tincidunt libero accumsan cursus. Quisque urna nibh, tempor ac lorem sed, dapibus
        ornare arcu. Vestibulum at nunc tempus, ultricies justo eget, luctus turpis. Curabitur et
        sapien in est rhoncus suscipit vitae id purus. Cras malesuada, metus vitae vulputate ornare,
        ligula ipsum fringilla ligula, a cursus tortor ligula semper sem. Praesent fringilla dui
        volutpat elementum ultrices. Nam rutrum, augue finibus tempus auctor, eros metus iaculis
        neque, at vehicula ante quam et metus. Etiam quis commodo nunc. Aenean rhoncus, mi ac
        tincidunt efficitur, nisl nunc tempor ipsum, accumsan eleifend felis nisl vitae diam. Nunc
        vitae dapibus nisi. Donec cursus vitae justo ut interdum. Suspendisse mattis, erat vel
        molestie faucibus, tortor neque mollis erat, vulputate aliquet tortor nulla eu diam. Ut eget
        fringilla sapien. Vivamus ut leo in tellus ultrices lacinia non vel lorem. Sed imperdiet
        sapien ut odio sagittis gravida nec vel lacus. Morbi euismod libero sed tristique
        condimentum. Nullam id erat justo. Ut in justo turpis. Nam eleifend tincidunt lacinia. Duis
        non lacinia purus. Mauris accumsan nunc nulla, at consectetur odio pharetra eu. Phasellus
        non massa maximus, placerat velit eget, porta ante. Sed porttitor arcu orci, vitae
        vestibulum odio blandit et. Fusce fringilla ipsum eu ante venenatis dapibus. Morbi ornare
        ultricies risus ut ullamcorper. Curabitur feugiat enim libero, non commodo nibh facilisis
        nec. Integer suscipit quis ligula a porta. Mauris eget odio tincidunt, fermentum tellus non,
        tincidunt tellus. Aliquam erat volutpat. Ut metus libero, facilisis quis est nec, auctor
        finibus justo. Quisque scelerisque placerat mi ac ullamcorper. Aenean vestibulum lorem id
        elit blandit, id viverra tortor fringilla. Vivamus consectetur sodales mauris, in semper
        tellus dapibus vitae. Donec eget sapien in eros accumsan vestibulum. Praesent nec purus
        libero. Aliquam maximus sem ac quam gravida, eu fermentum quam varius. In quam augue, rutrum
        maximus posuere non, molestie ut arcu. Sed pretium rhoncus ullamcorper. Praesent quis purus
        ac dolor tincidunt porttitor eget vitae felis. Sed posuere tellus eu ex dignissim porta.
        Nullam in molestie nisl. Class aptent taciti sociosqu ad litora torquent per conubia nostra,
        per inceptos himenaeos. Proin et varius justo, in faucibus diam. Aenean arcu ex, gravida
        vitae nunc nec, tincidunt venenatis sapien. Duis congue pulvinar ipsum. Integer maximus
        felis mattis ipsum vestibulum lacinia. Maecenas tortor risus, malesuada a est at, lobortis
        tempus tellus. Quisque commodo velit id nisi viverra, non dignissim turpis tristique.
        Suspendisse felis est, fringilla non pellentesque sit amet, varius quis sem. In non velit
        massa. Aenean at porttitor est. Sed viverra eleifend cursus. Ut nec justo porttitor,
        sollicitudin nisl ac, malesuada leo. Morbi consequat ornare suscipit. Maecenas eleifend quam
        sagittis tortor volutpat porttitor. Vivamus dictum ex id finibus tristique. Nulla rutrum,
        ante sagittis molestie aliquet, lectus quam condimentum nisl, a convallis mauris massa sed
        risus. Curabitur ac suscipit dolor, nec dapibus justo. Pellentesque nec sollicitudin sapien.
        Ut metus neque, volutpat eu est eu, iaculis suscipit augue. Fusce blandit magna tincidunt
        turpis semper venenatis. Nullam sit amet accumsan massa. Donec interdum ut dui nec varius.
        Pellentesque ut tellus sit amet tellus mollis consectetur. Aenean aliquam leo elit. Nullam
        convallis felis et rhoncus fermentum. Nunc rutrum nulla sed nisl efficitur laoreet.
        Suspendisse potenti. Sed vitae consequat tellus. Vestibulum in eros at turpis pretium
        rutrum. Phasellus commodo commodo libero, eu volutpat nunc tempus nec. Donec tempus
        dignissim lectus, quis molestie quam dignissim a. Cras eget mauris id libero suscipit
        consequat. Nulla facilisi. Donec arcu arcu, venenatis quis mattis quis, pretium nec justo.
        Praesent aliquet tortor in nulla pellentesque, condimentum congue sapien laoreet. Nullam
        semper consectetur feugiat. Nunc a orci non leo malesuada aliquam eu eget tellus.
        Suspendisse potenti. Nam ornare ornare ullamcorper. Sed semper porttitor sem, eu vehicula
        purus egestas sit amet. Cras sit amet aliquet augue. Cras velit leo, pellentesque quis eros
        eu, feugiat gravida quam. Mauris in turpis nunc. Suspendisse varius urna quam, sit amet
        tempus sem tristique ut. Quisque at velit nec nibh varius tempor venenatis vel felis. Morbi
        velit sapien, facilisis ut odio quis, laoreet euismod magna. Quisque efficitur euismod diam,
        in ullamcorper sapien tristique vitae. Nullam ac volutpat quam. Morbi vulputate arcu nisl,
        et tempus dui tincidunt vel. Morbi finibus pretium pretium. Aliquam fermentum turpis sit
        amet est faucibus elementum ac quis sem. Maecenas scelerisque commodo magna eget blandit.
        Praesent vitae bibendum mauris, eu blandit dui.
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab7'>
        <ReqoreH3>Tab 7</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab8'>
        <ReqoreH3>Tab 8</ReqoreH3>
      </ReqoreTabsContent>
      <ReqoreTabsContent tabId='tab9'>
        <ReqoreH3>Tab 9</ReqoreH3>
      </ReqoreTabsContent>
    </ReqoreTabs>
  );
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs in its default configuration.',
      },
    },
  },
  render: Template,

  play: async () => {
    await expect(document.querySelectorAll('.reqore-tabs-content').length).toBe(1);
  },
};

export const Small: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs at the small size.',
      },
    },
  },
  render: Template,
  args: {
    size: 'small',
  },
  play: async () => {
    await expect(document.querySelectorAll('.reqore-tabs-content').length).toBe(1);
  },
};

export const Fill: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs filling the available space.',
      },
    },
  },
  render: Template,

  args: {
    fill: true,
  },
};

export const FillWithFixedItem: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs filling the space with one fixed-size item.',
      },
    },
  },
  render: () => {
    return (
      <ReqoreTabs
        fill
        tabs={[
          { id: 'tab1', label: 'Non fixed tab that should be very long', icon: 'FunctionLine' },
          { id: 'tab2', fixed: true, label: 'Fixed tab', icon: 'DirectionFill' },
          { id: 'tab3', label: 'Non fixed tab that should be very long', icon: 'FunctionLine' },
          { id: 'tab4', fixed: true, label: 'Fixed tab', icon: 'DirectionFill' },
        ]}
      >
        <ReqoreTabsContent tabId='tab1'>
          <ReqoreH3>Tab 1</ReqoreH3>
        </ReqoreTabsContent>
        <ReqoreTabsContent tabId='tab2'>
          <ReqoreH3>Tab 2</ReqoreH3>
        </ReqoreTabsContent>
      </ReqoreTabs>
    );
  },

  args: {
    fill: true,
  },
};

export const CustomActiveIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with a custom intent for the active state.',
      },
    },
  },
  render: Template,

  args: {
    activeTabIntent: 'warning',
    activeTab: 'tab8',
  },
};

export const NotFlat: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with flat={false} so the elevated look is applied.',
      },
    },
  },
  render: Template,

  args: {
    flat: false,
  },
};

/** `activeTabMarker='line'` leaves the tab transparent and marks the active one
 *  with a bar on the list's edge — the quieter treatment for dense surfaces. */
export const ActiveTabMarkerLine: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with a marker line on the active tab.',
      },
    },
  },
  render: Template,

  args: {
    activeTabMarker: 'line',
    flat: false,
  },
};

/** The `line` marker takes the active intent's colour when one is set. */
export const ActiveTabMarkerLineWithIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with a marker line on the active tab that uses an intent color.',
      },
    },
  },
  render: Template,

  args: {
    activeTabMarker: 'line',
    activeTabIntent: 'info',
    flat: false,
  },
};

/** `activeTabMarkerColor` gives the bar an accent the label doesn't carry —
 *  the usual underline-tab treatment (bright label, coloured bar). */
export const ActiveTabMarkerLineColor: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with a coloured marker line on the active tab.',
      },
    },
  },
  render: Template,

  args: {
    activeTabMarker: 'line',
    activeTabMarkerColor: 'info:lighten:8',
  },
};

/** Vertical tabs move the `line` marker to the strip's trailing edge. */
export const ActiveTabMarkerLineVertical: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with a vertical marker line on the active tab.',
      },
    },
  },
  render: Template,

  args: {
    activeTabMarker: 'line',
    vertical: true,
    flat: false,
  },
};

export const WithPadding: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with padding applied.',
      },
    },
  },
  render: Template,

  args: {
    padded: true,
  },
};

export const Vertical: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs laid out vertically.',
      },
    },
  },
  render: Template,

  args: {
    vertical: true,
    fillParent: true,
  },
};

export const VerticalNoTabsPadding: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs in a vertical layout without tabs padding.',
      },
    },
  },
  render: Template,

  args: {
    padded: false,
    vertical: true,
  },
};

export const VerticalWithWrapping: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs laid out vertically with wrapping enabled.',
      },
    },
  },
  render: Template,

  args: {
    vertical: true,
    fillParent: true,
    wrapTabNames: true,
  },
};

export const VerticalCustomWidth: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs in a vertical layout with a custom width.',
      },
    },
  },
  render: Template,

  args: {
    vertical: true,
    fillParent: true,
    width: '300px',
  },
};

export const CustomTabsPadding: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with custom padding inside the tabs.',
      },
    },
  },
  render: Template,

  args: {
    tabsPadding: 'none',
  },
};

export const DontUnMountInactiveTabs: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with inactive tabs preserved (not unmounted) so their state persists.',
      },
    },
  },
  render: Template,

  args: {
    unMountOnTabChange: false,
  },
  play: async () => {
    await expect(document.querySelectorAll('.reqore-tabs-content').length).toBe(9);
  },
};

const SlowComponent = () => {
  let startTime = performance.now();

  while (performance.now() - startTime < 150) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return <ReqoreH3>SlowTab</ReqoreH3>;
};

export const WithSlowTab: Story = {
  args: {
    loadingIconType: 5,
  },
  // This story relies on React rendering the slow tab's content at a low priority while the old
  // tab stays visible. Storybook's jsxDecorator generates the dynamic "Show code" source via its
  // addon-hooks (useEffect), which is not concurrent-safe and throws "Rendered more hooks than
  // during the previous render" during the interrupted render. Using static source skips that path.
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with one tab whose content takes about 1.5s to draw. When it is clicked, the row marks it at once and it is not drawn as loading; the content it replaces stays, marked busy, until the slow tab is drawn.',
      },
      source: { type: 'code' },
    },
  },
  render: (args) => {
    return (
      <ReqoreTabs
        {...args}
        tabs={[
          { id: 'tab1', label: 'Tab 1' },
          { id: 'slowtab', label: 'Slow Tab', icon: 'ErrorWarningLine' },
          { id: 'tab2', label: 'Tab 2' },
        ]}
      >
        <ReqoreTabsContent tabId='tab1'>
          <ReqoreH3>I am Tab 1</ReqoreH3>
        </ReqoreTabsContent>
        <ReqoreTabsContent tabId='slowtab'>
          {Array.from({ length: 10 }, (_, index) => (
            <SlowComponent key={index} />
          ))}
        </ReqoreTabsContent>
        <ReqoreTabsContent tabId='tab2'>
          <ReqoreH3>Tab 2</ReqoreH3>
        </ReqoreTabsContent>
      </ReqoreTabs>
    );
  },
  play: async ({ canvasElement }) => {
    // Click with the raw DOM API: the instrumented fireEvent/userEvent helpers
    // flush the whole pending transition before resolving, which would make the
    // intermediate "old tab still visible" state unobservable.
    canvasElement.querySelectorAll<HTMLElement>('.reqore-button')[1].click();

    // Capture the visible content synchronously: the content follows the row at a low priority,
    // so tab 1 is still mounted right after the click while the slow tab renders in the background.
    const visibleContent = canvasElement.querySelector('.reqore-tabs-content')?.textContent;
    await expect(visibleContent).toBe('I am Tab 1');

    // the row marks the slow tab at once, and tab 1's content says it is waiting
    await waitFor(() => {
      expect(
        canvasElement.querySelector('.reqore-tabs-list-item-active')?.textContent
      ).toContain('Slow Tab');
      expect(canvasElement.querySelector('.reqore-tabs-content')).toHaveAttribute(
        'aria-busy',
        'true'
      );
    });

    // Once the slow tab finishes rendering, it replaces tab 1
    await _testsWaitForText('SlowTab');
    await expect(canvasElement.querySelector('.reqore-tabs-content')).not.toHaveAttribute(
      'aria-busy'
    );
  },
};

/** A report still on its way: it never arrives, so the tab waits for it as long as it is open. */
const reportOnItsWay = new Promise<never>(() => undefined);

const ReportOnItsWay = (): JSX.Element => {
  throw reportOnItsWay;
};

export const ATabWaitingForItsData: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders tabs whose Report tab waits for data that is still on its way. When Report is clicked, the row marks it at once and it is not drawn as loading, while the summary it replaces stays on screen, dimmed and marked busy, until the report arrives (here it never does).',
      },
      // the same concurrent render as With Slow Tab: static source keeps the docs hooks out of it
      source: { type: 'code' },
    },
  },
  render: (args) => (
    <Suspense fallback={<ReqoreH3>Nothing to show yet</ReqoreH3>}>
      <ReqoreTabs
        {...args}
        tabs={[
          { id: 'summary', label: 'Summary', icon: 'FileList3Line' },
          { id: 'report', label: 'Report', icon: 'FileChartLine' },
        ]}
      >
        <ReqoreTabsContent tabId='summary'>
          <ReqoreH3>This week</ReqoreH3>
          <ReqoreP>1,284 orders, 12 of them held for review.</ReqoreP>
        </ReqoreTabsContent>
        <ReqoreTabsContent tabId='report'>
          <ReportOnItsWay />
        </ReqoreTabsContent>
      </ReqoreTabs>
    </Suspense>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const report = await waitFor(() => {
      const item = Array.from(
        canvasElement.querySelectorAll<HTMLElement>('.reqore-tabs-list-item')
      ).find((tab) => tab.textContent?.includes('Report'));
      expect(item).toBeDefined();
      return item!;
    });

    await fireEvent.click(report);

    // the row marks Report at once, and draws it as it draws any open tab
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.reqore-tabs-list-item-active')?.textContent
      ).toContain('Report')
    );
    await expect(report).not.toBeDisabled();

    // the summary stays, marked busy and dimmed, and no fallback takes its place
    const summary = canvas.getByText('This week').closest('.reqore-tabs-content')!;
    await expect(summary).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(getComputedStyle(summary).opacity).toBe('0.5'));
    await expect(canvas.queryByText('Nothing to show yet')).toBeNull();
  },
};

// A narrow strip with many tabs so most of them collapse into the "More"
// overflow menu — used to demonstrate (and regression-test) the viewport-safe
// height cap and the `overflowMenuProps` / `overflowPopoverProps` escape hatches.
const manyTabs = Array.from({ length: 16 }, (_, index) => ({
  id: `tab${index + 1}`,
  label: `Overflowing tab number ${index + 1}`,
  icon: 'Home3Line' as const,
})) satisfies IReqoreTabsProps['tabs'];

export const OverflowMenuSizing: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs showing the overflow-menu sizing behaviour.',
      }, source: { type: 'code' } },
  },
  render: (args) => {
    return (
      // A fixed-width strip forces the tabs to overflow into the "More" menu.
      <div style={{ width: '360px' }}>
        <ReqoreTabs {...args} _testWidth={360} tabs={manyTabs}>
          {manyTabs.map((tab) => (
            <ReqoreTabsContent tabId={tab.id} key={tab.id}>
              <ReqoreH3>{tab.label}</ReqoreH3>
            </ReqoreTabsContent>
          ))}
        </ReqoreTabs>
      </div>
    );
  },
  play: async () => {
    // Open the overflow "More" menu. The menu renders in a Popover portal
    // (outside the story canvas), so it's queried on `document` — but we wait
    // for it to mount before reading computed styles rather than asserting
    // synchronously right after the event.
    fireEvent.mouseEnter(document.querySelector('.reqore-tabs-list-item-menu')!);

    const overflowMenu = await waitFor(() => {
      const menu = document.querySelector('.reqore-menu') as HTMLElement | null;
      expect(menu).toBeTruthy();
      return menu as HTMLElement;
    });

    // The menu is capped and contains its own overscroll so it can't run off
    // the bottom of the viewport or scroll the page behind it.
    await waitFor(() => {
      expect(getComputedStyle(overflowMenu).overscrollBehavior).toBe('contain');
      expect(getComputedStyle(overflowMenu).overflowY).toBe('auto');
    });
  },
};

const shortTabs = Array.from({ length: 12 }, (_, index) => ({
  id: `short${index + 1}`,
  label: `Tab ${index + 1}`,
})) satisfies IReqoreTabsProps['tabs'];

export const OverflowNamesWhatItHolds: Story = {
  parameters: {
    docs: {
      description: {
        story: `Renders a 360px strip of 12 short tabs whose overflow label is a function of the tabs folded into it,
          worded as their count: the fold reads "12 more" (say), never a bare "More", and that number is every tab not
          shown in the strip.`,
      },
    },
  },
  render: (args) => (
    <div style={{ width: '360px' }}>
      <ReqoreTabs
        {...args}
        _testWidth={360}
        tabs={shortTabs}
        overflowLabel={(folded) => `${folded.length} more`}
      >
        {shortTabs.map((tab) => (
          <ReqoreTabsContent tabId={tab.id} key={tab.id}>
            <ReqoreH3>{tab.label}</ReqoreH3>
          </ReqoreTabsContent>
        ))}
      </ReqoreTabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const menu = canvasElement.querySelector<HTMLElement>('.reqore-tabs-list-item-menu')!;
      expect(menu).toBeTruthy();
      const shown = Array.from(
        canvasElement.querySelectorAll<HTMLElement>('.reqore-tabs-list-item')
      ).filter((item) => !menu.contains(item) && !item.contains(menu));
      expect(menu.textContent).toContain(`${shortTabs.length - shown.length} more`);
      expect(menu.textContent).not.toContain('More');
    });
  },
};

export const PhoneStripFoldsOnDrawnWidths: Story = {
  tags: ['touch'],
  parameters: {
    docs: {
      description: {
        story: `Renders a section's tabs in a 320px card on a phone (380px), their labels drawn in spaced-out
          capitals, a long one carrying a count ("Business documents 7"). The strip folds on the width each tab
          is drawn at, not on an estimate of its label, so a tab that does not fit goes into "More" and nothing runs
          past the card's edge.`,
      },
    },
    qlip: { viewport: { width: 380, height: 700 } },
  },
  render: (args) => {
    // Labels drawn in capitals and spaced out (`labelEffect`), a page's own tab look: an
    // estimate made from the label's letters comes out short of the drawn width.
    const labelEffect = { uppercase: true, spaced: 1, weight: 'bold' } as const;
    const tabs = [
      { id: 'overview', label: 'Overview', labelEffect },
      { id: 'crawls', label: 'Crawls', badge: 12, labelEffect },
      { id: 'documents', label: 'Business documents', badge: 7, labelEffect },
      { id: 'settings', label: 'Settings', badge: 3, labelEffect },
    ] satisfies IReqoreTabsProps['tabs'];

    return (
      <div className='story-tabs-card' style={{ width: 320, maxWidth: '100%', boxSizing: 'border-box' }}>
        <ReqoreTabs {...args} tabs={tabs} activeTab='overview' activeTabMarker='line' flat padded={false}>
          {tabs.map((tab) => (
            <ReqoreTabsContent tabId={tab.id} key={tab.id}>
              <ReqoreH3>{tab.label}</ReqoreH3>
            </ReqoreTabsContent>
          ))}
        </ReqoreTabs>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const card = canvasElement.querySelector<HTMLElement>('.story-tabs-card')!;
      const list = card.querySelector<HTMLElement>('.reqore-tabs-list')!;
      const right = card.getBoundingClientRect().right;
      const drawn = Array.from(list.children) as HTMLElement[];
      expect(drawn.length).toBeGreaterThan(1);
      // every tab, the fold included, ends inside the card
      for (const tab of drawn) {
        expect(tab.getBoundingClientRect().right).toBeLessThanOrEqual(right + 0.5);
      }
      // and the strip folded, but only what does not fit: the room left beside the last tab
      // is less than the narrowest folded tab would need
      const more = list.querySelector<HTMLElement>('.reqore-tabs-list-item-menu');
      expect(more).toBeTruthy();
      const used = drawn.reduce((sum, tab) => sum + tab.getBoundingClientRect().width, 0);
      expect(list.getBoundingClientRect().width - used).toBeLessThan(160);
    });
  },
};

/** A strip as wide as `room`, and beside it a new one that never held anything else. */
const TabsThatLoad = () => {
  const [loaded, setLoaded] = useState(false);
  const counted = [
    ['all', 'All', 12],
    ['failing', 'Failing', 3],
    ['attention', 'Needs a look', 3],
    ['healthy', 'Healthy', 3],
    ['quiet', 'No orders', 1],
    ['disabled', 'Disabled', 1],
    ['drafts', 'Drafts', 1],
  ].map(([id, label, count]) => ({ id: `${id}`, label: `${label}`, badge: Number(count) }));
  const loading = counted.map((tab) => ({ ...tab, label: `${tab.label} loading`, badge: 1234567 }));

  return (
    <ReqoreControlGroup vertical gapSize='big' fluid>
      <ReqoreButton onClick={() => setLoaded(true)}>Load the counts</ReqoreButton>
      {[290, 470, 560, 695].map((room) => (
        <div key={room} className='story-tabs-pair' style={{ width: room, maxWidth: '100%' }}>
          <ReqoreTabs tabs={loaded ? counted : loading} activeTab='all' />
          {loaded ? <ReqoreTabs tabs={counted} activeTab='all' /> : null}
        </div>
      ))}
    </ReqoreControlGroup>
  );
};

export const AStripFoldsAgainWhenItsNamesGetShorter: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders strips of tabs in four widths, first with long names and counts, most of them in "More". When the real, shorter ones load, each strip shows as many tabs as the new strip drawn under it.',
      },
    },
  },
  render: () => <TabsThatLoad />,
  play: async ({ canvasElement }) => {
    const pairs = () => Array.from(canvasElement.querySelectorAll<HTMLElement>('.story-tabs-pair'));
    const names = (list: Element) => Array.from(list.children).map((tab) => tab.textContent);

    await waitFor(() => {
      for (const pair of pairs()) {
        expect(pair.querySelector('.reqore-tabs-list-item-menu')).not.toBeNull();
      }
    });
    await fireEvent.click(within(canvasElement).getAllByText('Load the counts')[0]);
    await waitFor(() => {
      expect(pairs()).toHaveLength(4);
      for (const pair of pairs()) {
        const [loadedLate, fresh] = Array.from(pair.querySelectorAll('.reqore-tabs-list'));
        expect(names(fresh).length).toBeGreaterThan(1);
        expect(names(loadedLate)).toEqual(names(fresh));
      }
    });
  },
};

export const OverflowMenuCustomHeight: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Tabs with a custom overflow-menu height.',
      }, source: { type: 'code' } },
  },
  args: {
    overflowMenuProps: { maxHeight: '160px' },
  },
  render: (args) => {
    return (
      <div style={{ width: '360px' }}>
        <ReqoreTabs {...args} _testWidth={360} tabs={manyTabs}>
          {manyTabs.map((tab) => (
            <ReqoreTabsContent tabId={tab.id} key={tab.id}>
              <ReqoreH3>{tab.label}</ReqoreH3>
            </ReqoreTabsContent>
          ))}
        </ReqoreTabs>
      </div>
    );
  },
  play: async () => {
    // The menu renders in a Popover portal (outside the story canvas), so it's
    // queried on `document`; wait for it to mount before reading its height.
    fireEvent.mouseEnter(document.querySelector('.reqore-tabs-list-item-menu')!);

    const overflowMenu = await waitFor(() => {
      const menu = document.querySelector('.reqore-menu') as HTMLElement | null;
      expect(menu).toBeTruthy();
      return menu as HTMLElement;
    });

    // The caller's explicit height overrides the built-in default.
    await waitFor(() => expect(getComputedStyle(overflowMenu).maxHeight).toBe('160px'));
  },
};

const ArticleSections = ({ standalone = false }: { standalone?: boolean }) => {
  const article = (
    <ReqoreTabs
      tabRow='parent'
      tabs={[
        { id: 'text', label: 'Article' },
        { id: 'notes', label: 'Notes' },
      ]}
    >
      <ReqoreTabsContent tabId='text'>Article text</ReqoreTabsContent>
      <ReqoreTabsContent tabId='notes'>Reader notes</ReqoreTabsContent>
    </ReqoreTabs>
  );
  return standalone ? (
    article
  ) : (
    <ReqoreTabs
      tabRow='host'
      tabs={[
        { id: 'read', label: 'Reader' },
        { id: 'archive', label: 'Archive' },
        { id: 'authors', label: 'Contributors' },
        { id: 'bookmarks', label: 'Saved articles' },
      ]}
    >
      <ReqoreTabsContent tabId='read'>{article}</ReqoreTabsContent>
      <ReqoreTabsContent tabId='archive'>Archived articles</ReqoreTabsContent>
      <ReqoreTabsContent tabId='authors'>Contributors list</ReqoreTabsContent>
      <ReqoreTabsContent tabId='bookmarks'>Bookmarks</ReqoreTabsContent>
    </ReqoreTabs>
  );
};

export const SharedTabRow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The reader’s Article and Notes tabs share the right end of its section row. Selecting Notes changes the article panel. Archive has no secondary navigation.',
      },
    },
  },
  render: () => (
    <div style={{ width: 800, maxWidth: '100%' }}>
      <ArticleSections />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const notes = await canvas.findByText('Notes', { selector: ':not([aria-hidden=\"true\"])' });
    const first = canvas.getByText('Reader', { selector: ':not([aria-hidden=\"true\"])' });
    await waitFor(() => {
      expect(
        Math.abs(notes.getBoundingClientRect().top - first.getBoundingClientRect().top)
      ).toBeLessThan(2);
      expect(notes.getBoundingClientRect().left).toBeGreaterThan(
        canvas
          .getByText('Saved articles', { selector: ':not([aria-hidden=\"true\"])' })
          .getBoundingClientRect().right
      );
    });
    fireEvent.click(notes);
    await expect(canvas.getByText('Reader notes')).toBeVisible();
    fireEvent.click(canvas.getByText('Archive', { selector: ':not([aria-hidden=\"true\"])' }));
    await expect(
      canvas.queryByText('Notes', { selector: ':not([aria-hidden=\"true\"])' })
    ).toBeNull();
    fireEvent.click(first);
    await expect(canvas.getByText('Article text')).toBeVisible();
  },
};

export const NarrowSharedTabRow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'In a narrow reading pane the secondary tabs wrap below the primary strip. The primary strip folds its excess tabs into a menu.',
      },
    },
  },
  render: () => (
    <div style={{ width: 230, maxWidth: '100%' }}>
      <ArticleSections />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText('Notes', { selector: ':not([aria-hidden=\"true\"])' });
    await waitFor(() => {
      const row = canvasElement.querySelector('.reqore-tabs-row')!;
      const primary = row.querySelector('.reqore-tabs-list')!;
      const secondary = row.querySelector('.reqore-tabs-secondary > .reqore-tabs-list')!;
      expect(secondary.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        primary.getBoundingClientRect().bottom - 1
      );
      expect(primary.querySelector('.reqore-tabs-list-item-menu')).toBeTruthy();
      expect(
        canvas
          .getByText('Notes', { selector: ':not([aria-hidden=\"true\"])' })
          .getBoundingClientRect().right
      ).toBeLessThanOrEqual(row.getBoundingClientRect().right + 1);
    });
    fireEvent.click(canvas.getByText('Notes', { selector: ':not([aria-hidden=\"true\"])' }));
    await expect(canvas.getByText('Reader notes')).toBeVisible();
  },
};

export const StandaloneSecondaryTabs: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The same article controls render beside their content when opened without a parent tab row.',
      },
    },
  },
  render: () => <ArticleSections standalone />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    fireEvent.click(await canvas.findByText('Notes', { selector: ':not([aria-hidden=\"true\"])' }));
    await expect(canvas.getByText('Reader notes')).toBeVisible();
  },
};

const articleViews = [
  'Article',
  'Sources and references',
  'Reading history',
  'Editorial notes',
  'Revisions',
];

export const LongerSecondaryList: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Two short primary tabs leave the rest of the row for five secondary tabs. All seven labels fit without folding.',
      },
    },
  },
  render: () => (
    <div style={{ width: 800, maxWidth: '100%' }}>
      <ReqoreTabs
        tabRow='host'
        tabs={[
          { id: 'read', label: 'Reader' },
          { id: 'saved', label: 'Saved' },
        ]}
      >
        <ReqoreTabsContent tabId='read'>
          <ReqoreTabs tabRow='parent' tabs={articleViews.map((label) => ({ id: label, label }))}>
            {articleViews.map((label) => (
              <ReqoreTabsContent key={label} tabId={label}>
                {label} content
              </ReqoreTabsContent>
            ))}
          </ReqoreTabs>
        </ReqoreTabsContent>
        <ReqoreTabsContent tabId='saved'>Saved articles</ReqoreTabsContent>
      </ReqoreTabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const row = canvasElement.querySelector('.reqore-tabs-row')!;
      const primary = row.querySelector('.reqore-tabs-list')!;
      const secondary = row.querySelector('.reqore-tabs-secondary > .reqore-tabs-list')!;
      expect(row.querySelectorAll('.reqore-tabs-list-item')).toHaveLength(7);
      expect(row.querySelector('.reqore-tabs-list-item-menu')).toBeNull();
      expect(
        Math.abs(primary.getBoundingClientRect().bottom - secondary.getBoundingClientRect().bottom)
      ).toBeLessThan(2);
    });
  },
};

const WORKSPACE_TABS = [
  'Overview',
  'Documents',
  'Sources',
  'Retrieval',
  'Evaluation',
  'Access',
  'History',
  'Retrieval and evaluation settings for every source',
].map((label, index) => ({ id: `workspace-${index}`, label }));

export const TabsWrapOntoMoreLines: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders eight tabs in a 360px box that keeps every tab on screen ' +
          "(`overflow='wrap'`): nothing folds into \"More\", the row wraps onto as many lines " +
          'as the tabs take, and the one tab wider than the row shrinks to it, its label cut ' +
          'by an ellipsis. A tab on a later line opens its content.',
      },
    },
  },
  render: () => (
    <div style={{ width: 360 }}>
      <ReqoreTabs tabs={WORKSPACE_TABS} overflow='wrap' activeTab='workspace-0'>
        {WORKSPACE_TABS.map(({ id, label }) => (
          <ReqoreTabsContent key={id} tabId={id}>
            <ReqoreP>{label}, as the workspace shows it</ReqoreP>
          </ReqoreTabsContent>
        ))}
      </ReqoreTabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('.reqore-tabs-list');
      const drawn = found?.querySelectorAll('.reqore-tabs-list-item');
      expect(drawn).toHaveLength(WORKSPACE_TABS.length);
      return found!;
    });
    await expect(list.querySelector('.reqore-tabs-list-item-menu')).toBeNull();
    const items = Array.from(list.querySelectorAll<HTMLElement>('.reqore-tabs-list-item'));
    const edge = list.getBoundingClientRect().right + 1;
    for (const item of items) {
      await expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(edge);
    }
    // more than one line
    const topOf = (item: HTMLElement) => Math.round(item.getBoundingClientRect().top);
    await expect(new Set(items.map(topOf)).size).toBeGreaterThan(1);
    // the long one is cut, not run past the row
    const longLabel = Array.from(
      items[items.length - 1].querySelectorAll<HTMLElement>('.reqore-button-text-content')
    ).find((label) => getComputedStyle(label).opacity !== '0')!;
    await expect(longLabel.scrollWidth).toBeGreaterThan(longLabel.clientWidth);
    // a tab on a later line opens its content
    const later = items.findIndex((item) => topOf(item) !== topOf(items[0]));
    await expect(later).toBeGreaterThan(0);
    await fireEvent.click(items[later]);
    await _testsWaitForText(`${WORKSPACE_TABS[later].label}, as the workspace shows it`);
  },
};

const INTRO = [
  'A workspace keeps its profile, its documents and its settings under one set of tabs.',
  'Each tab opens below the row of tabs, so the row stays where the reader left it.',
  'Choosing a tab brings the row to the top of the page, with the tab it opened under it.',
];

/** Tabs below an introduction in a scrolling box, brought to its top when a tab is chosen. */
const TabsBroughtIntoView = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const bringIntoView = useCallback(() => {
    const box = boxRef.current;
    const list = listRef.current;
    if (!box || !list) return;
    box.scrollTop += list.getBoundingClientRect().top - box.getBoundingClientRect().top;
  }, []);
  return (
    <div
      ref={boxRef}
      className='tabs-scroll-box'
      style={{ width: 420, height: 320, overflowY: 'auto' }}
    >
      {INTRO.map((line) => (
        <ReqoreP key={line} style={{ marginBottom: 24 }}>
          {line}
        </ReqoreP>
      ))}
      <ReqoreTabs
        tabs={[
          { id: 'profile', label: 'Profile' },
          { id: 'documents', label: 'Documents' },
        ]}
        listRef={listRef}
        onTabChange={bringIntoView}
      >
        {['profile', 'documents'].map((id) => (
          <ReqoreTabsContent key={id} tabId={id}>
            {Array.from({ length: 30 }, (_, index) => (
              <ReqoreP key={index}>{`The ${id}, line ${index + 1}`}</ReqoreP>
            ))}
          </ReqoreTabsContent>
        ))}
      </ReqoreTabs>
    </div>
  );
};

export const ATabsContentComesIntoViewBelowItsList: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders tabs below an introduction in a scrolling box, which reads the tab list ' +
          '(`listRef`): choosing Documents brings the list to the top of the box, with the ' +
          'documents under it.',
      },
    },
  },
  render: () => <TabsBroughtIntoView />,
  play: async ({ canvasElement }) => {
    const box = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('.tabs-scroll-box');
      expect(found?.querySelector('.reqore-tabs-list')).toBeTruthy();
      return found!;
    });
    const list = box.querySelector<HTMLElement>('.reqore-tabs-list')!;
    const offset = () => list.getBoundingClientRect().top - box.getBoundingClientRect().top;
    // below the introduction to begin with, with room to scroll it to the top of the box
    await expect(offset()).toBeGreaterThan(40);
    await expect(box.scrollHeight - box.clientHeight).toBeGreaterThan(offset());
    await fireEvent.click(within(list).getAllByText('Documents')[0]);
    await _testsWaitForText('The documents, line 1');
    await waitFor(() => expect(Math.abs(offset())).toBeLessThanOrEqual(1));
  },
};
