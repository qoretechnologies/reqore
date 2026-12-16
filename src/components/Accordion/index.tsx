import { rgba } from 'polished';
import React, {
  forwardRef,
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { css } from 'styled-components';
import { reqoreMedia } from '../../constants/breakpoints';
import styled from '../../helpers/styled';
import {
  clearCorner,
  GAP_FROM_SIZE,
  PADDING_FROM_SIZE,
  resolvePanelRadius,
  TSizes,
} from '../../constants/sizes';
import { getTextSize } from '../../helpers/typeScale';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import {
  changeLightness,
  getMainBackgroundColor,
  getPanelBackgroundColor,
  getPanelHairlineColor,
  getReadableColor,
  getSecondaryTextEffect,
} from '../../helpers/colors';
import { getOneLessSize } from '../../helpers/utils';
import { useReqoreTheme } from '../../hooks/useTheme';
import { ACTIVE_ICON_SCALE, DisabledElement, INACTIVE_ICON_SCALE } from '../../styles';
import {
  IReqoreDisabled,
  IReqoreIntent,
  IWithReqoreCustomTheme,
  IWithReqoreFlat,
  IWithReqoreFluid,
  IWithReqoreSize,
  IWithReqoreTooltip,
} from '../../types/global';
import { IReqoreIconName } from '../../types/icons';
import { TReqoreBadge } from '../Button';
import { IReqoreEffect, patchPrimaryGradient, StyledEffect, TReqoreEffectColor } from '../Effect';
import { ReqoreHeading } from '../Header';
import ReqoreIcon, { StyledIconWrapper } from '../Icon';
import { ReqoreTitleAndBadges } from '../Panel/TitleAndBadges';
import { getReqoreTextElement, ReqoreP } from '../Paragraph';
import { ReqoreSpan } from '../Span';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export interface IReqoreAccordionItem {
  /**
   * Unique identifier for the item. It holds the item's open state, so an item that appears or goes
   * away before it moves no other item's; an item without one is held by its index.
   */
  id?: string;
  /** Title displayed in the header */
  label: string;
  labelEffect?: IReqoreEffect;
  /**
   * Secondary text under the label, inside the header, whether the item is open or closed: in the
   * theme's secondary text colour, wrapping. Text is drawn in a paragraph; anything else (a phrase with
   * a `<code>` word in it) in a block with the same typography.
   */
  description?: React.ReactNode;
  /** Content displayed when expanded */
  content: React.ReactNode;
  /** Optional icon in the header */
  icon?: IReqoreIconName;
  /** Optional icon color */
  iconColor?: TReqoreEffectColor;
  /** Intent color for this item */
  intent?: TReqoreIntent;
  /** Badge displayed next to the title */
  badge?: TReqoreBadge | TReqoreBadge[];
  /** Whether this item is disabled */
  disabled?: boolean;
  /**
   * Whether the item is open, followed until the reader toggles the item (when the accordion keeps its
   * own state, without `openItems`). A value that changes later, from data that arrives after the
   * first render, opens or closes the item too; once the reader has toggled it, the reader's choice
   * stays.
   */
  isOpen?: boolean;
}

export interface IReqoreAccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    IReqoreDisabled,
    IReqoreIntent,
    IWithReqoreCustomTheme,
    IWithReqoreFluid,
    IWithReqoreFlat,
    IWithReqoreSize,
    IWithReqoreTooltip {
  /** Accordion items */
  items: IReqoreAccordionItem[];
  /** Allow multiple items open at once (default: true) */
  allowMultiple?: boolean;
  /** Rounded border corners */
  rounded?: boolean;
  /** Minimal style (transparent headers) */
  minimal?: boolean;
  /** Effect applied to the accordion wrapper */
  effect?: IReqoreEffect;
  /** Background opacity */
  opacity?: number;
  /** Transparent background */
  transparent?: boolean;
  /**
   * The open items, when the caller keeps them: each an item's `id`, or its index for an item without
   * one. Set, the accordion follows it, and a header click only reports through `onItemToggle`:
   * nothing opens or closes until `openItems` changes. Unset, the accordion keeps its own state: each
   * item follows its `isOpen` until the reader toggles it, and the reader's choice is kept by the
   * item's `id` (its index for an item without one).
   */
  openItems?: (string | number)[];
  /**
   * Called when a header is clicked (or Enter / Space pressed on it): the item's index, the state the
   * click asks for, and the item's `id` when it has one.
   */
  onItemToggle?: (index: number, isOpen: boolean, id?: string) => void;
  /**
   * Where an open item's content starts and ends at the sides. `'text'` (the default) indents it
   * past the header's chevron, under the header's words. `'edge'` gives it the header's own side
   * padding, so content that needs the width (a table, a row of choices) has it on a phone.
   */
  contentInset?: 'text' | 'edge';
}

interface IStyledAccordionWrapper {
  theme: IReqoreTheme;
  size: TSizes;
  $fluid?: boolean;
  disabled?: boolean;
  rounded?: boolean;
  flat?: boolean;
  intent?: string;
  opacity?: number;
}

interface IStyledAccordionItem {
  theme: IReqoreTheme;
  size: TSizes;
  disabled?: boolean;
  intent?: string;
  flat?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  rounded?: boolean;
  opacity?: number;
}

interface IStyledAccordionHeader {
  theme: IReqoreTheme;
  size: TSizes;
  /** The accordion's inner corner radius, or 0 when it draws no corner (see `clearCorner`). */
  $cornerInset?: number;
  $isOpen?: boolean;
  disabled?: boolean;
  intent?: string;
  flat?: boolean;
  minimal?: boolean;
  opacity?: number;
}

interface IStyledAccordionContent {
  theme: IReqoreTheme;
  size: TSizes;
  $isOpen?: boolean;
}

const StyledAccordionWrapper = styled(StyledEffect)<IStyledAccordionWrapper>`
  display: flex;
  flex-direction: column;
  width: ${({ $fluid }) => ($fluid ? '100%' : undefined)};
  border-radius: ${({ rounded, size, theme }) =>
    rounded ? resolvePanelRadius(theme, undefined, size) : 0}px;
  overflow: hidden;
  border: ${({ flat, theme }) =>
    flat ? undefined : `1px solid ${getPanelHairlineColor(theme)}`};

  ${({ disabled }) =>
    disabled &&
    css`
      ${DisabledElement};
    `}
`;

const StyledAccordionItem = styled.div<IStyledAccordionItem>`
  &:not(:first-child) {
    border-top: ${({ flat, theme }) =>
      flat ? undefined : `1px solid ${getPanelHairlineColor(theme)}`};
  }
`;

const StyledAccordionHeader = styled.div<IStyledAccordionHeader>`
  display: flex;
  align-items: center;
  gap: ${() => GAP_FROM_SIZE.normal}px;
  /* Every header is padded alike, so the first and the last (which sit against the corners)
     line up with the rest: the sides clear the accordion's corner. */
  padding: ${({ size, $cornerInset = 0 }) => {
    const padding = PADDING_FROM_SIZE[size] * 1.5;
    return `${padding}px ${clearCorner(padding, $cornerInset)}px`;
  }};
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease-out;
  background-color: ${({ theme, opacity = 1, minimal, intent }) => {
    if (minimal) {
      return intent ? rgba(theme.intents[intent], 0.1) : 'transparent';
    }
    return rgba(changeLightness(getMainBackgroundColor(theme), 0.03), opacity);
  }};
  color: ${({ theme }) => getReadableColor(theme, undefined, undefined, true)};
  font-size: ${({ size, theme }) => getTextSize(theme, size)}px;

  ${StyledIconWrapper} {
    transform: scale(${INACTIVE_ICON_SCALE});
    transition: transform 0.15s ease-out;
  }

  @media ${reqoreMedia.hover} {
    &:hover {
      background-color: ${({ theme, opacity = 1, disabled, minimal, intent }) => {
        if (disabled) return undefined;
        if (minimal) {
          return intent ? rgba(theme.intents[intent], 0.18) : 'transparent';
        }
        return rgba(changeLightness(getMainBackgroundColor(theme), 0.05), opacity);
      }};

      ${StyledIconWrapper} {
        transform: scale(${ACTIVE_ICON_SCALE});
      }
    }
  }

  ${({ disabled }) =>
    disabled &&
    css`
      ${DisabledElement};
    `}
`;

/* The label (with its badges) and, under it, the description, as one block beside the chevron and
   the icon. Only an item with a description draws it, so one without keeps the header as it was. */
const StyledAccordionHeaderText = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  gap: 2px;

  .reqore-accordion-description {
    margin: 0;
    overflow-wrap: anywhere;
  }
`;

const StyledAccordionChevron = styled(StyledIconWrapper)<{ $isOpen?: boolean }>`
  transition: transform 0.2s ease-out !important;
  transform: rotate(${({ $isOpen }) => ($isOpen ? '180deg' : '0deg')}) !important;
  flex-shrink: 0;
`;

const StyledAccordionContentWrapper = styled.div<IStyledAccordionContent>`
  display: grid;
  grid-template-rows: ${({ $isOpen }) => ($isOpen ? '1fr' : '0fr')};
  transition: grid-template-rows 0.2s ease-in-out;
`;

const StyledAccordionContentInner = styled.div<{ theme: IReqoreTheme; size: TSizes }>`
  overflow: hidden;
`;

const StyledAccordionContentBody = styled.div<{
  theme: IReqoreTheme;
  size: TSizes;
  $cornerInset?: number;
  $inset?: IReqoreAccordionProps['contentInset'];
}>`
  /* 'text': the body is indented past the header's chevron, to the header's text. When the
     header's sides grow to clear the corner, the body moves by as much, so it stays under that text.
     'edge': the body's sides are the header's own, corner and all. */
  padding: ${({ size, $cornerInset = 0, $inset }) => {
    const headerPadding = PADDING_FROM_SIZE[size] * 1.5;
    const headerSides = clearCorner(headerPadding, $cornerInset);
    const sides =
      $inset === 'edge' ? headerSides : PADDING_FROM_SIZE[size] * 4.6 + headerSides - headerPadding;
    return `${PADDING_FROM_SIZE[size] * 3}px ${sides}px`;
  }};
  font-size: ${({ size, theme }) => getTextSize(theme, size)}px;
  color: ${({ theme }) => getReadableColor(theme, undefined, undefined, true)};
  background-color: ${({ theme }) => rgba(getPanelBackgroundColor(theme), 1)};
  border-top: 1px solid ${({ theme }) => changeLightness(getMainBackgroundColor(theme), 0.05)};
`;

interface IAccordionItemRendererProps {
  item: IReqoreAccordionItem;
  index: number;
  isOpen: boolean;
  theme: IReqoreTheme;
  customTheme?: IReqoreAccordionProps['customTheme'];
  size: TSizes;
  intent?: TReqoreIntent;
  flat?: boolean;
  rounded?: boolean;
  minimal?: boolean;
  disabled?: boolean;
  effectiveOpacity?: number;
  isFirst: boolean;
  isLast: boolean;
  cornerInset: number;
  contentInset?: IReqoreAccordionProps['contentInset'];
  onToggle: (index: number) => void;
  onKeyDown: (event: React.KeyboardEvent, index: number) => void;
}

/** What an item's open state is kept by: its `id`, or its index when it has none. */
const getAccordionItemKey = (item: IReqoreAccordionItem | undefined, index: number): string | number =>
  item?.id ?? index;

const AccordionItemRenderer = memo(
  ({
    item,
    index,
    isOpen,
    theme,
    customTheme,
    size,
    intent,
    flat,
    rounded,
    minimal,
    disabled,
    effectiveOpacity,
    isFirst,
    isLast,
    cornerInset,
    contentInset,
    onToggle,
    onKeyDown,
  }: IAccordionItemRendererProps) => {
    const itemIntent = item.intent || intent;
    const itemTheme = useReqoreTheme('main', customTheme, itemIntent);
    const isItemDisabled = item.disabled || disabled;
    const descriptionEffect = useMemo(() => getSecondaryTextEffect(itemTheme, 0.7), [itemTheme]);
    /* A closed item's content stays mounted (it folds to no height), so it is `inert` while closed:
       out of the tab order and the accessibility tree, where Tab used to walk into content nobody
       could see. Set on the element: React 18 has no prop for it. */
    const contentRef = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      const content = contentRef.current;
      if (!content) {
        return;
      }
      if (isOpen) {
        content.removeAttribute('inert');
      } else {
        content.setAttribute('inert', '');
      }
    }, [isOpen]);
    /* The heading and its badges share one line, and the badges move under the heading before it
       wraps, as in a panel's title. The room between them is what the header's gap and a spacer
       kept before. */
    const title = (
      <ReqoreTitleAndBadges
        badge={item.badge}
        badgeSize={size}
        gap={GAP_FROM_SIZE.normal * 2 + PADDING_FROM_SIZE[size]}
      >
        <ReqoreHeading
          size={getOneLessSize(size)}
          effect={item.labelEffect}
          className='reqore-accordion-title'
        >
          {item.label}
        </ReqoreHeading>
      </ReqoreTitleAndBadges>
    );

    return (
      <StyledAccordionItem
        theme={theme}
        size={size}
        disabled={isItemDisabled}
        intent={itemIntent}
        flat={flat}
        isFirst={isFirst}
        isLast={isLast}
        rounded={rounded}
        opacity={effectiveOpacity}
        className='reqore-accordion-item'
      >
        <StyledAccordionHeader
          theme={itemTheme}
          size={size}
          $isOpen={isOpen}
          disabled={isItemDisabled}
          intent={itemIntent}
          flat={flat}
          minimal={minimal}
          opacity={effectiveOpacity}
          $cornerInset={cornerInset}
          onClick={() => onToggle(index)}
          onKeyDown={(e) => onKeyDown(e, index)}
          tabIndex={isItemDisabled ? undefined : 0}
          role='button'
          aria-expanded={isOpen}
          className='reqore-accordion-header'
        >
          <StyledAccordionChevron as='span' $isOpen={isOpen}>
            <ReqoreIcon icon='ArrowDownSLine' size={getOneLessSize(size)} />
          </StyledAccordionChevron>
          {item.icon && (
            <ReqoreIcon
              icon={item.icon}
              size={getOneLessSize(size)}
              color={item.iconColor}
              className='reqore-accordion-icon'
            />
          )}
          {item.description ? (
            <StyledAccordionHeaderText className='reqore-accordion-header-text'>
              {title}
              <ReqoreP
                as={getReqoreTextElement(item.description)}
                size={getOneLessSize(size)}
                effect={descriptionEffect}
                className='reqore-accordion-description'
              >
                {item.description}
              </ReqoreP>
            </StyledAccordionHeaderText>
          ) : (
            title
          )}
        </StyledAccordionHeader>
        <StyledAccordionContentWrapper
          ref={contentRef}
          theme={theme}
          size={size}
          $isOpen={isOpen}
          aria-hidden={!isOpen}
          className='reqore-accordion-content-wrapper'
        >
          <StyledAccordionContentInner theme={theme} size={size}>
            <StyledAccordionContentBody
              theme={theme}
              size={size}
              $cornerInset={cornerInset}
              $inset={contentInset}
              className='reqore-accordion-content'
            >
              {typeof item.content === 'string' ? (
                <ReqoreSpan size={size}>{item.content}</ReqoreSpan>
              ) : (
                item.content
              )}
            </StyledAccordionContentBody>
          </StyledAccordionContentInner>
        </StyledAccordionContentWrapper>
      </StyledAccordionItem>
    );
  }
);

export const ReqoreAccordion = memo(
  forwardRef<HTMLDivElement, IReqoreAccordionProps>(
    (
      {
        items,
        allowMultiple = true,
        size = 'normal',
        customTheme,
        inheritCustomTheme,
        intent,
        fluid,
        flat,
        disabled,
        tooltip,
        rounded = true,
        minimal,
        effect,
        opacity,
        transparent,
        openItems,
        onItemToggle,
        contentInset = 'text',
        className,
        ...rest
      },
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, intent, undefined, inheritCustomTheme);

      const controlled = openItems !== undefined;
      const openSet = useMemo(() => new Set(openItems), [openItems]);
      /* Without `openItems`, only what the reader toggled is kept, by each item's key: every other
         item follows its `isOpen`, including one computed from data that arrives after the first
         render. Kept by key, not position, so an item that appears later (a conditional section)
         takes no other item's state. */
      const [toggledItems, setToggledItems] = useState<ReadonlyMap<string | number, boolean>>(
        () => new Map()
      );

      // An item is open by its key in `openItems`, or by the reader's toggle, or by its `isOpen`.
      const isItemOpen = useCallback(
        (index: number) => {
          const item = items[index];
          const key = getAccordionItemKey(item, index);
          if (controlled) {
            return openSet.has(key);
          }
          return toggledItems.has(key) ? !!toggledItems.get(key) : !!item?.isOpen;
        },
        [controlled, openSet, items, toggledItems]
      );

      const handleToggle = useCallback(
        (index: number) => {
          if (items[index]?.disabled || disabled) return;

          const isOpen = isItemOpen(index);

          // a caller that keeps the open items decides what opens
          if (!controlled) {
            setToggledItems((prev) => {
              const key = getAccordionItemKey(items[index], index);
              const wasOpen = prev.has(key) ? !!prev.get(key) : !!items[index]?.isOpen;
              const next = new Map(allowMultiple ? prev : undefined);
              // one open at a time: opening an item closes every other, as the reader's choice
              if (!allowMultiple) {
                items.forEach((other, otherIndex) => {
                  next.set(getAccordionItemKey(other, otherIndex), false);
                });
              }
              next.set(key, !wasOpen);
              return next;
            });
          }

          onItemToggle?.(index, !isOpen, items[index]?.id);
        },
        [allowMultiple, controlled, disabled, isItemOpen, items, onItemToggle]
      );

      const handleKeyDown = useCallback(
        (event: React.KeyboardEvent, index: number) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleToggle(index);
          }
        },
        [handleToggle]
      );

      const transformedEffect: IReqoreEffect = useMemo(() => {
        if (!effect) return undefined;

        const newEffect: IReqoreEffect = { ...effect };

        if (newEffect.gradient && intent) {
          newEffect.gradient = patchPrimaryGradient(newEffect.gradient, {
            borderColor: theme.intents[intent] as TReqoreEffectColor,
          });
        }

        return newEffect;
      }, [effect, intent, theme]);

      const effectiveOpacity = transparent ? 0 : opacity;
      // The corner the headers clear: the wrapper's radius less its border. A flat, minimal
      // accordion with no intent fills nothing and edges nothing, so it draws no corner.
      const cornerInset =
        rounded && (!flat || !minimal || !!intent)
          ? Math.max(0, resolvePanelRadius(theme, undefined, size) - (flat ? 0 : 1))
          : 0;

      return (
        <ReqoreTooltipComponent
          {...rest}
          Component={StyledAccordionWrapper}
          tooltip={tooltip}
          ref={ref}
          theme={theme}
          size={size}
          $fluid={fluid}
          disabled={disabled}
          rounded={rounded}
          flat={flat}
          intent={intent}
          opacity={effectiveOpacity}
          effect={transformedEffect}
          className={`${className || ''} reqore-accordion`}
        >
          {items.map((item, index) => (
            <AccordionItemRenderer
              key={getAccordionItemKey(item, index)}
              item={item}
              index={index}
              isOpen={isItemOpen(index)}
              theme={theme}
              customTheme={customTheme}
              size={size}
              intent={intent}
              flat={flat}
              rounded={rounded}
              minimal={minimal}
              disabled={disabled}
              effectiveOpacity={effectiveOpacity}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              cornerInset={cornerInset}
              contentInset={contentInset}
              onToggle={handleToggle}
              onKeyDown={handleKeyDown}
            />
          ))}
        </ReqoreTooltipComponent>
      );
    }
  )
);

export default ReqoreAccordion;
