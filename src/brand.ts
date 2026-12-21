import wordmark from './assets/wordmark.png';
import jmark from './assets/jmark.png';
import made from './assets/made.png';
import blobtype from './assets/blobtype.png';
import blob from './assets/blob.svg';

/** Brand palette - from branding/palette.webp */
export const palette = {
  navy: '#083D77',
  beige: '#EBEBD3',
  charcoal: '#1F271B',
  gold: '#F4D35E',
  ink: '#070914',
} as const;

/** Brand marks. `ratio` is width / height of the cropped artwork. */
export const marks = {
  wordmark: { src: wordmark, ratio: 1600 / 659, label: 'jawlei' },
  jmark: { src: jmark, ratio: 906 / 1600, label: 'jawlei J monogram' },
  made: { src: made, ratio: 1600 / 659, label: 'jawlei made®' },
  blobtype: { src: blobtype, ratio: 1600 / 336, label: 'jawlei blob type' },
  blob: { src: blob, ratio: 1760 / 1338, label: 'jawlei blob mark' },
} as const;

export type MarkName = keyof typeof marks;
export type { ArtKind } from './content/schema';
