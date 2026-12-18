// Copyright 2026 Qore Technologies, s.r.o.

/**
 * The stylesheet the screenshot tool adds for its capture: it stops every animation and transition
 * and turns backdrop filters off (headless Chromium draws one black). It stays on the page after the
 * capture, so a story played after a captured one reads none of them.
 */
export const CAPTURE_SHEET_ID = '__qlip-capture-style-overrides';

/**
 * Runs `check` with the capture's stylesheet off the page, for a story whose play reads an
 * animation, a transition or a backdrop filter of its own, and puts the sheet back after it, for
 * the capture.
 */
export const withTheCaptureSheetLifted = async <T>(check: () => Promise<T>): Promise<T> => {
  const sheet = document.getElementById(CAPTURE_SHEET_ID);
  const host = sheet?.parentNode;

  sheet?.remove();

  try {
    return await check();
  } finally {
    if (sheet && host) {
      host.appendChild(sheet);
    }
  }
};
