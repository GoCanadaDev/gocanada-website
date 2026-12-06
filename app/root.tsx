import type {
  ActionFunction,
  LinksFunction,
  LoaderFunction,
} from "@remix-run/node"
import { json, redirect } from "@remix-run/node"
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useLocation,
  useRouteError,
} from "@remix-run/react"
import { captureRemixErrorBoundaryError, withSentry } from "@sentry/remix"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useChangeLanguage } from "remix-i18next"
import sonnerStyles from "sonner/dist/styles.css?url"
import { z } from "zod"

import {
  gdprConsent,
  langPreferenceCookie,
  themePreferenceCookie,
} from "~/cookies.server"
import type { SupportedLanguages } from "~/i18n"
import i18next from "~/i18next.server"
import { getBodyClassNames } from "~/lib/getBodyClassNames"
import { setLanguageCookie } from "~/lib/setLanguageCookie"
import type { Category, Partner } from "~/sanity/queries"
import { getCategories, getPartners, getSpotlightPost } from "~/sanity/queries"
import type { StaticPageRoute } from "~/sanity/queries/staticPages"
import { getFooterLinks } from "~/sanity/queries/staticPages"
import styles from "~/tailwind.css?url"

import { CookieBanner } from "./components/CookieBanner"
import { ErrorBoundaryPage } from "./components/ErrorBoundaryPage"
import { Hydrated } from "./components/Hydrated"
import { Preview } from "./components/Preview"
import { Toaster } from "./components/ui/sonner"
import VisualEditing from "./components/VisualEditing"
import { getEnv } from "./env.server"
import { addExternalScripts } from "./lib/addExternalScripts"
import type { TranslationKey } from "./lib/flattenMessages"
import { getTranslations } from "./lib/getTranslations"
import { sanityFetchWithTimeout } from "./lib/sanityFetchWithTimeout"
import { client } from "./sanity/client"
import { getDraftMode } from "./sanity/get-draft-mode.server"
import type { AdConfigType } from "./sanity/queries/adConfig"
import { getAdConfig } from "./sanity/queries/adConfig"
import type { SiteConfigType } from "./sanity/queries/siteConfig"
import { getSiteConfig } from "./sanity/queries/siteConfig"

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: styles },
  { rel: "stylesheet", href: sonnerStyles },
  { rel: "preconnect", href: "https://cdn.sanity.io" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "preconnect",
    href: "https://fonts.googleapis.com",
    crossOrigin: "anonymous",
  },
  {
    href: "https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,300..900;1,300..900&family=Rasa:ital,wght@0,300..700;1,300..700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap",
    rel: "stylesheet",
  },
  {
    rel: "apple-touch-icon",
    sizes: "180x180",
    href: "/images/apple-touch-icon.png",
  },
  {
    rel: "icon",
    type: "image/png",
    sizes: "48x48",
    href: "/favicon.ico",
  },
  {
    rel: "icon",
    sizes: "32x32",
    href: "/images/favicon-32x32.png",
  },
  {
    rel: "icon",
    sizes: "16x16",
    href: "/images/favicon-16x16.png",
  },
  {
    rel: "manifest",
    sizes: "16x16",
    href: "/site.webmanifest",
  },
]

export const scripts = () => {
  return [
    {
      src: "",
    },
  ]
}

export type RootLoaderData = {
  adConfig: AdConfigType
  bodyClassNames: string
  categories: Category[]
  ENV: ReturnType<typeof getEnv>
  footerLinks: StaticPageRoute[]
  isDraftMode: boolean
  isStudioRoute: boolean
  langPreference: SupportedLanguages | undefined
  locale: string
  params: {}
  partners: Partner[]
  showCookieBanner: boolean
  showWelcomeDialog: boolean
  siteConfig: SiteConfigType
  spotlightPost: { link: string; text: string }
  themePreference: string | undefined
  translations: Record<TranslationKey, string>
}

export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData()
  const cookieHeader = request.headers.get("Cookie")
  const gdprCookie = (await gdprConsent.parse(cookieHeader)) || {}

  if (formData.get("accept-gdpr") === "true") {
    gdprCookie.gdprConsent = true
    return redirect(request.headers.get("Referer") || "/en", {
      headers: {
        "Set-Cookie": await gdprConsent.serialize(gdprCookie),
      },
    })
  }

  return null
}

export const loader: LoaderFunction = async ({ request }) => {
  let locale = await i18next.getLocale(request)
  const cookieHeader = request.headers.get("Cookie")
  // Dark/light mode
  const themeCookie = (await themePreferenceCookie.parse(cookieHeader)) || {}
  const themePreference = z
    .union([z.literal("dark"), z.literal("light")])
    .optional()
    .parse(themeCookie.themePreference)

  // language cookie
  const langCookie = (await langPreferenceCookie.parse(cookieHeader)) || {}
  const langPreference = z
    .union([z.literal("en"), z.literal("fr")])
    .optional()
    .parse(langCookie.langPreference)

  // GDPR cookie
  const gdprCookie = (await gdprConsent.parse(cookieHeader)) || {}

  let headers = {}
  if (!langPreference) {
    // set cookie to current locale, or default to english
    const lang = (locale ?? "en") as SupportedLanguages
    headers = { ...(await setLanguageCookie(lang)) }
  }

  const isStudioRoute = new URL(request.url).pathname.startsWith("/studio")
  const bodyClassNames = getBodyClassNames(themePreference)

  // Fetch all Sanity data with timeout protection and fallbacks
  // Use Promise.allSettled to allow partial success if some queries fail
  const [
    categoriesResult,
    footerLinksResult,
    partnersResult,
    siteConfigResult,
    adConfigResult,
    spotlightPostResult,
  ] = await Promise.allSettled([
    sanityFetchWithTimeout(
      () => getCategories(client, locale),
      8000,
      [] as Category[]
    ),
    sanityFetchWithTimeout(
      () => getFooterLinks(client, locale),
      8000,
      [] as StaticPageRoute[]
    ),
    sanityFetchWithTimeout(() => getPartners(client), 8000, [] as Partner[]),
    sanityFetchWithTimeout(() => getSiteConfig(client), 8000, {
      enablePartners: false,
      keywords: [],
      siteDescription: "Discover Canada",
      siteTitle: "Go Canada",
      siteTitleDescription: "Discover Canada",
      footerText: "",
    } as SiteConfigType),
    sanityFetchWithTimeout(() => getAdConfig(client), 8000, {
      featuredAdsEnabled: false,
      topBannerAdsCycleTime: 5000,
      topBannerAds: [],
      midBannerAdsCycleTime: 5000,
      midBannerAds: [],
      verticalBannerAdsCycleTime: 5000,
      verticalBannerAds: [],
    } as AdConfigType),
    sanityFetchWithTimeout(() => getSpotlightPost(client), 8000, {
      link: "",
      text: "",
    }),
  ])

  // Extract values or use fallbacks
  const categories =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : []
  const footerLinks =
    footerLinksResult.status === "fulfilled" ? footerLinksResult.value : []
  const partners =
    partnersResult.status === "fulfilled" ? partnersResult.value : []
  const siteConfig =
    siteConfigResult.status === "fulfilled"
      ? siteConfigResult.value
      : {
          enablePartners: false,
          keywords: [],
          siteDescription: "Discover Canada",
          siteTitle: "Go Canada",
          siteTitleDescription: "Discover Canada",
          footerText: "",
        }
  const adConfig =
    adConfigResult.status === "fulfilled"
      ? adConfigResult.value
      : {
          featuredAdsEnabled: false,
          topBannerAdsCycleTime: 5000,
          topBannerAds: [],
          midBannerAdsCycleTime: 5000,
          midBannerAds: [],
          verticalBannerAdsCycleTime: 5000,
          verticalBannerAds: [],
        }
  const spotlightPost =
    spotlightPostResult.status === "fulfilled"
      ? spotlightPostResult.value
      : { link: "", text: "" }

  let t = await i18next.getFixedT(request)
  const translations = await getTranslations(t)

  const isDraftMode = await getDraftMode(request)

  return json<RootLoaderData>(
    {
      adConfig,
      bodyClassNames,
      categories,
      ENV: getEnv(),
      footerLinks,
      isDraftMode,
      isStudioRoute,
      langPreference,
      locale,
      params: {},
      partners,
      showCookieBanner:
        !gdprCookie.gdprConsent &&
        !request.url.includes("/arctic-passage-2026"),
      showWelcomeDialog: false,
      siteConfig,
      spotlightPost,
      themePreference,
      translations,
    },
    {
      headers,
    }
  )
}

export let handle = {
  // In the handle export, we can add a i18n key with namespaces our route
  // will need to load. This key can be a single string or an array of strings.
  // TIP: In most cases, you should set this to your defaultNS from your i18n config
  // or if you did not set one, set it to the i18next default namespace "translation"
  i18n: "common",
}

function App() {
  const {
    locale,
    bodyClassNames,
    ENV,
    langPreference,
    isStudioRoute,
    showCookieBanner,
    isDraftMode,
  } = useLoaderData<RootLoaderData>()

  const { i18n } = useTranslation()

  // This hook will change the i18n instance language to the current locale
  // detected by the loader, this way, when we do something to change the
  // language, this locale will change and i18next will load the correct
  // translation files
  useChangeLanguage(langPreference || locale)

  const location = useLocation()

  useEffect(() => {
    addExternalScripts(ENV)
  }, [ENV])

  useEffect(() => {
    // Add external scripts if the cookie banner has been dismissed, thus the user has consented

    if (
      // !showCookieBanner &&
      window?.ENV.FACEBOOK_PIXEL_ID?.length &&
      process.env.NODE_ENV !== "development" &&
      typeof window?.fbq === "function" &&
      typeof window?.gtag === "function"
    ) {
      window.fbq("consent", "grant")
      window.fbq("init", window.ENV.FACEBOOK_PIXEL_ID)
      window.fbq("track", "PageView")

      window.gtag("consent", "update", {
        ad_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
        analytics_storage: "granted",
      })
    }
  }, [location, showCookieBanner])

  return (
    <html
      lang={langPreference || i18n.resolvedLanguage || "en"}
      dir={i18n.dir()}
    >
      <head>
        <meta charSet="utf-8" />
        <Meta />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <Links />
        <script src="/sw-register.js" defer></script>
      </head>
      <body className={isStudioRoute ? undefined : bodyClassNames}>
        <Toaster closeButton richColors />
        {showCookieBanner && <CookieBanner />}
        {isDraftMode ? (
          <Preview>
            <Outlet />
          </Preview>
        ) : (
          <Outlet />
        )}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${ENV.GTAG_ID}`}
            height="0"
            width="0"
            title="Google Tag Manager"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
          <img
            height="1"
            width="1"
            alt=""
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${ENV.FACEBOOK_PIXEL_ID}&ev=PageView&noscript=1`}
          />
        </noscript>

        <ScrollRestoration />
        {isDraftMode && ENV.SANITY_STUDIO_USE_STEGA === "true" ? (
          <Hydrated>
            <VisualEditing />
          </Hydrated>
        ) : null}
        {/* Add ENV variables on window so they are available client-side */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.ENV = ${JSON.stringify(ENV)}`,
          }}
        />
        <Scripts />
      </body>
    </html>
  )
}

export default withSentry(App)

export function ErrorBoundary() {
  const error = useRouteError()
  captureRemixErrorBoundaryError(error)
  return <ErrorBoundaryPage />
}
