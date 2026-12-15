import { expect, fireEvent, userEvent, waitFor } from 'storybook/test';
import { StoryFn, StoryObj } from '@storybook/react';
import { noop } from 'lodash';
import { useState } from 'react';
import { useMount } from 'react-use';
import { _testsClickButton, _testsWaitForText } from '../../../__tests__/utils';
import { MODAL_CONTENT_LINE_PX, MODAL_MIN_HEIGHT } from '../../components/Drawer';
import { IReqoreModalProps } from '../../components/Modal';
import { sleep } from '../../helpers/utils';
import {
  NARROW_DIALOG_WIDTHS,
  ReqoreButton,
  ReqoreCollection,
  ReqoreModal,
  ReqoreP,
  ReqorePanel,
  ReqoreSegmentedControl,
  useReqoreProperty,
} from '../../index';
import { StoryMeta } from '../utils';
import { FlatArg, IntentArg, argManager } from '../utils/args';
import { expectLabelsClearTheirCorners } from '../utils/cornerClearance';
import { dragPointer } from '../utils/pointer';
import { requiredElement } from '../utils/required';
import { PHONE_STORY } from '../utils/touchScreen';

import { ThemedSurface } from '../utils/themedSurface';
const { createArg } = argManager<IReqoreModalProps>();

const meta = {
  title: 'Dialogs/Modal',
  component: ReqoreModal,
  args: {
    isOpen: true,
    label: 'This is a test',
    blur: 3,
    opacity: 1,
    hasBackdrop: true,
    width: '80vw',
    height: '50vh',
  },
  argTypes: {
    ...IntentArg,
    ...FlatArg,
    ...createArg('isOpen', {
      type: 'boolean',
      defaultValue: true,
      name: 'Is Open',
      description: 'Whether the modal is open or not',
    }),
    ...createArg('label', {
      defaultValue: 'This is a test',
      name: 'Label',
      type: 'string',
    }),
    ...createArg('blur', {
      defaultValue: 3,
      name: 'Backdrop blur',
      type: 'number',
    }),
    ...createArg('opacity', {
      defaultValue: 1,
      name: 'Modal Opacity',
      type: 'number',
    }),
    ...createArg('hasBackdrop', {
      defaultValue: true,
      name: 'Has Backdrop',
      type: 'boolean',
    }),
    ...createArg('width', {
      defaultValue: '80vw',
      name: 'Width',
      type: 'string',
    }),
    ...createArg('height', {
      defaultValue: '50vh',
      name: 'Height',
      type: 'string',
    }),
    /* The resize FLOORS, as distinct from the sizes above: those are where the
       modal opens, these are how small a drag may take it. Discoverable here
       because a consumer who does not know they exist declares neither, and
       inherits a floor sized for reqore's chrome rather than for their own
       content. */
    ...createArg('minWidth', {
      name: 'Minimum width',
      type: 'string',
      description:
        "The width the modal cannot be dragged below. Defaults to `minSize`, then to `MODAL_MIN_WIDTH` (200px). Units: `px`, `%`, `vw`, `vh` only — anything else (a bare number, `rem`, `em`, `vmin`, `vmax`) reads as NaN in the drag clamp and the floor is lost.",
    }),
    ...createArg('minHeight', {
      name: 'Minimum height',
      type: 'string',
      description:
        "The height the modal cannot be dragged below. Defaults to `minSize`, then to `MODAL_MIN_HEIGHT` (80px). Same unit rule as `minWidth`.",
    }),
    ...createArg('minSize', {
      name: 'Minimum size (both axes)',
      type: 'string',
      description:
        'The floor for whichever of `minWidth` / `minHeight` is not given. On an edge drawer it is the only floor, and defaults to `DRAWER_MIN_SIZE` (150px). Same unit rule as `minWidth`.',
    }),
    ...createArg('draggable', {
      name: 'Draggable',
      type: 'boolean',
      defaultValue: false,
      description:
        'Whether the modal can be moved by dragging its title bar (`move` cursor). Opt-in, and only where the pointer can hover. Resizing keeps working, a drag never starts on the close button, an action or a resize handle, the title bar stays inside the viewport, and the position resets when the modal opens again.',
    }),
  },
} as StoryMeta<typeof ReqoreModal>;

export default meta;
type Story = StoryObj<typeof meta>;

const Template: StoryFn<
  IReqoreModalProps & { confirm?: boolean; modalProps?: IReqoreModalProps }
> = ({ modalProps, ...args }) => {
  const [isOpen, setIsOpen] = useState(args.isOpen);
  const confirmAction = useReqoreProperty('confirmAction');
  const [count, setCount] = useState(0);

  const handleConfirm = () => {
    confirmAction({
      content: 'How is the wheather going to be?',
      label: 'Tell me something',
      onConfirm: noop,
      onCancel: noop,
      modalProps: modalProps,
    });
    setCount(count + 1);
  };

  useMount(() => {
    console.log(args);
    if (args.confirm) {
      handleConfirm();
    }
  });

  return (
    <>
      <ReqorePanel label='Just some background text' padded>
        By impossible of in difficulty discovered celebrated ye. Justice joy manners boy met resolve
        produce. Bed head loud next plan rent had easy add him. As earnestly shameless elsewhere
        defective estimable fulfilled of. Esteem my advice it an excuse enable. Few household
        abilities believing determine zealously his repulsive. To open draw dear be by side like.
        Allow miles wound place the leave had. To sitting subject no improve studied limited. Ye
        indulgence unreserved connection alteration appearance my an astonished. Up as seen sent
        make he they of. Her raising and himself pasture believe females. Fancy she stuff after
        aware merit small his. Charmed esteems luckily age out. At ourselves direction believing do
        he departure. Celebrated her had sentiments understood are projection set. Possession ye no
        mr unaffected remarkably at. Wrote house in never fruit up. Pasture imagine my garrets an
        he. However distant she request behaved see nothing. Talking settled at pleased an of me
        brother weather. Breakfast procuring nay end happiness allowance assurance frankness. Met
        simplicity nor difficulty unreserved who. Entreaties mr conviction dissimilar me astonished
        estimating cultivated. On no applauded exquisite my additions. Pronounce add boy estimable
        nay suspected. You sudden nay elinor thirty esteem temper. Quiet leave shy you gay off asked
        large style. Rooms oh fully taken by worse do. Points afraid but may end law lasted. Was out
        laughter raptures returned outweigh. Luckily cheered colonel me do we attacks on highest
        enabled. Tried law yet style child. Bore of true of no be deal. Frequently sufficient in be
        unaffected. The furnished she concluded depending procuring concealed. In to am attended
        desirous raptures declared diverted confined at. Collected instantly remaining up certainly
        to necessary as. Over walk dull into son boy door went new. At or happiness commanded
        daughters as. Is handsome an declared at received in extended vicinity subjects. Into miss
        on he over been late pain an. Only week bore boy what fat case left use. Match round scale
        now sex style far times. Your me past an much. Able an hope of body. Any nay shyness article
        matters own removal nothing his forming. Gay own additions education satisfied the
        perpetual. If he cause manor happy. Without farther she exposed saw man led. Along on happy
        could cease green oh. Her old collecting she considered discovered. So at parties he warrant
        oh staying. Square new horses and put better end. Sincerity collected happiness do is
        contented. Sigh ever way now many. Alteration you any nor unsatiable diminution reasonable
        companions shy partiality. Leaf by left deal mile oh if easy. Added woman first get led joy
        not early jokes. As am hastily invited settled at limited civilly fortune me. Really spring
        in extent an by. Judge but built gay party world. Of so am he remember although required.
        Bachelor unpacked be advanced at. Confined in declared marianne is vicinity. It sportsman
        earnestly ye preserved an on. Moment led family sooner cannot her window pulled any. Or
        raillery if improved landlord to speaking hastened differed he. Furniture discourse
        elsewhere yet her sir extensive defective unwilling get. Why resolution one motionless you
        him thoroughly. Noise is round to in it quick timed doors. Written address greatly get
        attacks inhabit pursuit our but. Lasted hunted enough an up seeing in lively letter. Had
        judgment out opinions property the supplied.
      </ReqorePanel>
      <ReqoreModal
        {...args}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        bottomActions={[
          { label: 'Confirm', intent: 'success', position: 'right', onClick: handleConfirm },
          { label: 'Cancel', intent: 'danger', position: 'left' },
        ]}
      >
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
        labore et dolore magna aliqua. Sit amet purus gravida quis blandit turpis cursus in hac.
        Ultricies lacus sed turpis tincidunt. Ac tincidunt vitae semper quis lectus nulla at.
        Aliquam vestibulum morbi blandit cursus risus at ultrices. Risus feugiat in ante metus
        dictum. Enim blandit volutpat maecenas volutpat. Nulla posuere sollicitudin aliquam ultrices
        sagittis orci a scelerisque. Mollis nunc sed id semper risus in hendrerit gravida. Sem nulla
        pharetra diam sit amet nisl suscipit. Congue eu consequat ac felis donec et odio
        pellentesque diam. Augue mauris augue neque gravida in fermentum et sollicitudin. Nulla
        pellentesque dignissim enim sit amet venenatis urna. Nunc sed blandit libero volutpat sed.
        Mi in nulla posuere sollicitudin. Eu consequat ac felis donec et odio pellentesque diam.
        Viverra nam libero justo laoreet sit amet cursus sit amet. Posuere sollicitudin aliquam
        ultrices sagittis orci a scelerisque. Et netus et malesuada fames ac. Arcu non odio euismod
        lacinia at quis risus sed vulputate. Sapien eget mi proin sed libero enim sed. Suspendisse
        faucibus interdum posuere lorem ipsum. In est ante in nibh mauris cursus. Urna cursus eget
        nunc scelerisque. Mi eget mauris pharetra et ultrices neque. Turpis nunc eget lorem dolor
        sed viverra ipsum nunc aliquet. Id aliquet lectus proin nibh. At auctor urna nunc id cursus.
        Erat pellentesque adipiscing commodo elit at imperdiet. Ipsum dolor sit amet consectetur
        adipiscing elit. Suspendisse interdum consectetur libero id faucibus nisl. Leo vel orci
        porta non pulvinar neque laoreet. Ut diam quam nulla porttitor massa. By impossible of in
        difficulty discovered celebrated ye. Justice joy manners boy met resolve produce. Bed head
        loud next plan rent had easy add him. As earnestly shameless elsewhere defective estimable
        fulfilled of. Esteem my advice it an excuse enable. Few household abilities believing
        determine zealously his repulsive. To open draw dear be by side like. Allow miles wound
        place the leave had. To sitting subject no improve studied limited. Ye indulgence unreserved
        connection alteration appearance my an astonished. Up as seen sent make he they of. Her
        raising and himself pasture believe females. Fancy she stuff after aware merit small his.
        Charmed esteems luckily age out. At ourselves direction believing do he departure.
        Celebrated her had sentiments understood are projection set. Possession ye no mr unaffected
        remarkably at. Wrote house in never fruit up. Pasture imagine my garrets an he. However
        distant she request behaved see nothing. Talking settled at pleased an of me brother
        weather. Breakfast procuring nay end happiness allowance assurance frankness. Met simplicity
        nor difficulty unreserved who. Entreaties mr conviction dissimilar me astonished estimating
        cultivated. On no applauded exquisite my additions. Pronounce add boy estimable nay
        suspected. You sudden nay elinor thirty esteem temper. Quiet leave shy you gay off asked
        large style. Rooms oh fully taken by worse do. Points afraid but may end law lasted. Was out
        laughter raptures returned outweigh. Luckily cheered colonel me do we attacks on highest
        enabled. Tried law yet style child. Bore of true of no be deal. Frequently sufficient in be
        unaffected. The furnished she concluded depending procuring concealed. In to am attended
        desirous raptures declared diverted confined at. Collected instantly remaining up certainly
        to necessary as. Over walk dull into son boy door went new. At or happiness commanded
        daughters as. Is handsome an declared at received in extended vicinity subjects. Into miss
        on he over been late pain an. Only week bore boy what fat case left use. Match round scale
        now sex style far times. Your me past an much. Able an hope of body. Any nay shyness article
        matters own removal nothing his forming. Gay own additions education satisfied the
        perpetual. If he cause manor happy. Without farther she exposed saw man led. Along on happy
        could cease green oh. Her old collecting she considered discovered. So at parties he warrant
        oh staying. Square new horses and put better end. Sincerity collected happiness do is
        contented. Sigh ever way now many. Alteration you any nor unsatiable diminution reasonable
        companions shy partiality. Leaf by left deal mile oh if easy. Added woman first get led joy
        not early jokes. As am hastily invited settled at limited civilly fortune me. Really spring
        in extent an by. Judge but built gay party world. Of so am he remember although required.
        Bachelor unpacked be advanced at. Confined in declared marianne is vicinity. It sportsman
        earnestly ye preserved an on. Moment led family sooner cannot her window pulled any. Or
        raillery if improved landlord to speaking hastened differed he. Furniture discourse
        elsewhere yet her sir extensive defective unwilling get. Why resolution one motionless you
        him thoroughly. Noise is round to in it quick timed doors. Written address greatly get
        attacks inhabit pursuit our but. Lasted hunted enough an up seeing in lively letter. Had
        judgment out opinions property the supplied. By impossible of in difficulty discovered
        celebrated ye. Justice joy manners boy met resolve produce. Bed head loud next plan rent had
        easy add him. As earnestly shameless elsewhere defective estimable fulfilled of. Esteem my
        advice it an excuse enable. Few household abilities believing determine zealously his
        repulsive. To open draw dear be by side like. Allow miles wound place the leave had. To
        sitting subject no improve studied limited. Ye indulgence unreserved connection alteration
        appearance my an astonished. Up as seen sent make he they of. Her raising and himself
        pasture believe females. Fancy she stuff after aware merit small his. Charmed esteems
        luckily age out. At ourselves direction believing do he departure. Celebrated her had
        sentiments understood are projection set. Possession ye no mr unaffected remarkably at.
        Wrote house in never fruit up. Pasture imagine my garrets an he. However distant she request
        behaved see nothing. Talking settled at pleased an of me brother weather. Breakfast
        procuring nay end happiness allowance assurance frankness. Met simplicity nor difficulty
        unreserved who. Entreaties mr conviction dissimilar me astonished estimating cultivated. On
        no applauded exquisite my additions. Pronounce add boy estimable nay suspected. You sudden
        nay elinor thirty esteem temper. Quiet leave shy you gay off asked large style. Rooms oh
        fully taken by worse do. Points afraid but may end law lasted. Was out laughter raptures
        returned outweigh. Luckily cheered colonel me do we attacks on highest enabled. Tried law
        yet style child. Bore of true of no be deal. Frequently sufficient in be unaffected. The
        furnished she concluded depending procuring concealed. In to am attended desirous raptures
        declared diverted confined at. Collected instantly remaining up certainly to necessary as.
        Over walk dull into son boy door went new. At or happiness commanded daughters as. Is
        handsome an declared at received in extended vicinity subjects. Into miss on he over been
        late pain an. Only week bore boy what fat case left use. Match round scale now sex style far
        times. Your me past an much. Able an hope of body. Any nay shyness article matters own
        removal nothing his forming. Gay own additions education satisfied the perpetual. If he
        cause manor happy. Without farther she exposed saw man led. Along on happy could cease green
        oh. Her old collecting she considered discovered. So at parties he warrant oh staying.
        Square new horses and put better end. Sincerity collected happiness do is contented. Sigh
        ever way now many. Alteration you any nor unsatiable diminution reasonable companions shy
        partiality. Leaf by left deal mile oh if easy. Added woman first get led joy not early
        jokes. As am hastily invited settled at limited civilly fortune me. Really spring in extent
        an by. Judge but built gay party world. Of so am he remember although required. Bachelor
        unpacked be advanced at. Confined in declared marianne is vicinity. It sportsman earnestly
        ye preserved an on. Moment led family sooner cannot her window pulled any. Or raillery if
        improved landlord to speaking hastened differed he. Furniture discourse elsewhere yet her
        sir extensive defective unwilling get. Why resolution one motionless you him thoroughly.
        Noise is round to in it quick timed doors. Written address greatly get attacks inhabit
        pursuit our but. Lasted hunted enough an up seeing in lively letter. Had judgment out
        opinions property the supplied.
      </ReqoreModal>
    </>
  );
};

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal in its default configuration.',
      },
    },
  },
  render: Template,
};

export const SetsThePageBehindItBack: Story = {
  parameters: {
    docs: {
      description: {
        story: `Renders a dialog over a busy page with the default backdrop: the page behind it is blurred a little and covered by a scrim darker than the page, so the dialog stands in front of the panels around it rather than blending with them. Drawers and sheets use the same backdrop.`,
      },
    },
  },
  args: { width: '480px', height: undefined },
  render: (args) => (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {Array.from({ length: 6 }, (_, index) => (
          <ReqorePanel key={index} label={`Panel ${index + 1}`} padded>
            <ReqoreP>Text on the page behind the dialog, which should not compete with it.</ReqoreP>
          </ReqorePanel>
        ))}
      </div>
      <ReqoreModal {...args} blur={undefined} label='Welcome' onClose={noop}>
        <ReqoreP>The dialog in front of the page.</ReqoreP>
      </ReqoreModal>
    </>
  ),
  play: async () => {
    await _testsWaitForText('The dialog in front of the page.');
    /* The screenshot tool turns every backdrop-filter off for its capture (headless Chromium draws one
       black) and leaves that sheet on the page, so a story played after a captured one reads none.
       This story measures the dialog's own CSS: it takes the sheet out for the check and puts it back
       for the capture. */
    const captureOverrides = document.getElementById('__qlip-capture-style-overrides');
    const captureOverridesHost = captureOverrides?.parentNode;
    captureOverrides?.remove();
    try {
      // one an earlier story left open may sit beside it; this dialog's is the blurred one
      await waitFor(
        () =>
          expect(
            Array.from(document.querySelectorAll<HTMLElement>('.reqore-drawer-backdrop')).map(
              (el) => getComputedStyle(el).backdropFilter
            )
          ).toContain('blur(5px)'),
        { timeout: 5000 }
      );
    } finally {
      if (captureOverrides && captureOverridesHost) captureOverridesHost.appendChild(captureOverrides);
    }
  },
};

export const ConfirmationModal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal with the confirmation modal wired in.',
      },
    },
  },
  render: Template,

  args: {
    confirm: true,
  },
};

/** Opens a destructive confirmation as a caller would, under the app's defaults. */
const AsksToDelete = () => {
  const confirmAction = useReqoreProperty('confirmAction');
  useMount(() => {
    confirmAction({
      title: 'Delete this job?',
      description: 'Its runs and their logs go with it.',
      intent: 'danger',
      confirmButtonIntent: 'danger',
      confirmLabel: 'Delete',
      onConfirm: noop,
    });
  });
  return null;
};

export const ConfirmationWithAppDefaults: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A destructive confirmation under app-wide defaults (`options.confirmations`): a solid dialog (`surfaceOpacity: 1`) over an unblurred backdrop (`backdropBlur: 0`), the intent on the icon only (`intentLook: \'icon\'`), no "Are you sure you want to proceed?" line under a title that already asks (`content: null`), and the Cancel button in the app\'s own words (`cancelLabel: \'Keep it\'`). The call still names its own confirm label and intent.',
      },
    },
  },
  render: () => <AsksToDelete />,
  args: {
    options: {
      confirmations: {
        surfaceOpacity: 1,
        backdropBlur: 0,
        intentLook: 'icon',
        content: null,
        cancelLabel: 'Keep it',
      },
    },
  },
  play: async () => {
    await _testsWaitForText('Delete this job?');
    await _testsWaitForText('Keep it');
    await expect(document.body).not.toHaveTextContent('Are you sure you want to proceed?');
  },
};

/** A confirmation whose message is a warning the reader has to see whole before they confirm. */
const RETRY_WARNING =
  'If ReleaseSupplierPayment had already done part of its work before it failed — sent a ' +
  'payment, or created a shipment — that part may happen again. Check the supplier’s account ' +
  'and the carrier’s bookings first. Retry runs the order again from the step that failed, with ' +
  'the data it has now.';

/** A message no screen holds: it has to scroll, and the buttons must stay in reach. */
const HUGE_MESSAGE = Array.from(
  { length: 150 },
  (_, line) => `Line ${line + 1} of a message that is genuinely huge.`
).join(' ');

/** App-wide defaults an app can open every confirmation with. */
const APP_CONFIRMATIONS = {
  content: null,
  backdropBlur: 0,
  intentLook: 'icon' as const,
};

const AsksToRetry = ({ description = RETRY_WARNING }: { description?: string }) => {
  const confirmAction = useReqoreProperty('confirmAction');
  useMount(() => {
    confirmAction({
      title: 'Retry this order?',
      description,
      intent: 'warning',
      confirmLabel: 'Retry',
      onConfirm: noop,
    });
  });
  return null;
};

/** The confirmation's message box, once the dialog is open. */
const confirmationMessage = async (): Promise<HTMLElement> => {
  await _testsWaitForText('Retry this order?');
  return requiredElement<HTMLElement>(
    '.reqore-confirmation-modal .reqore-panel-title-description',
    "the confirmation's message"
  );
};

/** The message is there whole: not clamped, not clipped, every word of it rendered. */
const expectWholeMessage = async (message: HTMLElement, text: string) => {
  await expect(message.textContent).toBe(text);
  await expect(getComputedStyle(message).webkitLineClamp).toMatch(/^(none|)$/);
  await expect(message.scrollHeight).toBeLessThanOrEqual(message.clientHeight + 1);
};

/** How many lines `element`'s text is laid out on. */
const linesOf = (element: HTMLElement): number => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size;
};

/** Both buttons are on screen, inside the viewport, where a reader can press them. */
const expectButtonsInReach = async () => {
  const buttons = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.reqore-confirmation-modal .reqore-panel-bottom-actions button'
    )
  );
  for (const name of ['Cancel', 'Retry']) {
    const button = buttons.find((candidate) => candidate.textContent?.trim() === name);
    await expect(button, `the ${name} button`).toBeTruthy();
    const rect = button!.getBoundingClientRect();
    await expect(rect.height).toBeGreaterThan(0);
    await expect(rect.top).toBeGreaterThanOrEqual(0);
    await expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
  }
};

/** The dialog ends at its buttons: its floor kept no line for the content it does not show, and is not
 *  even a fraction of a pixel taller than what the dialog holds. */
const expectNothingUnderTheButtons = async () => {
  const buttons = requiredElement<HTMLElement>(
    '.reqore-confirmation-modal .reqore-panel-bottom-actions',
    "the confirmation's buttons"
  );
  const box = buttons.closest<HTMLElement>('.reqore-drawer-resizable')!;
  const bottomEdge = parseFloat(getComputedStyle(box).borderBottomWidth) || 0;
  const buttonsMargin = parseFloat(getComputedStyle(buttons).marginBottom) || 0;
  await expect(
    Math.abs(
      box.getBoundingClientRect().bottom -
        bottomEdge -
        (buttons.getBoundingClientRect().bottom + buttonsMargin)
    )
  ).toBeLessThan(0.05);
};

/** The confirmation's title bar reads as one line: its icon just before the title and centred on it,
 *  its close button at the end of the bar on the same line, and the message on a row of its own under
 *  all three, however long the message is. */
const expectIconAndCloseOnTheTitleLine = async () => {
  const title = requiredElement<HTMLElement>(
    '.reqore-confirmation-modal .reqore-panel-title-label-and-badges > :first-child',
    "the confirmation's title"
  );
  const bar = title.closest<HTMLElement>('.reqore-panel-title')!;
  const icon = bar.querySelector<HTMLElement>('.reqore-panel-title-icon');
  const close = bar.querySelector<HTMLElement>('.reqore-drawer-close-button');
  const message = bar.querySelector<HTMLElement>('.reqore-panel-title-description');
  await expect(icon, 'the icon is in the title bar').toBeTruthy();
  await expect(close, 'the close button is in the title bar').toBeTruthy();
  await expect(message, 'the message is in the title bar').toBeTruthy();

  const middleOf = (rect: DOMRect) => rect.top + rect.height / 2;
  const titleBox = title.getBoundingClientRect();
  const iconBox = icon!.getBoundingClientRect();
  const closeBox = close!.getBoundingClientRect();
  const barBox = bar.getBoundingClientRect();

  // The icon is the title's: right before it, on its line.
  await expect(iconBox.right).toBeLessThanOrEqual(titleBox.left + 0.5);
  await expect(titleBox.left - iconBox.right).toBeLessThan(16);
  await expect(Math.abs(middleOf(iconBox) - middleOf(titleBox))).toBeLessThanOrEqual(2);
  // The close button ends the bar, on the title's line, as on every other dialog.
  await expect(closeBox.left).toBeGreaterThanOrEqual(titleBox.right);
  await expect(barBox.right - closeBox.right).toBeLessThanOrEqual(
    (parseFloat(getComputedStyle(bar).paddingRight) || 0) + 4
  );
  await expect(Math.abs(middleOf(closeBox) - middleOf(titleBox))).toBeLessThanOrEqual(2);
  // The message comes under the three of them.
  await expect(message!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    Math.max(titleBox.bottom, iconBox.bottom, closeBox.bottom) - 0.5
  );
};

export const ConfirmationShowsItsWholeMessage: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A retry confirmation whose message warns that a payment or a shipment may happen again. Its warning icon sits just before the title and its close button at the end of the title bar, both on the title\'s line; the whole message is shown on its own row under them, wrapped, with no line clamp and nothing clipped, above Cancel and Retry, and the dialog ends at its buttons. Its title starts clear of the dialog\'s 14px corner.',
      },
    },
  },
  render: () => <AsksToRetry />,
  args: {
    otherThemeOptions: { panel: { radius: 14 } },
    options: { confirmations: APP_CONFIRMATIONS },
  },
  play: async () => {
    const message = await confirmationMessage();
    await expectWholeMessage(message, RETRY_WARNING);
    // More than two lines: a panel's default clamp of 2 would have cut it at "part of its…".
    await expect(linesOf(message)).toBeGreaterThan(2);
    // Measured once the dialog has finished opening: until then it is drawn scaled down.
    await waitFor(async () => {
      await expectButtonsInReach();
      await expectIconAndCloseOnTheTitleLine();
      await expect(
        expectLabelsClearTheirCorners(
          requiredElement('.reqore-confirmation-modal', 'the confirmation')
        )
      ).toBe(1);
    });
  },
};

export const ConfirmationShowsItsWholeMessageOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'The same retry confirmation on a phone (390 px): the dialog takes the screen less a 16px gutter each side, the warning icon, the title and the close button share the title bar\'s first line, and the message wraps under them to as many lines as it needs — shown whole, nothing clipped — with Cancel and Retry on screen under it.',
      },
    },
  },
  render: () => <AsksToRetry />,
  args: {
    otherThemeOptions: { panel: { radius: 14 } },
    options: { confirmations: APP_CONFIRMATIONS },
  },
  play: async () => {
    const message = await confirmationMessage();
    await expectWholeMessage(message, RETRY_WARNING);
    // More than two lines: a panel's default clamp of 2 would have cut it at "If…".
    await expect(linesOf(message)).toBeGreaterThan(2);
    await waitFor(async () => {
      await expectButtonsInReach();
      await expectIconAndCloseOnTheTitleLine();
    });
  },
};

export const ConfirmationWithAHugeMessage: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A confirmation whose message is far longer than the screen: the message scrolls in its own box, at most half the screen tall, while the title line above it (the warning icon, the title and the close button at its end) and Cancel and Retry below it stay on screen.',
      },
    },
  },
  render: () => <AsksToRetry description={HUGE_MESSAGE} />,
  args: {
    options: { confirmations: APP_CONFIRMATIONS },
  },
  play: async () => {
    const message = await confirmationMessage();
    await expect(message.textContent).toBe(HUGE_MESSAGE);
    await expect(message.scrollHeight).toBeGreaterThan(message.clientHeight);
    await expect(message.clientHeight).toBeLessThanOrEqual(window.innerHeight / 2 + 1);
    await expect(getComputedStyle(message).overflowY).toBe('auto');
    await waitFor(() => expectButtonsInReach());
    await waitFor(() => expectIconAndCloseOnTheTitleLine());
    await waitFor(() => expectNothingUnderTheButtons());
  },
};

/** A modal opened as a caller would, with a button to open it again after it closes. */
const SearchDialog = ({ titleBar }: { titleBar?: boolean }) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <>
      <ReqoreButton id='reopen' onClick={() => setIsOpen(true)}>
        Open search
      </ReqoreButton>
      <ReqoreModal
        isOpen={isOpen}
        label='Search'
        titleBar={titleBar}
        onClose={() => setIsOpen(false)}
        width='520px'
      >
        <ReqoreP>Type to search workflows, jobs and services.</ReqoreP>
      </ReqoreModal>
    </>
  );
};

/** The width a modal is drawn at: its sized box, the one with an inline width. */
const drawnWidth = () => {
  const root = document.querySelector<HTMLElement>('.reqore-modal')!;
  const sized = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))].find(
    (element) => element.style.width
  )!;
  return sized.getBoundingClientRect().width;
};

export const AFormDialogTakesTheAppsWidth: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A dialog that gives no width of its own, in an app that sets narrower dialog widths (`options.dialogWidth: NARROW_DIALOG_WIDTHS`): a form dialog is 720px wide on a wide screen, where 80vw was about 1,500px here and 2,100px on a wider one.',
      },
    },
  },
  args: { options: { dialogWidth: NARROW_DIALOG_WIDTHS } },
  render: () => (
    <ReqoreModal isOpen label='Add a connection'>
      <ReqoreP>Name the connection and say where it points.</ReqoreP>
    </ReqoreModal>
  ),
  play: async () => {
    await waitFor(() => expect(Math.round(drawnWidth())).toBe(720));
  },
};

export const AWideDialogTakesTheAppsWideWidth: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A dialog that says it is wide (`wide`), in an app that sets narrower dialog widths: 960px. A dialog\'s own `width` still wins over both.',
      },
    },
  },
  args: { options: { dialogWidth: NARROW_DIALOG_WIDTHS } },
  render: () => (
    <ReqoreModal isOpen wide label='Compare the two versions'>
      <ReqoreP>The left column is the saved version; the right is yours.</ReqoreP>
    </ReqoreModal>
  ),
  play: async () => {
    await waitFor(() => expect(Math.round(drawnWidth())).toBe(960));
  },
};

export const WithoutTitleBar: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A modal with `titleBar={false}`: no label, icon or close button above its content — for a dialog whose content already says what it is, such as a command palette. Escape still closes it, and its `label` ("Search") is the dialog\'s accessible name.',
      },
    },
  },
  render: () => <SearchDialog titleBar={false} />,
  play: async () => {
    await _testsWaitForText('Type to search workflows, jobs and services.');
    await expect(document.querySelector('.reqore-modal .reqore-panel-title')).toBeNull();
    await expect(document.querySelector('[role="dialog"][aria-label="Search"]')).not.toBeNull();
    await fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      expect(document.querySelector('[role="dialog"][aria-label="Search"]')).toBeNull()
    );
    // Open again, so the capture shows the dialog without its bar.
    await _testsClickButton({ selector: '#reopen' });
    await _testsWaitForText('Type to search workflows, jobs and services.');
  },
};

export const OnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'A modal opened on a phone (390 px), asked to be 520px wide: it takes the screen less the page\'s 16px gutter each side (`phoneWidth`, held to `calc(100vw - 32px)`), where 80vw left about 40px each side and a third of the screen unused.',
      },
    },
  },
  render: () => <SearchDialog />,
  play: async () => {
    await _testsWaitForText('Type to search workflows, jobs and services.');
    const { clientWidth } = document.documentElement;
    await waitFor(() => {
      const box = document.querySelector('.reqore-modal') as HTMLElement;
      expect(Math.round(box.getBoundingClientRect().width)).toBe(clientWidth - 32);
    });
  },
};

export const ATwoLineTitleKeepsItsCloseBesideItOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'A full-width dialog on a phone (390 px) whose title, "Reference workflows, services and more", takes two lines. The close button stays on the right of the title, on its line, and the title is whole: under the title it would cost the dialog a line for one icon.',
      },
    },
  },
  render: () => (
    <ReqoreModal
      isOpen
      icon='LinksLine'
      label='Reference workflows, services and more'
      width='100%'
      blur={3}
      onClose={noop}
    >
      <ReqoreP>Pick what this message is about.</ReqoreP>
    </ReqoreModal>
  ),
  play: async () => {
    await _testsWaitForText('Pick what this message is about.');
    // the title has had its frames to measure itself and settle
    await sleep(300);
    const modal = requiredElement('.reqore-modal', 'the dialog');
    const header = requiredElement('.reqore-panel-title-header', 'the title', modal);
    const actions = requiredElement('.reqore-panel-title-actions', 'the title bar’s actions', modal);
    const title = header.getBoundingClientRect();
    const close = actions.getBoundingClientRect();
    const where = `title ${title.left}–${title.right} × ${title.top}–${title.bottom}, close ${close.left}–${close.right} × ${close.top}–${close.bottom}`;

    // on the title's line: the close button starts above the title's last line ends, to its right
    await expect(close.top, `the close button is on the title's line (${where})`).toBeLessThan(title.bottom);
    await expect(close.left, `the close button is right of the title (${where})`).toBeGreaterThanOrEqual(
      title.right - 1
    );
    // the title is whole
    for (const box of [header, ...Array.from(header.querySelectorAll<HTMLElement>('*'))]) {
      await expect(box.scrollWidth, `${box.className} keeps its words`).toBeLessThanOrEqual(box.clientWidth + 1);
    }
  },
};

const REPORT_ACTIONS: IReqoreModalProps['bottomActions'] = [
  { label: 'Cancel', position: 'left', minimal: true, flat: true, className: 'story-cancel' },
  {
    label: 'Say what went wrong to send it',
    position: 'right',
    icon: 'SendPlaneLine',
    intent: 'info',
    responsive: false,
    className: 'story-send',
  },
];

/** A report dialog whose Send says what is missing: a long primary beside a Cancel. */
const ReportDialog = () => (
  <ReqoreModal isOpen label='Report a problem' width='520px' bottomActions={REPORT_ACTIONS}>
    <ReqoreP>What went wrong?</ReqoreP>
  </ReqoreModal>
);

const cancelAndSend = () => ({
  bar: document.querySelector<HTMLElement>('.reqore-modal .reqore-panel-bottom-actions')!,
  cancel: document.querySelector<HTMLElement>('.reqore-modal .story-cancel')!,
  send: document.querySelector<HTMLElement>('.reqore-modal .story-send')!,
});

/** Every word of a button is drawn: none of its boxes is cut short. */
const expectWholeWords = (button: HTMLElement) => {
  for (const box of [button, ...Array.from(button.querySelectorAll<HTMLElement>('*'))]) {
    expect(box.scrollWidth, `${box.className} keeps its words`).toBeLessThanOrEqual(box.clientWidth + 1);
  }
};

export const ALongActionStacksTheActionsOnAPhone: Story = {
  tags: ['touch'],
  globals: PHONE_STORY.globals,
  parameters: {
    ...PHONE_STORY.parameters,
    docs: {
      description: {
        story:
          'A dialog on a phone (390 px) whose primary action says what is missing ("Say what went wrong to send it") beside a Cancel. The two do not fit on one line, so they stack, each as wide as the bar, the primary on top, and Cancel keeps its word: on one line it was cut to "Can…".',
      },
    },
  },
  render: () => <ReportDialog />,
  play: async () => {
    await _testsWaitForText('What went wrong?');
    await waitFor(() => expect(cancelAndSend().bar.dataset.stacked).toBe('true'));
    const { bar, cancel, send } = cancelAndSend();
    await expect(send.getBoundingClientRect().bottom).toBeLessThanOrEqual(cancel.getBoundingClientRect().top);
    const barWidth = bar.getBoundingClientRect().width;
    for (const button of [cancel, send]) {
      await expect(button.getBoundingClientRect().width).toBeGreaterThan(barWidth * 0.8);
      expectWholeWords(button);
    }
    await expect(cancel.textContent).toBe('Cancel');
    // a sheet's words sit in the middle of its buttons
    const words = cancel.querySelector<HTMLElement>('.reqore-button-text-content')!.getBoundingClientRect();
    const box = cancel.getBoundingClientRect();
    await expect(Math.abs(words.left - box.left - (box.right - words.right))).toBeLessThanOrEqual(2);
  },
};

export const ALongActionStaysBesideCancelWhereItFits: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The same dialog on a desktop: the long primary and the Cancel fit on one line, so they stay on it, Cancel at the start and the primary at the end.',
      },
    },
  },
  render: () => <ReportDialog />,
  play: async () => {
    await _testsWaitForText('What went wrong?');
    // the bar has had its frame to measure itself
    await sleep(300);
    const { bar, cancel, send } = cancelAndSend();
    await expect(bar.dataset.stacked).toBeUndefined();
    await expect(Math.round(send.getBoundingClientRect().top)).toBe(
      Math.round(cancel.getBoundingClientRect().top)
    );
    await expect(cancel.getBoundingClientRect().right).toBeLessThan(send.getBoundingClientRect().left);
    expectWholeWords(cancel);
    expectWholeWords(send);
  },
};

export const BasicWithConfirmationOnClose: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal with a warning confirmation on close. The confirmation is drawn in the warning colour; the page behind it is set back by the same neutral dark scrim as behind any dialog, never tinted.',
      },
    },
  },
  render: Template,

  args: {
    confirmOnClose: {
      label: 'You sure?',
      intent: 'warning',
      content: 'Are you sure you want to close this modal?',
      cancelIcon: 'EmotionHappyLine',
      confirmIcon: 'EmotionSadLine',
      confirmLabel: 'Yes',
      cancelButtonIntent: 'info',
    },
  },

  play: async () => {
    await _testsWaitForText('This is a test');
    await fireEvent.click(document.querySelector('.reqore-drawer-close-button'));
    await _testsWaitForText('Are you sure you want to close this modal?');

    // The dialog carries its intent; the page behind it does not. Every backdrop, the modal's and the
    // warning confirmation's over it, is a neutral scrim: taken from the confirmation's own theme, it
    // turned the whole page orange.
    const scrims = Array.from(document.querySelectorAll<HTMLElement>('.reqore-drawer-backdrop'), (el) =>
      getComputedStyle(el).backgroundColor
    );

    await expect(scrims.length).toBeGreaterThanOrEqual(2);

    for (const scrim of scrims) {
      const [r, g, b] = scrim.match(/[\d.]+/g)!.map(Number);

      await expect(r).toBe(g);
      await expect(g).toBe(b);
    }
  },
};

export const CustomZIndex: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal with a custom z-index applied.',
      },
    },
  },
  render: Template,

  args: {
    confirm: true,
    customZIndex: 99999,
  },
};

export const CustomZIndexOnConfirmationDialog: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal with a custom z-index applied to the confirmation dialog.',
      },
    },
  },
  render: Template,

  args: {
    confirm: true,
    customZIndex: 99999,
    // @ts-ignore
    modalProps: {
      customZIndex: 100000,
      children: <ReqoreP intent='pending'> Hello there, You did not expect me did you. </ReqoreP>,
    },
  },
};

export const CanBeClosedWithEscKey: Story = {
  ...Basic,
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal and closes it via the Escape key.',
      },
    },
    chromatic: { disable: true },
  },
  play: async ({ canvasElement }) => {
    await _testsWaitForText('This is a test');
    await fireEvent.keyDown(canvasElement, { key: 'Escape' });
    await sleep(1000);
    await expect(document.querySelector('.reqore-modal')).not.toBeInTheDocument();
  },
};

export const CanBeClosedWithEscKeyWithConfirmation: Story = {
  ...BasicWithConfirmationOnClose,
  args: {
    ...BasicWithConfirmationOnClose.args,
    confirmOnClose: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal and closes it via Escape with a confirmation prompt.',
      },
    },
    chromatic: { disable: true },
  },
  play: async ({ canvasElement }) => {
    await _testsWaitForText('This is a test');
    await fireEvent.keyDown(canvasElement, { key: 'Escape' });
    await _testsWaitForText('Are you sure you want to proceed?');
    await _testsClickButton({ label: 'Confirm', nth: 1 });
    await sleep(1000);
    await expect(document.querySelector('.reqore-modal')).not.toBeInTheDocument();
  },
};

export const EscKeyClosestOnlyTopModal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal in a modal stack — Escape closes only the top-most modal.',
      },
    },
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(true);
    const [secondIsOpen, setSecondIsOpen] = useState(true);

    return (
      <>
        <ReqorePanel label='Just some background text' padded>
          By impossible of in difficulty discovered celebrated ye. Justice joy manners boy met
          resolve produce. Bed head loud next plan rent had easy add him. As earnestly shameless
          elsewhere defective estimable fulfilled of. Esteem my advice it an excuse enable. Few
          household abilities believing determine zealously his repulsive. To open draw dear be by
          side like. Allow miles wound place the leave had. To sitting subject no improve studied
          limited. Ye indulgence unreserved connection alteration appearance my an astonished. Up as
          seen sent make he they of. Her raising and himself pasture believe females. Fancy she
          stuff after aware merit small his. Charmed esteems luckily age out. At ourselves direction
          believing do he departure. Celebrated her had sentiments understood are projection set.
          Possession ye no mr unaffected remarkably at. Wrote house in never fruit up. Pasture
          imagine my garrets an he. However distant she request behaved see nothing. Talking settled
          at pleased an of me brother weather. Breakfast procuring nay end happiness allowance
          assurance frankness. Met simplicity nor difficulty unreserved who. Entreaties mr
          conviction dissimilar me astonished estimating cultivated. On no applauded exquisite my
          additions. Pronounce add boy estimable nay suspected. You sudden nay elinor thirty esteem
          temper. Quiet leave shy you gay off asked large style. Rooms oh fully taken by worse do.
          Points afraid but may end law lasted. Was out laughter raptures returned outweigh. Luckily
          cheered colonel me do we attacks on highest enabled. Tried law yet style child. Bore of
          true of no be deal. Frequently sufficient in be unaffected. The furnished she concluded
          depending procuring concealed. In to am attended desirous raptures declared diverted
          confined at. Collected instantly remaining up certainly to necessary as. Over walk dull
          into son boy door went new. At or happiness commanded daughters as. Is handsome an
          declared at received in extended vicinity subjects. Into miss on he over been late pain
          an. Only week bore boy what fat case left use. Match round scale now sex style far times.
          Your me past an much. Able an hope of body. Any nay shyness article matters own removal
          nothing his forming. Gay own additions education satisfied the perpetual. If he cause
          manor happy. Without farther she exposed saw man led. Along on happy could cease green oh.
          Her old collecting she considered discovered. So at parties he warrant oh staying. Square
          new horses and put better end. Sincerity collected happiness do is contented. Sigh ever
          way now many. Alteration you any nor unsatiable diminution reasonable companions shy
          partiality. Leaf by left deal mile oh if easy. Added woman first get led joy not early
          jokes. As am hastily invited settled at limited civilly fortune me. Really spring in
          extent an by. Judge but built gay party world. Of so am he remember although required.
          Bachelor unpacked be advanced at. Confined in declared marianne is vicinity. It sportsman
          earnestly ye preserved an on. Moment led family sooner cannot her window pulled any. Or
          raillery if improved landlord to speaking hastened differed he. Furniture discourse
          elsewhere yet her sir extensive defective unwilling get. Why resolution one motionless you
          him thoroughly. Noise is round to in it quick timed doors. Written address greatly get
          attacks inhabit pursuit our but. Lasted hunted enough an up seeing in lively letter. Had
          judgment out opinions property the supplied.
        </ReqorePanel>
        <ReqoreModal
          {...args}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          bottomActions={[
            { label: 'Confirm', intent: 'success', position: 'right' },
            { label: 'Cancel', intent: 'danger', position: 'left' },
          ]}
        >
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt
          ut labore et dolore magna aliqua. Sit amet purus gravida quis blandit turpis cursus in
          hac. Ultricies lacus sed turpis tincidunt. Ac tincidunt vitae semper quis lectus nulla at.
          Aliquam vestibulum morbi blandit cursus risus at ultrices. Risus feugiat in ante metus
          dictum. Enim blandit volutpat maecenas volutpat. Nulla posuere sollicitudin aliquam
          ultrices sagittis orci a scelerisque. Mollis nunc sed id semper risus in hendrerit
          gravida. Sem nulla pharetra diam sit amet nisl suscipit. Congue eu consequat ac felis
          donec et odio pellentesque diam. Augue mauris augue neque gravida in fermentum et
          sollicitudin. Nulla pellentesque dignissim enim sit amet venenatis urna. Nunc sed blandit
          libero volutpat sed. Mi in nulla posuere sollicitudin. Eu consequat ac felis donec et odio
          pellentesque diam. Viverra nam libero justo laoreet sit amet cursus sit amet. Posuere
          sollicitudin aliquam ultrices sagittis orci a scelerisque. Et netus et malesuada fames ac.
          Arcu non odio euismod lacinia at quis risus sed vulputate. Sapien eget mi proin sed libero
          enim sed. Suspendisse faucibus interdum posuere lorem ipsum. In est ante in nibh mauris
          cursus. Urna cursus eget nunc scelerisque. Mi eget mauris pharetra et ultrices neque.
          Turpis nunc eget lorem dolor sed viverra ipsum nunc aliquet. Id aliquet lectus proin nibh.
          At auctor urna nunc id cursus. Erat pellentesque adipiscing commodo elit at imperdiet.
          Ipsum dolor sit amet consectetur adipiscing elit. Suspendisse interdum consectetur libero
          id faucibus nisl. Leo vel orci porta non pulvinar neque laoreet. Ut diam quam nulla
          porttitor massa. By impossible of in difficulty discovered celebrated ye. Justice joy
          manners boy met resolve produce. Bed head loud next plan rent had easy add him. As
          earnestly shameless elsewhere defective estimable fulfilled of. Esteem my advice it an
          excuse enable. Few household abilities believing determine zealously his repulsive. To
          open draw dear be by side like. Allow miles wound place the leave had. To sitting subject
          no improve studied limited. Ye indulgence unreserved connection alteration appearance my
          an astonished. Up as seen sent make he they of. Her raising and himself pasture believe
          females. Fancy she stuff after aware merit small his. Charmed esteems luckily age out. At
          ourselves direction believing do he departure. Celebrated her had sentiments understood
          are projection set. Possession ye no mr unaffected remarkably at. Wrote house in never
          fruit up. Pasture imagine my garrets an he. However distant she request behaved see
          nothing. Talking settled at pleased an of me brother weather. Breakfast procuring nay end
          happiness allowance assurance frankness. Met simplicity nor difficulty unreserved who.
          Entreaties mr conviction dissimilar me astonished estimating cultivated. On no applauded
          exquisite my additions. Pronounce add boy estimable nay suspected. You sudden nay elinor
          thirty esteem temper. Quiet leave shy you gay off asked large style. Rooms oh fully taken
          by worse do. Points afraid but may end law lasted. Was out laughter raptures returned
          outweigh. Luckily cheered colonel me do we attacks on highest enabled. Tried law yet style
          child. Bore of true of no be deal. Frequently sufficient in be unaffected. The furnished
          she concluded depending procuring concealed. In to am attended desirous raptures declared
          diverted confined at. Collected instantly remaining up certainly to necessary as. Over
          walk dull into son boy door went new. At or happiness commanded daughters as. Is handsome
          an declared at received in extended vicinity subjects. Into miss on he over been late pain
          an. Only week bore boy what fat case left use. Match round scale now sex style far times.
          Your me past an much. Able an hope of body. Any nay shyness article matters own removal
          nothing his forming. Gay own additions education satisfied the perpetual. If he cause
          manor happy. Without farther she exposed saw man led. Along on happy could cease green oh.
          Her old collecting she considered discovered. So at parties he warrant oh staying. Square
          new horses and put better end. Sincerity collected happiness do is contented. Sigh ever
          way now many. Alteration you any nor unsatiable diminution reasonable companions shy
          partiality. Leaf by left deal mile oh if easy. Added woman first get led joy not early
          jokes. As am hastily invited settled at limited civilly fortune me. Really spring in
          extent an by. Judge but built gay party world. Of so am he remember although required.
          Bachelor unpacked be advanced at. Confined in declared marianne is vicinity. It sportsman
          earnestly ye preserved an on. Moment led family sooner cannot her window pulled any. Or
          raillery if improved landlord to speaking hastened differed he. Furniture discourse
          elsewhere yet her sir extensive defective unwilling get. Why resolution one motionless you
          him thoroughly. Noise is round to in it quick timed doors. Written address greatly get
          attacks inhabit pursuit our but. Lasted hunted enough an up seeing in lively letter. Had
          judgment out opinions property the supplied. By impossible of in difficulty discovered
          celebrated ye. Justice joy manners boy met resolve produce. Bed head loud next plan rent
          had easy add him. As earnestly shameless elsewhere defective estimable fulfilled of.
          Esteem my advice it an excuse enable. Few household abilities believing determine
          zealously his repulsive. To open draw dear be by side like. Allow miles wound place the
          leave had. To sitting subject no improve studied limited. Ye indulgence unreserved
          connection alteration appearance my an astonished. Up as seen sent make he they of. Her
          raising and himself pasture believe females. Fancy she stuff after aware merit small his.
          Charmed esteems luckily age out. At ourselves direction believing do he departure.
          Celebrated her had sentiments understood are projection set. Possession ye no mr
          unaffected remarkably at. Wrote house in never fruit up. Pasture imagine my garrets an he.
          However distant she request behaved see nothing. Talking settled at pleased an of me
          brother weather. Breakfast procuring nay end happiness allowance assurance frankness. Met
          simplicity nor difficulty unreserved who. Entreaties mr conviction dissimilar me
          astonished estimating cultivated. On no applauded exquisite my additions. Pronounce add
          boy estimable nay suspected. You sudden nay elinor thirty esteem temper. Quiet leave shy
          you gay off asked large style. Rooms oh fully taken by worse do. Points afraid but may end
          law lasted. Was out laughter raptures returned outweigh. Luckily cheered colonel me do we
          attacks on highest enabled. Tried law yet style child. Bore of true of no be deal.
          Frequently sufficient in be unaffected. The furnished she concluded depending procuring
          concealed. In to am attended desirous raptures declared diverted confined at. Collected
          instantly remaining up certainly to necessary as. Over walk dull into son boy door went
          new. At or happiness commanded daughters as. Is handsome an declared at received in
          extended vicinity subjects. Into miss on he over been late pain an. Only week bore boy
          what fat case left use. Match round scale now sex style far times. Your me past an much.
          Able an hope of body. Any nay shyness article matters own removal nothing his forming. Gay
          own additions education satisfied the perpetual. If he cause manor happy. Without farther
          she exposed saw man led. Along on happy could cease green oh. Her old collecting she
          considered discovered. So at parties he warrant oh staying. Square new horses and put
          better end. Sincerity collected happiness do is contented. Sigh ever way now many.
          Alteration you any nor unsatiable diminution reasonable companions shy partiality. Leaf by
          left deal mile oh if easy. Added woman first get led joy not early jokes. As am hastily
          invited settled at limited civilly fortune me. Really spring in extent an by. Judge but
          built gay party world. Of so am he remember although required. Bachelor unpacked be
          advanced at. Confined in declared marianne is vicinity. It sportsman earnestly ye
          preserved an on. Moment led family sooner cannot her window pulled any. Or raillery if
          improved landlord to speaking hastened differed he. Furniture discourse elsewhere yet her
          sir extensive defective unwilling get. Why resolution one motionless you him thoroughly.
          Noise is round to in it quick timed doors. Written address greatly get attacks inhabit
          pursuit our but. Lasted hunted enough an up seeing in lively letter. Had judgment out
          opinions property the supplied.
        </ReqoreModal>
        {secondIsOpen && (
          <ReqoreModal
            {...args}
            label='A second dialog'
            isOpen
            closeOnEscPress
            onClose={() => setSecondIsOpen(false)}
            bottomActions={[
              { label: 'Confirm', intent: 'success', position: 'right' },
              { label: 'Cancel', intent: 'danger', position: 'left' },
            ]}
          >
            <ReqoreCollection
              maxItemHeight={200}
              filterable
              size='big'
              sortable
              padded={false}
              showSelectedFirst
              selectedIcon='CheckLine'
              fill
              className='q-select-dialog'
              inputProps={{
                rightIcon: 'KeyboardFill',
                focusRules: {
                  type: 'keypress',
                  shortcut: 'letters',
                  clearOnFocus: true,
                },
              }}
              items={[
                { label: 'Item 1' },
                { label: 'Item 2' },
                { label: 'Item 3' },
                { label: 'Item 4' },
              ]}
            />
          </ReqoreModal>
        )}
        <ReqoreModal label='Hidden modal' closeOnEscPress>
          {' '}
          I am hidden{' '}
        </ReqoreModal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await _testsWaitForText('A second dialog');

    await sleep(1000);

    await fireEvent.keyDown(canvasElement, { key: 'Escape' });

    await sleep(1000);

    await expect(document.querySelectorAll('.reqore-modal')).toHaveLength(1);
  },
};

export const EscKeyClosestOnlyTopModalWithConfirmation: Story = {
  ...EscKeyClosestOnlyTopModal,
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal in a modal stack — Escape closes only the top-most modal, with a confirmation prompt.',
      },
    },
    chromatic: { disable: true },
  },
  args: BasicWithConfirmationOnClose.args,
  play: async ({ canvasElement }) => {
    await _testsWaitForText('A second dialog');

    await sleep(1000);

    await fireEvent.keyDown(canvasElement, { key: 'Escape' });

    await _testsClickButton({ label: 'Yes' });

    await sleep(1000);

    await expect(document.querySelectorAll('.reqore-modal')).toHaveLength(1);
  },
};

export const EscapeCancelsAConfirmation: Story = {
  ...ConfirmationModal,
  parameters: {
    docs: {
      description: {
        story:
          'Renders a modal with a confirmation over it. The confirmation opens with Cancel focused, its least destructive answer, though the x in its title bar comes first. Escape cancels it, as its Cancel does (APG alertdialog), and leaves the modal under it open: only the dialog in front answers Escape.',
      },
    },
    chromatic: { disable: true },
  },
  play: async ({ canvasElement }) => {
    await _testsWaitForText('Tell me something');
    await expect(document.querySelectorAll('.reqore-modal')).toHaveLength(2);
    const confirmation = document.querySelector<HTMLElement>('.reqore-confirmation-modal')!;
    await expect(confirmation.querySelector('[aria-label="Close"]')).not.toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        Array.from(confirmation.querySelectorAll('button')).find((button) =>
          button.textContent?.includes('Cancel')
        )
      )
    );

    await fireEvent.keyDown(canvasElement, { key: 'Escape' });

    await waitFor(() => expect(document.querySelector('.reqore-confirmation-modal')).toBeNull());
    await expect(document.querySelectorAll('.reqore-modal')).toHaveLength(1);
  },
};

export const EscClosingDisabled: Story = {
  ...EscKeyClosestOnlyTopModal,
  args: {
    closeOnEscPress: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Renders Modal with the Escape-closes behaviour disabled.',
      },
    },
    chromatic: { disable: true },
  },
  play: async ({ canvasElement, ...rest }) => {
    await EscKeyClosestOnlyTopModal.play({ canvasElement, ...rest });

    await sleep(1000);

    await fireEvent.keyDown(canvasElement, { key: 'Escape' });

    await sleep(1000);

    await expect(document.querySelectorAll('.reqore-modal')).toHaveLength(1);
  },
};

/**
 * A modal cannot be dragged into a sliver.
 *
 * Reported against a searchable picker, dragged to roughly
 * 45px wide by 600px tall: the search box, the list and the close button were
 * all still there, stacked in a column nobody could read. The floor on both
 * axes was 40px, and `minSize` — the documented way to raise it — reached edge
 * drawers only and was dead on every modal.
 *
 * The story drags the modal's left edge and then its top edge far past the
 * floor and measures what is left, so it fails if the floor is dropped or if
 * the value stops reaching the DOM (`re-resizable` silently discards a length
 * it cannot parse).
 */
const resizableBox = () => document.querySelector('.reqore-drawer-resizable') as HTMLElement;

const modalSize = () => {
  const rect = resizableBox().getBoundingClientRect();
  return { width: Math.round(rect.width), height: Math.round(rect.height) };
};

/** The modal's title bar. */
const modalTitleBar = () =>
  requiredElement(':scope > .reqore-drawer > .reqore-panel-title', 'the modal title bar', resizableBox());

const modalContent = () =>
  requiredElement(':scope > .reqore-drawer > .reqore-panel-content', 'the modal content', resizableBox());

/**
 * The height a modal with no declared floor cannot be dragged below: its title bar as drawn, the content's
 * top padding and one line of content (or all of the content, where it needs less), and what the box draws
 * under the content (its bottom actions and its bottom edge) - never under `MODAL_MIN_HEIGHT`. The bar is
 * as tall as the title takes at the modal's width, so a title that wraps raises it.
 */
const expectedModalFloorHeight = () => {
  const frame = resizableBox().getBoundingClientRect();
  const content = modalContent().getBoundingClientRect();
  const contentTop = Math.max(modalTitleBar().getBoundingClientRect().bottom, content.top) - frame.top;
  const contentNeeds = Math.min(
    (parseFloat(getComputedStyle(modalContent()).paddingTop) || 0) + MODAL_CONTENT_LINE_PX,
    modalContent().scrollHeight
  );
  // What follows the content (its bottom actions), with margins, and the frame's bottom edge: as drawn
  // at any height, never the room left under the content, which moves with the box's height.
  const parts = Array.from(modalContent().parentElement!.children) as HTMLElement[];
  const underContent =
    parts.slice(parts.indexOf(modalContent()) + 1).reduce((sum, part) => {
      const style = getComputedStyle(part);
      return (
        sum +
        part.getBoundingClientRect().height +
        (parseFloat(style.marginTop) || 0) +
        (parseFloat(style.marginBottom) || 0)
      );
    }, 0) + (parseFloat(getComputedStyle(resizableBox()).borderBottomWidth) || 0);
  // Kept as measured, never rounded up; rounded here only as `modalSize` rounds the box.
  return Math.round(Math.max(parseFloat(MODAL_MIN_HEIGHT), contentTop + contentNeeds + underContent));
};

/** The line is whole: below the content's top padding, and inside the content's own box, which ends where
 *  the bottom actions begin and clips what does not fit. */
const expectFirstContentLineWhole = async () => {
  const content = modalContent().getBoundingClientRect();
  const line = firstContentLine();
  await expect(line.top).toBeGreaterThanOrEqual(content.top);
  await expect(line.bottom).toBeLessThanOrEqual(Math.ceil(content.bottom));
};

/** The box of the first line of text in the modal's content, as the browser lays it out. */
const firstContentLine = () => {
  const walker = document.createTreeWalker(modalContent(), NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
  });
  const text = walker.nextNode();
  if (!text) {
    throw new Error('The modal content has no text');
  }
  const range = document.createRange();
  range.selectNodeContents(text);
  const [line] = range.getClientRects();
  return line;
};

/** The handle `re-resizable` draws for a direction, found by the cursor it sets. */
const resizeHandle = (cursor: string) =>
  [...resizableBox().querySelectorAll<HTMLElement>('div')].find((el) =>
    (el.getAttribute('style') || '').includes(`cursor: ${cursor}`)
  );

/**
 * Drag a handle from the point a pointer would actually aim at: the middle of
 * the handle, which `re-resizable` centres ON the edge or corner it drags.
 *
 * The drag asserts that the point belongs to the handle before it uses it.
 * That is the regression guard for the clip: while the drawer box clipped
 * itself, everything a handle hung outside the box was amputated, and
 * `elementFromPoint` at the middle of a handle returned the BACKDROP — which
 * closes the dialog rather than resizing it.
 */
const dragHandlePast = async (cursor: string, dx: number, dy: number) => {
  const handle = resizeHandle(cursor);
  await expect(handle).toBeTruthy();
  const rect = handle!.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  await expect(document.elementFromPoint(x, y)).toBe(handle);

  fireEvent.mouseDown(handle!, { clientX: x, clientY: y, button: 0 });
  fireEvent.mouseMove(document, { clientX: x + dx, clientY: y + dy });
  fireEvent.mouseUp(document, { clientX: x + dx, clientY: y + dy });
};

export const CannotBeDraggedIntoASliver: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Drags a modal far past its minimum size on both axes and shows that it stops at the size its own chrome needs, instead of collapsing into an unreadable sliver: 200px wide, its title bar whole with the close control inside the box (at that width the close control goes under the title), and one whole line of content under it, between the content’s own padding and the bottom actions.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Drag me as small as you can',
    width: '800px',
    height: '400px',
  },
  play: async () => {
    await _testsWaitForText('Drag me as small as you can');
    const box = modalSize;

    await waitFor(() => expect(box().width).toBe(800));

    await dragHandlePast('col-resize', -2500, 0);
    await dragHandlePast('row-resize', 0, 2500);

    // 200px wide: the title and the close control are both still in the box and a line of
    // content still holds ~47 characters. The height is the title bar as it is drawn at that
    // width (here two lines of title with the close control under them, not the 55px of one
    // row) and one line beneath it, never under 80px: at a flat 80px the close control was cut
    // off at the bottom edge and no content showed.
    const titleBar = modalTitleBar;

    await waitFor(() => {
      expect(titleBar().getBoundingClientRect().height).toBeGreaterThan(55);
      expect(box()).toEqual({ width: 200, height: expectedModalFloorHeight() });
    });

    const frame = resizableBox().getBoundingClientRect();
    const close = requiredElement(
      '.reqore-drawer-close-button',
      'the close control',
      titleBar()
    ).getBoundingClientRect();

    await expect(close.bottom).toBeLessThanOrEqual(frame.bottom);
    await expect(close.right).toBeLessThanOrEqual(frame.right);
    // The line of content is whole, not just its top half: under the content's own top padding and
    // above the bottom actions.
    await expectFirstContentLineWhole();
  },
};

/**
 * A modal that needs more room than the chrome does says so.
 *
 * `MODAL_MIN_WIDTH` / `MODAL_MIN_HEIGHT` are what REQORE can answer for: the
 * size at which the panel's own title and close control are still in the box.
 * What the CONTENT needs is the consumer's to declare, and until `minWidth` /
 * `minHeight` existed there was no way to say it — a form whose fields stop
 * being usable at 500px could still be dragged to 200.
 *
 * Declared floors REPLACE the defaults rather than adding to them, so a
 * consumer can only ever raise the floor above reqore's, never think it has
 * raised it and get reqore's.
 *
 * Units: these go to `re-resizable`'s `getPixelSize()`, which reads `px`, `%`,
 * `vw` and `vh` and nothing else. `minWidth='40rem'` typechecks — the prop is
 * a `string` — and clamps against `NaN`, which is no floor at all.
 */
export const HasAFloorTheContentAsksFor: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Raises the resize floor above reqore's own with `minWidth` / `minHeight`, and drags far past it to show the modal stops at the size the CONTENT needs rather than at the size the chrome needs.",
      },
    },
  },
  render: Template,
  args: {
    label: 'This form needs room',
    width: '800px',
    height: '400px',
    minWidth: '500px',
    minHeight: '220px',
  },
  play: async () => {
    await _testsWaitForText('This form needs room');
    await waitFor(() => expect(modalSize().width).toBe(800));

    // Far past both floors, on both axes, side handles and corner alike.
    await dragHandlePast('col-resize', -2500, 0);
    await dragHandlePast('row-resize', 0, 2500);

    // The declared floor, NOT the 200 x 80 the chrome would have allowed.
    await waitFor(() => expect(modalSize()).toEqual({ width: 500, height: 220 }));

    await dragHandlePast('se-resize', -2500, -2500);
    await waitFor(() => expect(modalSize()).toEqual({ width: 500, height: 220 }));
  },
};

/**
 * A modal resizes from its corners, on both axes at once.
 *
 * It did not. `re-resizable` hangs each corner handle 10px outside the box on
 * both axes, and the drawer box clipped itself, so three quarters of every
 * corner was amputated: what survived was a 10x10 square buried inside the
 * dialog, and the pointer at the corner itself — the place anyone aims —
 * landed on the backdrop, which dismisses the dialog instead of resizing it.
 * Measured on this story at 800x400, a corner drag from the visual corner left
 * the modal at 800x400; the four side handles, which lost only their outer
 * 5px, kept working, which is why only the corners read as dead.
 *
 * The story aims where a pointer aims — at the corner, and 6px OUTSIDE it —
 * and asserts both that the corner handle is what takes the pointer there and
 * that the drag moves both axes. Then it drags the corner far past the floor,
 * because a floor that only holds for the side handles is not a floor.
 */
export const CanBeResizedFromItsCorner: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Drags a modal by its bottom-right corner and shows that the corner takes the pointer, resizes both axes at once, and still stops at the minimum size: 200px wide, and its title bar with one whole line of content above its bottom actions.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Drag me by the corner',
    width: '800px',
    height: '400px',
  },
  play: async () => {
    await _testsWaitForText('Drag me by the corner');
    await waitFor(() => expect(modalSize().width).toBe(800));

    const corner = resizeHandle('se-resize');
    await expect(corner).toBeTruthy();

    // Hit-testing, not class names: the corner of the box, and a point outside
    // it, both have to reach the corner handle. With the box clipped, both
    // returned the backdrop.
    const rect = () => resizableBox().getBoundingClientRect();
    const { right, bottom } = rect();

    await expect(document.elementFromPoint(right, bottom)).toBe(corner);
    await expect(document.elementFromPoint(right + 6, bottom + 6)).toBe(corner);
    await expect(document.elementFromPoint(right - 6, bottom - 6)).toBe(corner);

    // The handle is the full 20x20 `re-resizable` asks for, centred on the
    // corner — not the 10x10 remnant a clip leaves inside the box.
    const handleRect = corner!.getBoundingClientRect();
    await expect(Math.round(handleRect.width)).toBe(20);
    await expect(Math.round(handleRect.height)).toBe(20);
    await expect(Math.round(handleRect.left)).toBe(Math.round(right) - 10);
    await expect(Math.round(handleRect.top)).toBe(Math.round(bottom) - 10);

    // One drag, both axes.
    await dragHandlePast('se-resize', -200, -150);
    await waitFor(() => expect(modalSize()).toEqual({ width: 600, height: 250 }));

    // And the floor holds on a corner drag too — the same one the side handles stop at: 200px
    // wide, and its title bar (two lines of title at that width) with a line of content under it.
    await dragHandlePast('se-resize', -2500, -2500);
    await waitFor(() =>
      expect(modalSize()).toEqual({ width: 200, height: expectedModalFloorHeight() })
    );
    await expectFirstContentLineWhole();
  },
};

/**
 * A modal that says it cannot be resized cannot be resized.
 *
 * `resizable={false}` reached edge drawers only: every direction was enabled
 * for a modal regardless, so the handles were there and a drag moved the box
 * through `re-resizable`'s inline style — and then the next render snapped it
 * back, because the drawer only records a new size when `resizable` is set.
 */
export const CannotBeResizedWhenResizingIsOff: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A modal with resizing turned off draws no handles at all, so its edges and corners belong to the content and the backdrop.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Fixed size',
    width: '800px',
    height: '400px',
    resizable: false,
  },
  play: async () => {
    await _testsWaitForText('Fixed size');
    await waitFor(() => expect(modalSize()).toEqual({ width: 800, height: 400 }));

    for (const cursor of [
      'col-resize',
      'row-resize',
      'se-resize',
      'sw-resize',
      'ne-resize',
      'nw-resize',
    ]) {
      await expect(resizeHandle(cursor)).toBeUndefined();
    }

    // The corner belongs to the backdrop again, and the modal keeps its size.
    const { right, bottom } = resizableBox().getBoundingClientRect();
    await expect(
      document.elementFromPoint(right + 6, bottom + 6)?.className
    ).toContain('reqore-drawer-backdrop');
    await expect(modalSize()).toEqual({ width: 800, height: 400 });
  },
};

/* Dragging a modal by its title bar. The stories move it with real pointer events (`dragPointer`,
   a mouse: the drag is for pointers that can hover) and measure the box inside `waitFor` — the
   enter spring scales the modal in, so its geometry is only final once it has settled. */
const modalHeader = () =>
  document.querySelector(
    '.reqore-drawer-resizable > .reqore-drawer > .reqore-panel-title'
  ) as HTMLElement;

/** A whole px, and never `-0`: `Math.round(-0.2)` is `-0`, which `toBe(0)` rejects. */
const px = (value: number) => Math.round(value) || 0;

const modalRect = () => {
  const rect = resizableBox().getBoundingClientRect();

  return {
    left: px(rect.left),
    top: px(rect.top),
    width: px(rect.width),
    height: px(rect.height),
  };
};

/** Where the middle of the box is, relative to the middle of the viewport: the drag's offset. */
const modalOffset = () => {
  const { left, top, width, height } = modalRect();
  const { clientWidth, clientHeight } = document.documentElement;

  return {
    x: px(left + width / 2 - clientWidth / 2),
    y: px(top + height / 2 - clientHeight / 2),
  };
};

/** A mouse drag by (dx, dy) from the middle of `target` — the title bar unless told otherwise. */
const dragBy = async (dx: number, dy: number, target: Element = modalHeader()) => {
  const rect = target.getBoundingClientRect();

  await dragPointer(
    target,
    { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    { dx, dy },
    { pointerType: 'mouse' }
  );
};

/**
 * The modal is open and its enter spring has settled: the box is `width` wide and its scale has
 * reached exactly 1, so every rect measured from here on is the modal's own geometry.
 */
const expectSettledModal = async (label: string, width: number) => {
  await _testsWaitForText(label);
  await waitFor(() => {
    expect(modalRect().width).toBe(width);
    expect(resizableBox().style.transform).toMatch(/scale\(1\)$/);
  });
};

export const CanBeDraggedByItsHeader: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A `draggable` modal moved by its title bar: dragged 120px right and 80px down, it sits exactly there, and dragging its bottom-right corner afterwards still resizes it — to 600×250 — around the place it was moved to.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Drag me around',
    width: '800px',
    height: '400px',
    draggable: true,
  },
  play: async () => {
    await expectSettledModal('Drag me around', 800);
    await expect(resizableBox().classList.contains('reqore-drawer-draggable')).toBe(true);
    await expect(modalOffset()).toEqual({ x: 0, y: 0 });

    await dragBy(120, 80);
    await waitFor(() => expect(modalOffset()).toEqual({ x: 120, y: 80 }));

    // Resizing still works, and keeps the modal where it was dragged to.
    await dragHandlePast('se-resize', -200, -150);
    await waitFor(() => expect(modalSize()).toEqual({ width: 600, height: 250 }));
    await expect(modalOffset()).toEqual({ x: 120, y: 80 });
  },
};

export const DragDoesNotStartOnItsControls: Story = {
  parameters: {
    // The frame after the play is a modal that did not move, which `Basic` already captures.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A `draggable` modal with an action in its title bar: a drag that starts on the close button, on the action or on a resize handle does not move it — the first two are theirs to click, the handle resizes instead.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Hands off my controls',
    width: '800px',
    height: '400px',
    draggable: true,
    actions: [{ label: 'An action', icon: 'Search2Line' }],
  },
  play: async () => {
    await expectSettledModal('Hands off my controls', 800);

    await dragBy(150, 100, document.querySelector('.reqore-drawer-close-button'));
    await sleep(300);
    await expect(modalOffset()).toEqual({ x: 0, y: 0 });

    const action = [...document.querySelectorAll('.reqore-panel-title .reqore-button')].find(
      (button) => button.textContent?.includes('An action')
    );
    await expect(action).toBeTruthy();
    await dragBy(150, 100, action);
    await sleep(300);
    await expect(modalOffset()).toEqual({ x: 0, y: 0 });

    // A handle resizes: the right edge moves, the left edge stays, the modal is not dragged.
    await dragHandlePast('col-resize', -100, 0);
    await waitFor(() => expect(modalSize()).toEqual({ width: 700, height: 400 }));
  },
};

export const HeaderStaysInTheViewport: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A `draggable` modal dragged far past the top-left corner stops with its title bar flush with the top and left edges of the viewport; dragged far past the bottom-right, it stops with the bar flush with the right edge and whole above the bottom one — the bar is what the modal is moved and closed by, and never leaves the screen.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Keep my title on screen',
    width: '800px',
    height: '400px',
    draggable: true,
  },
  play: async () => {
    await expectSettledModal('Keep my title on screen', 800);
    const headerHeight = Math.round(modalHeader().getBoundingClientRect().height);
    const { clientWidth, clientHeight } = document.documentElement;

    await dragBy(-5000, -5000);
    await waitFor(() => {
      const { left, top } = modalRect();
      expect(left).toBe(0);
      expect(top).toBe(0);
    });

    await dragBy(9000, 9000);
    await waitFor(() => {
      const { left, top, width } = modalRect();
      expect(left + width).toBe(clientWidth);
      expect(top + headerHeight).toBe(clientHeight);
    });
  },
};

export const PositionResetsOnReopen: Story = {
  parameters: {
    // The frame after the play is a modal that did not move, which `Basic` already captures.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A `draggable` modal dragged aside, closed with its close button and opened again with the button on the page: it opens centred, where it was before the drag, not where it was left.',
      },
    },
  },
  args: {
    label: 'Back to the middle',
    width: '800px',
    height: '400px',
    draggable: true,
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <>
        <ReqoreButton onClick={() => setIsOpen(true)}>Open the modal</ReqoreButton>
        <ReqoreModal {...args} isOpen={isOpen} onClose={() => setIsOpen(false)}>
          Dragged aside, closed, and opened again.
        </ReqoreModal>
      </>
    );
  },
  play: async () => {
    await expectSettledModal('Back to the middle', 800);
    await dragBy(150, 100);
    await waitFor(() => expect(modalOffset()).toEqual({ x: 150, y: 100 }));

    await fireEvent.click(document.querySelector('.reqore-drawer-close-button'));
    await waitFor(() => expect(document.querySelector('.reqore-modal')).toBeNull(), {
      timeout: 5000,
    });

    await _testsClickButton({ label: 'Open the modal' });
    await expectSettledModal('Back to the middle', 800);
    await waitFor(() => expect(modalOffset()).toEqual({ x: 0, y: 0 }));
  },
};

export const IsNotDraggableUnlessAsked: Story = {
  parameters: {
    // The frame after the play is a modal that did not move, which `Basic` already captures.
    qlip: { skip: true },
    docs: {
      description: {
        story:
          'A modal without `draggable`: a drag on its title bar does nothing, and the box carries no `.reqore-drawer-draggable` class. Dragging is opt-in.',
      },
    },
  },
  render: Template,
  args: {
    label: 'Fixed in place',
    width: '800px',
    height: '400px',
  },
  play: async () => {
    await expectSettledModal('Fixed in place', 800);
    await expect(resizableBox().classList.contains('reqore-drawer-draggable')).toBe(false);
    await dragBy(150, 100);
    await sleep(300);
    await expect(modalOffset()).toEqual({ x: 0, y: 0 });
  },
};

export const ThemedPanelSurface: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders an open modal on the themed surface: with `theme.panel` set it is a panel like any other — the panel surface, title bar included, and the hairline.',
      },
    },
  },
  render: () => (
    <ThemedSurface>
      <ReqoreModal isOpen label='A modal on the themed surface' width='420px'>
        <ReqoreP>Modals are panels, so they follow theme.panel.</ReqoreP>
      </ReqoreModal>
    </ThemedSurface>
  ),
};

/** The element that has focus, read through the modal's own content: its label, or the option's. */
const focusedLabel = () => {
  const active = document.activeElement as HTMLElement | null;
  return active?.closest('.reqore-modal') ? active.textContent?.trim() : undefined;
};

export const FocusesTheCheckedOption: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Renders a modal with a period picker, Week checked, and a Save button. On opening, focus goes to Week, the picker\'s only option in the tab order. Shift+Tab then wraps to Save and Tab back to Week, never stopping on Day, Month or Year.',
      },
    },
  },
  render: () => (
    <ReqoreModal
      isOpen
      label='Report period'
      width='420px'
      bottomActions={[{ label: 'Save', intent: 'info', position: 'right' }]}
    >
      <ReqoreSegmentedControl
        value='week'
        items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
          { value: 'year', label: 'Year' },
        ]}
      />
    </ReqoreModal>
  ),
  play: async () => {
    await waitFor(() => expect(focusedLabel()).toMatch(/^Week/), { timeout: 3000 });
    await userEvent.tab({ shift: true });
    await waitFor(() => expect(focusedLabel()).toMatch(/^Save/));
    await userEvent.tab();
    await waitFor(() => expect(focusedLabel()).toMatch(/^Week/));
  },
};
