import { StoryObj } from '@storybook/react';
import { getContrast, mix } from 'polished';
import { useState } from 'react';
import { expect, userEvent, waitFor } from 'storybook/test';
import ReqoreStatistic, { IReqoreStatisticProps } from '../../components/Statistic';
import { TSizes } from '../../constants/sizes';
import { ReqoreControlGroup, ReqoreProgress } from '../../index';
import { StoryMeta } from '../utils';
import { ALL_SIZES } from '../utils/args';
import { expectControlsInside, wordsBrokenAcrossLines } from '../utils/controlsInside';
import { PHONE_STORY } from '../utils/touchScreen';

const meta = {
  title: 'Display/Statistic',
  component: ReqoreStatistic,
} as StoryMeta<typeof ReqoreStatistic>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic in its default configuration.',
      },
    },
  },
  args: {
    value: 12345,
  },
};

export const WithLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a label.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic {...args} value='12,345' label='Total Users' />
      <ReqoreStatistic {...args} value='$48,200' label='Revenue' />
      <ReqoreStatistic {...args} value={342} label='Active Sessions' />
    </ReqoreControlGroup>
  ),
};

/** The figure first, then the label, then the description — a dashboard strip's order. */
export const LabelBelow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`labelPosition='below'` leads with the figure and names it underneath, then the description — the order a KPI strip reads in, where the number is what the eye lands on. The default (`'above'`) is unchanged.",
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic
        {...args}
        align='left'
        labelPosition='below'
        value='89.1'
        suffix='%'
        label='Success rate'
        labelEffect={{ uppercase: false, spaced: 0, opacity: 1 }}
        description='41 of 46 finished · target 95%'
      />
      <ReqoreStatistic
        {...args}
        align='left'
        labelPosition='below'
        value={3}
        label='Need attention'
        labelEffect={{ uppercase: false, spaced: 0, opacity: 1 }}
        description='Errored or waiting to retry'
      />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const tile = canvasElement.querySelector('.reqore-statistic-content')!;
    const parts = Array.from(tile.children).map((child) => child.className);
    const valueAt = parts.findIndex((name) => name.includes('reqore-statistic-value-row'));
    const labelAt = parts.findIndex((name) => name.includes('reqore-statistic-label'));
    await waitFor(() => expect(valueAt).toBeGreaterThanOrEqual(0));
    expect(labelAt).toBeGreaterThan(valueAt);
  },
};

export const WithIcon: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with an icon.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic {...args} value='12,345' label='Total Users' icon='UserLine' />
      <ReqoreStatistic
        {...args}
        value='$48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        intent='success'
      />
      <ReqoreStatistic
        {...args}
        value={342}
        label='Active Sessions'
        icon='FlashlightLine'
        intent='info'
      />
    </ReqoreControlGroup>
  ),
};

export const WithPrefixAndSuffix: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with prefix and suffix content.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic {...args} value='1,200' label='Revenue' prefix='$' />
      <ReqoreStatistic {...args} value='99.9' label='Uptime' suffix='%' intent='success' />
      <ReqoreStatistic {...args} value='5,000' label='Balance' prefix='EUR ' />
      <ReqoreStatistic {...args} value={128} label='Storage' suffix=' GB' />
    </ReqoreControlGroup>
  ),
};

export const WithTrend: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a trend indicator.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic
        {...args}
        value='12,345'
        label='Total Users'
        icon='UserLine'
        trend={{ direction: 'up', value: '+12%' }}
      />
      <ReqoreStatistic
        {...args}
        value='$48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        trend={{ direction: 'down', value: '-5.3%' }}
      />
      <ReqoreStatistic
        {...args}
        value={342}
        label='Active Sessions'
        icon='FlashlightLine'
        trend={{ direction: 'neutral', value: '0%' }}
      />
    </ReqoreControlGroup>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: (args) => {
    const sizes = ['tiny', 'small', 'normal', 'big', 'huge'] as const;

    return (
      <ReqoreControlGroup gapSize='big'>
        {sizes.map((size) => (
          <ReqoreStatistic
            key={size}
            {...args}
            size={size}
            value='12,345'
            label={size}
            icon='BarChart2Line'
            trend={{ direction: 'up', value: '+8%' }}
          />
        ))}
      </ReqoreControlGroup>
    );
  },
};

export const Intents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic at every intent (info, success, warning, danger, pending, muted) so the intent palette is visible side by side.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='big' wrap>
      <ReqoreStatistic {...args} value={100} label='Default' icon='InformationLine' />
      <ReqoreStatistic {...args} value={200} label='Info' icon='InformationLine' intent='info' />
      <ReqoreStatistic {...args} value={300} label='Success' icon='CheckLine' intent='success' />
      <ReqoreStatistic {...args} value={400} label='Warning' icon='AlertLine' intent='warning' />
      <ReqoreStatistic
        {...args}
        value={500}
        label='Danger'
        icon='ErrorWarningLine'
        intent='danger'
      />
      <ReqoreStatistic {...args} value={600} label='Pending' icon='TimeLine' intent='pending' />
      <ReqoreStatistic {...args} value={700} label='Muted' icon='SubtractLine' intent='muted' />
    </ReqoreControlGroup>
  ),
};

export const Alignment: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with alignment options exercised.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big'>
      <div style={{ width: '300px', border: '1px dashed gray', padding: '16px' }}>
        <ReqoreStatistic {...args} value='1,234' label='Left aligned' align='left' fluid />
      </div>
      <div style={{ width: '300px', border: '1px dashed gray', padding: '16px' }}>
        <ReqoreStatistic {...args} value='5,678' label='Center aligned' fluid />
      </div>
      <div style={{ width: '300px', border: '1px dashed gray', padding: '16px' }}>
        <ReqoreStatistic {...args} value='9,012' label='Right aligned' align='right' fluid />
      </div>
    </ReqoreControlGroup>
  ),
};

export const WithValueEffects: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a visual effect applied to the values.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic
        {...args}
        value='$99,999'
        label='Revenue'
        valueEffect={{
          gradient: {
            colors: { 0: 'info', 100: 'success' },
          },
        }}
      />
      <ReqoreStatistic
        {...args}
        value='42'
        label='The Answer'
        valueEffect={{ color: 'warning', weight: 'thick' }}
        labelEffect={{ uppercase: true, spaced: 3 }}
      />
    </ReqoreControlGroup>
  ),
};

export const WithBackground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a background image or color set.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='big' wrap>
      <ReqoreStatistic
        {...args}
        value='12,345'
        label='Total Users'
        icon='UserLine'
        rounded
        trend={{ direction: 'up', value: '+12%' }}
      />
      <ReqoreStatistic
        {...args}
        value='$48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        intent='success'
        rounded
        trend={{ direction: 'up', value: '+23%' }}
      />
      <ReqoreStatistic
        {...args}
        value='99.9%'
        label='Uptime'
        icon='ServerLine'
        intent='info'
        rounded
      />
      <ReqoreStatistic
        {...args}
        value={7}
        label='Alerts'
        icon='AlertLine'
        intent='danger'
        rounded
      />
    </ReqoreControlGroup>
  ),
};

export const WithBackgroundFlat: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with the flat background variant.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='big' wrap>
      <ReqoreStatistic {...args} value='12,345' label='Total Users' icon='UserLine' rounded flat />
      <ReqoreStatistic
        {...args}
        value='$48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        intent='success'
        rounded
        flat
      />
      <ReqoreStatistic
        {...args}
        value='99.9%'
        label='Uptime'
        icon='ServerLine'
        intent='info'
        rounded
        flat
      />
    </ReqoreControlGroup>
  ),
};

export const WithGradientBackground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a gradient applied to its background.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='big' wrap>
      <ReqoreStatistic
        {...args}
        value='$99,999'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        rounded
        effect={{
          gradient: {
            colors: { 0: '#1a1a2e', 100: '#16213e' },
            direction: 'to right',
          },
        }}
      />
      <ReqoreStatistic
        {...args}
        value='12,345'
        label='Users'
        icon='UserLine'
        rounded
        effect={{
          gradient: {
            colors: { 0: 'info:darken:2', 100: 'success:darken:2' },
            direction: 'to bottom right',
          },
        }}
        valueEffect={{
          gradient: {
            colors: { 0: 'info', 100: 'success' },
          },
        }}
      />
      <ReqoreStatistic
        {...args}
        value='42'
        label='The Answer'
        icon='StarLine'
        rounded
        effect={{
          gradient: {
            colors: { 0: 'warning:darken:3', 100: 'danger:darken:3' },
            direction: 'to right',
            animate: 'always',
            animationSpeed: 3,
          },
        }}
        valueEffect={{ color: 'warning' }}
      />
    </ReqoreControlGroup>
  ),
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic in its disabled state.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic {...args} value='12,345' label='Users' icon='UserLine' disabled />
      <ReqoreStatistic
        {...args}
        value='$48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        intent='success'
        disabled
      />
    </ReqoreControlGroup>
  ),
};

export const Interactive: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic in its interactive configuration.',
      },
    },
  },
  render: (args) => {
    const [selected, setSelected] = useState<string | null>(null);

    return (
      <ReqoreControlGroup gapSize='big' wrap>
        <ReqoreStatistic
          {...args}
          value='12,345'
          label='Total Users'
          icon='UserLine'
          rounded
          intent={selected === 'users' ? 'info' : undefined}
          onClick={() => setSelected('users')}
        />
        <ReqoreStatistic
          {...args}
          value='$48,200'
          label='Revenue'
          icon='MoneyDollarCircleLine'
          rounded
          intent={selected === 'revenue' ? 'success' : undefined}
          onClick={() => setSelected('revenue')}
        />
        <ReqoreStatistic
          {...args}
          value={342}
          label='Active Sessions'
          icon='FlashlightLine'
          rounded
          intent={selected === 'sessions' ? 'warning' : undefined}
          onClick={() => setSelected('sessions')}
        />
        <ReqoreStatistic
          {...args}
          value='N/A'
          label='Disabled'
          icon='ForbidLine'
          rounded
          disabled
          onClick={() => setSelected('disabled')}
        />
      </ReqoreControlGroup>
    );
  },
};

export const DashboardExample: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a full dashboard-style composition using Statistic.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup gapSize='big' wrap>
      <ReqoreStatistic
        {...args}
        value='12,345'
        label='Total Users'
        icon='UserLine'
        rounded
        trend={{ direction: 'up', value: '+12%' }}
      />
      <ReqoreStatistic
        {...args}
        value='48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        intent='success'
        prefix='$'
        rounded
        trend={{ direction: 'up', value: '+23.5%' }}
      />
      <ReqoreStatistic
        {...args}
        value='342'
        label='Active Sessions'
        icon='FlashlightLine'
        intent='info'
        rounded
        trend={{ direction: 'down', value: '-2.1%' }}
      />
      <ReqoreStatistic
        {...args}
        value='99.9'
        label='Uptime'
        icon='ServerLine'
        intent='warning'
        suffix='%'
        rounded
        trend={{ direction: 'neutral', value: '0%' }}
      />
    </ReqoreControlGroup>
  ),
};

export const StackedStatistics: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with stacked statistics.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup {...args} stack fluid>
      <ReqoreStatistic
        value={0}
        label='Prod. executions'
        rounded
        fluid
        flat={false}
        align='center'
      />
      <ReqoreStatistic
        value={0}
        label='Failed prod. executions'
        rounded
        fluid
        flat={false}
        align='center'
      />
      <ReqoreStatistic value='0%' label='Failure rate' rounded fluid flat={false} align='center' />
      <ReqoreStatistic
        value='--'
        label='Time saved'
        rounded
        fluid
        icon='InformationLine'
        flat={false}
        align='center'
      />
      <ReqoreStatistic
        value='0s'
        label='Run time (avg.)'
        rounded
        fluid
        flat={false}
        align='center'
      />
    </ReqoreControlGroup>
  ),
};

export const Raised: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with the raised effect.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup gapSize='huge'>
      <ReqoreStatistic value='12,345' label='Total Users' icon='UserLine' rounded raised />
      <ReqoreStatistic
        value='$48,200'
        label='Revenue'
        icon='MoneyDollarCircleLine'
        rounded
        raised
        intent='success'
      />
      <ReqoreStatistic
        value={342}
        label='Active Sessions'
        icon='FlashlightLine'
        rounded
        raised
        intent='info'
      />
    </ReqoreControlGroup>
  ),
};

const STATISTIC_SIZES: TSizes[] = ['tiny', 'small', 'normal', 'big', 'huge'];

const renderStatisticMatrix = (variantArgs: Partial<IReqoreStatisticProps>) =>
  STATISTIC_SIZES.map((size) => (
    <ReqoreStatistic
      key={size}
      value='12,345'
      label={`size=${size}`}
      icon='UserLine'
      rounded
      size={size}
      {...variantArgs}
    />
  ));

export const Unpadded: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with no padding.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small'>
      {renderStatisticMatrix({ padded: false })}
    </ReqoreControlGroup>
  ),
};

export const PaddedHorizontalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with padding only on the horizontal axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small'>
      {renderStatisticMatrix({ padded: 'horizontal' })}
    </ReqoreControlGroup>
  ),
};

export const PaddedVerticalOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with padding only on the vertical axis.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small'>
      {renderStatisticMatrix({ padded: 'vertical' })}
    </ReqoreControlGroup>
  ),
};

export const CustomPaddingSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a custom padding size.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small'>
      {STATISTIC_SIZES.map((size) => (
        <ReqoreStatistic
          key={size}
          value='12,345'
          label={`size=${size}, paddingSize='small'`}
          icon='UserLine'
          rounded
          size={size}
          paddingSize='small'
        />
      ))}
    </ReqoreControlGroup>
  ),
};

export const RadiusSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic at every radius size to show the border-radius scale.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='small'>
      {ALL_SIZES.map((radiusSize) => (
        <ReqoreStatistic
          key={radiusSize}
          value='12,345'
          label={`radiusSize="${radiusSize}"`}
          icon='UserLine'
          rounded
          radiusSize={radiusSize}
          size='normal'
        />
      ))}
    </ReqoreControlGroup>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * valueAs — the element the value is written in
 * ---------------------------------------------------------------------------------------------- */

const tiles = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('.reqore-statistic')) as HTMLElement[];

const headingsIn = (element: HTMLElement) =>
  Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) => heading.tagName);

const valueOf = (tile: HTMLElement) =>
  tile.querySelector('.reqore-statistic-value') as HTMLElement;

export const ValueAs: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders four revenue tiles that look the same: the default, whose prefix, value and suffix are three headings, and `valueAs` `"p"`, `"div"` and `"h3"`, which write the whole value as one paragraph, one div or one h3 heading.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup gapSize='huge' wrap>
      {([undefined, 'p', 'div', 'h3'] as const).map((valueAs) => (
        <ReqoreStatistic
          key={valueAs ?? 'default'}
          value='48,200'
          prefix='$'
          suffix='/mo'
          label={valueAs ? `valueAs="${valueAs}"` : 'Default'}
          icon='MoneyDollarCircleLine'
          rounded
          valueAs={valueAs}
        />
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const [plain, paragraph, div, heading] = tiles(canvasElement);

    await expect(headingsIn(plain)).toEqual(['H2', 'H2', 'H2']);
    await expect(headingsIn(paragraph)).toEqual([]);
    await expect(paragraph.querySelector('p.reqore-statistic-value-row')?.textContent).toBe(
      '$48,200/mo'
    );
    await expect(headingsIn(div)).toEqual([]);
    await expect(headingsIn(heading)).toEqual(['H3']);

    // Same look whatever the element: the value's size and weight, and the tile's height.
    const look = (tile: HTMLElement) => {
      const style = getComputedStyle(valueOf(tile));
      return [style.fontSize, style.fontWeight, Math.round(tile.getBoundingClientRect().height)];
    };

    await expect(look(paragraph)).toEqual(look(plain));
    await expect(look(div)).toEqual(look(plain));
    await expect(look(heading)).toEqual(look(plain));
  },
};

/* ------------------------------------------------------------------------------------------------
 * countUp
 * ---------------------------------------------------------------------------------------------- */

const finishedCounting = async (canvasElement: HTMLElement, values: string[]) =>
  waitFor(
    () => {
      expect(tiles(canvasElement).map((tile) => valueOf(tile).textContent)).toEqual(values);
      expect(canvasElement.querySelector('.reqore-statistic-value-final')).toBeNull();
    },
    { timeout: 5000 }
  );

export const CountUp: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders four tiles with `countUp`: they count up from 0 once on screen, keeping the value\'s own format ($48,200, 99.9 with its % suffix, 1.2M), and rest on the values as given. The fourth, "2–4", is not one number and shows at once.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup gapSize='huge' wrap>
      <ReqoreStatistic value='$48,200' label='Revenue' icon='MoneyDollarCircleLine' countUp />
      <ReqoreStatistic
        value={99.9}
        suffix='%'
        label='Uptime'
        intent='success'
        countUp={{ duration: 800 }}
      />
      <ReqoreStatistic value='1.2M' label='Events' countUp={{ duration: 1200 }} />
      <ReqoreStatistic value='2–4' label='Days to fix' countUp />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    await finishedCounting(canvasElement, ['$48,200', '99.9', '1.2M', '2–4']);
  },
};

export const CountUpWhenInView: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a counting tile below the fold of a scroll box: it shows 0 while it is out of view and counts up to 12,345 when the box is scrolled to it.',
      },
    },
  },
  render: () => (
    <div
      className='story-scroll-box'
      style={{ height: 200, width: 360, overflow: 'auto', border: '1px dashed #666' }}
    >
      <div style={{ height: 400, padding: 20 }}>Scroll down to the statistic.</div>
      <ReqoreStatistic value='12,345' label='Orders recovered' rounded countUp />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.story-scroll-box') as HTMLElement;

    // Out of view: the tile waits on its starting value.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const counting = valueOf(tiles(canvasElement)[0]).querySelector('[aria-hidden]');
    await expect(counting?.textContent).toBe('0');

    box.scrollTop = box.scrollHeight;

    await finishedCounting(canvasElement, ['12,345']);
  },
};

/* A label's words stay whole: "DEPENDENCIES" on a 120px KPI tile broke mid-word
   ("DEPEND / ENCI / ES"). A label wraps between its words, and a word breaks only when it alone is
   wider than its tile. A tile narrows to the share its row gives it (min-width 0), so a row that
   sizes its tiles by their content keeps every word whole where it has the room. */

const KPI_TILES = [
  { label: 'Runs', value: 128 },
  { label: 'Dependencies', value: 14 },
  { label: 'Open errors', value: 3 },
];

const tileLabels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('.reqore-statistic-label'));

export const LabelWordsStayWhole: Story = {
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'Renders a row of three KPI tiles on a phone (390 px) that share 316px by their content - Runs, Dependencies and Open errors. Each label keeps its words whole: the Dependencies tile is wider than "DEPENDENCIES", the others give it the room, and no tile reaches past the row.',
      },
    },
  },
  render: () => (
    <div className='kpi-row' style={{ display: 'flex', gap: 8, width: 316 }}>
      {/* the tiles are the row's flex items, each starting from its content's width */}
      {KPI_TILES.map((tile) => (
        <ReqoreStatistic
          key={tile.label}
          label={tile.label}
          value={tile.value}
          style={{ flex: '1 1 auto' }}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('.kpi-row') as HTMLElement;
    await waitFor(() => {
      expect(tileLabels(row)).toHaveLength(KPI_TILES.length);
      for (const label of tileLabels(row)) {
        expect(wordsBrokenAcrossLines(label)).toEqual([]);
      }
    });
    await expectControlsInside(row);
    const rowBox = row.getBoundingClientRect();
    for (const tile of Array.from(row.querySelectorAll<HTMLElement>('.reqore-statistic'))) {
      expect(tile.getBoundingClientRect().right).toBeLessThanOrEqual(rowBox.right + 0.5);
    }
  },
};

export const LabelWordWiderThanItsTile: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a KPI tile in a 100px box whose label is one word wider than any tile: only then is the word broken, and the label stays inside the tile, the tile inside the box.',
      },
    },
  },
  render: () => (
    <div className='narrow-tile-box' style={{ width: 100 }}>
      <ReqoreStatistic label='Supercalifragilisticexpialidocious' value={7} fluid />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.narrow-tile-box') as HTMLElement;
    const label = await waitFor(() => {
      const [found] = tileLabels(box);
      expect(found).toBeTruthy();
      return found;
    });
    await waitFor(() =>
      expect(wordsBrokenAcrossLines(label)).toEqual(['Supercalifragilisticexpialidocious'])
    );
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
    const tile = box.querySelector('.reqore-statistic') as HTMLElement;
    expect(tile.getBoundingClientRect().right).toBeLessThanOrEqual(box.getBoundingClientRect().right + 0.5);
  },
};

/* Four tiles in a 320px grid of four equal columns: a tile is as narrow as its column,
   not as wide as the longest word of its label. Kept at that word's width, "Dependencies" and
   "Connections" pushed the row past its box and the tiles over each other; a word now breaks only
   when it cannot fit its tile, which here is every long one. */

const GRID_TILES = ['Dependencies', 'Connections', 'Workflows', 'Services'];
const GRID_WIDTH = 320;
const GRID_GAP = 8;

export const NarrowGridTilesStayInTheirCells: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders four KPI tiles - Dependencies, Connections, Workflows and Services - in a 320px grid of four equal columns, about 74px each. Each tile is as wide as its column and no wider, the row does not overflow its box, and a label too long for its tile breaks inside its word rather than reaching into the next tile. A label that breaks is centred, line by line, as the ones that fit on one line are.',
      },
    },
  },
  render: () => (
    <div
      className='kpi-grid'
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: GRID_GAP,
        width: GRID_WIDTH,
      }}
    >
      {GRID_TILES.map((label, index) => (
        <ReqoreStatistic key={label} label={label} value={index * 7 + 3} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector('.kpi-grid') as HTMLElement;
    const tiles = await waitFor(() => {
      const found = Array.from(grid.querySelectorAll<HTMLElement>('.reqore-statistic'));
      expect(found).toHaveLength(GRID_TILES.length);
      return found;
    });
    const gridBox = grid.getBoundingClientRect();
    const column = (GRID_WIDTH - GRID_GAP * (GRID_TILES.length - 1)) / GRID_TILES.length;

    // the row stays in its box
    expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth);
    tiles.forEach((tile, index) => {
      const box = tile.getBoundingClientRect();
      const cellLeft = gridBox.left + index * (column + GRID_GAP);
      // each tile in its own cell: no wider than its column, from the cell's left edge
      expect(box.width).toBeLessThanOrEqual(column + 0.5);
      expect(box.left).toBeGreaterThanOrEqual(cellLeft - 0.5);
      expect(box.right).toBeLessThanOrEqual(cellLeft + column + 0.5);
      // and its label inside it
      const label = tile.querySelector('.reqore-statistic-label') as HTMLElement;
      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
      // centred line by line, a broken label as a whole one is (from the review of reqore#708)
      expect(getComputedStyle(label).textAlign).toBe('center');
      const text = document.createRange();
      text.selectNodeContents(label);
      const middle = box.left + box.width / 2;
      Array.from(text.getClientRects()).forEach((line) => {
        expect(Math.abs(line.left + line.width / 2 - middle)).toBeLessThanOrEqual(2);
      });
    });
  },
};

export const WithDescription: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Statistic with a description line under the value — what the number is measured ' +
          'against — and tabular figures, so digits line up when values change.',
      },
    },
  },
  args: {
    value: '8,782',
    label: 'Events processed',
    description: '+5.9% vs the day before',
    align: 'left',
    valueEffect: { tabularNums: true },
  },
};

/** The lines an element's words are drawn on, each as its own box. */
const linesOf = (element: HTMLElement) => {
  const words = document.createRange();
  words.selectNodeContents(element);

  // one box per line: an icon drawn in a line, whose box may have no height, is part of it
  return Array.from(words.getClientRects())
    .filter((line) => line.width > 0)
    .reduce<DOMRect[]>((lines, box) => {
      const holds = (outer: DOMRect, inner: DOMRect) => {
        const middle = inner.top + inner.height / 2;
        return outer.top < middle && middle < outer.bottom;
      };
      const at = lines.findIndex((line) => holds(line, box) || holds(box, line));

      if (at === -1) return [...lines, box];

      const line = lines[at];
      const left = Math.min(line.left, box.left);
      const top = Math.min(line.top, box.top);

      return lines.map((other, index) =>
        index === at
          ? new DOMRect(
              left,
              top,
              Math.max(line.right, box.right) - left,
              Math.max(line.bottom, box.bottom) - top
            )
          : other
      );
    }, []);
};

const WRAPPING_ALIGNS = ['left', 'center', 'right'] as const;

export const WrappedWordsFollowTheAlignment: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three 200px tiles, aligned left, centred and right, each with a description and a trend too long for one line. Every line of the label, the description and the trend sits where its tile is aligned: a wrapped description in a centred tile is centred under its figure, line by line. The trend\'s arrow is on the line of its first word, just before it.',
      },
    },
  },
  render: () => (
    <div className='wrapping-tiles' style={{ display: 'flex', gap: 16 }}>
      {WRAPPING_ALIGNS.map((align) => (
        <div key={align} style={{ width: 200 }}>
          <ReqoreStatistic
            className={`tile-${align}`}
            align={align}
            fluid
            flat={false}
            label='Orders shipped this month'
            value='1,204'
            description='Shipped from both warehouses since the start of the month'
            trend={{ direction: 'up', value: 'Up 4% against the month before' }}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.wrapping-tiles') as HTMLElement;

    await waitFor(() => {
      for (const align of WRAPPING_ALIGNS) {
        const tile = root.querySelector<HTMLElement>(`.tile-${align}`)!;
        const description = tile.querySelector<HTMLElement>('.reqore-statistic-description')!;
        // the story is about words that wrap: the description takes more than one line
        expect(linesOf(description).length).toBeGreaterThan(1);

        for (const selector of [
          '.reqore-statistic-label',
          '.reqore-statistic-description',
          '.reqore-statistic-trend > span',
        ]) {
          const element = tile.querySelector<HTMLElement>(selector)!;
          const box = element.getBoundingClientRect();
          for (const line of linesOf(element)) {
            const at =
              align === 'left'
                ? line.left - box.left
                : align === 'right'
                ? box.right - line.right
                : line.left + line.width / 2 - (box.left + box.width / 2);
            // within a space's width: a line that wraps may keep the space it broke at
            expect([align, selector, Math.abs(at) <= 4 ? 'aligned' : at]).toEqual([
              align,
              selector,
              'aligned',
            ]);
          }
        }

        // the trend's arrow goes with its words: on their first line, before the first
        const trend = tile.querySelector<HTMLElement>('.reqore-statistic-trend')!;
        const arrow = trend.querySelector('svg')!.getBoundingClientRect();
        const words = document.createRange();
        words.selectNodeContents(trend.querySelector<HTMLElement>(':scope > span')!.lastChild!);
        const firstLine = words.getClientRects()[0];
        expect(linesOf(trend.querySelector<HTMLElement>(':scope > span')!).length).toBeGreaterThan(1);
        expect(Math.abs(arrow.top + arrow.height / 2 - (firstLine.top + firstLine.height / 2))).toBeLessThan(2);
        expect(firstLine.left - arrow.right, `${align}: the arrow is by its words`).toBeLessThan(8);
        expect(firstLine.left).toBeGreaterThanOrEqual(arrow.right);
        // and they read on the tile
        expect(
          getContrast(
            getComputedStyle(trend.querySelector(':scope > span')!).color,
            getComputedStyle(tile).backgroundColor
          )
        ).toBeGreaterThanOrEqual(4.5);

        // and the description's box is where its tile puts it: under the figure, centred with it
        if (align === 'center') {
          const figure = tile.querySelector<HTMLElement>('.reqore-statistic-value-row')!;
          const middleOf = (element: HTMLElement) => {
            const rect = element.getBoundingClientRect();
            return rect.left + rect.width / 2;
          };
          expect(Math.abs(middleOf(description) - middleOf(figure))).toBeLessThanOrEqual(1);
        }
      }
    });
  },
};

/** One line: each part of the figure draws one line box, and the row is no taller than its tallest part. */
const expectFigureOnOneLine = (tile: HTMLElement) => {
  const row = tile.querySelector<HTMLElement>('.reqore-statistic-value-row')!;
  const parts = Array.from(
    row.querySelectorAll<HTMLElement>(
      '.reqore-statistic-prefix, .reqore-statistic-value, .reqore-statistic-suffix'
    )
  );
  const tallest = Math.max(...parts.map((part) => part.getBoundingClientRect().height));
  parts.forEach((part) => expect(part.getClientRects()).toHaveLength(1));
  expect(row.getBoundingClientRect().height).toBeLessThanOrEqual(tallest + 1);
};

export const AFigureStaysOnOneLine: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders the same figure, "€ 1,402,331 per day", in a 320px tile and in a 270px one. The figure is one line in both, its prefix and its suffix with it: in the narrow tile the number is cut with an ellipsis and the unit stays whole, rather than the figure breaking across two lines.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup vertical gapSize='big'>
      {[320, 270].map((width) => (
        <div key={width} className={`figure-box-${width}`} style={{ width }}>
          <ReqoreStatistic
            value='1,402,331'
            prefix='€'
            suffix='per day'
            label='Revenue'
            align='left'
            fluid
            rounded
          />
        </div>
      ))}
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const [wide, narrow] = await waitFor(() =>
      [320, 270].map((width) => {
        const tile = canvasElement.querySelector<HTMLElement>(`.figure-box-${width} .reqore-statistic`);
        expect(tile).toBeTruthy();
        return tile!;
      })
    );
    const valueOf = (tile: HTMLElement) => tile.querySelector<HTMLElement>('.reqore-statistic-value')!;
    const suffixOf = (tile: HTMLElement) => tile.querySelector<HTMLElement>('.reqore-statistic-suffix')!;
    await waitFor(() => {
      expectFigureOnOneLine(wide);
      expectFigureOnOneLine(narrow);
      // the wide tile holds the whole number, the narrow one cuts it
      expect(valueOf(wide).scrollWidth).toBeLessThanOrEqual(valueOf(wide).clientWidth);
      expect(valueOf(narrow).scrollWidth).toBeGreaterThan(valueOf(narrow).clientWidth);
    });
    // the unit is whole, inside its tile
    const suffix = suffixOf(narrow);
    expect(suffix.scrollWidth).toBeLessThanOrEqual(suffix.clientWidth);
    expect(suffix.getBoundingClientRect().right).toBeLessThanOrEqual(
      narrow.getBoundingClientRect().right + 0.5
    );
  },
};

export const PrefixAndSuffixEffects: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three figures whose units are styled apart from the number: "98.2 %" with its unit drawn smaller (`suffixEffect`), "$ 48,200" with its currency at full strength in the info colour (`prefixEffect`), and "340 ms" with both defaults, its unit quieter than the number.',
      },
    },
  },
  render: () => (
    <ReqoreControlGroup gapSize='big'>
      <ReqoreStatistic
        className='unit-smaller'
        value={98.2}
        suffix='%'
        label='Success rate'
        suffixEffect={{ textSize: '14px' }}
      />
      <ReqoreStatistic
        className='currency-coloured'
        value='48,200'
        prefix='$'
        label='Revenue'
        prefixEffect={{ opacity: 1, color: 'info' }}
      />
      <ReqoreStatistic value={340} suffix='ms' label='Median response' />
    </ReqoreControlGroup>
  ),
  play: async ({ canvasElement }) => {
    const style = (selector: string) =>
      getComputedStyle(canvasElement.querySelector<HTMLElement>(selector)!);
    await waitFor(() => {
      expect(style('.unit-smaller .reqore-statistic-suffix').fontSize).toBe('14px');
      expect(parseFloat(style('.unit-smaller .reqore-statistic-value').fontSize)).toBeGreaterThan(14);
      expect(style('.currency-coloured .reqore-statistic-prefix').opacity).toBe('1');
      // the default: a unit quieter than its number
      expect(style('.unit-smaller .reqore-statistic-suffix').opacity).toBe('0.6');
    });
  },
};

const FILTERS = ['Running', 'Failing', 'Waiting'];

export const PressedFromTheKeyboard: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three figures that filter a list, each a button: in the tab order and pressed by Enter or Space. Tab reaches Running and Enter shows it; Tab again reaches Failing and Space shows it. The story ends with Failing focused, drawn with the focus ring, and shown.',
      },
    },
  },
  render: () => {
    const [shown, setShown] = useState<string>('everything');

    return (
      <ReqoreControlGroup vertical gapSize='big'>
        <ReqoreControlGroup gapSize='big'>
          {FILTERS.map((filter, index) => (
            <ReqoreStatistic
              key={filter}
              className={`filter-${filter}`}
              value={[12, 2, 5][index]}
              label={filter}
              rounded
              intent={shown === filter ? 'info' : undefined}
              aria-pressed={shown === filter}
              onClick={() => setShown(filter)}
            />
          ))}
        </ReqoreControlGroup>
        <span className='shown-filter'>Showing: {shown}</span>
      </ReqoreControlGroup>
    );
  },
  play: async ({ canvasElement }) => {
    const tile = (filter: string) =>
      canvasElement.querySelector<HTMLElement>(`.filter-${filter}`)!;
    const shown = () => canvasElement.querySelector('.shown-filter')!.textContent;
    await waitFor(() => expect(tile('Running')).toBeTruthy());
    await expect(tile('Running')).toHaveAttribute('role', 'button');

    await userEvent.tab();
    await expect(tile('Running')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(shown()).toBe('Showing: Running'));

    await userEvent.tab();
    await expect(tile('Failing')).toHaveFocus();
    await userEvent.keyboard(' ');
    await waitFor(() => expect(shown()).toBe('Showing: Failing'));
    await expect(tile('Failing')).toHaveAttribute('aria-pressed', 'true');
    // its label reads on the fill it takes, where it was as faint as on a dark tile: at 4.5:1, or as
    // strong as the figure where the fill leaves no more
    const label = tile('Failing').querySelector<HTMLElement>('.reqore-statistic-label')!;
    await waitFor(() => {
      const { opacity, color } = getComputedStyle(label);
      const fill = getComputedStyle(tile('Failing')).backgroundColor;
      const drawn = getContrast(mix(Number(opacity), color, fill), fill);
      const figure = getContrast(getComputedStyle(tile('Failing')).color, fill);
      expect(drawn).toBeGreaterThanOrEqual(Math.min(4.45, figure));
    });
    // where focus is, in the focus ring
    await waitFor(() => expect(getComputedStyle(tile('Failing')).outlineStyle).toBe('solid'));
  },
};

export const WithAFooter: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders two bordered statistics of one height, side by side: one with a bar at its foot, one with a bar under a description. Each bar sits at the bottom of its statistic, inside its padding and as wide as it, so the two bars are on one line.',
      },
    },
  },
  render: () => (
    // Two cells of one row: a grid stretches both to the taller one.
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: 520 }}>
      <ReqoreStatistic
        className='with-footer-short'
        label='Disk used'
        value={72}
        suffix='%'
        padded
        flat={false}
        rounded
        fluid
        footer={<ReqoreProgress fluid size='micro' value={72} intent='warning' />}
      />
      <ReqoreStatistic
        className='with-footer-tall'
        label='Success rate'
        value={98.2}
        suffix='%'
        description='Of the runs that finished since midnight'
        padded
        flat={false}
        rounded
        fluid
        footer={<ReqoreProgress fluid size='micro' value={98.2} intent='success' />}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const statistic = (name: string) =>
      canvasElement.querySelector<HTMLElement>(`.with-footer-${name}`)!;
    const footer = (name: string) =>
      statistic(name).querySelector<HTMLElement>('.reqore-statistic-footer')!;

    await waitFor(() => {
      expect(footer('short')).toBeTruthy();
      expect(footer('tall')).toBeTruthy();
      // Side by side, one height: the shorter one's bar is pushed down to the other's.
      expect(
        Math.abs(
          footer('short').getBoundingClientRect().bottom -
            footer('tall').getBoundingClientRect().bottom
        )
      ).toBeLessThanOrEqual(0.5);
    });
    ['short', 'tall'].forEach((name) => {
      const box = statistic(name).getBoundingClientRect();
      const style = getComputedStyle(statistic(name));
      const inset = (side: 'Top' | 'Right' | 'Bottom' | 'Left') =>
        parseFloat(style[`padding${side}`]) + parseFloat(style[`border${side}Width`]);
      const foot = footer(name).getBoundingClientRect();

      // Inside the border and the padding, at the bottom, across the whole width.
      expect(Math.abs(foot.bottom - (box.bottom - inset('Bottom')))).toBeLessThan(1);
      expect(Math.abs(foot.left - (box.left + inset('Left')))).toBeLessThan(1);
      expect(Math.abs(foot.right - (box.right - inset('Right')))).toBeLessThan(1);
      expect(footer(name).firstElementChild!.getBoundingClientRect().height).toBeGreaterThan(0);
    });
  },
};

const COMING: IReqoreStatisticProps = {
  label: 'Orders today',
  value: '4,204',
  trend: { direction: 'up', value: '+12%' },
  description: 'Since midnight',
  padded: true,
  flat: false,
  rounded: true,
  fluid: true,
  footer: <ReqoreProgress fluid size='micro' value={64} intent='info' />,
};

export const Skeleton: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a statistic still coming beside the same statistic arrived. The one still coming keeps its label and its footer and draws pulsing bars where its figure, trend and description will be, each on its own line, so both are the same height and their labels sit level.',
      },
    },
  },
  render: () => (
    // Two cells of one row, each sized by its own content: a grid row would hide a difference.
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, width: 520 }}>
      <ReqoreStatistic {...COMING} className='coming-skeleton' skeleton />
      <ReqoreStatistic {...COMING} className='coming-arrived' />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = (name: string, part = '') =>
      canvasElement
        .querySelector<HTMLElement>(`.coming-${name}${part ? ` ${part}` : ''}`)!
        .getBoundingClientRect();

    await waitFor(() => {
      expect(canvasElement.querySelector('.coming-skeleton')).toHaveAttribute('aria-busy', 'true');
      expect(canvasElement.querySelector('.coming-arrived')).not.toHaveAttribute('aria-busy');
    });
    // Nothing moves when the figure arrives: the same height, the label and footer level.
    expect(Math.abs(box('skeleton').height - box('arrived').height)).toBeLessThanOrEqual(1);
    ['.reqore-statistic-label', '.reqore-statistic-footer'].forEach((part) =>
      expect(Math.abs(box('skeleton', part).top - box('arrived', part).top)).toBeLessThanOrEqual(1)
    );
    // Bars for the figure, the trend's arrow and words, and the description.
    const bars = canvasElement.querySelectorAll<HTMLElement>(
      '.coming-skeleton .reqore-statistic-skeleton'
    );

    expect(bars).toHaveLength(4);
    bars.forEach((bar) => expect(bar.getBoundingClientRect().height).toBeGreaterThan(6));
    expect(canvasElement.querySelector('.coming-skeleton')!.textContent).not.toMatch(/4,204/);
  },
};
