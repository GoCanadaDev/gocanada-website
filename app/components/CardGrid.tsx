import { Link } from "@remix-run/react"
import { ArrowRight } from "lucide-react"

import { sanitizeStrings } from "~/lib/sanitizeStrings"
import type { PostPreview } from "~/sanity/queries"

import { Card } from "./Card"
import { Typography } from "./Typography"

export const CardGrid = ({
  posts,
  categoryToUse,
}: {
  posts: PostPreview[]
  categoryToUse?: PostPreview["categories"][0]
}) => {
  if (!posts || posts.length === 0) {
    return null
  }

  const sanitizedPosts = Object.values(sanitizeStrings<PostPreview[]>(posts))

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Typography.H2 className="pb-0 font-sans text-xl font-bold uppercase tracking-widest">
          More from Go Canada
        </Typography.H2>
        <Link
          to="/en/all"
          className="flex items-center gap-1 transition-colors duration-200 hover:text-brand"
        >
          View all stories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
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
