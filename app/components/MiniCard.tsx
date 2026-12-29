import { Link, useViewTransitionState } from "@remix-run/react"

import { cn } from "~/lib/utils"
import type {
  NextOrPreviousPostType,
  Post,
  PostPreview,
} from "~/sanity/queries"

import { Image } from "./Image"
import { Typography } from "./Typography"
import { AspectRatio } from "./ui/aspect-ratio"

export const MiniCard = ({
  post,
  reverse,
}: {
  post: Post | PostPreview | NextOrPreviousPostType
  reverse?: boolean
}) => {
  const linkTo = `/${post.language}/${post.slug[post.language]}`
  const isTransitioning = useViewTransitionState(linkTo)

  return (
    <article
      className={cn("group relative flex gap-8", {
        "md:text-right": reverse,
      })}
      key={post._id ?? post._createdAt}
    >
      <div
        className={cn("size-24 flex-shrink-0", {
          "md:order-1": reverse,
        })}
      >
        {post.mainImage && post.mainImage?.id ? (
          <AspectRatio
            ratio={1}
            className="overflow-hidden bg-stone-200 dark:bg-stone-800"
          >
            <Image
              mode="cover"
              id={post.mainImage.id}
              alt=""
              width={300}
              height={300}
              preview={post.mainImage.preview ?? ""}
              loading="lazy"
              aria-label={`Read more: ${post.title[post.language]}`}
              style={
                isTransitioning
                  ? { viewTransitionName: "post-hero-image" }
                  : undefined
              }
            />
          </AspectRatio>
        ) : null}
      </div>
      <div className="space-y-2">
        <p className="scroll-m-20 font-sans text-sm font-normal uppercase tracking-[6px] text-brand dark:text-stone-100">
          {post.categories[0].title[post.language]}
        </p>
        <Typography.H1 className="mt-[11px] text-3xl leading-[1] transition-colors duration-700 group-hover:text-brand lg:text-3xl lg:leading-[1]">
          {post.title[post.language]}
        </Typography.H1>
        {typeof post.excerpt[post.language] === "string" && (
          <Typography.Paragraph className="line-clamp-2 text-sm leading-snug text-stone-600 dark:text-stone-300">
            {post.excerpt[post.language]}
          </Typography.Paragraph>
        )}
        {"author" in post && post.author && post.author.name && (
          <Typography.Paragraph className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            By {post.author.name}
          </Typography.Paragraph>
        )}
        <p>
          <Link
            className="before:absolute before:inset-0"
            prefetch="intent"
            to={linkTo}
            aria-label={`Read more: ${post.title[post.language]}`}
            viewTransition
          >
            <span className="sr-only">
              Continue reading about {post.title[post.language]}
            </span>
          </Link>
        </p>
      </div>
    </article>
  )
}
