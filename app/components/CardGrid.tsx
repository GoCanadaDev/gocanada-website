import { Link } from "@remix-run/react"
import { ArrowRight } from "lucide-react"
import { useTranslation } from "react-i18next"

import { sanitizeStrings } from "~/lib/sanitizeStrings"
import type { PostPreview } from "~/sanity/queries"

import { Card } from "./Card"
import { Typography } from "./Typography"

export const CardGrid = ({
  posts,
  categoryToUse,
  title = "More from Go Canada",
  showViewAll = true,
}: {
  posts: PostPreview[]
  categoryToUse?: PostPreview["categories"][0]
  // Pass null (with showViewAll={false}) to hide the header row entirely
  title?: string | null
  showViewAll?: boolean
}) => {
  const {
    i18n: { language },
  } = useTranslation()

  if (!posts || posts.length === 0) {
    return null
  }

  const sanitizedPosts = Object.values(sanitizeStrings<PostPreview[]>(posts))

  return (
    <div>
      {(title || showViewAll) && (
        <div className="mb-3 flex flex-col items-start justify-between sm:flex-row sm:items-center">
          {title && (
            <Typography.H2 className="pb-0 font-sans text-xl font-bold uppercase tracking-widest">
              {title}
            </Typography.H2>
          )}
          {showViewAll && (
            <Link
              to={`/${language}/all`}
              prefetch="intent"
              className="flex items-center gap-1 transition-colors duration-200 hover:text-brand"
            >
              View all stories <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
        {posts.length
          ? sanitizedPosts.map((post) => (
              <Card
                key={post.title[post.language]}
                post={post}
                categoryToUse={categoryToUse}
                loadingMode="lazy"
              />
            ))
          : null}
      </div>
    </div>
  )
}
