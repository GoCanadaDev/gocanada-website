import { Link } from "@remix-run/react"
import { Instagram } from "lucide-react"
import { Fragment, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { LogoIcon } from "~/components/LogoIcon"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip"
import type { SupportedLanguages } from "~/i18n"
import { useRootLoaderData } from "~/lib/useRootLoaderData"

import { BrandArrow } from "./BrandArrow"
import { Image } from "./Image"
import { SubscribeForm } from "./SubscribeForm"
import { Typography } from "./Typography"

export function Footer({ hideForm }: { hideForm?: boolean }) {
  const rootLoaderData = useRootLoaderData()
  const partners = rootLoaderData?.partners
  const siteConfig = rootLoaderData?.siteConfig
  const footerLinks = rootLoaderData?.footerLinks
  const {
    i18n: { language },
  } = useTranslation()
  const currentLang = language as SupportedLanguages

  const [year, setYear] = useState<number | null>(null)

  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <div>
      {!hideForm && (
        <div className="container mx-auto flex flex-col items-center justify-between gap-8 border-t-2 border-t-brand bg-almond p-4 py-12 dark:bg-stone-700 md:flex-row lg:px-12">
          <div className="w-full md:w-1/2">
            <h4 className="font-serif text-5xl font-bold ">
              See Canada differently.
            </h4>
            <p>
              The best places, stories and experiences from across the country,
              delivered to your inbox.
            </p>
          </div>
          <div className="w-full md:w-1/2">
            <SubscribeForm pageLocation="footer" />
          </div>
        </div>
      )}
      <footer className="relative overflow-hidden bg-stone-950 transition-colors duration-1000 ease-in-out dark:bg-stone-950">
        <div className="relative z-10">
          {siteConfig?.enablePartners && (
            <div className="container mx-auto flex flex-col items-center justify-center gap-4 p-4 lg:px-12">
              <Typography.H4>Partners</Typography.H4>
              <ul className="flex justify-center gap-8">
                {partners.length > 0 &&
                  partners.map((partner) => (
                    <li key={partner.name}>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <a
                              href={partner.link}
                              target="_blank"
                              rel="noopener"
                            >
                              <Image
                                id={partner.logo.id}
                                width={120}
                                preview={partner.logo.preview}
                                loading="lazy"
                                className="size-24 rounded-full"
                                alt={partner.name}
                              />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent>{partner.name}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          <div className="container mx-auto p-4 md:flex-nowrap lg:px-12">
            <div className="mt-4">
              <LogoIcon />
            </div>
            <div className="grid grid-cols-12 gap-2 border-b pb-4">
              <div className="col-span-12 lg:col-span-4">
                <div className="text-left">
                  <div className="max-w-prose text-left text-stone-400">
                    <Typography.Paragraph className="mb-2 text-pretty text-stone-300">
                      An independent travel media platform sharing real places,
                      meaningful experiences and bigger stories from across the
                      country.
                    </Typography.Paragraph>
                  </div>
                </div>
              </div>

              <nav
                className="col-span-12 grid grid-cols-3 items-center gap-2 text-sm uppercase lg:col-span-8 lg:flex-nowrap xl:grid-cols-6"
                role="menu"
              >
                {footerLinks
                  ?.sort((a, b) =>
                    a.title[currentLang] === "Contact" ? 1 : -1
                  )
                  .map((link, index) => (
                    <Fragment key={link.title[currentLang]}>
                      <Link
                        to={`/${currentLang}${link.route}`}
                        role="menuitem"
                        prefetch="intent"
                        className="flex min-h-10 w-full items-center justify-center text-center font-bold tracking-widest text-stone-300 transition-colors duration-200 hover:text-brandHover"
                      >
                        {link.title[currentLang]}
                      </Link>
                    </Fragment>
                  ))}
                <a
                  href="https://www.instagram.com/canada/"
                  className="flex w-full items-center justify-center text-center font-bold tracking-widest text-stone-300 transition-colors duration-200 hover:text-brandHover"
                  target="_blank"
                  rel="me noopener"
                >
                  <Instagram className="inline" size={24} />
                  <span className="ml-2">@canada</span>
                </a>
              </nav>
            </div>
          </div>
          <div className="container mx-auto p-4 pt-0 text-left text-xs text-stone-400 lg:px-12">
            &copy; {year} Go Canada, a division of Stay &amp; Wander Media Inc.
            All Rights Reserved. All products and listings featured on
            GoCanada.com are independently selected by our editors. However, we
            may receive compensation from retailers and/or from purchases of
            products through these links.
          </div>
        </div>
        <BrandArrow
          fill="white"
          className="absolute left-1/2 top-1/2 z-0 h-full w-auto -translate-x-1/2 -translate-y-1/2 scale-125 opacity-[5%]"
        />
      </footer>
    </div>
  )
}
