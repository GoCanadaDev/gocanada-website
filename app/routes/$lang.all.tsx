import type {
  HeadersFunction,
  LoaderFunctionArgs,
  MetaFunction,
} from "@remix-run/node"
import { json } from "@remix-run/node"
import { Link, useLoaderData } from "@remix-run/react"
import { useEffect, useState } from "react"

import { CardGrid } from "~/components/CardGrid"
import { Layout } from "~/components/Layout"
import { LoadMorePosts } from "~/components/LoadMorePosts"
import { Typography } from "~/components/Typography"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb"
import { isLangSupportedLang } from "~/lib/isLangSupportedLang"
import { sanitizeStrings } from "~/lib/sanitizeStrings"
import {
  generateBlogSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "~/lib/structuredData"
import { useOtherLanguage } from "~/lib/useOtherLanguage"
import { genericMetaTags } from "~/lib/utils"
import { client } from "~/sanity/client"
import type { PostPreview } from "~/sanity/queries"
import {
  allPostsCountQuery,
  allPostsQuery,
  loadMoreAllPostsQuery,
} from "~/sanity/queries/posts"
import { getSiteConfig } from "~/sanity/queries/siteConfig"

export const loader = async ({ params }: LoaderFunctionArgs) => {
  isLangSupportedLang(params.lang)
  const lang = params.lang!

  const [posts, count, siteConfig] = await Promise.all([
    client.fetch<PostPreview[] | null>(allPostsQuery, { language: lang }),
    client.fetch<{ total: number } | null>(allPostsCountQuery, {
      language: lang,
    }),
    getSiteConfig(client),
  ])

  return json(
    {
      lang,
      posts: Object.values(sanitizeStrings(posts ?? [])) as PostPreview[],
      totalCount: count?.total ?? 0,
      siteConfig,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, durable, s-maxage=31536000",
        "Cache-Tag": "posts",
      },
    }
  )
}

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  if (!data) return []
  const title = `All Stories | ${data.siteConfig.siteTitle}`
  const description = `Browse every travel story, guide, and local tip from across Canada on ${data.siteConfig.siteTitle}.`
  const canonical = `https://gocanada.com/${data.lang}/all`
  return genericMetaTags({
    title,
    description,
    canonical,
    schemas: [
      generateOrganizationSchema(),
      generateWebsiteSchema(),
      generateBlogSchema({
        description,
        url: canonical,
        posts: data.posts as unknown as PostPreview[],
      }),
      generateBreadcrumbSchema([
        { name: "Home", url: `https://gocanada.com/${data.lang}` },
        { name: "All Stories", url: canonical },
      ]),
    ],
  })
}

export default function AllPostsRoute() {
  const loaderData = useLoaderData<typeof loader>()
  const initialPosts = loaderData.posts as unknown as PostPreview[]
  const { lang, totalCount } = loaderData
  const otherLanguage = useOtherLanguage()

  const [displayedPosts, setDisplayedPosts] =
    useState<PostPreview[]>(initialPosts)

  // Reset when the loader data changes (e.g. language switch)
  useEffect(() => {
    setDisplayedPosts(initialPosts)
  }, [initialPosts])

  const handleLoadMore = (newPosts: PostPreview[]) => {
    setDisplayedPosts((prev) => [
      ...prev,
      ...(Object.values(sanitizeStrings(newPosts)) as PostPreview[]),
    ])
  }

  const lastPost = displayedPosts[displayedPosts.length - 1]

  return (
    <Layout translationUrl={`/${otherLanguage}/all`}>
      <div className="container mx-auto grid grid-cols-1 gap-4 py-4 lg:gap-12 lg:px-12">
        <div className="space-y-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={`/${lang}`} prefetch="intent">
                    Home
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>All Stories</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="holy-grail space-y-2 text-center">
            <Typography.H1>All Stories</Typography.H1>
            <Typography.TextMuted>
              Every travel story, guide, and local tip from across Canada,
              newest first.
            </Typography.TextMuted>
          </div>
        </div>
        <CardGrid posts={displayedPosts} title={null} showViewAll={false} />
        {lastPost && (
          <LoadMorePosts
            query={loadMoreAllPostsQuery}
            lastPostId={lastPost._id}
            lastPostPublishedAt={lastPost.publishedAt}
            language={lang}
            onPostsLoaded={handleLoadMore}
            currentCount={displayedPosts.length}
            totalCount={totalCount}
          />
        )}
      </div>
    </Layout>
  )
}
