import type { CSSProperties, Ref } from "react";
import { LIT_PATH, PTIX_PATH, WORD_BOUNDS } from "./logoPaths";

/**
 * The LitOptix logo as one SVG, in the official LitOptixLogo.svg coordinates.
 * Parts carry data-part so the intro can animate them:
 * lit · ptix · eye-top / eye-bottom (same geometry as the app icon) · pupil · fill.
 *
 * Spacing (refined from the original file): the eye sits the same optical distance from
 * LIT and PTIX (about two letter-gaps; the T side is a touch tighter because the space
 * under T's bar reads as extra air), and it is centred on the cap height with an even
 * overshoot above and below.
 *
 * Optical correction: dark shapes on a light ground look thinner than light on dark,
 * so the eye's opening looks wider in the black version. Wherever the logo is dark on
 * light, CSS sets --eye-weight, which thickens the eye pieces and pupil (clipped to
 * the eye's square, so its outline never grows).
 */

// Refined layout: shifts applied to the original file's eye and PTIX positions.
const CAP_TOP = 357.5;
const BASELINE = 846;
const T_RIGHT = 1335.5; // right edge of LIT
const P_LEFT = 2156.1; // left edge of PTIX as outlined
const GAP_T = 86; // T → eye
const GAP_P = 98; // eye → P
export const EYE = { x: 1522, y: 342, size: 498 }; // the eye's own (local) coordinates
export const EYE_DX = T_RIGHT + GAP_T - EYE.x;
export const EYE_DY = CAP_TOP + (BASELINE - CAP_TOP - EYE.size) / 2 - EYE.y;
export const PTIX_DX = EYE.x + EYE_DX + EYE.size + GAP_P - P_LEFT;
export const EYE_CENTER = { x: 1771 + EYE_DX, y: 591 + EYE_DY };
export const VB = {
  x: WORD_BOUNDS.x0,
  y: EYE.y + EYE_DY,
  w: WORD_BOUNDS.x1 + PTIX_DX - WORD_BOUNDS.x0,
  h: EYE.size,
};
export const PUPIL = { cx: 1771.5, cy: 591.5, r: 105.5 };

export const EYE_TOP =
  "M1522 342H2020V484.08L1968.1 465.72C1911.83 449.43 1844.01 439.92 1771 439.92C1697.99 439.92 1630.17 449.43 1573.9 465.72L1522 484.08V342Z";
export const EYE_BOTTOM =
  "M2020 697.92V840H1522V697.92L1573.9 716.28C1630.17 732.57 1697.99 742.08 1771 742.08C1844.01 742.08 1911.83 732.57 1968.1 716.28L2020 697.92Z";

export default function LogoMark({
  ref,
  id,
  className,
  style,
  title = "LitOptix",
  animated = false,
}: {
  ref?: Ref<SVGSVGElement>;
  /** unique per instance (used for the eye's clip path) */
  id: string;
  className?: string;
  style?: CSSProperties;
  title?: string;
  /** include the loading square used by the intro; parts start hidden */
  animated?: boolean;
}) {
  const clipId = `lo-eye-${id}`;
  const hidden = animated ? 0 : undefined;
  return (
    <svg
      ref={ref}
      className={`logomark ${className ?? ""}`}
      style={style}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      fill="currentColor"
      role="img"
      aria-label={title}
      overflow="visible"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={EYE.x} y={EYE.y} width={EYE.size} height={EYE.size} />
        </clipPath>
        {/* the letters rise up from behind their baseline in the intro */}
        <clipPath id={`${clipId}-words`}>
          <rect x={VB.x - 40} y={CAP_TOP - 30} width={VB.w + 80} height={BASELINE - CAP_TOP + 30} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId}-words)`}>
        <path data-part="lit" d={LIT_PATH} opacity={hidden} />
        <g transform={`translate(${PTIX_DX} 0)`}>
          <path data-part="ptix" d={PTIX_PATH} opacity={hidden} />
        </g>
      </g>
      <g transform={`translate(${EYE_DX} ${EYE_DY})`}>
        {animated && (
          <>
            <rect data-part="track" x={EYE.x} y={EYE.y} width={EYE.size} height={EYE.size} />
            <rect data-part="fill" x={EYE.x} y={EYE.y + EYE.size} width={EYE.size} height={0} />
          </>
        )}
        <g className="logomark__eye" clipPath={`url(#${clipId})`}>
          <path data-part="eye-top" d={EYE_TOP} opacity={hidden} />
          <path data-part="eye-bottom" d={EYE_BOTTOM} opacity={hidden} />
          <circle data-part="pupil" cx={PUPIL.cx} cy={PUPIL.cy} r={PUPIL.r} opacity={hidden} />
        </g>
      </g>
    </svg>
  );
}
