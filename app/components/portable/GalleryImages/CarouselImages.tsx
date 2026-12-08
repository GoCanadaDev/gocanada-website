import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { Image } from "~/components/Image"
import type { GalleryImagesProps } from "~/components/portable/GalleryImages/index"
import { AspectRatio } from "~/components/ui/aspect-ratio"
import { cn } from "~/lib/utils"

export const CarouselImages = ({ value }: GalleryImagesProps) => {
  const { t } = useTranslation()
  const [currentSlide, setCurrentSlide] = useState(0)
  const imageCount = value?.images?.length ?? 0

  const toIndex = (index: number) => {
    const maxIndex = imageCount - 1

    if (index < 0) {
      return setCurrentSlide(maxIndex)
    } else if (index > maxIndex) {
      return setCurrentSlide(0)
    }

    return setCurrentSlide(index)
  }

  // timer to auto slide
  useEffect(() => {
    if (imageCount === 0) return

    const interval = setInterval(() => {
      toIndex(currentSlide + 1)
    }, 3000)

    return () => {
      clearInterval(interval)
    }
  }, [currentSlide, imageCount])

  if (!value || !value.images || value.images.length === 0) return null

  let attribution = value.images[currentSlide].attribution
  let attributionUrl = value.images[currentSlide].attributionUrl
  let caption = value.images[currentSlide].caption

  return (
    <div
      id="controls-carousel"
      className="relative w-full"
      data-carousel="static"
    >
      <figure>
        {/* Only the current slide is visible to screen readers, so say where it sits */}
        <span className="sr-only">
          {t("imagePosition", { current: currentSlide + 1, total: imageCount })}
        </span>
        <AspectRatio ratio={3 / 2} className="overflow-hidden">
          {value?.images?.map((image, index) => {
            if (!image || !image.asset?._ref) {
              return null
            }
            return (
              <Image
                key={image.asset._ref}
                id={image.asset._ref}
                loading="lazy"
                className={cn(
                  "pointer-events-none relative left-1/2 top-1/2 !m-0 w-full -translate-x-1/2 -translate-y-1/2 duration-700 ease-in-out",
                  {
                    hidden: index !== currentSlide,
                  }
                )}
                alt={image.alt ?? ""}
                mode="cover"
              />
            )
          })}

          <button
            type="button"
            className="group absolute start-0 top-0 z-30 flex h-full cursor-pointer items-center justify-center px-4 focus:outline-none"
            onClick={() => toIndex(currentSlide - 1)}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-stone-200/30 group-hover:bg-stone-200/50 group-focus:outline-none group-focus:ring-4 group-focus:ring-white dark:bg-stone-800/30 dark:group-hover:bg-stone-800/60 dark:group-focus:ring-stone-800/70">
              <svg
                className="h-4 w-4 text-stone-200 dark:text-stone-800 rtl:rotate-180"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 6 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 1 1 5l4 4"
                />
              </svg>
              <span className="sr-only">Previous</span>
            </span>
          </button>
          <button
            type="button"
            className="group absolute end-0 top-0 z-30 flex h-full cursor-pointer items-center justify-center px-4 focus:outline-none"
            onClick={() => toIndex(currentSlide + 1)}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-stone-200/30 group-hover:bg-stone-200/50 group-focus:outline-none group-focus:ring-4 group-focus:ring-white dark:bg-stone-800/30 dark:group-hover:bg-stone-800/60 dark:group-focus:ring-stone-800/70">
              <svg
                className="h-4 w-4 text-stone-200 dark:text-stone-800 rtl:rotate-180"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 6 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m1 9 4-4-4-4"
                />
              </svg>
              <span className="sr-only">Next</span>
            </span>
          </button>
        </AspectRatio>
        {attribution || caption ? (
          <figcaption className="flex justify-between font-sans text-sm text-stone-500 dark:text-stone-400">
            {caption ? <span className="flex-1">{caption}</span> : null}
            {attribution ? (
              <span className="flex-1 text-right">
                {attributionUrl ? (
                  <a href={attributionUrl}>{attribution}</a>
                ) : (
                  attribution
                )}
              </span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    </div>
  )
}
