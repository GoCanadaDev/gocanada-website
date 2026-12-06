import type { LoaderFunction } from "@remix-run/node"
import { json } from "@remix-run/node"
import type { MetaFunction } from "@remix-run/react"
import { Link, useLoaderData, useParams } from "@remix-run/react"

import { Layout } from "~/components/Layout"
import { Typography } from "~/components/Typography"
import { UserMediaObject } from "~/components/UserMediaObject"
import type { SupportedLanguages } from "~/i18n"
import { isLangSupportedLang } from "~/lib/isLangSupportedLang"
import {
  generateBlogSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "~/lib/structuredData"
import { genericMetaTags } from "~/lib/utils"
import { client } from "~/sanity/client"
import type { Author } from "~/sanity/queries"
import { getAuthors } from "~/sanity/queries"
import type { SiteConfigType } from "~/sanity/queries/siteConfig"
import { getSiteConfig } from "~/sanity/queries/siteConfig"

export const meta: MetaFunction<typeof loader> = ({
  data,
}: {
  data: LoaderDataType
}) => {
  const title = `Authors | ${data.siteConfig.siteTitle}`
  const activeAuthorsCount = data.authors.filter(
    (author) => author.postsCount && author.postsCount > 0
  ).length
  const description = activeAuthorsCount
    ? `Meet ${activeAuthorsCount} contributors writing for ${data.siteConfig.siteTitle}.`
    : `Meet the contributors behind ${data.siteConfig.siteTitle}.`
  const canonical = `https://gocanada.com/en/authors`
  return genericMetaTags({
    title,
    description,
    canonical: "/en/authors",
    schemas: [
      generateOrganizationSchema(),
      generateWebsiteSchema(),
      generateBlogSchema({ description }),
      generateBreadcrumbSchema([
        {
          name: "Home",
          url: "https://gocanada.com/en",
        },
        {
          name: "Authors",
          url: canonical,
        },
      ]),
    ],
  })
}

type LoaderDataType = {
  authors: Author[]
  siteConfig: SiteConfigType
}

export const loader: LoaderFunction = async ({ params }) => {
  isLangSupportedLang(params.lang)
  const authors = await getAuthors(client, params.lang!)
  const siteConfig = await getSiteConfig(client)

  return json(
    {
      authors,
      siteConfig,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, s-maxage=31536000",
        "Cache-Tag": `authors`,
      },
    }
  )
}

export default function AuthorsIndexRoute() {
  const { authors } = useLoaderData<LoaderDataType>()
  const params = useParams()
  const lang = params.lang as SupportedLanguages

  return (
    <Layout
      translationUrl={lang === "en" ? "/fr/authors" : "/en/authors"}
      useMargins
    >
      <div className="grid auto-rows-min grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
        {authors?.map((author) => {
          if (author.postsCount === 0) {
            return null
          }
          const linkTo = `/${lang}/authors/${author.slug}`

          return (
            <div
              key={author.name}
              className="relative mb-4 overflow-hidden rounded-md bg-stone-50 p-4 dark:bg-stone-800"
            >
              <UserMediaObject
                name={author.name}
                image={author.image}
                content={
                  <div className="space-y-4">
                    <Typography.H3>{author.name}</Typography.H3>
                    {typeof author.title === "string" && (
                      <Typography.H4>{author.title}</Typography.H4>
                    )}
                    <Typography.TextMuted className="line-clamp-3">
                      {author.bio[lang]}
                    </Typography.TextMuted>

                    <Link
                      prefetch="intent"
                      to={linkTo}
                      className="text-brand before:absolute before:inset-0 hover:text-brandHover"
                    >
                      <span className="sr-only">
                        Read more about {author.name}
                      </span>
                    </Link>
                  </div>
                }
              />
            </div>
          )
        })}
      </div>
    </Layout>
  )
}
