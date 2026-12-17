import { StoryFn, StoryObj } from '@storybook/react';
import { expect } from 'storybook/test';
import { IReqoreTheme } from '../../constants/theme';
import { ReqoreControlGroup, ReqoreHeading, ReqorePanel, ReqoreParagraph } from '../../index';
import { StoryMeta } from '../utils';
import { IntentArg } from '../utils/args';

const meta = {
  title: 'Other/Heading',
  component: ReqoreHeading,
  argTypes: {
    ...IntentArg,
  },
} as StoryMeta<typeof ReqoreHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<typeof ReqoreHeading> = (args) => {
  return (
    <ReqoreControlGroup gapSize='big' vertical>
      <ReqoreHeading size={1} {...args}>
        This is a heading
      </ReqoreHeading>
      <ReqoreHeading size={2} {...args}>
        This is a heading
      </ReqoreHeading>
      <ReqoreHeading size={3} {...args}>
        This is a heading
      </ReqoreHeading>
      <ReqoreHeading size={4} {...args}>
        This is a heading
      </ReqoreHeading>
      <ReqoreHeading size={5} {...args}>
        This is a heading
      </ReqoreHeading>
      <ReqoreHeading size={6} {...args}>
        This is a heading
      </ReqoreHeading>
      <ReqoreHeading size={1} {...args} tooltip={{ content: 'Nice tooltip', openOnMount: true }}>
        This is a heading with tooltip
      </ReqoreHeading>
    </ReqoreControlGroup>
  );
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading in its default configuration.',
      },
    },
  },
  render: Template,
};

export const Success: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with intent="success".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'success',
  },
};

export const Danger: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with intent="danger".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'danger',
  },
};

export const Warning: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with intent="warning".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'warning',
  },
};

export const Info: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with intent="info".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'info',
  },
};

export const Pending: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with intent="pending".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'pending',
  },
};

export const Muted: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with intent="muted".',
      },
    },
  },
  render: Template,

  args: {
    intent: 'muted',
  },
};

export const Effect: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Heading with a gradient/typography effect applied.',
      },
    },
  },
  render: Template,

  args: {
    effect: {
      gradient: { colors: { 0: '#5e0acc', 100: '#c008c0' } },
      spaced: 4,
      weight: 'bold',
      uppercase: true,
    },
  },
};

/** A theme that names its sections in sentence case, in a secondary grey. */
const SENTENCE_CASE_LABELS: Partial<IReqoreTheme> = {
  text: { secondary: '#a6a6af' },
  uppercaseLabels: false,
};

/** A page's section: its name (an h2) above two cards whose titles are h3. */
const SectionTemplate: StoryFn<typeof ReqoreHeading> = () => (
  <ReqoreControlGroup vertical gapSize='normal' style={{ width: 360 }}>
    <ReqoreHeading size={2} appearance='section' className='section-name'>
      Recent runs
    </ReqoreHeading>
    <ReqorePanel label='order-sync' flat={false} fluid>
      <ReqoreParagraph>Finished in 2 minutes.</ReqoreParagraph>
    </ReqorePanel>
    <ReqorePanel label='invoice-export' flat={false} fluid>
      <ReqoreParagraph>Finished in 4 minutes.</ReqoreParagraph>
    </ReqorePanel>
  </ReqoreControlGroup>
);

/** The section's name and the first card's title, as drawn. */
const sectionAndTitle = (canvasElement: HTMLElement) => {
  const section = canvasElement.querySelector<HTMLElement>('h2.section-name');
  const title = canvasElement.querySelector<HTMLElement>('.reqore-panel-title .reqore-heading');
  if (!section || !title) {
    throw new Error('the section heading or a card title is missing');
  }
  const sectionStyle = getComputedStyle(section);
  // higher in the outline, smaller on the page
  return {
    section: sectionStyle,
    smallerThanTitle:
      parseFloat(sectionStyle.fontSize) < parseFloat(getComputedStyle(title).fontSize),
  };
};

export const SectionHeadings: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a page's section: a heading with appearance='section' (an h2) above two cards. In Reqore's own theme a section's name is a small, bold, tracked uppercase label, smaller than the card titles under it.",
      },
    },
  },
  render: SectionTemplate,
  play: async ({ canvasElement }) => {
    const { section, smallerThanTitle } = sectionAndTitle(canvasElement);
    await expect(smallerThanTitle).toBe(true);
    await expect(section.textTransform).toBe('uppercase');
    await expect(parseFloat(section.letterSpacing)).toBe(1);
  },
};

export const SectionHeadingsInSentenceCase: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders the same section in a theme that sets its labels in sentence case (uppercaseLabels false) and its secondary text in a grey: the section's name takes both, with no tracking, and stays smaller than the card titles under it.",
      },
    },
  },
  render: SectionTemplate,
  args: {
    otherThemeOptions: SENTENCE_CASE_LABELS,
  },
  play: async ({ canvasElement }) => {
    const { section, smallerThanTitle } = sectionAndTitle(canvasElement);
    await expect(smallerThanTitle).toBe(true);
    await expect(section.textTransform).toBe('none');
    await expect(parseFloat(section.letterSpacing) || 0).toBe(0);
    await expect(section.color).toBe('rgb(166, 166, 175)');
  },
};
