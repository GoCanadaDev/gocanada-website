import { PortableText } from "@portabletext/react"
import type {
  LoaderFunction,
  LoaderFunctionArgs,
  MetaFunction,
} from "@remix-run/node"
import { json } from "@remix-run/node"
import type { Params } from "@remix-run/react"
import { Link, useLoaderData } from "@remix-run/react"
import type { QueryResponseInitial } from "@sanity/react-loader"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRef } from "react"
import invariant from "tiny-invariant"

import { AuthorCard } from "~/components/AuthorCard"
import { HeroImage } from "~/components/HeroImage"
import { Layout } from "~/components/Layout"
import { MidRollBannerAd } from "~/components/MidRollBannerAd"
import { MiniCard } from "~/components/MiniCard"
import PortableTextComponents, {
  SponsoredPortableTextComponents,
} from "~/components/portable"
import Prose from "~/components/portable/Prose"
import { Share } from "~/components/Share"
import { Typography } from "~/components/Typography"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb"
import { Separator } from "~/components/ui/separator"
import { VerticalBannerAd } from "~/components/VerticalBannerAd"
import { isLangSupportedLang } from "~/lib/isLangSupportedLang"
import { withEnglishFallback } from "~/lib/localeFallback"
import { sanitizeStrings } from "~/lib/sanitizeStrings"
import {
  generateBlogPostingSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "~/lib/structuredData"
import { useFormattedDate } from "~/lib/useFormattedDate"
import { useOtherLanguage } from "~/lib/useOtherLanguage"
import { cn } from "~/lib/utils"
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "~/routes/resource.og"
import { client } from "~/sanity/client"
import { getDraftMode } from "~/sanity/get-draft-mode.server"
import { useQuery } from "~/sanity/loader"
import { loadQueryWithDraft } from "~/sanity/loader.server"
import type { Post } from "~/sanity/queries"
import { postBySlugQuery } from "~/sanity/queries"
import type { SiteConfigType } from "~/sanity/queries/siteConfig"
import { getSiteConfig } from "~/sanity/queries/siteConfig"

function truncateMetaDescription(text: string, maxLength = 160): string {
  const normalizedText = text.replace(/\s+/g, " ").trim()
  if (normalizedText.length <= maxLength) {
    return normalizedText
  }

  // Reserve room for the ellipsis.
  const safeLimit = Math.max(1, maxLength - 1)
  const candidate = normalizedText.slice(0, safeLimit)
  const sentenceBoundary = Math.max(
    candidate.lastIndexOf(". "),
    candidate.lastIndexOf("! "),
    candidate.lastIndexOf("? ")
  )

  // Prefer ending on a sentence when it is reasonably close to the limit.
  if (sentenceBoundary >= safeLimit * 0.65) {
    return `${candidate.slice(0, sentenceBoundary + 1).trim()}…`
  }

  const lastSpace = candidate.lastIndexOf(" ")
  if (lastSpace > 0) {
    return `${candidate.slice(0, lastSpace).trim()}…`
  }

  return `${candidate.trim()}…`
}

export const meta: MetaFunction<typeof loader> = ({
  data,
}: {
  data: Omit<LoaderDataType, "post"> & { post: { data: Post } }
}) => {
  const sanitizedData = sanitizeStrings(data)
  const postTitle =
    sanitizedData?.post.data.title[sanitizedData.post.data.language]
  const title = [postTitle, data.siteConfig.siteTitle]
    .filter(Boolean)
    .join(" | ")

  const ogImageUrl = sanitizedData ? sanitizedData.ogImageUrl : null
  const rawDescription = sanitizedData ? sanitizedData.post.data.excerpt.en : ""
  const description = truncateMetaDescription(rawDescription, 160)
  const canonical = `https://gocanada.com/en/${sanitizedData.post.data.slug.en}`

  return [
    { title },
    { name: "description", content: description },
    {
      property: "article:author",
      content: sanitizedData.post.data.author.name,
    },
    {
      property: "article:modified_time",
      content: sanitizedData.post.data._updatedAt,
    },
    {
      property: "article:published_time",
      content: sanitizedData.post.data.publishedAt,
    },
    {
      property: "article:section",
      content: sanitizedData.post.data.categories[0].title.en,
    },
    {
      property: "article:tag",
      content: sanitizedData.post.data.subCategories
        .map((sc) => sc.title.en)
        .join(", "),
    },
    { property: "og:description", content: description },
    { property: "og:image:height", content: String(OG_IMAGE_HEIGHT) },
    { property: "og:image:secure_url", content: ogImageUrl },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: String(OG_IMAGE_WIDTH) },
    { property: "og:image", content: ogImageUrl },
    { property: "og:locale", content: "en_CA" },
    { property: "og:site_name", content: "Go Canada" },
    { property: "og:title", content: title },
    { property: "og:type", content: "article" },
    {
      property: "og:url",
      content: canonical,
    },
    { property: "twitter:card", content: "summary_large_image" },
    { property: "twitter:description", content: description },
    { property: "twitter:image", content: ogImageUrl },
    { property: "twitter:site", content: "@gocanada" },
    { property: "twitter:title", content: title },
    {
      tagName: "link",
      rel: "canonical",
      href: canonical,
    },
    {
      tagName: "link",
      rel: "alternate",
      type: "text/markdown",
      href: `${canonical}.md`,
    },
    {
      "script:ld+json": generateOrganizationSchema(),
    },
    {
      "script:ld+json": generateWebsiteSchema(),
    },
    {
      "script:ld+json": generateBlogPostingSchema({
        title: postTitle,
        description,
        url: canonical,
        imageUrl: ogImageUrl ?? "",
        author: sanitizedData.post.data.author,
        datePublished: sanitizedData.post.data.publishedAt,
        dateModified: sanitizedData.post.data._updatedAt,
      }),
    },
    {
      "script:ld+json": generateBreadcrumbSchema([
        {
          name: "Home",
          url: "https://gocanada.com/en",
        },
        {
          name: postTitle,
          url: canonical,
        },
      ]),
    },
  ]
}

type LoaderDataType = {
  params: Params
  post: Post
  ogImageUrl: string
  siteConfig: SiteConfigType
}

export const loader: LoaderFunction = async ({
  params,
  request,
}: LoaderFunctionArgs) => {
  invariant(params.slug, "Expected slug param")
  isLangSupportedLang(params.lang)

  const isDraftMode = await getDraftMode(request)

  // Use the draft-aware query loader
  const post = await loadQueryWithDraft(
    postBySlugQuery,
    {
      slug: params.slug,
      language: params.lang,
    },
    isDraftMode
  ).then((res) => ({
    ...res,
    data: res.data ? withEnglishFallback(res.data as Post) : null,
  }))

  if (post.data === null) {
    throw new Response(null, {
      status: 404,
      statusText: "Post Not Found",
    })
  }
  const siteConfig = await getSiteConfig(client)

  // Create social share image url
  const { origin } = new URL(request.url)
  const ogImageUrl = `${origin}/resource/og?id=${post.data?._id}`

  return json(
    {
      params,
      post,
      ogImageUrl,
      siteConfig,
      isDraftMode,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, s-maxage=31536000",
        // Tag with "posts" too: prev/next links depend on other posts, so any
        // post publish/update must purge every post page.
        "Cache-Tag": `posts, posts:id:${post.data?._id}`,
        Link: `<${post.data?.mainImage?.url ?? ""}>; rel=preload; as=image; fetchpriority=high`,
      },
    }
  )
}

export default function Slug() {
  const { post, params } = useLoaderData<LoaderDataType>()
  const { data: postData } = useQuery<Post | null>(
    postBySlugQuery,
    { language: params.lang, slug: params.slug },
    {
      initial: post as unknown as QueryResponseInitial<Post | null>,
    }
  )
  const postToUse = withEnglishFallback(sanitizeStrings(postData ?? post))

  const otherLanguage = useOtherLanguage()
  const formattedDate = useFormattedDate(
    postToUse.publishedAt,
    postToUse.language
  )

  const translationUrl = `/${otherLanguage}/${postToUse.slug[otherLanguage]}`

  const postComponents = postToUse.isSponsored
    ? SponsoredPortableTextComponents
    : PortableTextComponents

  const hasInlineAd =
    postToUse.body.findIndex((block) => block._type === "inlineAdType") > -1
  let halfwayThroughBodyMarker = Math.ceil(postToUse.body.length / 2)

  const halfwayBlock = postToUse.body[halfwayThroughBodyMarker]

  if (
    (halfwayBlock._type !== "block" && halfwayBlock.style !== "normal") ||
    halfwayBlock.listItem === "number"
  ) {
    const nextParagraph = [...postToUse.body]
      .slice(halfwayThroughBodyMarker, postToUse.body.length)
      .findIndex(
        (block) =>
          block._type === "block" &&
          block.style === "normal" &&
          block.listItem !== "number"
      )

    halfwayThroughBodyMarker = halfwayThroughBodyMarker + nextParagraph
  }

  const bottomMarkerRef = useRef<HTMLDivElement | null>(null)

  if (typeof postToUse.author.name !== "string") {
    throw new Error(
      `Author is not yet saved, please update the post for "${postToUse.title[postToUse.language]}"`
    )
  }

  if (typeof postToUse.mainImage.url !== "string") {
    throw new Error(
      `Main image is not yet saved, please update the post for "${postToUse.title[postToUse.language]}"`
    )
  }

  return (
    <Layout translationUrl={translationUrl}>
      <div className="container mx-auto p-4 lg:px-12">
        <Breadcrumb className="hidden md:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/en" prefetch="intent">
                  Home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  prefetch="intent"
                  to={`/${postToUse.language}/categories/${
                    postToUse.categories[0].slug[postToUse.language]
                  }`}
                >
                  {postToUse.categories[0].title.en}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  prefetch="intent"
                  to={`/${postToUse.language}/categories/${postToUse.categories[0].slug[postToUse.language]}/${postToUse.subCategories[0].slug[postToUse.language]}`}
                >
                  {postToUse.subCategories[0].title.en}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                {postToUse.title[postToUse.language]}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <article className="mb-24">
        <div className="w-full">
          <HeroImage
            fullBleed={postToUse.mainImageFullBleed}
            id={postToUse.mainImage.id}
            title={postToUse.title[postToUse.language]}
            category={postToUse.categories[0]}
            preview={postToUse.mainImage.preview}
            alt={postToUse.mainImage.alt}
            mainImageCaption={postToUse.mainImageCaption}
            mainImageAttribution={postToUse.mainImageAttribution}
            mainImageAttributionUrl={postToUse.mainImageAttributionUrl}
            mainImageGradientOverlay={postToUse.mainImageGradientOverlay}
            hotspot={postToUse.mainImage.hotspot}
            crop={postToUse.mainImage.crop}
            aspectRatio={postToUse.mainImage.aspectRatio}
            isSponsored={postToUse.isSponsored}
            sponsoredText={postToUse.sponsoredText}
            viewTransitionName="post-hero-image"
          />
        </div>
        <div
          // 1.32rem is to get the holy-grail width to match the prose width below
          className={cn("holy-grail mb-12 mt-4 text-[1.32rem]", {
            "mt-12": postToUse.mainImageFullBleed,
          })}
        >
          <div className="w-full text-center">
            <Typography.Paragraph className="font-sans text-xl italic text-stone-500 md:text-2xl">
              {postToUse.excerpt[postToUse.language]}
            </Typography.Paragraph>
          </div>
          <div className="mb-12 mt-4 text-center">
            <Typography.Paragraph>
              By{" "}
              <Link
                prefetch="intent"
                to={`/${postToUse.language}/authors/${postToUse.author.slug}`}
                className="hover:text-brand"
              >
                {typeof postToUse.author.name === "string"
                  ? postToUse.author.name
                  : "TBD"}
              </Link>
            </Typography.Paragraph>
            {postToUse.showDate && (
              <Typography.TextMuted>{formattedDate}</Typography.TextMuted>
            )}
          </div>
          <div className="mb-12 w-full text-center">
            <Typography.H4>Share</Typography.H4>
            <Share
              url={`/${postToUse.language}/${postToUse.slug[postToUse.language]}`}
              title={postToUse.title[postToUse.language]}
              tags={postToUse.subCategories.map(
                (sc) => sc.title[postToUse.language]
              )}
              description={postToUse.excerpt[postToUse.language]}
              media={postToUse.mainImage.id}
            />
          </div>
          {postToUse.byline &&
            Object.entries(postToUse.byline || {}).length > 0 && (
              <>
                <Separator className="h-0.5" />

                <Prose
                  className="!dark:text-stone-400 !mb-0 !mt-4 font-sans !text-stone-500"
                  disableHolyGrail
                >
                  <PortableText
                    value={postToUse.byline}
                    components={postComponents}
                  />
                </Prose>
              </>
            )}

          <Separator className="h-0.5" />
        </div>

        <Prose>
          <VerticalBannerAd bottomMarkerRef={bottomMarkerRef} />
          <div>
            {hasInlineAd ? (
              <PortableText
                value={postToUse.body}
                components={postComponents}
              />
            ) : (
              // if no inline ad in the postToUse, manually insert the MidRollBannerAd halfway through the body blocks
              <>
                <PortableText
                  value={[...postToUse.body].slice(0, halfwayThroughBodyMarker)}
                  components={postComponents}
                />
                <div>
                  {postToUse.slug.en ===
                  "giveaway-win-a-three-night-stay-at-the-wickaninnish-inn-in-tofino" ? null : (
                    <MidRollBannerAd />
                  )}
                </div>
                <PortableText
                  value={[...postToUse.body].slice(
                    halfwayThroughBodyMarker,
                    postToUse.body.length
                  )}
                  components={postComponents}
                />
              </>
            )}
          </div>
        </Prose>
        <div ref={bottomMarkerRef} className="h-0" />
        <div className="mx-auto my-16 flex max-w-lg flex-wrap justify-center gap-4">
          {postToUse.subCategories?.map((subCategory) => (
            <div key={subCategory.title[postToUse.language]} className="">
              <Link
                prefetch="intent"
                to={`/${postToUse.language}/categories/${postToUse.categories[0].slug[postToUse.language]}/${subCategory.slug[postToUse.language]}`}
                className="rounded-full bg-stone-200 px-2.5 py-0.5 font-medium text-stone-600 no-underline dark:bg-stone-700 dark:text-stone-300"
              >
                {subCategory.title[postToUse.language]}
              </Link>
            </div>
          ))}
        </div>
        <div className="space-y-24">
          <Separator />
          <AuthorCard author={postToUse.author} showLinkToAuthorPage />
          <Separator />
        </div>
      </article>

      <div className="mx-auto my-12 grid max-w-screen-xl grid-cols-1 items-start gap-8 lg:grid-cols-2">
        {[postToUse.previousPost, postToUse.nextPost].map(
          (previousOrNextPost, index) => {
            if (!previousOrNextPost || !previousOrNextPost.title)
              return <div key="">&nbsp;</div>
            return (
              <div
                key={previousOrNextPost._id}
                className="group relative flex items-center gap-4 px-8"
              >
                {index === 0 && (
                  <Link
                    className="hidden text-sm before:absolute before:inset-0 group-hover:text-brandHover md:block"
                    prefetch="intent"
                    to={`/${previousOrNextPost.language}/${previousOrNextPost.slug[previousOrNextPost.language]}`}
                    aria-label={`Read more: ${previousOrNextPost.title[previousOrNextPost.language]}`}
                  >
                    <ChevronLeft className="size-8" />
                  </Link>
                )}
                <MiniCard post={previousOrNextPost} reverse={index === 1} />
                {index === 1 && (
                  <Link
                    className="hidden text-sm before:absolute before:inset-0 group-hover:text-brandHover md:block"
                    prefetch="intent"
                    to={`/${previousOrNextPost.language}/${
                      previousOrNextPost.slug[previousOrNextPost.language]
                    }`}
                    aria-label={`Read more: ${
                      previousOrNextPost.title[previousOrNextPost.language]
                    }`}
                  >
                    <ChevronRight className="size-8" />
                  </Link>
                )}
              </div>
            )
          }
        )}
      </div>
    </Layout>
  )
}
