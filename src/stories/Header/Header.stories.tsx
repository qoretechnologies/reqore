import { StoryFn, StoryObj } from '@storybook/react';
import { expect } from 'storybook/test';
import { IReqoreTheme } from '../../constants/theme';
import { ReqoreControlGroup, ReqoreHeading, ReqorePanel, ReqoreParagraph } from '../../index';
import { StoryMeta } from '../utils';
import { IntentArg } from '../utils/args';
import { requiredElement } from '../utils/required';
import { PHONE_STORY } from '../utils/touchScreen';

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

/** A theme whose hero headline is larger and heavier than Reqore's own. */
const HERO_TYPE: Partial<IReqoreTheme> = {
  typeScale: { display: 56, displayCompact: 34, displayWeight: 800 },
};

/** A page's hero headline in Reqore's own theme and in one that names its own, above a level 1 and 2 heading. */
const DisplayTemplate: StoryFn<typeof ReqoreHeading> = () => (
  <ReqoreControlGroup vertical gapSize='big' style={{ maxWidth: 720 }}>
    <ReqoreHeading size={1} appearance='display' className='hero-own'>
      Every queue, one page
    </ReqoreHeading>
    <ReqoreHeading size={1} appearance='display' customTheme={HERO_TYPE} className='hero-themed'>
      Ship on time, every time
    </ReqoreHeading>
    <ReqoreHeading
      size={1}
      appearance='display'
      customTheme={HERO_TYPE}
      effect={{ lineHeight: 1.05 }}
      className='hero-tighter'
    >
      Two lines of a headline, set tighter than the rest
    </ReqoreHeading>
    <ReqoreHeading size={1} className='level-one'>
      A level 1 heading
    </ReqoreHeading>
    <ReqoreHeading size={2}>A level 2 heading</ReqoreHeading>
  </ReqoreControlGroup>
);

const styleOf = (canvasElement: HTMLElement, selector: string) =>
  getComputedStyle(requiredElement(selector, selector, canvasElement));

export const ADisplayHeadlineAboveTheHeadings: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Renders a page's hero headline (appearance='display') above a level 1 and a level 2 heading: in Reqore's " +
          "own theme at 48px, in a theme that names its own display type at 56px and weight 800, and once more with " +
          'its line height set tighter (effect.lineHeight). Each is larger than a level 1 heading and set tight.',
      },
    },
  },
  render: DisplayTemplate,
  play: async ({ canvasElement }) => {
    const own = styleOf(canvasElement, 'h1.hero-own');
    await expect(own.fontSize).toBe('48px');
    await expect(parseFloat(own.lineHeight)).toBeCloseTo(48 * 1.1, 1);
    await expect(parseFloat(own.letterSpacing)).toBeCloseTo(-0.96, 2);
    await expect(parseFloat(own.fontSize)).toBeGreaterThan(
      parseFloat(styleOf(canvasElement, '.level-one').fontSize)
    );
    const themed = styleOf(canvasElement, '.hero-themed');
    await expect(themed.fontSize).toBe('56px');
    await expect(themed.fontWeight).toBe('800');
    await expect(parseFloat(styleOf(canvasElement, '.hero-tighter').lineHeight)).toBeCloseTo(56 * 1.05, 1);
  },
};

export const ADisplayHeadlineOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          "Renders the same hero headlines on a phone: each takes its theme's compact size, 32px in Reqore's own " +
          'theme and 34px in one that names its own, and wraps inside the screen.',
      },
    },
  },
  render: DisplayTemplate,
  play: async ({ canvasElement }) => {
    await expect(styleOf(canvasElement, 'h1.hero-own').fontSize).toBe('32px');
    await expect(styleOf(canvasElement, '.hero-themed').fontSize).toBe('34px');
    for (const selector of ['.hero-own', '.hero-themed', '.hero-tighter']) {
      const hero = requiredElement(selector, selector, canvasElement);
      await expect(hero.scrollWidth).toBeLessThanOrEqual(hero.clientWidth + 1);
      await expect(hero.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    }
  },
};
