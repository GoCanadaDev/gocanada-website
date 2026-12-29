import type { HeadersFunction, LoaderFunction } from "@remix-run/node"
import { json } from "@remix-run/node"
import type { MetaFunction } from "@remix-run/react"
import { useLoaderData } from "@remix-run/react"
import { ArrowUpRight, Clapperboard, Dot, Eye, Mail, Play } from "lucide-react"
import { useEffect } from "react"

import { Footer } from "~/components/Footer"
import { Logo } from "~/components/Logo"
import { LogoMarquee } from "~/components/LogoMarquee"
import { AspectRatio } from "~/components/ui/aspect-ratio"
import { Separator } from "~/components/ui/separator"
import { isLangSupportedLang } from "~/lib/isLangSupportedLang"
import {
  generateBlogSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "~/lib/structuredData"
import { useActiveSection } from "~/lib/useActiveSection"
import { cn, genericMetaTags } from "~/lib/utils"
import { client } from "~/sanity/client"
import type { SiteConfigType } from "~/sanity/queries/siteConfig"
import { getSiteConfig } from "~/sanity/queries/siteConfig"
import type { StaticPage } from "~/sanity/queries/staticPages"
import { getStaticPageByRoute } from "~/sanity/queries/staticPages"

export const meta: MetaFunction<typeof loader> = ({
  data,
}: {
  data: StaticPageLoaderData
}) => {
  const title = `Advertising | ${data.siteConfig.siteTitle}`
  const description = `Partner with ${data.siteConfig.siteTitle} to reach engaged travelers planning trips across Canada. Request our media kit, rate card, and sponsorship options.`
  const canonical = `https://gocanada.com/en/advertising`
  return genericMetaTags({
    title,
    description,
    canonical: "/en/advertising",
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
          name: "Advertising",
          url: canonical,
        },
      ]),
    ],
  })
}

type StaticPageLoaderData = {
  staticPage: StaticPage
  siteConfig: SiteConfigType
}

export const loader: LoaderFunction = async ({ params }) => {
  isLangSupportedLang(params.lang)

  const staticPage = await getStaticPageByRoute(
    client,
    params.lang,
    "/advertising"
  )
  const siteConfig = await getSiteConfig(client)

  return json(
    { staticPage, siteConfig },
    {
      status: 200,
      headers: {
        // Always revalidate in the browser
        "Cache-Control": "public, max-age=0, must-revalidate",
        // Cache for a year in the CDN
        "Netlify-CDN-Cache-Control": "public, s-maxage=31536000",
        // Purge from the cache whenever the static page changes
        "Cache-Tag": `static-pages:${staticPage?._id}`,
      },
    }
  )
}

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders

const subNavItems = [
  {
    label: "Overview",
    href: "#overview",
  },
  {
    label: "Audience & Reach",
    href: "#audience",
  },
  {
    label: "Go Canada Studios",
    href: "#studios",
  },
  {
    label: "Partnerships",
    href: "#partnerships",
  },
  {
    label: "Contact",
    href: "#contact",
  },
]

const sectionIds = subNavItems.map((item) => item.href.slice(1))

const handleSubNavClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
  // Let the browser handle "open in new tab" and similar
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  const { hash } = event.currentTarget
  const section = document.getElementById(hash.slice(1))
  if (!section) return

  event.preventDefault()
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
  section.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" })
  // Keep the URL shareable, preserving the router's history state
  window.history.replaceState(window.history.state, "", hash)
}

// `src` omits the `-{width}w.webp` suffix. `colSpan` must be a full class name so
// Tailwind can find it, and each row of the 12-column grid should add up to 12.
const selectedWork = [
  {
    src: "/images/advertising/HD4A2537",
    colSpan: "col-span-5",
    alt: "Travellers stepping off a boat onto a rocky shoreline beneath misty mountains",
    delay: "delay-100",
  },
  {
    src: "/images/advertising/BRAD_THRIVETOURS_SSM_PhotoByTaylorBurk0F1A3015-5",
    colSpan: "col-span-2",
    alt: "Portrait of a Thrive Tours guide Brad wearing a branded cap and shirt",
    delay: "delay-300",
  },
  {
    src: "/images/advertising/0F1A22614",
    colSpan: "col-span-5",
    alt: "Two people loading bags into an SUV surrounded by autumn foliage",
    delay: "delay-500",
  },
  {
    src: "/images/advertising/041A1543",
    colSpan: "col-span-5",
    alt: "Two women walking down a sweeping wood-lined staircase",
    delay: "delay-100",
  },
  {
    src: "/images/advertising/ShaneChartrand-08051-Edit",
    colSpan: "col-span-3",
    alt: "Overhead view of plated dishes on dark stoneware",
    delay: "delay-300",
  },
  {
    src: "/images/advertising/BAAWAATINGPOWWOW_SSM_PhotoByTaylorBurk0F1A2256-3BAAWAATINGPOWWOW_SSM_PhotoByTaylorBurk0F1A2818",
    colSpan: "col-span-4",
    alt: "Powwow dancers in colourful regalia walking hand in hand with a child",
    delay: "delay-500",
  },
  {
    src: "/images/advertising/TaylorBurkPhoto_ITAC_SpiritBearLodge_HiRes_--7",
    colSpan: "col-span-5",
    alt: "Spirit bear wading through a calm forest river",
    delay: "delay-100",
  },
  {
    src: "/images/advertising/HD4A6997",
    colSpan: "col-span-2",
    alt: "Paddler leaning over the side of a canoe to touch the water",
    delay: "delay-300",
  },
  {
    src: "/images/advertising/TaylorBurkPhoto_TourismCalgaryFall2025_SmithbiltHats-23",
    colSpan: "col-span-5",
    alt: "Smiling woman trying on a cowboy hat in a hat shop",
    delay: "delay-500",
  },
]

const selectedWorkWidths = [400, 800, 1200, 1600]

const partnerLogos = [
  {
    src: "/images/advertising/corona.svg",
    alt: "Corona",
    className: "h-8 md:h-16",
  },
  {
    src: "/images/advertising/lexus.svg",
    alt: "Lexus",
    className: "h-6 md:h-12",
  },
  {
    src: "/images/advertising/red-bull.svg",
    alt: "Red Bull",
    className: "h-8 md:h-16",
  },
  {
    src: "/images/advertising/flight-centre.svg",
    alt: "Flight Centre",
    className: "h-4 md:h-8",
  },
]

const sectionHeading = (text: string) => (
  <div className="mb-8 flex items-center gap-8">
    <h1 className="font-bold uppercase tracking-widest">{text}</h1>
    <Separator orientation="horizontal" className="h-2 w-32  bg-brand" />
  </div>
)

const SectionWrapper = ({
  children,
  heading,
}: {
  children: React.ReactNode
  heading: string
}) => (
  <section
    className="scroll-mt-4 md:border-l-2 md:pl-8"
    id={subNavItems
      .find((item) => item.label === heading)
      ?.href.replace(/#/g, "")}
  >
    {sectionHeading(heading)}
    {children}
  </section>
)

const animateClass =
  "animated opacity-0 -translate-x-4 transition-[opacity,transform] duration-1000 [&.scroll-animated]:opacity-100 [&.scroll-animated]:translate-x-0"

const Advertising = () => {
  const { staticPage } = useLoaderData<StaticPageLoaderData>()
  const activeSectionId = useActiveSection(sectionIds)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("scroll-animated")
          }
        })
      },
      { threshold: 0.1 }
    )

    const elements = document.querySelectorAll(".scroll-animation .animated")
    elements.forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [])

  return (
    <div className="scroll-animation bg-stone-900 text-stone-100 antialiased">
      <header className="container mx-auto py-4">
        <div className="flex items-center justify-start gap-4 overflow-hidden">
          <div className="w-24 shrink-0 sm:w-auto">
            <Logo className="shrink-0" />
          </div>
          <Separator orientation="vertical" className="h-8" />
          <span className="shrink-0 text-sm font-bold uppercase tracking-widest sm:text-base">
            Work With Us
          </span>
          <Separator orientation="horizontal" />
        </div>
      </header>
      <div className="relative">
        <AspectRatio ratio={2.5} className="overflow-clip">
          <video
            playsInline
            autoPlay
            loop
            muted
            poster="https://gocanadadev.github.io/video/cover.png"
            className="h-auto w-screen object-cover"
          >
            <source src={staticPage.videoUrl} type="video/mp4" />
          </video>
        </AspectRatio>
        <div className="relative mx-auto mt-8 h-fit sm:absolute sm:inset-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2">
          <div className="container mx-auto mb-8">
            <h1 className="w-full text-4xl font-bold drop-shadow-md sm:w-2/3 sm:text-5xl md:text-6xl lg:w-1/2">
              Let's Create Something Worth Sharing.
            </h1>
          </div>
        </div>
      </div>
      <div className="container mx-auto py-0 md:py-8">
        <Separator orientation="horizontal" className="my-4 md:my-2" />
      </div>
      <section aria-label="Brands we've worked with">
        <LogoMarquee logos={partnerLogos} />
      </section>
      <div className="container mx-auto py-0 md:py-8">
        <Separator orientation="horizontal" className="my-4 md:my-2" />
      </div>
      <div className="container mx-auto py-8">
        <div className="md:grid md:grid-cols-12">
          <div className="col-span-2 hidden text-sm md:block">
            <nav className="sticky top-4">
              <ul className="space-y-4">
                {subNavItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={handleSubNavClick}
                      aria-current={
                        item.href === `#${activeSectionId}`
                          ? "location"
                          : undefined
                      }
                      className={cn(
                        "rounded-full border px-3 py-1 font-bold transition-colors duration-300 ease-in-out hover:border-brand",
                        item.href === `#${activeSectionId}` && "border-brand"
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="col-span-10 space-y-8">
            <SectionWrapper heading="Overview">
              <div className="flex flex-col gap-8 md:flex-row md:gap-16">
                <div className="w-full md:w-1/2 md:border-r-2">
                  <h2
                    className={cn(
                      "text-3xl font-bold md:text-6xl",
                      animateClass
                    )}
                  >
                    Original Storytelling. <br />
                    Global Reach.
                  </h2>
                </div>
                <div className="w-full space-y-4 md:w-1/2">
                  <p className={cn("delay-100", animateClass)}>
                    Go Canada is an independent Canadian travel media and
                    production company, bringing together original filmmaking,
                    photography and editorial storytelling with @CANADA, one of
                    the world's largest communities of Canada-focused
                    travellers.
                  </p>
                  <p className={cn("delay-200", animateClass)}>
                    Through our social channels and publishing platforms, we
                    help brands and destinations create compelling content and
                    connect with travel audiences around the world.
                  </p>
                </div>
              </div>
              <div className="mt-8 border-b-8 border-brand" />
            </SectionWrapper>
            <div className="relative overflow-hidden py-8">
              <div className="inset-0 z-0 mb-8 md:absolute md:mb-0">
                <img
                  src="/images/advertising/HD4A2537-1600w.webp"
                  srcSet="/images/advertising/HD4A2537-400w.webp 400w, /images/advertising/HD4A2537-800w.webp 800w, /images/advertising/HD4A2537-1200w.webp 1200w, /images/advertising/HD4A2537-1600w.webp 1600w"
                  sizes="(min-width: 768px) 50vw, 100vw"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute inset-0 z-10 hidden w-full bg-gradient-to-r from-stone-900 via-stone-900/80 to-transparent md:block"></div>
              <div className="absolute -right-64 bottom-0 top-16 z-20 hidden w-full md:block">
                <img
                  src="/images/advertising/hand-with-phone-1600w.webp"
                  srcSet="/images/advertising/hand-with-phone-400w.webp 400w, /images/advertising/hand-with-phone-800w.webp 800w, /images/advertising/hand-with-phone-1200w.webp 1200w, /images/advertising/hand-with-phone-1600w.webp 1600w"
                  sizes="(min-width: 768px) 50vw, 100vw"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="relative z-30">
                <SectionWrapper heading="Audience & Reach">
                  <h2 className={cn("text-4xl font-bold", animateClass)}>
                    A Global Audience,
                    <br /> Built Around Canada.
                  </h2>
                  <h2
                    className={cn("text-8xl font-bold delay-200", animateClass)}
                  >
                    2.4M+
                  </h2>
                  <span
                    className={cn(
                      "mb-8 block font-bold uppercase tracking-wider delay-300",
                      animateClass
                    )}
                  >
                    Instagram followers worldwide
                  </span>
                  <div className="md:w-1/2">
                    <div className="flex flex-col items-start gap-8 text-xs font-bold uppercase tracking-wider md:h-24 md:flex-row">
                      <div className={cn("delay-300", animateClass)}>
                        <span className="block text-4xl">3.2M</span> views in
                        the last 30 days
                      </div>
                      <Separator
                        orientation="vertical"
                        className="hidden md:block"
                      />
                      <Separator
                        orientation="horizontal"
                        className="block md:hidden"
                      />
                      <div className={cn("delay-500", animateClass)}>
                        <span className="block text-4xl">79%</span> of our
                        audience aged 25&ndash;44
                      </div>
                      <Separator
                        orientation="vertical"
                        className="hidden md:block"
                      />
                      <Separator
                        orientation="horizontal"
                        className="block md:hidden"
                      />
                      <div className={cn("delay-700", animateClass)}>
                        <span className="block text-4xl">150k+</span> minimum
                        guaranteed impressions per sponsored carousel
                      </div>
                    </div>
                    <Separator orientation="horizontal" className="my-8" />
                    {sectionHeading("Our audience by location")}
                    <div className="flex flex-wrap items-start gap-8 text-xs font-bold uppercase tracking-wider md:h-16 md:flex-row md:flex-nowrap">
                      <div className={cn("", animateClass)}>
                        <span className="block text-4xl">550k+</span> Canada
                      </div>
                      <Separator
                        orientation="vertical"
                        className="hidden md:block"
                      />
                      <div className={cn("delay-300", animateClass)}>
                        <span className="block text-4xl">300k+</span> United
                        States
                      </div>
                      <Separator
                        orientation="vertical"
                        className="hidden md:block"
                      />
                      <Separator
                        orientation="horizontal"
                        className="block md:hidden"
                      />
                      <div className={cn("delay-500", animateClass)}>
                        <span className="block text-4xl">220k+</span> India
                      </div>
                      <Separator
                        orientation="vertical"
                        className="hidden md:block"
                      />
                      <div className={cn("delay-700", animateClass)}>
                        <span className="block text-4xl">120k+</span> Brazil
                      </div>
                    </div>
                    <Separator orientation="horizontal" className="mb-4 mt-8" />
                    <div className="flex items-start justify-start gap-2">
                      <Mail /> Plus 22K newsletter subscribers through
                      GoCanada.com.
                    </div>
                  </div>
                </SectionWrapper>
              </div>
            </div>
            <SectionWrapper heading="Beyond the numbers">
              <div className="min-h-24 gap-16 space-y-8 md:grid md:grid-cols-12 md:space-y-0">
                <div className="col-span-5 space-y-4">
                  <h2 className={cn("text-5xl font-bold", animateClass)}>
                    Some stories take on a life of their own.
                  </h2>
                  <p className={cn("text-lg delay-100", animateClass)}>
                    Our reach extends well beyond our follower count. Through
                    compelling editorial content, @CANADA regularly generates
                    organic moments of discovery, with standout stories reaching
                    new audiences, sparking conversations and being shared far
                    beyond our own community.
                  </p>
                </div>
                <div className="col-span-4 md:border-l-2 md:pl-16">
                  <div
                    className={cn(
                      "group relative overflow-hidden rounded-3xl",
                      animateClass
                    )}
                  >
                    <img
                      src="/images/advertising/floating-flutes.jpg"
                      alt="Floating Flutes"
                      className="transition-opacity duration-300 group-hover:opacity-60"
                    />
                    <span className="absolute bottom-4 left-4 flex items-center gap-1 font-bold transition-opacity duration-300 group-hover:opacity-60">
                      <Eye /> 3.8M
                    </span>
                    <span className="absolute right-4 top-4 transition-opacity duration-300 group-hover:opacity-60">
                      <Clapperboard />
                    </span>
                    <a
                      href="https://www.instagram.com/reel/DSnZD80gWX4/"
                      className="absolute inset-0"
                      aria-label="Watch on Instagram"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-0 opacity-0 transition-transform duration-300 ease-in-out group-hover:scale-100 group-hover:opacity-100">
                        <span className="flex size-12 items-center justify-center rounded-full bg-stone-100/50">
                          <Play />
                        </span>
                      </span>
                    </a>
                  </div>
                </div>
                <div className="col-span-3 font-bold uppercase tracking-wider">
                  <span className="mb-8 block">Organic Community Share</span>
                  <div className={cn("delay-100", animateClass)}>
                    <span className="block text-5xl">3.8M</span> views
                  </div>
                  <Separator
                    orientation="horizontal"
                    className="my-4 bg-brand"
                  />
                  <div className={cn("delay-300", animateClass)}>
                    <span className="block text-5xl">23k</span> shares
                  </div>
                  <Separator orientation="horizontal" className="my-4" />
                  <div className={cn("delay-500", animateClass)}>
                    <span className="block text-5xl">177,568</span> interactions
                  </div>
                </div>
              </div>
            </SectionWrapper>
            <div>&nbsp;</div>
            <Separator orientation="horizontal" className="opacity-40" />
            <div>&nbsp;</div>
            <div className="flex flex-col items-center gap-8 pb-16 text-center">
              <Separator
                orientation="horizontal"
                className="h-2 w-32 bg-brand"
              />
              <h2 className="text-4xl font-bold">
                Great stories deserve an audience. We bring both.
              </h2>
            </div>
            <SectionWrapper heading="Go Canada Studios">
              <div className="gap-16 space-y-8 md:flex md:space-y-0">
                <div className="flex-col justify-center md:flex md:w-1/2 md:border-r-2">
                  <h2 className={cn("text-5xl font-bold", animateClass)}>
                    Canadian stories. World-class creative.
                  </h2>
                </div>
                <div className="space-y-4 md:w-1/2">
                  <p className={cn("delay-100", animateClass)}>
                    Go Canada Studios is our creative production arm, bringing
                    together a nationwide network of photographers, filmmakers
                    and storytellers to create original content for destinations
                    and brands.
                  </p>
                  <p className={cn("delay-200", animateClass)}>
                    From cinematic films and commercial photography to editorial
                    features and social-first campaigns, we develop and produce
                    work that captures the character of a place, connects with
                    audiences and delivers lasting value across our partners'
                    own channels.
                  </p>
                </div>
              </div>
              <Separator orientation="horizontal" className="my-8 opacity-40" />
              <div className="mb-4 flex justify-between text-sm">
                <div className="font-bold uppercase tracking-wider">
                  Selected work
                </div>
                <div className="opacity-60">Original campaign imagery</div>
              </div>
              {/* The aspect ratio sets the overall height, split into 3 equal rows */}
              <div className="mb-12 grid aspect-[14/9] min-h-0 grid-cols-12 grid-rows-3 gap-2">
                {selectedWork.map(({ src, colSpan, alt, delay }) => (
                  <img
                    key={src}
                    src={`${src}-1600w.webp`}
                    srcSet={selectedWorkWidths
                      .map((width) => `${src}-${width}w.webp ${width}w`)
                      .join(", ")}
                    sizes="35vw"
                    alt={alt}
                    className={`h-full w-full object-cover ${colSpan} ${delay} ${animateClass}`}
                  />
                ))}
              </div>

              {sectionHeading("What we create")}

              <div className="grid-cols-3 gap-8 space-y-8 md:grid md:space-y-0">
                <div className={cn("space-y-4 delay-100", animateClass)}>
                  <Separator orientation="horizontal" className="opacity-40" />
                  <h2 className="text-xl font-bold">Film & Motion</h2>
                  <p className="text-stone-400">
                    Hero films, documentaries, branded films and short-form
                    video built for campaigns and multi-channel use.
                  </p>
                </div>
                <div className={cn("space-y-4 delay-300", animateClass)}>
                  <Separator orientation="horizontal" className="opacity-40" />
                  <h2 className="text-xl font-bold">Commercial Photography</h2>
                  <p className="text-stone-400">
                    Campaign imagery and evergreen asset libraries for
                    destination marketing, advertising and brand-owned channels.
                  </p>
                </div>
                <div className={cn("space-y-4 delay-500", animateClass)}>
                  <Separator orientation="horizontal" className="opacity-40" />
                  <h2 className="text-xl font-bold">
                    Editorial & Social-First
                  </h2>
                  <p className="text-stone-400">
                    Photo essays, creator-led stories, editorial features and
                    original content designed for digital audiences.
                  </p>
                </div>
              </div>
              <div className="my-8 space-y-4">
                <Separator orientation="horizontal" className="opacity-40" />
                <div className="items-center gap-4 text-sm md:flex">
                  <span className="font-bold uppercase tracking-wider">
                    Full-Service Production
                  </span>
                  <div className="flex flex-wrap items-center text-stone-400 md:flex-nowrap">
                    <span>Creative development</span>
                    <Dot />
                    <span>Pre-production</span>
                    <Dot />
                    <span>Production</span>
                    <Dot />
                    <span>Post-production</span>
                    <Dot />
                    <span>Licensing & asset delivery</span>
                  </div>
                </div>
                <Separator orientation="horizontal" className="opacity-40" />
              </div>
              <div className="my-8 justify-between space-y-4 md:flex md:space-y-0">
                <h2 className="text-2xl font-bold">
                  Original productions. With or without media distribution.
                </h2>
                <a
                  href="/en/contact"
                  className="inline-flex items-center gap-4 rounded-full border px-4 py-2 text-sm font-bold transition-colors duration-200 hover:border-brand"
                >
                  Discuss a production{" "}
                  <ArrowUpRight className="size-4 text-brand" />
                </a>
              </div>
              <Separator orientation="horizontal" className="h-2 bg-brand" />
            </SectionWrapper>
          </div>
        </div>
      </div>
      <Footer hideForm />
    </div>
  )
}

export default Advertising
