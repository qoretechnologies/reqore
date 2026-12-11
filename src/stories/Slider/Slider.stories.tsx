import { StoryObj } from '@storybook/react';
import { expect, waitFor } from 'storybook/test';
import { useState } from 'react';
import ReqoreControlGroup from '../../components/ControlGroup';
import { ReqoreSlider } from '../../components/Slider';
import { StoryMeta } from '../utils';
import { DisabledArg, IconArg, MinimalArg, SizeArg } from '../utils/args';

const meta = {
  title: 'Form/Slider',
  component: ReqoreSlider,
  argTypes: {
    ...MinimalArg,
    ...SizeArg,
    ...DisabledArg,
    ...IconArg('icon', 'Icon'),
    ...IconArg('rightIcon', 'Right Icon'),
    fluid: {
      control: 'boolean',
      defaultValue: true,
    },
    labelsPosition: {
      control: 'select',
      defaultValue: 'top',
      options: ['top', 'bottom'],
    },
  },
  args: {
    value: [2, 9.6],
    min: 0,
    max: 10,
    fluid: true,
  },
  render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <>
        <ReqoreControlGroup style={{ width: '100%' }} vertical gapSize='huge'>
          <ReqoreSlider {...args} value={value[0]} onChange={(min) => setValue([min, value[1]])} />

          <ReqoreSlider {...args} value={value} onChange={setValue} />
          <ReqoreControlGroup gapSize='huge'>
            <ReqoreSlider
              {...args}
              orientation='vertical'
              value={value[0]}
              onChange={(min) => setValue([min, value[1]])}
            />
            <ReqoreSlider {...args} orientation='vertical' value={value} onChange={setValue} />
          </ReqoreControlGroup>
        </ReqoreControlGroup>
      </>
    );
  },
} as StoryMeta<typeof ReqoreSlider>;
type Story = StoryObj<typeof meta>;

export default meta;
export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider in its default configuration.',
      },
    },
  },};
export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider in its disabled state.',
      },
    },
  },
  args: {
    disabled: true,
  },
};

export const WithIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with icons on the items.',
      },
    },
  },
  args: {
    icon: 'VolumeDownLine',
    rightIcon: 'VolumeUpLine',
  },
};
export const WithIntent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with an intent applied.',
      },
    },
  },
  args: {
    intent: 'success',
  },
  render(args, ctx) {
    return (
      <ReqoreControlGroup vertical gapSize='huge'>
        {meta.render({ ...args, intent: 'info' }, ctx)}
        {meta.render({ ...args, intent: 'success', showLabels: true }, ctx)}
        {meta.render(
          {
            ...args,
            intent: 'warning',
            showLabels: true,
            minLabelProps: { intent: 'info' },
            icon: 'WeiboFill',
          },
          ctx
        )}
        {meta.render({ ...args, intent: 'danger' }, ctx)}
      </ReqoreControlGroup>
    );
  },
};
export const WithLabels: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with labels applied. The value beside each thumb is shown whole, however narrow the thumb.',
      },
    },
  },
  args: {
    showLabels: true,
  },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      await expect(canvasElement.querySelectorAll('.reqore-tag').length).toBeGreaterThan(0);
    });

    // Neither cut by the tag's edge nor ended in an ellipsis inside it.
    for (const tag of Array.from(canvasElement.querySelectorAll<HTMLElement>('.reqore-tag'))) {
      await expect(tag.scrollWidth).toBeLessThanOrEqual(tag.clientWidth + 1);

      for (const label of Array.from(tag.querySelectorAll<HTMLElement>('.reqore-tag-label'))) {
        await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
      }
    }
  },
};
export const WithLabelsBelow: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with labels positioned below the elements.',
      },
    },
  },
  args: {
    showLabels: true,
    labelsPosition: 'bottom',
  },
};
export const WithLabelsAndIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with both labels and icons.',
      },
    },
  },
  args: {
    ...WithLabels.args,
    ...WithIcons.args,
  },
};

export const WithCurrentValueOverThumb: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with the current value shown over the thumb.',
      },
    },
  },
  args: {
    ...WithLabels.args,
    ...WithIcons.args,
    displayCurrentValueOverThumb: true,
  },
};

export const WithSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with a specific size applied.',
      },
    },
  },
  args: {
    ...WithLabels.args,
    ...WithIcons.args,
    size: 'small',
  },
};

export const WithEffect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Slider with a visual effect applied.',
      },
    },
  },
  args: {
    showLabels: true,
    effect: {
      gradient: {
        direction: 'to right bottom',
        colors: { 0: '#ca74da', 100: '#521b6e' },
        animate: 'active',
      },
      spaced: 2,
      uppercase: true,
      weight: 'thick',
      textSize: 'small',
    },

    rangeProps: {
      effect: {
        gradient: {
          direction: 'to right bottom',
          colors: { 0: '#f9f9f9', 100: '#ca55a9' },
          animate: 'always',
        },
      },
    },
    thumbProps: {
      effect: {
        gradient: {
          direction: 'to right bottom',
          colors: { 0: '#f9f9f9', 100: '#ca55a9' },
          animate: 'active',
        },
      },
    },

    currentMaxLabelProps: {
      effect: {
        gradient: {
          type: 'radial',
          colors: { 0: '#41baea', 100: '#80ffd9' },
          animate: 'hover',
        },
      },
    },
  },
};
