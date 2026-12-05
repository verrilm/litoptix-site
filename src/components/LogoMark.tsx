import type { CSSProperties, Ref } from "react";

/**
 * The LitOptix logo rebuilt from its Figma layers ("LitOptixLogo 1", a 3983 × 1449
 * frame) so its parts can animate: LIT, the eye (two pieces with a lens-shaped
 * opening), the pupil, PTIX, and the small cut in the P.
 * Coordinates are Figma's, in px of the 3983 × 1449 frame; scale with a transform.
 */

export const LOGO_W = 3983;
export const LOGO_H = 1449;
export const EYE = { x: 1522, y: 342, size: 498 };
export const EYE_CENTER = { x: EYE.x + EYE.size / 2, y: EYE.y + EYE.size / 2 };

// Eye pieces split from the Figma path (same curves): top piece and bottom piece.
const TOP_PIECE =
  "M0 0H498V142.08L446.1 123.72C389.83 107.43 322.01 97.92 249 97.92C175.99 97.92 108.17 107.43 51.9 123.72L0 142.08V0Z";
const BOTTOM_PIECE =
  "M498 355.92V498H0V355.92L51.9 374.28C108.17 390.57 175.99 400.08 249 400.08C322.01 400.08 389.83 390.57 446.1 374.28L498 355.92Z";

// Parts are tagged with data-part so the intro can animate them.
export default function LogoMark({
  ref,
  style,
  className,
}: {
  ref?: Ref<HTMLDivElement>;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div
      ref={ref}
      className={`logomark ${className ?? ""}`}
      style={{ width: LOGO_W, height: LOGO_H, ...style }}
      aria-label="LitOptix"
      role="img"
    >
      <span data-part="lit" className="logomark__word" style={{ left: 414.305, top: 158 }}>
        LIT
      </span>
      <span data-part="ptix" className="logomark__word" style={{ left: 2096.93, top: 158 }}>
        PTIX
        {/* Figma's small rectangle over the P, drawn in the background colour */}
        <i className="logomark__cut" style={{ left: 2231 - 2096.93, top: 569 - 158 }} />
      </span>
      <svg
        className="logomark__eye"
        style={{ left: EYE.x, top: EYE.y }}
        width={EYE.size}
        height={EYE.size}
        viewBox="0 0 498 498"
        overflow="visible"
      >
        {/* loading square: outline + fill that rises from the bottom */}
        <rect data-part="frame" className="logomark__frame" x="0" y="0" width="498" height="498" />
        <rect data-part="fill" x="0" y="0" width="498" height="498" />
        <path data-part="top" d={TOP_PIECE} />
        <path data-part="bottom" d={BOTTOM_PIECE} />
        {/* fills the gap between the pieces until they separate */}
        <rect data-part="seam" x="0" y="97" width="498" height="304" />
        <circle data-part="pupil" cx="249.5" cy="249.5" r="105.5" />
      </svg>
    </div>
  );
}
