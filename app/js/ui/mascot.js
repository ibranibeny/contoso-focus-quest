// Kiko the fox: a friendly, low-stimulation mascot drawn in SVG.
import { s } from './dom.js';

const EYES = {
  happy: () => [s('ellipse', { class: 'eye', cx: 41, cy: 52, rx: 4.2, ry: 5.2 }), s('ellipse', { class: 'eye', cx: 63, cy: 52, rx: 4.2, ry: 5.2 })],
  cheer: () => [s('path', { class: 'eye-line', d: 'M36 53 q5 -7 10 0' }), s('path', { class: 'eye-line', d: 'M58 53 q5 -7 10 0' })],
  calm: () => [s('path', { class: 'eye-line', d: 'M36 52 q5 5 10 0' }), s('path', { class: 'eye-line', d: 'M58 52 q5 5 10 0' })],
};

const MOUTH = {
  happy: 'M44 70 q8 7 16 0',
  cheer: 'M42 68 q10 13 20 0 z',
  calm: 'M46 70 q6 4 12 0',
};

/** Returns an <svg>. Pass `label` for a meaningful image, omit it when decorative. */
export function mascot({ mood = 'happy', size = 96, label = '' } = {}) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true', focusable: 'false' };
  return s('svg', { class: `mascot mood-${mood}`, viewBox: '0 0 104 104', width: size, height: size, ...a11y },
    s('path', { class: 'ear', d: 'M18 40 L26 6 L46 30 Z' }),
    s('path', { class: 'ear', d: 'M86 40 L78 6 L58 30 Z' }),
    s('path', { class: 'ear-in', d: 'M25 34 L29 16 L40 29 Z' }),
    s('path', { class: 'ear-in', d: 'M79 34 L75 16 L64 29 Z' }),
    s('path', { class: 'head', d: 'M52 22 C80 22 94 42 92 60 C90 82 72 96 52 96 C32 96 14 82 12 60 C10 42 24 22 52 22 Z' }),
    s('path', { class: 'cheek', d: 'M14 62 C24 64 34 72 52 92 C30 92 16 80 14 62 Z' }),
    s('path', { class: 'cheek', d: 'M90 62 C80 64 70 72 52 92 C74 92 88 80 90 62 Z' }),
    s('g', { class: 'eyes' }, ...(EYES[mood] ?? EYES.happy)()),
    s('ellipse', { class: 'nose', cx: 52, cy: 63, rx: 5, ry: 3.6 }),
    s('path', { class: mood === 'cheer' ? 'mouth-open' : 'mouth', d: MOUTH[mood] ?? MOUTH.happy }),
  );
}
