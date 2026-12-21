import type { ArtKind } from '../brand';
import { Mark } from './Mark';

interface ArtProps {
  kind: ArtKind;
  /** Alternate crops of the same composition, for galleries. */
  variant?: 0 | 1 | 2;
  className?: string;
}

/**
 * Full-bleed artwork composed from the brand marks. Everything is sized in
 * container units (cqw / cqh), so the same art works as a full-screen slide,
 * a thumbnail or a floating card.
 */
export function Art({ kind, variant = 0, className }: ArtProps) {
  return (
    <div className={`art art--${kind} art--v${variant} ${className ?? ''}`} aria-hidden="true">
      {kind === 'made' && <MadeArt />}
      {kind === 'wordmark' && <WordmarkArt />}
      {kind === 'mono' && <MonoArt />}
      {kind === 'type' && <TypeArt />}
      {kind === 'palette' && <PaletteArt />}
      <div className="art__grain" />
    </div>
  );
}

function MadeArt() {
  // Tilted rows of the "made®" seal, like stacked printed packaging.
  return (
    <div className="art__tilt">
      {Array.from({ length: 6 }, (_, r) => (
        <div className="art__row" key={r} style={{ translate: `${(r % 2) * -18}cqw 0` }}>
          {Array.from({ length: 4 }, (_, c) => (
            <Mark key={c} name="made" className={(r + c) % 5 === 2 ? 'is-gold' : ''} />
          ))}
        </div>
      ))}
    </div>
  );
}

function WordmarkArt() {
  return (
    <div className="art__center">
      <Mark name="wordmark" className="art__shadow" />
      <Mark name="wordmark" className="art__main" />
    </div>
  );
}

function MonoArt() {
  return (
    <div className="art__grid">
      {Array.from({ length: 21 }, (_, i) => (
        <Mark key={i} name="jmark" className={i === 9 ? 'is-hero' : ''} />
      ))}
    </div>
  );
}

function TypeArt() {
  return (
    <>
      <div className="art__lines">
        {Array.from({ length: 7 }, (_, i) => (
          <Mark key={i} name="blobtype" />
        ))}
      </div>
      <div className="art__center">
        <Mark name="blobtype" className="art__main" />
      </div>
    </>
  );
}

const swatches = [
  { name: 'Regal Navy', hex: '#083D77' },
  { name: 'Beige', hex: '#EBEBD3' },
  { name: 'Charcoal Brown', hex: '#1F271B' },
  { name: 'Royal Gold', hex: '#F4D35E' },
  { name: 'Ink Black', hex: '#070914' },
];

function PaletteArt() {
  return (
    <div className="art__stripes">
      {swatches.map((s) => (
        <div key={s.hex} className="art__stripe" style={{ background: s.hex }}>
          <span>
            {s.name}
            <br />
            {s.hex}
          </span>
        </div>
      ))}
    </div>
  );
}
