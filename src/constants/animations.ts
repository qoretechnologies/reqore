export const SPRING_CONFIG = {
  tension: 180,
  friction: 20,
};

export const SPRING_CONFIG_NO_ANIMATIONS = {
  tension: 0,
  friction: 0,
};

/** The three states of an enter / leave transition (`useTransition`). */
export interface IReqoreTransitionSteps<TStyles extends object> {
  from: TStyles;
  enter: TStyles;
  leave: TStyles;
}

/**
 * A transition's steps, settled when motion is off (`prefers-reduced-motion`, or a Reqore
 * `animations` switch): the item is drawn entered from its FIRST frame and leaves at once.
 *
 * `immediate` alone is not settled. It skips the tween, but the item's first frame is still drawn
 * with its `from` styles - a drawer transparent and 80px off its edge, a modal at half its size -
 * and only the next animation frame puts it where it rests. Anything that reads the page in that
 * frame (a test asserting the dialog is visible, a screenshot, an assistive technology) sees a
 * dialog that is not there yet, and the frame is longest exactly when the machine is busiest.
 */
export const settledTransition = <TSteps extends IReqoreTransitionSteps<object>>(
  steps: TSteps,
  settled: boolean
): TSteps & { immediate: boolean } =>
  settled ? { ...steps, from: steps.enter, immediate: true } : { ...steps, immediate: false };
