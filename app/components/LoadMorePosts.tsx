import { useState } from "react"

import { client } from "~/sanity/client"
import type { PostPreview } from "~/sanity/queries"
import { loadMorePostsQuery } from "~/sanity/queries/posts"

import { Button } from "./ui/button"

type LoadMorePostsProps = {
  lastPostId?: string
  lastPostPublishedAt?: string
  language: string
  onPostsLoaded: (posts: PostPreview[]) => void
  currentCount: number
  totalCount: number
  // GROQ query to fetch the next page. Receives $language, $lastId (legacy:
  // last post's publishedAt), $lastPublishedAt and $lastPostId.
  // Defaults to the homepage query.
  query?: string
}

export const LoadMorePosts = ({
  lastPostId,
  lastPostPublishedAt,
  language,
  onPostsLoaded,
  currentCount,
  totalCount,
  query = loadMorePostsQuery,
}: LoadMorePostsProps) => {
  const [isLoading, setIsLoading] = useState(false)

  // Don't render if we've reached the end
  if (currentCount >= totalCount) {
    return null
  }

  const handleLoadMore = async () => {
    setIsLoading(true)
    try {
      const result = await client.fetch(query, {
        language,
        lastId: lastPostPublishedAt || "",
        lastPublishedAt: lastPostPublishedAt || "",
        lastPostId: lastPostId || "",
      })
      if (result) {
        onPostsLoaded(result)
      }
    } catch (error) {
      console.error("Error loading more posts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Button
        onClick={handleLoadMore}
        disabled={isLoading}
        className="w-full max-w-xs"
      >
        {isLoading ? "Loading..." : "Load More Posts"}
      </Button>
    </div>
  )
}
