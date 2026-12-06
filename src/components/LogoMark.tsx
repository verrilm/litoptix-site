import type { CSSProperties, Ref } from "react";
import { LIT_PATH, PTIX_PATH } from "./logoPaths";

/**
 * The LitOptix logo as one SVG, in Figma's coordinates (frame "LitOptixLogo 1").
 * Parts carry data-part so the intro can animate them:
 * lit · ptix · eye (top + bottom pieces, same geometry as the app icon) · pupil · fill.
 */

// Tight bounds of the wordmark in Figma coordinates.
export const VB = { x: 477.6, y: 342, w: 3011.15, h: 507 };
export const EYE = { x: 1522, y: 342, size: 498 };
export const EYE_CENTER = { x: 1771, y: 591 };
export const PUPIL = { cx: 1771.5, cy: 591.5, r: 105.5 };

// The eye split into its two pieces (Figma path "Vector", same as the icon).
const EYE_TOP =
  "M1522 342H2020V484.08L1968.1 465.72C1911.83 449.43 1844.01 439.92 1771 439.92C1697.99 439.92 1630.17 449.43 1573.9 465.72L1522 484.08V342Z";
const EYE_BOTTOM =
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
  /** unique id per instance (used for the P's mask) */
  id: string;
  className?: string;
  style?: CSSProperties;
  title?: string;
  /** include the loading square used by the intro */
  animated?: boolean;
}) {
  const maskId = `lo-cut-${id}`;
  return (
    <svg
      ref={ref}
      className={className}
      style={style}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      fill="currentColor"
      role="img"
      aria-label={title}
      overflow="visible"
    >
      <defs>
        {/* Figma's small rectangle that opens the P */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="2000" y="300" width="1600" height="600">
          <rect x="2000" y="300" width="1600" height="600" fill="#fff" />
          <rect x="2231" y="569" width="36" height="165" fill="#000" />
        </mask>
      </defs>
      <path data-part="lit" d={LIT_PATH} opacity={animated ? 0 : undefined} />
      <path data-part="ptix" d={PTIX_PATH} mask={`url(#${maskId})`} opacity={animated ? 0 : undefined} />
      {animated && (
        <>
          <rect data-part="track" x={EYE.x} y={EYE.y} width={EYE.size} height={EYE.size} />
          <rect data-part="fill" x={EYE.x} y={EYE.y + EYE.size} width={EYE.size} height={0} />
        </>
      )}
      <path data-part="eye-top" d={EYE_TOP} opacity={animated ? 0 : undefined} />
      <path data-part="eye-bottom" d={EYE_BOTTOM} opacity={animated ? 0 : undefined} />
      <circle data-part="pupil" cx={PUPIL.cx} cy={PUPIL.cy} r={PUPIL.r} opacity={animated ? 0 : undefined} />
    </svg>
  );
}
