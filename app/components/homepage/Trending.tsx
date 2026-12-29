import { sanitizeStrings } from "~/lib/sanitizeStrings"
import { type PostPreview } from "~/sanity/queries"

import { MiniCard } from "../MiniCard"
import { Typography } from "../Typography"
import { Separator } from "../ui/separator"

export const Trending = ({ posts }: { posts: PostPreview[] }) => {
  const sanitizedPosts = Object.values(sanitizeStrings<PostPreview[]>(posts))
  if (!posts || !sanitizedPosts.length) {
    return null
  }

  return (
    <div className="mb-4">
      <div className="text-center">
        <Typography.H2 className="pb-4 font-sans text-xl uppercase tracking-widest">
          Trending Stories
        </Typography.H2>
      </div>
      <div className="my-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {sanitizedPosts.map((post) => (
          <MiniCard key={post._id} post={post} />
        ))}
      </div>
      <Separator
        orientation="horizontal"
        className="bg-stone-900 dark:bg-stone-100"
      />
    </div>
  )
}
