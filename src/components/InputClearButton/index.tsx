import { animated, useTransition } from '@react-spring/web';
import { memo } from 'react';
import { reqoreMedia } from '../../constants/breakpoints';
import { settledTransition, SPRING_CONFIG } from '../../constants/animations';
import { SIZE_TO_PX } from '../../constants/sizes';
import styled, { omitStyleProps } from '../../helpers/styled';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { TapArea, tapAreaMark, TReqoreTapArea } from '../../styles';
import { IReqoreButtonProps } from '../Button';
import ReqoreIcon from '../Icon';

export interface IReqoreInputClearButtonProps extends IReqoreButtonProps {
  show: boolean;
  enabled: boolean;
  hasRightIcon?: boolean;
  /** Extra room (px) taken at the field's right edge by something else, e.g. a password toggle. */
  rightOffset?: number;
  /** What it is called, for a screen reader and a test: `Clear` unless given. */
  label?: string;
}

/** How the clear button appears and goes: out of a blur, to half strength (full under the pointer). */
const CLEAR_BUTTON_TRANSITION = {
  from: { opacity: 0, filter: 'blur(10px)' },
  enter: { opacity: 0.5, filter: 'blur(0px)' },
  leave: { opacity: 0, filter: 'blur(10px)' },
};

export const StyledInputClearButton = styled(ReqoreIcon).withConfig({
  shouldForwardProp: omitStyleProps('hasRightIcon', 'show', 'rightOffset', '$tapArea'),
})<{ hasRightIcon?: boolean; show?: boolean; rightOffset?: number; $tapArea?: TReqoreTapArea }>`
  position: absolute;
  right: ${({ size, hasRightIcon, rightOffset = 0 }) =>
    (hasRightIcon ? SIZE_TO_PX[size] : 0) + rightOffset}px;
  top: 0;
  justify-content: center;
  align-items: center;
  transition: all 0.1s ease-out;
  cursor: pointer;

  @media ${reqoreMedia.hover} {
    &:hover {
      opacity: 1 !important;
    }
  }

  /* A finger's area past the cross (\`tapArea\`), under a coarse pointer only. */
  ${({ $tapArea }) => TapArea($tapArea)}
`;

const ReqoreInputClearButton = ({
  show,
  enabled,
  size = 'normal',
  label = 'Clear',
  tapArea,
  ...rest
}: IReqoreInputClearButtonProps) => {
  // Under reduced motion the button is where it rests from its first frame, and goes at once.
  const reducedMotion = usePrefersReducedMotion();
  const transitions = useTransition(show && enabled, {
    ...settledTransition(CLEAR_BUTTON_TRANSITION, reducedMotion),
    config: SPRING_CONFIG,
  });

  return transitions((styles, item) =>
    item ? (
      <StyledInputClearButton
        {...rest}
        className='reqore-clear-input-button'
        // a control, named: an icon with a click on it was nothing a screen reader or a test could find
        role='button'
        aria-label={label}
        icon='CloseLine'
        wrapperElement={animated.span}
        size={size}
        wrapperSize={SIZE_TO_PX[size]}
        show={show}
        $tapArea={tapArea}
        {...tapAreaMark(tapArea)}
        style={{
          opacity: styles.opacity,
        }}
      />
    ) : null
  );
};

export default memo(ReqoreInputClearButton);
