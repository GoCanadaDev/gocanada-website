import type { PortableTextReactComponents } from "@portabletext/react"

import { InlineAd } from "../InlineAd"
import { SubscribeForm } from "../SubscribeForm"
import FacebookEmbed from "./FacebookEmbed"
import type { GalleryImagesProps } from "./GalleryImages"
import GalleryImages from "./GalleryImages"
import type { SingleImageProps } from "./GalleryImages/SingleImage"
import { SingleImage } from "./GalleryImages/SingleImage"
import HorizontalRule from "./HorizontalRule"
import InstagramEmbed from "./InstagramEmbed"
import LinkedInEmbed from "./LinkedInEmbed"
import PinterestEmbed from "./PinterestEmbed"
import TikTokEmbed from "./TikTokEmbed"
import XEmbed from "./XEmbed"
import YouTubeEmbed from "./YouTubeEmbed"

const GOCANADA_HOSTNAME = /(^|\.)gocanada\.com$/i

const isExternalHref = (href: string) => {
  try {
    // resolve against our own origin so relative paths read as internal and
    // protocol-relative links (//example.com) read as external
    const { protocol, hostname } = new URL(href, "https://gocanada.com")
    return (
      (protocol === "http:" || protocol === "https:") &&
      !GOCANADA_HOSTNAME.test(hostname)
    )
  } catch {
    return false
  }
}

// Google's paid-link guidelines: outbound links in sponsored posts need rel="sponsored"
const isSponsoredLink = (href: string, isSponsored: boolean) =>
  isSponsored && isExternalHref(href)

const createLinkMark = (isSponsored: boolean) => {
  const LinkMark = ({
    value,
    children,
  }: {
    value: { href: string }
    children: string
  }) => {
    return (
      <a
        href={value.href}
        target="_blank"
        rel={
          isSponsoredLink(value.href, isSponsored)
            ? "sponsored noopener"
            : "noopener"
        }
      >
        {children}
      </a>
    )
  }
  return LinkMark
}

const PortableTextComponents = {
  marks: {
    link: createLinkMark(false),
  },
  block: {
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <blockquote className="text-2xl italic">{children}</blockquote>
    ),
  },
  types: {
    subscribeFormType: ({ value }: { value: { trackingName: string } }) => (
      <div className="mb-8 border border-stone-300 bg-stone-100 p-4 dark:border-stone-700 dark:bg-stone-800">
        <SubscribeForm pageLocation={value.trackingName} />
      </div>
    ),
    // TODO: fix type for inline ad
    inlineAdType: ({ value }: { value: any }) => <InlineAd value={value} />,
    facebookPostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <FacebookEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    instagramPostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <InstagramEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    linkedinPostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <LinkedInEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    pinterestPostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <PinterestEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    tiktokPostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <TikTokEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    twitterPostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <XEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    youTubePostType: ({ value }: { value: { url: string } }) => (
      <div className="flex justify-center">
        <YouTubeEmbed url={value.url} className="w-full max-w-[540px]" />
      </div>
    ),
    image: ({ value }: SingleImageProps) => {
      return (
        <div className="breakout">
          <SingleImage value={value} />
        </div>
      )
    },
    galleryType: ({ value }: GalleryImagesProps) => {
      return (
        <div className="breakout">
          <GalleryImages value={value} />
        </div>
      )
    },
    horizontalRuleType: ({ value }: { value: any }) => {
      return <HorizontalRule value={value} />
    },
  },
} as Partial<PortableTextReactComponents>

export const SponsoredPortableTextComponents = {
  ...PortableTextComponents,
  marks: {
    ...PortableTextComponents.marks,
    link: createLinkMark(true),
  },
} as Partial<PortableTextReactComponents>

export default PortableTextComponents
