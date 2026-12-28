import { createElement, ForwardedRef, forwardRef, ReactNode, useMemo } from 'react';
import { ReqorePopover } from '../components/Popover';
import { buildTooltipForComponents } from '../helpers/utils';
import { TReqoreTooltipProp } from '../types/global';

interface IReqoreTooltipTriggerProps {
  popover: Record<string, any>;
  children?: ReactNode;
  [key: string]: unknown;
}

/**
 * The component behind a tooltip. What its caller gives it beside the hook's props (a role, an aria value, a key
 * handler) reaches the component, as it does with no tooltip: the popover keeps only its own props, so given to the
 * popover they were dropped, and a component with a tooltip lost its role, its name and its keyboard.
 */
const ReqoreTooltipTrigger = forwardRef<unknown, IReqoreTooltipTriggerProps>(
  ({ popover, children, ...given }, ref) =>
    createElement(
      ReqorePopover,
      { ...popover, ref, componentProps: { ...popover.componentProps, ...given } } as any,
      children
    )
);

export const useComponentTooltip = <Props>(
  props: Props & { tooltip?: TReqoreTooltipProp },
  component: React.FC<Props>,
  ref: ForwardedRef<any>
): { Component: any; props: Record<string, unknown> } => {
  const componentAndProps = useMemo(() => {
    if (!props.tooltip) {
      return {
        Component: component,
        props: {
          ...props,
          ref,
        },
      };
    }

    return {
      Component: ReqoreTooltipTrigger,
      props: {
        popover: {
          ...buildTooltipForComponents(props.tooltip),
          component,
          isReqoreComponent: true,
          componentProps: props,
        },
        ref,
      },
    };
  }, [props, component, ref]);

  return componentAndProps;
};
