import type { SanityClient } from "@sanity/client"
import type { PortableTextBlock } from "@sanity/types"
import groq from "groq"
import type { ImageCrop, ImageHotspot, ImageMetadata, Slug } from "sanity"

import { sanitizeStrings } from "~/lib/sanitizeStrings"
import type { LocalizedString } from "~/sanity/queries/shared"

import type { Author } from "./authors"
import type { Category } from "./categories"
import type { Tag } from "./tags"

export const algoliaPostsProjection = `{
  "objectID": _id,
  "title": title.en,
  "slug": slug.en.current,
  mainImage{
    "id": asset._ref,
    ...asset->{
      "preview": metadata.lqip,
      "aspectRatio": metadata.dimensions.aspectRatio,
    },
  },
  "excerpt": excerpt.en,
  "body": body[_type == "block" && style == "normal"]{
    "text": children[].text
  }[].text[],
  "author": author->{
    name,
    "slug": slug.current,
  },
  "categories": categories[]->{
    "title": title.en,
    "slug": slug.en.current,
  },
}`

export const algoliaPostsQuery = groq`*[_type == "postType"] | order(publishedAt desc) ${algoliaPostsProjection}`

export async function getAlgoliaPosts(client: SanityClient) {
  const result = await client.fetch(algoliaPostsQuery)

  return Object.values(sanitizeStrings(result)) as Post[]
}

export const postsProjection = `
  _id,
  _createdAt,
  _updatedAt,
  publishedAt,
  "language": $language,
  "title": {
    "en": title.en,
    "fr": title.fr,
  },
  "slug": {
    "en": slug.en.current,
    "fr": slug.fr.current,
  },
  "categories": categories[]->{
    "title": {
      "en": title.en,
      "fr": title.fr,
    },
    "slug": {
      "en": slug.en.current,
      "fr": slug.fr.current,
    },
  },
  mainImage{
    ...,
    "id": asset._ref,
    ...asset->{
      "preview": metadata.lqip,
      "aspectRatio": metadata.dimensions.aspectRatio,
      "url": url,
    },
  },
  secondaryImage{
    ...,
    "id": asset._ref,
    ...asset->{
      "preview": metadata.lqip,
      "aspectRatio": metadata.dimensions.aspectRatio,
    },
  },
  "excerpt": {
    "en": excerpt.en,
    "fr": excerpt.fr,
    },
  "author": author->{
    name,
    "slug": slug.current,
  },
`

export const postsQuery = groq`*[_type == "postType" && defined(slug[$language].current) && !(_id in *[_type == "featuredPostsConfig"][0].frontAndCenterPosts[]._ref) && !(_id in *[_type == "featuredPostsConfig"][0].featuredPosts[]._ref) && !(_id in *[_type == "featuredPostsConfig"][0].trendingPosts[]._ref)] | order(publishedAt desc)[0...12]{
  ${postsProjection}
}`

export const loadMorePostsQuery = groq`*[_type == "postType" && defined(slug[$language].current) && !(_id in *[_type == "featuredPostsConfig"][0].frontAndCenterPosts[]._ref) && !(_id in *[_type == "featuredPostsConfig"][0].featuredPosts[]._ref) && !(_id in *[_type == "featuredPostsConfig"][0].trendingPosts[]._ref) && (!defined($lastId) || publishedAt < $lastId)] | order(publishedAt desc)[0...12]{
  ${postsProjection}
}`

export const testCountQuery = groq`{
  "total": count(*[_type == "postType"])
}`

export const postsCountQuery = groq`{
  "total": count(*[_type == "postType" && defined(slug[$language].current) && !(_id in *[_type == "featuredPostsConfig"][0].frontAndCenterPosts[]._ref) && !(_id in *[_type == "featuredPostsConfig"][0].featuredPosts[]._ref) && !(_id in *[_type == "featuredPostsConfig"][0].trendingPosts[]._ref)] | order(publishedAt desc))
}`

// "All stories" page (/$lang/all): every published post in the language,
// newest first. Unlike the homepage queries, featured/trending posts are NOT
// excluded. Drafts and release versions are excluded explicitly.
export const ALL_POSTS_PAGE_SIZE = 24

const allPostsFilter = `_type == "postType" && defined(slug[$language].current) && defined(publishedAt) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))`

export const allPostsQuery = groq`*[${allPostsFilter}] | order(publishedAt desc, _id desc)[0...${ALL_POSTS_PAGE_SIZE}]{
  ${postsProjection}
}`

// Cursor pagination on (publishedAt, _id) so posts sharing a publishedAt
// value are not skipped between pages.
export const loadMoreAllPostsQuery = groq`*[${allPostsFilter} && (publishedAt < $lastPublishedAt || (publishedAt == $lastPublishedAt && _id < $lastPostId))] | order(publishedAt desc, _id desc)[0...${ALL_POSTS_PAGE_SIZE}]{
  ${postsProjection}
}`

export const allPostsCountQuery = groq`{
  "total": count(*[${allPostsFilter}])
}`

export async function getPosts(client: SanityClient, language: string) {
  const result = await client.fetch(postsQuery, { language })
  return Object.values(sanitizeStrings(result)) as Post[]
}

export type PublishedPostSummary = {
  title: string
  slug: string
  excerpt: string | null
}

// Every published English post, for the llms-full.txt AI index. Drafts and
// release versions are excluded explicitly so each post appears exactly once.
export const publishedPostSummariesQuery = groq`*[_type == "postType" && defined(slug.en.current) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(publishedAt desc){
  "title": title.en,
  "slug": slug.en.current,
  "excerpt": excerpt.en,
}`

export async function getPublishedPostSummaries(client: SanityClient) {
  const result = await client.fetch(publishedPostSummariesQuery)
  return Object.values(sanitizeStrings(result)) as PublishedPostSummary[]
}

export const featuredPostsQuery = groq`*[_type == "featuredPostsConfig"][0]{
  mainPostCarouselCycleTime,
  "frontAndCenterPosts": frontAndCenterPosts[]->{
    ${postsProjection}
  },
  "featuredPosts": featuredPosts[]->{
    ${postsProjection}
  },
}`

export const trendingPostsQuery = groq`*[_type == "featuredPostsConfig"][0]{
  "trendingPosts": trendingPosts[]->{
    ${postsProjection}
  }
}`

export async function getTrendingPosts(client: SanityClient, language: string) {
  const result = await client.fetch(trendingPostsQuery, { language })
  return Object.values(sanitizeStrings(result.trendingPosts)) as Post[]
}

export const spotlightPostQuery = groq`*[_type == "featuredPostsConfig"][0]{
  spotlightPost {
   "link": link->slug.en.current,
    "text": text,
  }
}`

export async function getSpotlightPost(client: SanityClient) {
  const result = await client.fetch(spotlightPostQuery)
  return sanitizeStrings(result).spotlightPost as { link: string; text: string }
}

const previousOrNextPostProjection = `
"title": {
    "en": title.en,
    "fr": title.fr,
  },
  "slug": {
    "en": slug.en.current,
    "fr": slug.fr.current,
  },
  _id,
  _createdAt,
  "language": $language,
  "categories": categories[]->{
    "title": {
      "en": title.en,
      "fr": title.fr,
    },
    "slug": {
      "en": slug.en.current,
      "fr": slug.fr.current,
    },
  },
  mainImage{
    ...,
    "id": asset._ref,
    ...asset->{
      "preview": metadata.lqip,
      "aspectRatio": metadata.dimensions.aspectRatio,
    },
  },
  "excerpt": {
    "en": excerpt.en,
    "fr": excerpt.fr,
  },
`

export const postBySlugQuery = groq`*[_type == "postType" && (slug[$language].current == $slug || _id in path("drafts.**") && slug[$language].current == $slug)][0]{
  _id,
  _updatedAt,
  _createdAt,
  publishedAt,
  "title": {
    "en": title.en,
    "fr": title.fr,
  },
  "slug": {
    "en": slug.en.current,
    "fr": slug.fr.current,
  },
  "excerpt": {
    "en": excerpt.en,
    "fr": excerpt.fr,
  },
  isSponsored,
  sponsoredText,
  byline,
  "body": body[] {
    ...,
    ...select(
      _type == 'inlineAdType' => {
        enabledUntil,
        adUrl,
        adCode,
        adWidth,
        adHeight,
        adImage {
          ...,
          "id": asset._ref,
          ...asset->{
            "preview": metadata.lqip,
            metadata,
            "aspectRatio": metadata.dimensions.aspectRatio,
          },
        },
      },
      _type == 'galleryType' => {
        display,
        images[] {
          ...,
          "id": asset._ref,
          ...asset->{
            "preview": metadata.lqip,
            metadata,
            "aspectRatio": metadata.dimensions.aspectRatio,
          },
        },
      },
      _type == "image" => {
        ...,
        "id": asset._ref,
        ...asset->{
          "preview": metadata.lqip,
          metadata,
          "aspectRatio": metadata.dimensions.aspectRatio,
        },
      },
    ),
  },
  // not sure why authorsProjection wont work here 😢
  "author": author->{
    _id,
    name,
    "slug": slug.current,
    "bio": {
      "en": bio.en,
      "fr": bio.fr,
    },
    "title": title,
    "website": website,
    "instagram": instagram,
    "threads": threads,
    "twitter": twitter,
    "youtube": youtube,
    "facebook": facebook,
    "email": email,
    "language": $language,
    image{
      ...,
      "id": asset._ref,
      "preview": asset->metadata.lqip,
    },
  },
  "categories": categories[]->{
    "title": {
      "en": title.en,
      "fr": title.fr,
    },
    "slug": {
      "en": slug.en.current,
      "fr": slug.fr.current,
    },
  },
  "subCategories": subCategories[]->{
    "title": {
      "en": title.en,
      "fr": title.fr,
    },
    "slug": {
      "en": slug.en.current,
      "fr": slug.fr.current,
    },
  },
  "tags": tags[]->{
    ...,
    "title": {
      "en": title.en,
      "fr": title.fr,
    },
    "slug": {
      "en": slug.en.current,
      "fr": slug.fr.current,
    },
  },
  "language": $language,
  "showDate": showDate,
  mainImageFullBleed,
  mainImageGradientOverlay,
  mainImageCaption,
  mainImageAttribution,
  mainImageAttributionUrl,
  mainImage{
    ...,
    "id": asset._ref,
    ...asset->{
      "preview": metadata.lqip,
      "aspectRatio": metadata.dimensions.aspectRatio,
      "url": url,
    },
  },
  // Circular navigation: wrap to newest/oldest post at either end.
  "previousPost": coalesce(
    *[${allPostsFilter} && publishedAt <= now() && ^.publishedAt > publishedAt]|order(publishedAt desc)[0],
    *[${allPostsFilter} && publishedAt <= now() && _id != ^._id]|order(publishedAt desc)[0]
  ){
    ${previousOrNextPostProjection}
  },
  "nextPost": coalesce(
    *[${allPostsFilter} && publishedAt <= now() && ^.publishedAt < publishedAt]|order(publishedAt asc)[0],
    *[${allPostsFilter} && publishedAt <= now() && _id != ^._id]|order(publishedAt asc)[0]
  ){
    ${previousOrNextPostProjection}
  },
}`

export async function getPost(
  client: SanityClient,
  slug: string,
  language: string
) {
  const result = await client.fetch(postBySlugQuery, {
    slug,
    language,
  })

  return sanitizeStrings(result) as Post
}

export type NextOrPreviousPostType = {
  _id: string
  _createdAt: string
  language: "en" | "fr"
  title: LocalizedString
  slug: {
    en: Slug
    fr: Slug
  }
  categories: {
    title: Category["title"]
    slug: Category["slug"]
  }[]
  showDate: boolean
  mainImageFullBleed: boolean
  mainImageGradientOverlay: boolean
  mainImage: {
    id: string
    preview: string
    aspectRatio: number
    hotspot?: ImageHotspot
    crop?: ImageCrop
  }
  secondaryImage: {
    id: string
    preview: string
    aspectRatio: number
    hotspot?: ImageHotspot
    crop?: ImageCrop
  }
  excerpt: LocalizedString
}

export type PostPreview = {
  _type: "post"
  _id: string
  _createdAt: string
  _updatedAt: string
  language: "en" | "fr"
  title: LocalizedString
  author: Author
  slug: {
    en: Slug | string
    fr: Slug | string
  }
  excerpt: LocalizedString
  categories: {
    title: Category["title"]
    slug: Category["slug"]
  }[]
  mainImage: {
    id: string
    preview: string
    aspectRatio: number
    hotspot?: ImageHotspot
    crop?: ImageCrop
    metadata: ImageMetadata
    url: string
    alt?: string
  }
  secondaryImage: {
    id: string
    preview: string
    aspectRatio: number
    hotspot?: ImageHotspot
    crop?: ImageCrop
    metadata: ImageMetadata
  }
  publishedAt: string
}
export type Post = PostPreview & {
  body: PortableTextBlock[]
  tags: {
    title: Tag["title"]
    slug: Tag["slug"]
  }[]
  previousPost?: NextOrPreviousPostType
  nextPost?: NextOrPreviousPostType
  isSponsored?: boolean
  sponsoredText?: string
  byline?: PortableTextBlock[]
  subCategories: {
    title: Category["title"]
    slug: Category["slug"]
  }[]
  showDate: boolean
  mainImageCaption: string
  mainImageAttribution: string
  mainImageAttributionUrl: string
  mainImageFullBleed: boolean
  mainImageGradientOverlay: boolean
  publishedAt: string
}

export type AlgoliaPost = {
  objectID: string
  title: string
  slug: string
  mainImage: {
    id: string
    preview: string
    aspectRatio: number
    hotspot?: ImageHotspot
    crop?: ImageCrop
  }
  excerpt: LocalizedString
  body: string
  categories: {
    title: string
    slug: string
  }[]
  __position: number
  __queryID?: string | undefined
}
