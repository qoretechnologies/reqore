import React, {
  cloneElement,
  forwardRef,
  isValidElement,
  memo,
  ReactElement,
  useMemo,
} from 'react';
import {
  CARD_STACK,
  CARD_STACK_DOT_FROM_SIZE,
  CARD_STACK_DOT_MARK_FROM_SIZE,
  CARD_STACK_MIN_COLUMN_WIDTH,
  CARD_STACK_PEEK_FROM_SIZE,
  getCardStackItemStyle,
  getCardStackOffset,
  getCardStackSwipeStep,
  IReqoreCardStackItemStyle,
  IReqoreCardStackItemStyleOptions,
  IReqoreCardStackProps,
  normalizeCardStackIndex,
  ReqoreCardStack,
  TReqoreCardStackMobileLayout,
} from '../CardStack';
import type { IReqoreTierProps, TReqoreTierAppearance } from '.';

/** How a tier group lays its tiers out on a narrow container (see `mobileBreakpoint`). */
export type TReqoreTierGroupMobileLayout = TReqoreCardStackMobileLayout;

export interface IReqoreTierGroupProps extends Omit<
  IReqoreCardStackProps,
  'itemNames' | 'partClassName'
> {
  /** The tiers: `ReqoreTier` elements. Anything that is not an element is ignored. */
  children?: React.ReactNode;
  /** Default `appearance` for every tier in the group. A tier's own `appearance` wins. */
  appearance?: TReqoreTierAppearance;
  /**
   * The layout on a narrow container. `'columns'` (the default): the row wraps, down to one
   * tier per line. `'stack'`: one tier in front and its neighbours behind it on either side —
   * scaled down, dimmed and turned a little away — swiped (touch or a mouse drag), stepped
   * with the arrow keys, or chosen with the buttons and the dots under it. The stack is
   * `ReqoreCardStack`'s.
   */
  mobileLayout?: TReqoreTierGroupMobileLayout;
  /** The tier in front at first (uncontrolled). Default: the first `highlight`ed tier, else 0. */
  defaultActiveIndex?: number;
  /** Accessible name of the stack (a carousel). Default `'Plans'`. */
  stackLabel?: string;
  /**
   * Accessible name of one tier in the stack, also announced when it comes to the front.
   * Default: `'Pro, 2 of 3'` (the tier's `name`, then its place).
   */
  stackItemLabel?: (name: string | undefined, index: number, count: number) => string;
}

/** The narrowest a tier's column gets in the group's row, unless `minColumnWidth` says otherwise. */
export const TIER_GROUP_MIN_COLUMN_WIDTH = CARD_STACK_MIN_COLUMN_WIDTH;
/** How far a neighbour shows past the front tier, on either side, in px. */
export const TIER_GROUP_PEEK_FROM_SIZE = CARD_STACK_PEEK_FROM_SIZE;
/** A dot's hit area, in px (the mark inside it is `TIER_GROUP_DOT_MARK_FROM_SIZE`). */
export const TIER_GROUP_DOT_FROM_SIZE = CARD_STACK_DOT_FROM_SIZE;
/** The dot itself, in px; the front tier's is a pill two and a half times as wide. */
export const TIER_GROUP_DOT_MARK_FROM_SIZE = CARD_STACK_DOT_MARK_FROM_SIZE;
/** How the stack looks and moves (`CARD_STACK`). */
export const TIER_STACK = CARD_STACK;
export type IReqoreTierStackItemStyle = IReqoreCardStackItemStyle;
export type IReqoreTierStackItemStyleOptions = IReqoreCardStackItemStyleOptions;
/** `index` wrapped round (`loop`) or held to the ends of `count` tiers. */
export const normalizeTierIndex = normalizeCardStackIndex;
/** Steps from the front tier to tier `index` (`getCardStackOffset`). */
export const getTierStackOffset = getCardStackOffset;
/** What a released swipe does (`getCardStackSwipeStep`). */
export const getTierSwipeStep = getCardStackSwipeStep;
/** Where a tier sits in the stack (`getCardStackItemStyle`). */
export const getTierStackItemStyle = getCardStackItemStyle;

/**
 * The tier in front at first: `defaultIndex` when given (held to the ends), else the first
 * highlighted tier, else the first.
 */
export const getInitialTierIndex = (highlights: boolean[], defaultIndex?: number): number => {
  if (!highlights.length) {
    return 0;
  }

  if (typeof defaultIndex === 'number' && !Number.isNaN(defaultIndex)) {
    return normalizeTierIndex(Math.round(defaultIndex), highlights.length);
  }

  return Math.max(highlights.indexOf(true), 0);
};

/**
 * `ReqoreTier`s in a row of equal-height columns, or on a narrow container a `ReqoreCardStack`.
 * The group reads its tiers: their `name`s name them in the stack, the first `highlight`ed one
 * starts in front, and it hands them its `appearance` and `size` when they set none.
 */
export const ReqoreTierGroup = memo(
  forwardRef<HTMLDivElement, IReqoreTierGroupProps>(
    (
      {
        children,
        appearance,
        size,
        defaultActiveIndex,
        mobileLayout = 'columns',
        stackLabel = 'Plans',
        previousLabel = 'Previous plan',
        nextLabel = 'Next plan',
        ...rest
      },
      ref
    ) => {
      const tiers = useMemo(
        () =>
          React.Children.toArray(children).filter((child) =>
            isValidElement(child)
          ) as ReactElement<IReqoreTierProps>[],
        [children]
      );
      const names = useMemo(() => tiers.map((tier) => tier.props.name), [tiers]);
      const highlights = useMemo(() => tiers.map((tier) => !!tier.props.highlight), [tiers]);
      const handedTiers = useMemo(
        () =>
          tiers.map((tier) => {
            const handed = {
              ...(appearance && !tier.props.appearance ? { appearance } : {}),
              ...(size && !tier.props.size ? { size } : {}),
            };

            return Object.keys(handed).length ? cloneElement(tier, handed) : tier;
          }),
        [tiers, appearance, size]
      );

      return (
        <ReqoreCardStack
          {...rest}
          ref={ref}
          size={size}
          mobileLayout={mobileLayout}
          stackLabel={stackLabel}
          previousLabel={previousLabel}
          nextLabel={nextLabel}
          itemNames={names}
          defaultActiveIndex={getInitialTierIndex(highlights, defaultActiveIndex)}
          partClassName='reqore-tier-group'
        >
          {handedTiers}
        </ReqoreCardStack>
      );
    }
  )
);

export default ReqoreTierGroup;
