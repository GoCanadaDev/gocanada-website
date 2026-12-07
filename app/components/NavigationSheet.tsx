import { Link, useParams } from "@remix-run/react"
import { Menu } from "lucide-react"

import type { SupportedLanguages } from "~/i18n"
import { useRootLoaderData } from "~/lib/useRootLoaderData"

import { Logo } from "./Logo"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet"

const NavItem = ({ to, title }: { to: string; title: string }) => {
  return (
    <Link
      to={to}

      prefetch="intent"
      className="block select-none space-y-1 rounded-md py-3 text-xl font-bold uppercase leading-none tracking-wide text-stone-700 no-underline outline-none transition-colors  hover:text-brandHover focus:text-brandHover focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:text-brandHover data-[state=open]:text-brandHover  dark:text-stone-300 dark:hover:text-brandHover dark:focus:text-brandHover dark:data-[active]:text-brandHover dark:data-[state=open]:text-brandHover"
    >
      {title}
    </Link>
  )
}

export const NavigationSheet = () => {
  const rootLoaderData = useRootLoaderData()
  const categories = rootLoaderData?.categories || []
  const { lang } = useParams()

  // need to backup to "en" if lang is not there for pages like Links which doesn't have a lang in the url
  const categoryTranslation = (lang || "en") as SupportedLanguages

  return (
    <>
      <Sheet>
        <SheetTrigger>
          <Menu />
        </SheetTrigger>
        <SheetContent className="">
          <SheetHeader>
            <SheetTitle className="text-stone-800 dark:text-stone-300">
              <Logo />
            </SheetTitle>

            <SheetDescription>
              <nav className="my-8 space-y-4">
                {categories.length > 0 &&
                  categories
                    .filter((category) => category.enabled)
                    .map((category) => {
                      return (
                        <div key={category._id}>
                          <NavItem
                            to={`/${categoryTranslation}/categories/${category.slug[categoryTranslation]}`}
                            title={category.title[categoryTranslation]}
                          />
                        </div>
                      )
                    })}

                <NavItem to="/en/about" title="About" />
                <NavItem to="/en/advertising" title="Advertising" />
                <NavItem to="/en/contact" title="Contact" />
              </nav>
            </SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </>
  )
}
