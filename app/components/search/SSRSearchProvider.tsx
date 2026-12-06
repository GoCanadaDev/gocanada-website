import { history } from "instantsearch.js/cjs/lib/routers/index.js"
import { Search, X } from "lucide-react"
import type { InstantSearchServerState } from "react-instantsearch"
import {
  DynamicWidgets,
  Hits,
  InstantSearch,
  InstantSearchSSRProvider,
  PoweredBy,
  SearchBox,
} from "react-instantsearch"

import { algoliaSearchClient } from "~/algolia"
import {
  FallbackComponent,
  Hit,
  HitsPerPage,
  NoResults,
  NoResultsBoundary,
  SearchPagination,
} from "~/components/search"

type SSRSearchProviderProps = {
  serverState?: InstantSearchServerState
  serverUrl?: string
  themePreference?: "dark" | "light"
}

export const SSRSearchProvider = ({
  serverState,
  serverUrl,
  themePreference,
}: SSRSearchProviderProps) => {
  return (
    <InstantSearchSSRProvider {...serverState}>
      <InstantSearch
        searchClient={algoliaSearchClient}
        indexName="posts"
        future={{
          preserveSharedStateOnUnmount: true,
        }}
        routing={{
          router: history({
            cleanUrlOnDispose: false,
            getLocation() {
              if (typeof window === "undefined") {
                return new URL(serverUrl!) as unknown as Location
              }

              return window.location
            },
          }),
        }}
      >
        <PoweredBy
          className="w-32"
          theme={themePreference === "dark" ? "dark" : "light"}
        />

        <div>
          <DynamicWidgets fallbackComponent={FallbackComponent} />
        </div>
        <div className="mt-4 flex w-full flex-col">
          <SearchBox
            placeholder="Search by location, tag, or keyword..."
            classNames={{
              form: "flex gap-4",
              loadingIcon: "hidden",
              input:
                "w-10/12 sm:text-md block rounded-md border border-stone-300 bg-stone-50 p-4 outline-brand outline-offset-2 text-stone-800 focus:ring-blue-500 dark:border-stone-600 dark:bg-stone-700 dark:text-stone-200 dark:placeholder-stone-400 dark:focus:ring-blue-500",
            }}
            submitIconComponent={() => <Search />}
            resetIconComponent={() => <X />}
          />

          <NoResultsBoundary fallback={<NoResults />}>
            <Hits
              hitComponent={Hit}
              classNames={{
                list: "grid grid-cols-1 gap-4 sm:grid-cols-2 my-8",
                item: "p-2 w-full border-b",
              }}
            />
            <div className="mt-4">
              <HitsPerPage />
            </div>
            <SearchPagination />
          </NoResultsBoundary>
        </div>
      </InstantSearch>
    </InstantSearchSSRProvider>
  )
}
