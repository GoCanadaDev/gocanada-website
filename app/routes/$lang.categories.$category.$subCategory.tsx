import type {
  HeadersFunction,
  LoaderFunction,
  LoaderFunctionArgs,
} from "@remix-run/node"
import { json } from "@remix-run/node"
import type { MetaFunction } from "@remix-run/react"
import { Link, useLoaderData } from "@remix-run/react"
import { Search } from "lucide-react"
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
import type { Category, SubCategory } from "~/sanity/queries"
import { getCategory, getSubCategory } from "~/sanity/queries"
import type { SiteConfigType } from "~/sanity/queries/siteConfig"
import { getSiteConfig } from "~/sanity/queries/siteConfig"

export const meta: MetaFunction<typeof loader> = ({
  data,
}: {
  data: LoaderDataType
}) => {
  const title = `${data.subCategory.title.en} | ${data.siteConfig.siteTitle}`
  const categoryTitle = data.category.title.en
  const subCategoryTitle = data.subCategory.title.en
  const subCategoryDescription = data.subCategory.description.en?.trim()
  const categoryDescription = data.category.description.en?.trim()
  const fallbackDescription =
    categoryTitle && subCategoryTitle
      ? `Explore ${subCategoryTitle} in ${categoryTitle} on ${data.siteConfig.siteTitle}: Canada travel stories, guides, and tips to plan trips and discover destinations that match your interests.`
      : data.siteConfig.siteDescription
  const description =
    subCategoryDescription || categoryDescription || fallbackDescription
  const canonical = `https://gocanada.com/en/categories/${data.category.slug.en}/${data.subCategory.slug.en}`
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
        posts: data.subCategory.posts,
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
          url: `https://gocanada.com/en/categories/${data.category.slug.en}`,
        },
        {
          name: data.subCategory.title.en,
          url: canonical,
        },
      ]),
    ],
  })
}

type LoaderDataType = {
  category: Category
  subCategory: SubCategory
  siteConfig: SiteConfigType
}

export const loader: LoaderFunction = async ({
  params,
}: LoaderFunctionArgs) => {
  invariant(params.category, "Expected category param")
  invariant(params.subCategory, "Expected subCategory param")
  isLangSupportedLang(params.lang)

  const category = await getCategory(client, params.category!, params.lang!)

  if (!category) {
    throw new Response("Category Not found", { status: 404 })
  }

  const subCategory = await getSubCategory(
    client,
    params.subCategory!,
    params.lang!
  )
  if (!subCategory) {
    throw new Response("Sub Category Not found", { status: 404 })
  }

  const siteConfig = await getSiteConfig(client)

  return json(
    {
      category,
      subCategory,
      siteConfig,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, s-maxage=31536000",
        "Cache-Tag": `subCategory:${subCategory._id}`,
      },
    }
  )
}

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders

export default function SubCategoryByNameRoute() {
  const { category, subCategory } = useLoaderData<LoaderDataType>()
  const otherLanguage = useOtherLanguage()
  const translationUrl = `/${otherLanguage}/categories/${subCategory.slug[otherLanguage]}`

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
            <BreadcrumbLink asChild>
              <Link
                prefetch="intent"
                to={`/${subCategory.language}/categories/${
                  category.slug[category.language]
                }`}
              >
                {category.title[category.language]}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              {subCategory.title[subCategory.language]}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="holy-grail space-y-2 text-center">
        <Typography.H4 className="text-brand">
          {category.title[category.language]}
        </Typography.H4>
        <Typography.H1>{subCategory.title[subCategory.language]}</Typography.H1>
        {typeof subCategory.description[subCategory.language] === "string" && (
          <Typography.TextMuted>
            {subCategory.description[subCategory.language]}
          </Typography.TextMuted>
        )}
      </div>
      <Separator className="my-2" />
      {subCategory.posts?.length ? (
        <CardGrid
          posts={subCategory.posts}
          categoryToUse={category}
          showViewAll={false}
          title={null}
        />
      ) : (
        <div className="text-center">
          <Search className="mb-4 inline h-12 w-12" />
          <Typography.H3>No Posts Found</Typography.H3>
          <Typography.Paragraph>
            No posts have been categorized{" "}
            {subCategory.title[subCategory.language]} yet.
          </Typography.Paragraph>
        </div>
      )}
    </Layout>
  )
}
