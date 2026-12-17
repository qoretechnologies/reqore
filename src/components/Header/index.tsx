import { forwardRef, memo, useMemo } from 'react';
import styled from '../../helpers/styled';
import { HEADER_SIZE_TO_NUMBER, TSizes } from '../../constants/sizes';
import { IReqoreTheme, TReqoreIntent } from '../../constants/theme';
import { getSecondaryTextEffect } from '../../helpers/colors';
import { getHeadingSize } from '../../helpers/typeScale';
import { isStringSize } from '../../helpers/utils';
import { useReqoreTheme } from '../../hooks/useTheme';
import { IWithReqoreEffect, IWithReqoreTooltip } from '../../types/global';
import { IReqoreEffect, StyledTextEffect } from '../Effect';
import { ReqoreTooltipComponent } from '../TooltipComponent';

export interface IReqoreHeadingProps
  extends IWithReqoreEffect,
    IWithReqoreTooltip,
    React.HTMLAttributes<HTMLHeadingElement> {
  intent?: TReqoreIntent;
  size?: 1 | 2 | 3 | 4 | 5 | 6 | TSizes;
  customTheme?: Partial<IReqoreTheme>;
  /**
   * `'section'`: the name of a part of a page, above what it names (a card, a list, a group of
   * fields), drawn as Reqore names a group everywhere (`getSectionHeadingEffect`): bold, at the
   * small text size, in the secondary text colour, and in tracked uppercase or in sentence case
   * as `theme.uppercaseLabels` says, the look of a collection's group heading. Its level
   * (`size`) still picks the element (`h1`-`h6`) for the page's outline, not its size: a
   * section's name is smaller than the card titles under it. An `effect` given to it still wins.
   * Default `'heading'`: the level's size, as before.
   */
  appearance?: 'heading' | 'section';
}

/**
 * The look of a section's name: a section heading (`ReqoreHeading appearance='section'`) and a
 * collection's group heading. Bold, at the small text size, in the theme's secondary text colour
 * where it reads (else the readable colour at 0.8), and in tracked uppercase unless the theme
 * sets its labels in sentence case (`theme.uppercaseLabels`), so a theme decides it once.
 */
export const getSectionHeadingEffect = (
  theme: Pick<IReqoreTheme, 'text' | 'main' | 'uppercaseLabels'> | undefined,
  uppercase: boolean = theme?.uppercaseLabels !== false
): IReqoreEffect => ({
  ...getSecondaryTextEffect(theme, 0.8),
  weight: 'bold',
  textSize: 'small',
  uppercase,
  spaced: uppercase ? 1 : 0,
});

export interface IReqoreHeadingStyle extends IReqoreHeadingProps {
  theme: IReqoreTheme;
}

export const StyledHeader = styled(StyledTextEffect)`
  margin: 0;
  padding: 0;
  color: ${({ theme, intent }) => (intent ? theme.intents[intent] : 'inherit')};

  /* The theme's px for its level (\`typeScale.heading\`), else Reqore's own. */
  font-size: ${({ _size, theme }) => {
    const px = _size ? getHeadingSize(theme, _size) : undefined;

    return px ? `${px}px` : 'inherit';
  }};
  /* The theme's heading weight; an \`effect.weight\` given to the heading still wins. */
  ${({ theme, effect }) =>
    theme?.typeScale?.headingWeight && !effect?.weight
      ? `font-weight: ${theme.typeScale.headingWeight};`
      : ''}
`;

export const ReqoreHeading = memo(
  forwardRef(
    (
      {
        size,
        children,
        customTheme,
        intent,
        className,
        tooltip,
        appearance = 'heading',
        effect,
        ...rest
      }: IReqoreHeadingProps,
      ref
    ) => {
      const theme = useReqoreTheme('main', customTheme, intent);
      // A section's name takes the shared look, under the caller's own effect.
      const headingEffect = useMemo(
        () =>
          appearance === 'section' ? { ...getSectionHeadingEffect(theme), ...effect } : effect,
        [appearance, theme, effect]
      );
      const _size: number = isStringSize(size) ? HEADER_SIZE_TO_NUMBER[size] : size;
      const HTMLheaderElement = useMemo(() => {
        return `h${_size}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      }, [_size]);

      return (
        <ReqoreTooltipComponent
          Component={StyledHeader}
          ref={ref}
          {...{
            tooltip,
            as: HTMLheaderElement,
            theme,
            intent,
            ...rest,
            effect: headingEffect,
            _size,
            className: `${className || ''} reqore-heading`,
          }}
        >
          {children}
        </ReqoreTooltipComponent>
      );
    }
  )
);

export const ReqoreH1 = (props: IReqoreHeadingProps) => <ReqoreHeading size={1} {...props} />;
export const ReqoreH2 = (props: IReqoreHeadingProps) => <ReqoreHeading size={2} {...props} />;
export const ReqoreH3 = (props: IReqoreHeadingProps) => <ReqoreHeading size={3} {...props} />;
export const ReqoreH4 = (props: IReqoreHeadingProps) => <ReqoreHeading size={4} {...props} />;
export const ReqoreH5 = (props: IReqoreHeadingProps) => <ReqoreHeading size={5} {...props} />;
export const ReqoreH6 = (props: IReqoreHeadingProps) => <ReqoreHeading size={6} {...props} />;
