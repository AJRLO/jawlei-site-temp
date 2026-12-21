import type { CSSProperties } from 'react';
import { marks, type MarkName } from '../brand';

interface MarkProps {
  name: MarkName;
  className?: string;
  style?: CSSProperties;
  /** Accessible label; omit for decorative use. */
  title?: string;
}

/**
 * A brand mark rendered as a CSS mask, so it takes `color` like text.
 * Size it with width (or height) - the aspect ratio is fixed.
 */
export function Mark({ name, className, style, title }: MarkProps) {
  const m = marks[name];
  const url = `url("${m.src}")`;
  return (
    <span
      className={`mark ${className ?? ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ WebkitMaskImage: url, maskImage: url, aspectRatio: String(m.ratio), ...style }}
    />
  );
}
