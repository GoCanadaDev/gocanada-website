import { Link } from "@remix-run/react"
import { ArrowRight } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { PostPreview } from "~/sanity/queries"

import { Card } from "../Card"
import { Typography } from "../Typography"

export const TopGrid = ({
  featuredPosts,
}: {
  featuredPosts: PostPreview[]
}) => {
  const {
    i18n: { language },
  } = useTranslation()

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Typography.H2 className="pb-0 font-sans text-xl font-bold uppercase tracking-widest">
          Latest Stories
        </Typography.H2>
        <Link
          to={`/${language}/all`}
          prefetch="intent"
          className="flex items-center gap-1 transition-colors duration-200 hover:text-brand"
        >
          View all stories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 grid-rows-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
        <Card post={featuredPosts[0]} showExcerpt loadingMode="eager" />
        <Card post={featuredPosts[1]} showExcerpt loadingMode="eager" />
        <Card post={featuredPosts[2]} showExcerpt loadingMode="eager" />
        <div className="block md:hidden">
          <Card post={featuredPosts[3]} showExcerpt loadingMode="eager" />
        </div>
      </div>
    </div>
  )
}
