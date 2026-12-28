import { createContext, useContext } from 'react';
import { TSizes } from '../constants/sizes';

/** The control group a component is drawn in, as the group hands it to its children. */
export interface IReqoreControlGroupContext {
  /** The size the group gives its children. */
  readonly size: TSizes;
  /** Whether the group lays its children out in a column (its own `vertical`, or a vertical group's). */
  readonly vertical: boolean;
  /** Whether the group joins its children into one control (`stack`, or a stacked group's). */
  readonly stack: boolean;
  /** How many children the group was given, the one asking included; holes (`null`, `false`) not counted. */
  readonly childrenCount: number;
}

export const ReqoreControlGroupContext = createContext<IReqoreControlGroupContext | undefined>(undefined);

/**
 * The control group the calling component is drawn in, or `undefined` outside one. Read-only: a child that
 * draws itself by what is beside it (its size, whether it has neighbours) reads it here rather than querying
 * the page for the group's element. A component that draws a group of its own reads, in its body, the group it
 * is drawn in; what it puts in its own group reads that one.
 */
export const useReqoreControlGroup = (): IReqoreControlGroupContext | undefined =>
  useContext(ReqoreControlGroupContext);
