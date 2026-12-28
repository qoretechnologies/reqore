// Copyright 2026 Qore Technologies, s.r.o.
import { createContext } from 'react';

/**
 * Whether a text tag (`appearance='text'`) is drawn `flush` where it does not say: a row's text slot sets it, so a
 * status under a title starts on the title's edge. A tag's own `flush` wins, and a solid or a soft tag keeps its inset.
 */
export const ReqoreFlushTextTagContext = createContext<boolean>(false);
