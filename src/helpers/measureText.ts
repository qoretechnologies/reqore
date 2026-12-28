let canvas: HTMLCanvasElement | undefined;

/**
 * The canvas context text is measured with, one for every measurement: allocating a canvas is the
 * expensive part. Each caller sets the context's `font` before it measures. `null` where there is
 * no canvas (a server, a test document): the caller then draws its text as it is.
 */
export const getTextMeasuringContext = (): CanvasRenderingContext2D | null => {
  if (typeof document === 'undefined') {
    return null;
  }

  try {
    canvas = canvas ?? document.createElement('canvas');

    return canvas.getContext('2d');
  } catch {
    return null;
  }
};
