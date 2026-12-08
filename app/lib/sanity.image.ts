import createImageUrlBuilder from "@sanity/image-url"
import type { Image, ImageCrop, ImageHotspot } from "sanity"

import { dataset, projectId } from "~/sanity/projectDetails"

const imageBuilder = createImageUrlBuilder({
  projectId: projectId || "",
  dataset: dataset || "",
})

export const urlForImage = (source: Image) => {
  // Ensure that source image contains a valid reference
  if (!source?.asset?._ref) {
    return undefined
  }

  return imageBuilder
    ?.image(source)
    .auto("format") // Automatically choose the best format (WebP, AVIF, etc.)
    .quality(70) // Lower quality slightly to reduce payload size
    .fit("max") // Ensure the image fits within the specified dimensions
    .dpr(1) // Set device pixel ratio to 1 for better caching
}

// Helper function to generate srcSet for responsive images
export const generateSrcSet = (
  source: Image,
  widths: number[] = [400, 800, 1200, 1600, 1920, 2560]
): string | undefined => {
  if (!source?.asset?._ref) {
    return undefined
  }

  const srcSet = widths
    .map((width) => {
      const url = imageBuilder
        ?.image(source)
        .width(width)
        .auto("format")
        .quality(70)
        .fit("max")
        .dpr(1)
        .url()
      return url ? `${url} ${width}w` : null
    })
    .filter(Boolean)
    .join(", ")

  return srcSet || undefined
}

// Helper function to generate a blur placeholder
export const generateBlurPlaceholder = (source: Image) => {
  if (!source?.asset?._ref) {
    return undefined
  }

  return imageBuilder
    ?.image(source)
    .width(20) // Very small size for blur
    .blur(10) // Add blur effect
    .auto("format")
    .quality(20) // Very low quality for placeholder
    .url()
}

// CSS object-position that keeps the Sanity hotspot in view when the image is
// cropped by object-cover. The URL builder already applies `crop` (via `rect`),
// so the hotspot (relative to the original image) is remapped into the cropped
// image's coordinate space.
export const hotspotObjectPosition = (
  hotspot?: ImageHotspot,
  crop?: ImageCrop
): string | undefined => {
  if (!hotspot) {
    return undefined
  }

  const { top = 0, bottom = 0, left = 0, right = 0 } = crop ?? {}
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  const x = clamp((hotspot.x - left) / (1 - left - right || 1))
  const y = clamp((hotspot.y - top) / (1 - top - bottom || 1))

  return `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`
}
