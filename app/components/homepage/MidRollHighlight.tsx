import { Link, useViewTransitionState } from "@remix-run/react"
import { ArrowRight } from "lucide-react"
import type { Reference } from "sanity"

import { withEnglishFallback } from "~/lib/localeFallback"
import { sanitizeStrings } from "~/lib/sanitizeStrings"
import { generateSrcSet, urlForImage } from "~/lib/sanity.image"
import type { PostPreview } from "~/sanity/queries"

import { Typography } from "../Typography"
import { Button } from "../ui/button"

export const MidRollHighlight = ({ post }: { post: PostPreview }) => {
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
    <div className="bg-stone-200 dark:bg-stone-700">
      <div className="container mx-auto mb-8 flex flex-col items-center gap-8 space-y-4 py-8 md:flex-row lg:px-12">
        <div className="w-full md:w-1/2">
          <img
            src={mainImageUrl}
            srcSet={imageSrcSet}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 85vw, (max-width: 1536px) 75vw, 1920px"
            loading="eager"
            className="w-full object-cover"
            alt={postData.mainImage.alt}
            style={
              isTransitioning
                ? { viewTransitionName: "post-hero-image" }
                : undefined
            }
            {...({
              fetchpriority: "high",
            } as React.ImgHTMLAttributes<HTMLImageElement>)}
          />
        </div>
        <div className="w-full space-y-4 md:w-1/2">
          <p className="font-sans text-sm font-bold uppercase tracking-[6px]">
            {postData.categories[0].title[postData.language]}
          </p>
          <Typography.H1 className="text-3xl leading-[1]  duration-700 lg:text-3xl lg:leading-[1]">
            {postData.title[postData.language]}
          </Typography.H1>
          <Typography.Paragraph className="text-base leading-snug ">
            {postData.excerpt[postData.language]}
          </Typography.Paragraph>
          <Button asChild variant="default" className="">
            <Link prefetch="intent" to={linkTo} viewTransition>
              Read the story <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
