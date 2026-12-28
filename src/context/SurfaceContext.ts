// Copyright 2026 Qore Technologies, s.r.o.
import { createContext } from 'react';

/** A solid surface and the words its host draws on it. */
export interface IReqoreSurface {
  /** The colour the host paints, opaque. */
  surface: string;
  /** The colour of the words the host draws on it. */
  words: string;
}

/**
 * The surface a minimal tag sits on, given by the host that paints it: a button for its badges, a panel for its title
 * bar. A minimal tag on a known surface works out its wash there and keeps the host's words where they read on it
 * (4.5:1), or takes the readable colour for its wash where they do not: dark words on a mid-grey or an amber button,
 * a link's blue in a title. Without one, or under `null` (a surface that is not one colour: a gradient, a see-through
 * button), the tag takes the words around it as they are.
 *
 * A host that paints its own surface behind minimal tags provides it, as `ReqoreButton` and `ReqorePanel` do.
 */
export const ReqoreSurfaceContext = createContext<IReqoreSurface | null>(null);

/**
 * The colour really drawn behind what a panel holds, where that is not its theme's: the mix of its content's
 * gradient. A translucent fill (the muted intent) shows it, so the words on that fill are read over it: read over
 * the theme's dark surface they were white on a light gradient. `undefined` where the theme's own surface is what is
 * there. A panel that paints its surface sets it for what it holds, and a see-through one passes on what it sits on.
 */
export const ReqoreBackdropContext = createContext<string | undefined>(undefined);
