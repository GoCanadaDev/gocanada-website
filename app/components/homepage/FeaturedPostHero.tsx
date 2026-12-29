import { Link, useViewTransitionState } from "@remix-run/react"
import { ArrowRight } from "lucide-react"
import type { Reference } from "sanity"

import { withEnglishFallback } from "~/lib/localeFallback"
import { sanitizeStrings } from "~/lib/sanitizeStrings"
import {
  generateSrcSet,
  hotspotObjectPosition,
  urlForImage,
} from "~/lib/sanity.image"
import type { PostPreview } from "~/sanity/queries"

import { Typography } from "../Typography"
import { AspectRatio } from "../ui/aspect-ratio"
import { Button } from "../ui/button"

export const FeaturedPostHero = ({ post }: { post: PostPreview }) => {
  const postData = withEnglishFallback(sanitizeStrings(post))
  const linkTo = `/${postData.language}/${postData.slug[postData.language]}`
  // Only claim the shared name while navigating to this post; otherwise it
  // collides with the Card that's transitioning and the browser aborts.
  const isTransitioning = useViewTransitionState(linkTo)
  // Generate srcSet and main URL
  const imageAsset = {
    asset: {
      _ref: postData.mainImage.id,
      _type: "reference",
    } as Reference,
    crop: postData.mainImage.crop,
    hotspot: postData.mainImage.hotspot,
  }

  const imageSrcSet = generateSrcSet(imageAsset)
  const mainImageUrl = urlForImage(imageAsset)?.width(1920).url()

  return (
    <div className="container mx-auto mb-8 lg:px-12">
      <div className="relative bg-stone-200/40 pb-4 dark:bg-stone-800 md:pb-0">
        <AspectRatio ratio={2.5} className="overflow-clip">
          <img
            src={mainImageUrl}
            srcSet={imageSrcSet}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 85vw, (max-width: 1536px) 75vw, 1920px"
            loading="eager"
            className="hero-parallax h-full w-full object-cover"
            alt={postData.mainImage.alt}
            style={{
              objectPosition: hotspotObjectPosition(
                postData.mainImage.hotspot,
                postData.mainImage.crop
              ),
              ...(isTransitioning && { viewTransitionName: "post-hero-image" }),
            }}
            {...({
              fetchpriority: "high",
            } as React.ImgHTMLAttributes<HTMLImageElement>)}
          />
          <div className="absolute inset-0 hidden w-2/3 bg-[radial-gradient(ellipse_100%_100%_at_left,var(--tw-gradient-stops))] from-stone-800/80 to-transparent md:block"></div>
        </AspectRatio>
        <div className="relative mx-auto h-fit md:absolute md:inset-0 md:top-1/2 md:-translate-y-1/2">
          <div className="px-4 md:w-2/3 xl:w-1/2">
            <div className="mt-4 space-y-4 md:mt-0 md:space-y-2 lg:w-full lg:space-y-4">
              <p
                className={
                  "font-sans text-sm font-bold uppercase tracking-[6px] md:!text-stone-200 md:drop-shadow-md"
                }
              >
                Featured Story
              </p>
              <Typography.H1
                className={
                  "text-3xl font-bold leading-[1] duration-700 md:!text-stone-200 md:drop-shadow-md lg:text-5xl lg:leading-[1]"
                }
              >
                {postData.title[postData.language]}
              </Typography.H1>
              <Typography.Paragraph className="leading-tight md:!text-stone-200 md:drop-shadow-md">
                {postData.excerpt[postData.language]}
              </Typography.Paragraph>
              <Button asChild variant="default" className="md:drop-shadow-md">
                <Link prefetch="intent" to={linkTo} viewTransition>
                  Read the story <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <Link
              className="before:absolute before:inset-0"
              prefetch="intent"
              to={linkTo}
              viewTransition
              aria-label={`Read more: ${post.title[post.language]}`}
            >
              <span className="sr-only">
                Continuing reading about {post.title[post.language]}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
