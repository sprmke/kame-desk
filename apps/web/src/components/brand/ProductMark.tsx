import { cn } from "@/lib/utils";
import geometry from "./brandGeometry.json";

const { radius } = geometry.tile;
const { scale, translateX, translateY } = geometry.mark;

/** Tile edge -> mark placement, shared with the device-export script. */
const markTransform = `translate(50 50) scale(${scale}) translate(-50 -50) translate(${translateX} ${translateY})`;

type ProductMarkVariant = "tile" | "mark" | "mono";

/**
 * Approved KameDesk two-piece care cross. `tile` is the app icon (blue tile,
 * padded mark), `mark` drops the tile for an existing brand surface, `mono`
 * renders the cross in `currentColor` for watermarks and overlays.
 */
export function ProductMark({
  className,
  title = "KameDesk",
  variant = "tile",
}: {
  className?: string;
  title?: string;
  variant?: ProductMarkVariant;
}) {
  const mono = variant === "mono";
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("size-5", className)}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      {variant === "tile" ? (
        <rect width="100" height="100" rx={radius} fill={geometry.blue} />
      ) : null}
      <g transform={markTransform}>
        <path
          d={geometry.paths[0]}
          fill={mono ? "currentColor" : geometry.white}
        />
        <path
          d={geometry.paths[1]}
          fill={mono ? "currentColor" : geometry.paleBlue}
        />
      </g>
    </svg>
  );
}
