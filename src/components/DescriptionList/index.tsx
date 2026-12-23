import type { IReqoreEffect } from '../Effect';
import { rgba } from 'polished';
import { forwardRef, memo, ReactNode, useMemo } from 'react';
import { css } from 'styled-components';
import styled from '../../helpers/styled';
import {
  CONTROL_HORIZONTAL_PADDING_FROM_SIZE,
  PADDING_FROM_SIZE,
  SIZE_TO_PX,
  TSizes,
} from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import { changeLightness, getMainBackgroundColor } from '../../helpers/colors';
import { getOneHigherSize, getOneLessSize } from '../../helpers/utils';
import { IReqoreIconName } from '../../types/icons';
import ReqoreIcon from '../Icon';
import { IReqorePanelProps, ReqorePanel } from '../Panel';
import { useNarrowContainer } from '../../hooks/useNarrowContainer';
import { useReqoreTheme } from '../../hooks/useTheme';
import { ReqoreP } from '../Paragraph';

/**
 * The CSS variable a list reads its label column from before its own `labelWidth`. Set it on an
 * element that holds several lists, to a length (a width measured once for all of them), and their
 * values start on one edge across the page, not each list's own.
 */
export const DESCRIPTION_LIST_LABEL_COLUMN_VAR = '--reqore-description-list-label-column';

/**
 * Default leading-icon for a row carrying an `intent`. A single
 * filled circle is rendered for every intent — only the icon's
 * colour shifts (driven by `<ReqoreIcon intent={row.intent} />`).
 * Callers can swap the glyph per-row via `intentIcon`.
 */
export const DESCRIPTION_LIST_DEFAULT_INTENT_ICON: IReqoreIconName = 'CircleFill';

export interface IReqoreDescriptionListRow {
  /** Stable React key + the row's logical identity. */
  key: string | number;
  /**
   * Left-column label. Optional — when omitted the `content` spans
   * the full row width (useful for a free-form note row interleaved
   * between labelled rows).
   */
  label?: ReactNode;
  /** Right-column content. Anything renderable. */
  content: ReactNode;
  /**
   * Optional row intent — renders a filled circle icon
   * (`CheckboxCircleFill` by default) to the left of the label,
   * tinted with the intent colour. Every row reserves the icon
   * gutter width so rows with and without an intent stay
   * flush-aligned.
   *
   * `intent` only drives the leading icon; it does NOT tint the
   * label or content text. Use `labelIntent` / `contentIntent` for
   * that.
   */
  intent?: TReqoreIntent;
  /** Swap the leading intent icon's glyph. Ignored when `intent` is unset. */
  intentIcon?: IReqoreIconName;
  /** Tints the label text with the given intent colour. Independent of `intent`. */
  labelIntent?: TReqoreIntent;
  /** Tints the content text with the given intent colour. Independent of `intent`. */
  contentIntent?: TReqoreIntent;
  /**
   * When `true`, the label column reads as a `<dt>` eyebrow
   * (uppercase + tracked + bold + dimmed). Defaults to the
   * component-level `uppercaseLabels`. Lets a single row opt out of
   * the dense default look.
   */
  uppercaseLabel?: boolean;
}

interface IStyledContentProps {
  $controlSize?: TSizes;
  $alignStart: boolean;
  /** No label: the value takes the row's whole width. */
  $whole: boolean;
}

/** The vertical padding rows have always had. Kept as the default so existing lists
 *  are untouched — `rowPadding` opts into the size scale instead. */
const DEFAULT_ROW_PADDING = 10;

export interface IReqoreDescriptionListProps
  extends Omit<IReqorePanelProps, 'children' | 'labelTextSize'> {
  /** Rows to render top-to-bottom. */
  items: IReqoreDescriptionListRow[];
  /**
   * The label column: one column for the whole list, so every value starts on one edge. Any CSS
   * length, or a grid track such as `'minmax(min(140px, 35%), max-content)'` (a floor that gives way
   * in a narrow box, and room for a longer label). `'auto'` is as wide as the widest label. Defaults
   * to `160px`. An element around the list that sets `DESCRIPTION_LIST_LABEL_COLUMN_VAR` decides it
   * for every list inside it.
   */
  labelWidth?: string;
  /**
   * Where a row's label sits against its value: `'center'` (default) on the value's middle, or
   * `'start'` on its first line. A list whose values run to several lines takes `'start'`, as
   * `ReqoreEntityRow` and `ReqoreSeverityRow` do: centred, a label drifts to the middle of a
   * paragraph, away from the line it names.
   */
  verticalAlign?: 'center' | 'start';
  /**
   * Below this width of the list's own box, in px, each label goes above its value and the value
   * takes the whole width (at or below it, as the other container rules). Measured on the list,
   * not the window: a list in a narrow drawer on a wide screen stacks as on a phone. Unset, the
   * label stays beside its value at every width.
   */
  stackBelow?: number;
  /**
   * When `true` (default), row labels render uppercase + tracked +
   * bold so they read as eyebrow labels (the dense default look).
   * When `false`, labels render as plain text (more book-like).
   * Per-row `uppercaseLabel` overrides this.
   */
  uppercaseLabels?: boolean;
  /**
   * The effect of every row label — its colour, weight, opacity — over the label's own look;
   * a row's `labelIntent` still colours its label. For a list whose labels must read quieter (or
   * louder) than its values, decided once instead of per row.
   */
  labelEffect?: IReqoreEffect;
  /**
   * Row separator opacity (0 - 1). Defaults to `0.06`. Set to `0`
   * to hide the hairline between rows entirely.
   */
  separatorOpacity?: number;
  /**
   * Display size — flows through to `ReqoreP` on both columns and
   * to the wrapping `ReqorePanel`. Defaults to `'normal'`.
   */
  size?: TSizes;
  /**
   * Size the content column for CONTROLS rather than for text.
   *
   * Every row then reserves a control of this size's height, and any content that
   * isn't itself a control is inset by that size's horizontal padding — so a list
   * mixing plain values with buttons, dropdowns and tags keeps one left edge and one
   * row rhythm. Omitted (the default) leaves each row sized by its own content, which
   * is what an all-text list wants.
   */
  contentSize?: TSizes;
  /**
   * Size the LABEL column's text independently of the content.
   *
   * Labels are reference furniture — a list can want them quieter and smaller than
   * the values they name, and a fixed `labelWidth` has to fit them. Defaults to
   * `size`, so a list that doesn't ask keeps both columns at one scale.
   *
   * Named `labelTextSize`, not `labelSize`: the panel this extends already has a
   * `labelSize`, and it means the heading LEVEL of the panel's own label. Different
   * thing, and worth keeping. It takes the place of the panel's own `labelTextSize` (the
   * title's px), which a list's title does without.
   */
  labelTextSize?: TSizes;
  /**
   * Vertical padding on each row, from the size scale — the list's density.
   *
   * Omitted, rows keep the padding they have always had. Set it when the list has to
   * sit on a rhythm something else is measured against (a tab strip below it, a
   * sibling list), where the row height has to be predictable rather than comfortable.
   */
  rowPadding?: TSizes;
}

interface IStyledListProps {
  $labelColumn: string;
  $stacked: boolean;
}

interface IStyledRowProps {
  theme: IReqoreTheme;
  $separatorOpacity: number;
  $isLast: boolean;
  $rowPadding: number;
  $alignStart: boolean;
  $labelColumn: string;
  $stacked: boolean;
  $stackGap: number;
}

interface IStyledLabelProps {
  $uppercase: boolean;
  $alignStart: boolean;
  /** Drawn over its value, not beside it. */
  $stacked: boolean;
}

interface IStyledIconSlotProps {
  $visible: boolean;
}

/** The gap between a label and its value. */
const LABEL_GAP = 8;

/**
 * One grid for the whole list: the label column is one track, so every value starts on one edge
 * whatever its own label's length. A `<dl>`: a list of terms and what they are.
 */
const StyledList = styled.dl<IStyledListProps>`
  display: grid;
  grid-template-columns: ${({ $labelColumn, $stacked }) =>
    $stacked
      ? 'minmax(0, 1fr)'
      : `var(${DESCRIPTION_LIST_LABEL_COLUMN_VAR}, ${$labelColumn}) minmax(0, 1fr)`};
  column-gap: ${LABEL_GAP}px;
  width: 100%;
  margin: 0;
`;

/**
 * A row spans the list and takes its columns from it (subgrid), so it keeps its own padding and
 * separator and still puts its label in the list's one label column. Stacked, the list has one
 * column, and the value goes on the line under the label.
 */
const StyledRow = styled.div<IStyledRowProps>`
  grid-column: 1 / -1;
  display: grid;
  /* A browser without subgrid drops the second declaration and keeps this one: the same columns. */
  grid-template-columns: ${({ $labelColumn, $stacked }) =>
    $stacked
      ? 'minmax(0, 1fr)'
      : `var(${DESCRIPTION_LIST_LABEL_COLUMN_VAR}, ${$labelColumn}) minmax(0, 1fr)`};
  grid-template-columns: subgrid;
  row-gap: ${({ $stackGap }) => $stackGap}px;
  align-items: ${({ $alignStart }) => ($alignStart ? 'start' : 'center')};
  padding: ${({ $rowPadding }) => $rowPadding}px 0;

  /*
   * The separator is drawn, not laid out. As a border it added its 1px to the row's
   * box, so every row except the last stood 1px taller and a list whose rows should
   * read as one rhythm was measurably ragged — which matters as soon as anything is
   * aligned to a row's height. An inset shadow paints the same hairline without
   * participating in layout.
   */
  ${({ $isLast, $separatorOpacity, theme }) =>
    !$isLast &&
    $separatorOpacity > 0 &&
    css`
      box-shadow: inset 0 -1px 0
        ${rgba(changeLightness(getMainBackgroundColor(theme), 0.16), $separatorOpacity)};
    `}
`;

/**
 * Fixed-width slot for the leading intent icon. Reserves space even
 * when a row has no intent so rows with and without an intent icon
 * stay flush-aligned across the list.
 */
const StyledIconSlot = styled.div<IStyledIconSlotProps>`
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  visibility: ${({ $visible }) => ($visible ? 'visible' : 'hidden')};
`;

const StyledLabel = styled.dt<IStyledLabelProps>`
  min-width: 0;
  margin: 0;
  display: flex;
  align-items: ${({ $alignStart }) => ($alignStart ? 'flex-start' : 'center')};

  & > * {
    ${({ $uppercase }) =>
      $uppercase &&
      css`
        text-transform: uppercase;
        letter-spacing: 0.06em;
        font-weight: 600;
        opacity: 0.55;
      `}

    /* Over its value rather than beside it, and in its own case, a label looked like one more value. */
    ${({ $uppercase, $stacked }) =>
      $stacked &&
      !$uppercase &&
      css`
        opacity: 0.7;
      `}
  }
`;

const StyledContent = styled.dd<IStyledContentProps>`
  grid-column: ${({ $whole }) => ($whole ? '1 / -1' : 'auto')};
  min-width: 0;
  margin: 0;
  display: flex;
  align-items: ${({ $alignStart }) => ($alignStart ? 'flex-start' : 'center')};
  gap: ${LABEL_GAP}px;
  font-variant-numeric: tabular-nums;

  ${({ $controlSize }) =>
    $controlSize &&
    css`
      /*
       * Reserve a control's height on every row, whether or not the row holds one:
       * a row of buttons is 32px while a row of text is 14-18px, so left to their
       * content the rows differ by half their height and the list reads as ragged
       * rather than tabular.
       */
      min-height: ${SIZE_TO_PX[$controlSize]}px;

      /*
       * And give bare content the inset a control applies to its own. A control
       * insets its content by its horizontal padding, so a button's label sits ~12px
       * into the column while plain text starts at 0, and the two columns of values
       * never line up. Handing the inset to whatever ISN'T a control means a new
       * plain value cannot be added misaligned.
       *
       * Both shapes of control are excluded: Reqore renders the button AS the value
       * (ReqoreButton, ReqoreDropdown with a string label) or nests one inside a
       * wrapper, and matching only the nested case leaves the root-button rows
       * picking up this inset on top of their own.
       */
      > *:not(.reqore-button):not(:has(.reqore-button)) {
        padding-left: ${CONTROL_HORIZONTAL_PADDING_FROM_SIZE[$controlSize]}px;
      }
    `}
`;

/**
 * Read-only description list — a `<dl>`-style key/value layout
 * rendered inside a `ReqorePanel`. Distinct from `ReqoreKeyValueTable`:
 *
 * | Use this | When |
 * |---|---|
 * | `ReqoreDescriptionList` | A handful of labelled values the operator reads top-to-bottom (drawer lifecycle, panel metadata strip, document properties). No need for sort / filter / paging. |
 * | `ReqoreKeyValueTable` | A dataset the operator searches, sorts, exports, or paginates. Full table behaviour. |
 *
 * Per-row `intent` renders a filled circle to the left of the
 * label, tinted with the intent colour. If any row in the list has
 * an intent, every row reserves the icon gutter so the label column
 * stays flush-aligned. The label / content text colour is
 * independent — use `labelIntent` / `contentIntent` to tint either
 * side.
 *
 * Because the component wraps `ReqorePanel`, every panel knob is
 * available via the spread props — `label`, `icon`, `badge`,
 * `flat`, `raised`, `minimal`, `rounded`, `transparent`, `size`,
 * `customTheme`, `contentEffect`, `intent`, etc. Pass
 * `transparent flat` (or `minimal flat`) when nesting inside an
 * already-padded surface so the panel chrome drops out and the
 * list rows align with the surrounding content.
 *
 * Sample:
 *
 * ```tsx
 * <ReqoreDescriptionList
 *   label='Lifecycle'
 *   icon='TimeLine'
 *   flat
 *   raised
 *   items={[
 *     { key: 'created', label: 'Created', content: '5/16/2026, 11:00 PM · 1 day ago' },
 *     { key: 'started', label: 'Started', content: '5/16/2026, 11:00 PM · 1 day ago' },
 *     { key: 'completed', label: 'Completed', content: '5/17/2026, 12:00 AM · 1 day ago' },
 *     { key: 'duration', label: 'Duration', intent: 'success', content: '1h' },
 *   ]}
 * />
 * ```
 */
export const ReqoreDescriptionList = memo(
  forwardRef<HTMLDivElement, IReqoreDescriptionListProps>(
    (
      {
        items,
        labelWidth = '160px',
        verticalAlign = 'center',
        stackBelow,
        uppercaseLabels: uppercaseLabelsProp,
        labelEffect,
        separatorOpacity = 0.06,
        size = 'normal',
        contentSize,
        labelTextSize,
        rowPadding,
        padded,
        className,
        ...panelRest
      },
      ref
    ) => {
      const theme = useReqoreTheme();
      // A caller that says wins; otherwise the theme decides (`theme.uppercaseLabels`).
      const uppercaseLabels = uppercaseLabelsProp ?? theme.uppercaseLabels !== false;
      // Default the panel's padding one size up from the list's text
      // size — gives the rows visible breathing room from the panel
      // edge without callers having to size it manually. The caller
      // can still override with any `boolean | TSizes` value.
      const resolvedPadded = padded ?? getOneHigherSize(size);
      // If any row carries an intent, every row reserves the icon
      // gutter so the label column stays vertically aligned across
      // rows with and without an intent.
      const anyRowHasIntent = useMemo(() => items.some((row) => Boolean(row.intent)), [items]);
      const resolvedRowPadding = rowPadding ? PADDING_FROM_SIZE[rowPadding] : DEFAULT_ROW_PADDING;
      const resolvedLabelSize = labelTextSize ?? size;
      // `'auto'` is the widest label: one column for the list, as a grid track says it
      const labelColumn = labelWidth === 'auto' ? 'max-content' : labelWidth;
      const alignStart = verticalAlign === 'start';
      // Measured on the list's own box; unset, nothing stacks (0 is never reached)
      const [listRef, narrow] = useNarrowContainer<HTMLDListElement>(stackBelow ?? 0);
      const stacked = !!stackBelow && narrow;
      const stackGap = stacked ? PADDING_FROM_SIZE[size] / 2 : 0;
      return (
        <ReqorePanel
          {...panelRest}
          size={size}
          padded={resolvedPadded}
          ref={ref}
          className={`${className || ''} reqore-description-list`}
        >
          <StyledList
            ref={stackBelow ? listRef : undefined}
            className='reqore-description-list-body'
            $labelColumn={labelColumn}
            $stacked={stacked}
            data-stacked={stacked || undefined}
          >
            {items.map((row, index) => {
              const isLast = index === items.length - 1;
              const labelUppercase = row.uppercaseLabel ?? uppercaseLabels;
              const iconName = row.intent
                ? row.intentIcon ?? DESCRIPTION_LIST_DEFAULT_INTENT_ICON
                : undefined;
              return (
                <StyledRow
                  key={row.key}
                  $separatorOpacity={separatorOpacity}
                  $isLast={isLast}
                  $rowPadding={resolvedRowPadding}
                  $alignStart={alignStart}
                  $labelColumn={labelColumn}
                  $stacked={stacked}
                  $stackGap={stackGap}
                  className='reqore-description-list-row'
                  data-key={row.key}
                >
                  {row.label !== undefined ? (
                    <StyledLabel
                      $uppercase={labelUppercase}
                      $alignStart={alignStart}
                      $stacked={stacked}
                      className='reqore-description-list-label'
                    >
                      {anyRowHasIntent ? (
                        <StyledIconSlot
                          $visible={Boolean(iconName)}
                          className='reqore-description-list-intent-icon'
                          aria-hidden={!iconName}
                        >
                          {iconName ? (
                            <ReqoreIcon
                              icon={iconName}
                              intent={row.intent}
                              size={getOneLessSize(getOneLessSize(size))}
                              margin='right'
                            />
                          ) : null}
                        </StyledIconSlot>
                      ) : null}
                      <ReqoreP
                        size={resolvedLabelSize}
                        intent={row.labelIntent}
                        effect={labelEffect}
                      >
                        {row.label}
                      </ReqoreP>
                    </StyledLabel>
                  ) : null}
                  <StyledContent
                    $controlSize={contentSize}
                    $alignStart={alignStart}
                    $whole={row.label === undefined}
                    className='reqore-description-list-content'
                  >
                    {typeof row.content === 'string' || typeof row.content === 'number' ? (
                      <ReqoreP size={size} intent={row.contentIntent}>
                        {row.content}
                      </ReqoreP>
                    ) : (
                      row.content
                    )}
                  </StyledContent>
                </StyledRow>
              );
            })}
          </StyledList>
        </ReqorePanel>
      );
    }
  )
);
