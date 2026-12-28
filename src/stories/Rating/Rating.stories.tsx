import { StoryFn, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, userEvent, waitFor } from 'storybook/test';
import ReqoreRating, { IReqoreRatingProps } from '../../components/Rating';
import { ReqoreControlGroup } from '../../index';
import { StoryMeta } from '../utils';

const meta = {
  title: 'Form/Rating',
  component: ReqoreRating,
} as StoryMeta<typeof ReqoreRating>;

export default meta;
type Story = StoryObj<typeof meta>;

const InteractiveTemplate: StoryFn<IReqoreRatingProps> = (args) => {
  const [value, setValue] = useState(args.value ?? 3);

  return <ReqoreRating {...args} label='Rating' value={value} onChange={setValue} />;
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating in its default configuration.',
      },
    },
  },
  render: InteractiveTemplate,
  args: {
    value: 3,
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating at every size (tiny through huge) so the size scale is visible side by side.',
      },
    },
  },
  render: (args) => {
    const [values, setValues] = useState<Record<string, number>>({});
    const sizes = ['micro', 'tiny', 'small', 'normal', 'big', 'huge', 'massive'] as const;

    return (
      <ReqoreControlGroup vertical gapSize='big'>
        {sizes.map((size) => (
          <ReqoreRating
            key={size}
            {...args}
            size={size}
            label={size}
            value={values[size] ?? 3}
            onChange={(v) => setValues((prev) => ({ ...prev, [size]: v }))}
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
          'Renders Rating at every intent (info, success, warning, danger, pending, muted) so the intent palette is visible side by side.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreRating {...args} value={4} label='Default' />
      <ReqoreRating {...args} value={4} label='Info' intent='info' />
      <ReqoreRating {...args} value={4} label='Success' intent='success' />
      <ReqoreRating {...args} value={4} label='Warning' intent='warning' />
      <ReqoreRating {...args} value={4} label='Danger' intent='danger' />
      <ReqoreRating {...args} value={4} label='Pending' intent='pending' />
      <ReqoreRating {...args} value={4} label='Muted' intent='muted' />
    </ReqoreControlGroup>
  ),
};

export const HalfStars: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating with half-star precision enabled.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(2.5);

    return (
      <ReqoreRating {...args} label='Half stars' value={value} onChange={setValue} allowHalf />
    );
  },
};

export const CustomIcons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating with custom icons on the items.',
      },
    },
  },
  render: (args) => {
    const [hearts, setHearts] = useState(3);
    const [thumbs, setThumbs] = useState(2);

    return (
      <ReqoreControlGroup vertical gapSize='big'>
        <ReqoreRating
          {...args}
          label='Hearts'
          value={hearts}
          onChange={setHearts}
          filledIcon='HeartFill'
          emptyIcon='HeartLine'
          halfIcon='HeartLine'
          intent='danger'
        />
        <ReqoreRating
          {...args}
          label='Thumbs'
          value={thumbs}
          onChange={setThumbs}
          filledIcon='ThumbUpFill'
          emptyIcon='ThumbUpLine'
          halfIcon='ThumbUpLine'
          intent='success'
        />
      </ReqoreControlGroup>
    );
  },
};

export const ReadOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating in its read-only state.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreRating {...args} value={4} label='Default' readOnly />
      <ReqoreRating {...args} value={3} label='Success' readOnly intent='success' />
      <ReqoreRating
        {...args}
        value={2.5}
        label='Warning (half)'
        readOnly
        allowHalf
        intent='warning'
      />
    </ReqoreControlGroup>
  ),
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating in its disabled state.',
      },
    },
  },
  render: (args) => (
    <ReqoreControlGroup vertical gapSize='big'>
      <ReqoreRating {...args} value={3} label='Default' disabled />
      <ReqoreRating {...args} value={4} label='Info' disabled intent='info' />
    </ReqoreControlGroup>
  ),
};

export const CustomMax: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating with a custom maximum value.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(7);

    return (
      <ReqoreRating
        {...args}
        label='Rating (out of 10)'
        value={value}
        onChange={setValue}
        max={10}
      />
    );
  },
};

export const NoLabelAndRatingValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating without the label or rating value.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(7);

    return <ReqoreRating {...args} showRatingValue={false} value={value} onChange={setValue} />;
  },
};

export const WithIconProps: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating with custom icon props applied.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(4);

    return (
      <ReqoreControlGroup vertical gapSize='big'>
        <ReqoreRating
          {...args}
          label='Spinning icons'
          value={value}
          onChange={setValue}
          iconProps={{ animation: 'spin' }}
          intent='warning'
        />
        <ReqoreRating
          {...args}
          label='Rotated icons'
          value={value}
          onChange={setValue}
          iconProps={{ rotation: 15 }}
          intent='success'
        />
      </ReqoreControlGroup>
    );
  },
};

export const AllowClear: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Rating with a clear button available.',
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(3);

    return (
      <ReqoreRating
        {...args}
        label='Click the same star again to clear'
        value={value}
        onChange={setValue}
        allowClear
      />
    );
  },
};

export const WithATooltipKeepsItsKeyboard: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a rating of 3 with a tooltip. Tabbed to, it is a slider named Rating, and the right arrow key sets it to 4, as a rating with no tooltip does.',
      },
    },
    // Interaction-only: the play is the guard; `Basic` pictures a rating.
    qlip: { skip: true },
  },
  render: InteractiveTemplate,
  args: {
    value: 3,
    tooltip: 'How useful was it?',
  },
  play: async ({ canvasElement }) => {
    const rating = await waitFor(() => {
      const element = canvasElement.querySelector<HTMLElement>('.reqore-rating');
      expect(element, 'the rating is drawn').toBeTruthy();
      return element!;
    });
    await userEvent.tab();
    await expect(document.activeElement, 'Tab reaches the rating').toBe(rating);
    await expect(rating.getAttribute('role')).toBe('slider');
    await expect(rating.getAttribute('aria-label')).toBe('Rating');
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(rating.getAttribute('aria-valuenow')).toBe('4'));
  },
};
