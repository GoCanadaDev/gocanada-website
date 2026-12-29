import { cn } from "~/lib/utils"

export type MarqueeLogo = {
  src: string
  alt: string
  /** Sizing classes, to balance logos with different proportions */
  className?: string
}

const SECONDS_PER_LOGO = 8

/**
 * Renders the logos twice, side by side. Each group is at least as wide as the
 * container and slides left by exactly its own width, so the second group ends up
 * where the first one started and the loop restarts without a visible jump.
 */
export const LogoMarquee = ({ logos }: { logos: MarqueeLogo[] }) => (
  <div
    className="group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:[mask-image:none]"
    style={
      {
        "--marquee-duration": `${logos.length * SECONDS_PER_LOGO}s`,
      } as React.CSSProperties
    }
  >
    {[false, true].map((isDuplicate) => (
      <ul
        key={String(isDuplicate)}
        aria-hidden={isDuplicate || undefined}
        className={cn(
          // Spacing is padding on each item rather than `gap`, so that the seam
          // between the two groups is spaced the same as everything else
          "flex min-w-full shrink-0 animate-marquee items-center justify-around group-hover:[animation-play-state:paused]",
          "motion-reduce:shrink motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:gap-y-8",
          isDuplicate && "motion-reduce:hidden"
        )}
      >
        {logos.map(({ src, alt, className }) => (
          <li key={src} className="shrink-0 px-8 sm:px-12">
            <img
              src={src}
              alt={isDuplicate ? "" : alt}
              className={cn("h-16 w-auto max-w-none", className)}
            />
          </li>
        ))}
      </ul>
    ))}
  </div>
)
