import { StoryFn, StoryObj } from '@storybook/react';
import { expect, userEvent, waitFor } from 'storybook/test';
import { useEffect, useState } from 'react';
import ReqoreProgress, { IReqoreProgressProps } from '../../components/Progress';
import { ReqoreControlGroup } from '../../index';
import { StoryMeta } from '../utils';

const meta = {
  title: 'Utilities/Progress',
  component: ReqoreProgress,
} as StoryMeta<typeof ReqoreProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<IReqoreProgressProps> = (args) => {
  return (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} />
      <ReqoreProgress {...args} value={25} />
      <ReqoreProgress {...args} value={50} />
      <ReqoreProgress {...args} value={75} />
      <ReqoreProgress {...args} value={100} />
    </ReqoreControlGroup>
  );
};

const SizesTemplate: StoryFn<IReqoreProgressProps> = (args) => {
  return (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} size='micro' label='Micro' showValue />
      <ReqoreProgress {...args} size='tiny' label='Tiny' showValue />
      <ReqoreProgress {...args} size='small' label='Small' showValue />
      <ReqoreProgress {...args} size='normal' label='Normal' showValue />
      <ReqoreProgress {...args} size='big' label='Big' showValue />
      <ReqoreProgress {...args} size='huge' label='Huge' showValue />
      <ReqoreProgress {...args} size='massive' label='Massive' showValue />
    </ReqoreControlGroup>
  );
};

const IntentsTemplate: StoryFn<IReqoreProgressProps> = (args) => {
  return (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} label='Default' showValue />
      <ReqoreProgress {...args} intent='info' label='Info' showValue />
      <ReqoreProgress {...args} intent='success' label='Success' showValue />
      <ReqoreProgress {...args} intent='warning' label='Warning' showValue />
      <ReqoreProgress {...args} intent='danger' label='Danger' showValue />
      <ReqoreProgress {...args} intent='pending' label='Pending' showValue />
      <ReqoreProgress {...args} intent='muted' label='Muted' showValue />
    </ReqoreControlGroup>
  );
};

/** Where the live values stop, so every capture of the story shows the same frame. */
const LIVE_UPDATE_SETTLES_AT = 60;

const LiveUpdateTemplate: StoryFn<IReqoreProgressProps> = (args) => {
  const [value, setValue] = useState(0);

  // One step of 5 every 300ms, up to where the values settle.
  useEffect(() => {
    if (value >= LIVE_UPDATE_SETTLES_AT) {
      return undefined;
    }

    const step = setTimeout(
      () => setValue((prev) => Math.min(prev + 5, LIVE_UPDATE_SETTLES_AT)),
      300
    );
    return () => clearTimeout(step);
  }, [value]);

  return (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={value} label='Downloading...' showValue />
      <ReqoreProgress {...args} value={value} intent='success' label='Installing...' showValue />
      <ReqoreProgress
        {...args}
        value={value}
        intent='info'
        size='big'
        label='Processing...'
        showValue
        icon='DownloadLine'
      />
    </ReqoreControlGroup>
  );
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress in its default configuration.',
      },
    },
  },
  render: Template,
  args: {
    value: 0,
  },
};

export const WithLabels: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with labels applied.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={45} label='Uploading files...' showValue />
      <ReqoreProgress {...args} value={80} label='Processing data' showValue intent='info' />
      <ReqoreProgress {...args} value={100} label='Complete!' showValue intent='success' />
      <ReqoreProgress {...args} value={30} label='With custom value' showValue={false} />
    </ReqoreControlGroup>
  ),
};

export const WithIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with icons on the items.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={65} label='Downloading...' showValue icon='DownloadLine' />
      <ReqoreProgress
        {...args}
        value={45}
        label='Uploading...'
        showValue
        icon='UploadLine'
        intent='info'
      />
      <ReqoreProgress
        {...args}
        value={100}
        label='Completed'
        showValue
        icon='CheckLine'
        intent='success'
      />
      <ReqoreProgress
        {...args}
        value={20}
        label='Error occurred'
        showValue
        icon='ErrorWarningLine'
        rightIcon='CloseLine'
        intent='danger'
      />
    </ReqoreControlGroup>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: SizesTemplate,
  args: {
    value: 65,
  },
};

export const Intents: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress at every intent (info, success, warning, danger, pending, muted) so the intent palette is visible side by side.',
      },
    },
  },
  render: IntentsTemplate,
  args: {
    value: 70,
  },
};

export const Indeterminate: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress in an indeterminate state.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} indeterminate label='Loading...' />
      <ReqoreProgress
        {...args}
        indeterminate
        intent='info'
        label='Please wait...'
        icon='TimeLine'
      />
      <ReqoreProgress {...args} indeterminate intent='success' label='Almost there...' />
      <ReqoreProgress {...args} indeterminate intent='warning' size='big' label='Processing...' />
      <ReqoreProgress
        {...args}
        indeterminate
        intent='pending'
        size='huge'
        label='Working...'
        icon='Loader4Line'
      />
    </ReqoreControlGroup>
  ),
};

export const AnimatedStripes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with animated stripes.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={50} animated label='Default animated' showValue />
      <ReqoreProgress {...args} value={65} animated intent='info' label='Info animated' showValue />
      <ReqoreProgress
        {...args}
        value={80}
        animated
        intent='success'
        label='Success animated'
        showValue
        size='big'
      />
      <ReqoreProgress
        {...args}
        value={45}
        animated
        intent='warning'
        label='Warning animated'
        showValue
      />
      <ReqoreProgress
        {...args}
        value={30}
        animated
        intent='danger'
        label='Danger animated'
        showValue
        size='huge'
      />
    </ReqoreControlGroup>
  ),
};

export const LiveUpdate: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders three progress bars whose value updates live, rising by 5% every 300ms until it settles at 60%. The play waits until every bar shows 60% and its fill has glided to that width, so the capture is the same each time.',
      },
    },
  },
  render: LiveUpdateTemplate,
  play: async ({ canvasElement }) => {
    await waitFor(
      () =>
        expect(
          Array.from(canvasElement.querySelectorAll('.reqore-progress-value')).map(
            (label) => label.textContent
          )
        ).toEqual(Array(3).fill(`${LIVE_UPDATE_SETTLES_AT}%`)),
      { timeout: 6000 }
    );
    // The fill glides to a new width (0.3s): wait until each bar has arrived.
    await waitFor(() =>
      canvasElement.querySelectorAll<HTMLElement>('.reqore-progress-bar').forEach((bar) => {
        const track = bar.parentElement as HTMLElement;
        expect(
          Math.abs(
            bar.getBoundingClientRect().width - (track.clientWidth * LIVE_UPDATE_SETTLES_AT) / 100
          )
        ).toBeLessThan(0.5);
      })
    );
  },
};

export const WithTooltip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with a tooltip attached.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress
        {...args}
        value={80}
        tooltip={{
          content: 'Rich tooltip content',
          intent: 'info',
          openOnMount: true,
          placement: 'right',
        }}
        label='With rich tooltip'
        showValue
        intent='info'
      />
      <ReqoreProgress
        {...args}
        value={65}
        tooltip='This is a progress tooltip'
        label='Hover me'
        showValue
      />
    </ReqoreControlGroup>
  ),
  play: async () => {
    // This story is meant to be tested visually by hovering over the progress bars to see the tooltips.
    userEvent.hover(document.querySelectorAll('.reqore-progress')[1]!);
  },
};

export const Fluid: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with fluid set so it fills the available horizontal space.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreProgress {...args} value={50} fluid label='Full width progress' showValue />
      <ReqoreProgress
        {...args}
        value={75}
        fluid
        intent='success'
        showValue
        size='big'
        label='Large fluid progress'
        icon='CheckLine'
      />
    </ReqoreControlGroup>
  ),
};

export const WithBorder: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with a border applied.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={50} flat={false} label='With border' showValue />
      <ReqoreProgress
        {...args}
        value={75}
        flat={false}
        intent='info'
        label='Info with border'
        showValue
      />
      <ReqoreProgress
        {...args}
        value={90}
        flat={false}
        intent='success'
        label='Success with border'
        showValue
      />
    </ReqoreControlGroup>
  ),
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress in its disabled state.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={50} disabled label='Disabled progress' showValue />
      <ReqoreProgress {...args} value={75} disabled intent='info' label='Disabled info' showValue />
    </ReqoreControlGroup>
  ),
};

export const WithTargetMarker: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with a target marker rendered on the bar.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px', paddingTop: '24px' }}>
      <ReqoreProgress
        {...args}
        value={45}
        target={80}
        intent='warning'
        label='Approaching target'
        showValue
      />
      <ReqoreProgress
        {...args}
        value={78}
        target={90}
        intent='info'
        label='AI coverage'
        showValue
      />
      <ReqoreProgress
        {...args}
        value={95}
        target={90}
        intent='success'
        label='Past target'
        showValue
      />
      <ReqoreProgress
        {...args}
        value={50}
        target={75}
        targetLabel='Goal'
        targetColor='success:lighten:2'
        label='Custom target label and color'
        showValue
      />
      <ReqoreProgress
        {...args}
        value={30}
        target={60}
        showTargetLabel={false}
        label='Marker without label'
        showValue
      />
    </ReqoreControlGroup>
  ),
};

export const NotRounded: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Progress with rounded corners disabled.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big' style={{ width: '400px' }}>
      <ReqoreProgress {...args} value={50} rounded={false} label='Square corners' showValue />
      <ReqoreProgress
        {...args}
        value={75}
        rounded={false}
        intent='success'
        size='big'
        label='Large square'
        showValue
      />
    </ReqoreControlGroup>
  ),
};
