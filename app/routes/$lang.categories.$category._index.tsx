import type {
  HeadersFunction,
  LoaderFunction,
  LoaderFunctionArgs,
} from "@remix-run/node"
import { json } from "@remix-run/node"
import type { MetaFunction } from "@remix-run/react"
import { Link, useLoaderData } from "@remix-run/react"
import invariant from "tiny-invariant"

import { CardGrid } from "~/components/CardGrid"
import { Layout } from "~/components/Layout"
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
import { isLangSupportedLang } from "~/lib/isLangSupportedLang"
import {
  generateBlogSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "~/lib/structuredData"
import { useOtherLanguage } from "~/lib/useOtherLanguage"
import { genericMetaTags } from "~/lib/utils"
import { client } from "~/sanity/client"
import type { Category } from "~/sanity/queries"
import { getCategory } from "~/sanity/queries"
import type { SiteConfigType } from "~/sanity/queries/siteConfig"
import { getSiteConfig } from "~/sanity/queries/siteConfig"

export const meta: MetaFunction<typeof loader> = ({
  data,
}: {
  data: LoaderDataType
}) => {
  const title = `${data.category.title.en} | ${data.siteConfig.siteTitle}`
  const categoryDescription = data.category.description.en?.trim()
  const description =
    categoryDescription ||
    `Explore ${data.category.title.en} on ${data.siteConfig.siteTitle}: Canada travel articles, guides, and trip ideas in this category—from inspiration to practical planning.`
  const canonical = `https://gocanada.com/en/categories/${data.category.slug.en}`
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
        posts: data.category.posts,
      }),
      generateBreadcrumbSchema([
        {
          name: "Home",
          url: "https://gocanada.com/en",
        },
        {
          name: "Categories",
          url: "https://gocanada.com/en/categories",
        },
        {
          name: data.category.title.en,
          url: canonical,
        },
      ]),
    ],
  })
}

type LoaderDataType = {
  category: Category
  siteConfig: SiteConfigType
}

export const loader: LoaderFunction = async ({
  params,
}: LoaderFunctionArgs) => {
  invariant(params.category, "Expected category param")
  isLangSupportedLang(params.lang)
  const category = await getCategory(client, params.category!, params.lang!)
  const siteConfig = await getSiteConfig(client)

  if (!category) {
    throw new Response("Not found", { status: 404 })
  }

  return json(
    {
      category,
      siteConfig,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, s-maxage=31536000",
        // Tag with the category id
        "Cache-Tag": `category:${category._id}`,
      },
    }
  )
}

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders

export default function CategoryByNameRoute() {
  const { category } = useLoaderData<LoaderDataType>()
  const otherLanguage = useOtherLanguage()
  const translationUrl = `/${otherLanguage}/categories/${category.slug[otherLanguage]}`

  return (
    <Layout useMargins translationUrl={translationUrl}>
      <Breadcrumb>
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
              <Link prefetch="intent" to={`/${category.language}/categories`}>
                Categories
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />

          <BreadcrumbItem>
            <BreadcrumbPage>{category.title[category.language]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="holy-grail space-y-2 text-center">
        <Typography.H4 className="text-brand">Category</Typography.H4>
        <Typography.H1>{category.title[category.language]}</Typography.H1>
        {typeof category.description[category.language] === "string" && (
          <Typography.TextMuted className="mb-4">
            {category.description[category.language]}
          </Typography.TextMuted>
        )}
      </div>
      <div className="mx-auto flex flex-wrap justify-center gap-4">
        {category.subCategories?.length > 0 &&
          category.subCategories.map((subCat) => (
            <Link
              key={subCat.title[category.language]}
              prefetch="intent"
              to={`/${category.language}/categories/${
                category.slug[category.language]
              }/${subCat.slug[category.language]}`}
              className="inline-flex flex-nowrap rounded-full bg-stone-200 px-2.5 py-0.5 font-medium text-stone-600 no-underline dark:bg-stone-700 dark:text-stone-300"
            >
              {subCat.title[category.language]}
            </Link>
          ))}
      </div>

      <Separator className="my-2" />
      {category.posts?.length ? (
        <CardGrid
          posts={category.posts}
          categoryToUse={category}
          showViewAll={false}
          title={null}
        />
      ) : (
        <Typography.Lead>No posts to display.</Typography.Lead>
      )}
    </Layout>
  )
}
