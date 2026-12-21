import type { ArtKind } from '../content/schema';
import { Art } from './Art';

/**
 * A project picture: the uploaded image when there is one, otherwise the
 * generated brand artwork. Fills its (positioned) parent like <Art>.
 */
export function Visual({ src, art, variant = 0 }: { src?: string; art: ArtKind; variant?: 0 | 1 | 2 }) {
  if (src) {
    return (
      <div className="art art--img" aria-hidden="true">
        <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
    );
  }
  return <Art kind={art} variant={variant} />;
}

/** Whether the nav should switch to light text over this project's picture. */
export function isDarkVisual(src: string | undefined, art: ArtKind) {
  if (src) return true;
  return art !== 'wordmark' && art !== 'palette';
}
