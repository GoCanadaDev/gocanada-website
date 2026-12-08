import { purgeCache } from "@netlify/functions"
import {
  type ActionFunction,
  type LoaderFunction,
  redirect,
} from "@remix-run/node"
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook"

import { langPreferenceCookie } from "~/cookies.server"
import { submitPostToIndexNow } from "~/lib/indexNow.server"

export interface WebhookBody {
  _id: string
  _type:
    | "postType"
    | "categoryType"
    | "subCategoryType"
    | "staticPageType"
    | "featuredPostsConfig"
    | "popupPromoConfig"
    | "adConfigType"
    | "authorType"
}

export const action: ActionFunction = async ({ request }) => {
  const secret = process.env.SANITY_WEBHOOK_SECRET
  if (!secret) {
    console.error("SANITY_WEBHOOK_SECRET is not set; rejecting webhook")
    return new Response("Webhook secret not configured", { status: 500 })
  }

  const signature = request.headers.get(SIGNATURE_HEADER_NAME)
  const body = await request.text()

  if (!signature || !(await isValidSignature(body, signature, secret))) {
    return new Response("Invalid signature", { status: 401 })
  }

  const { _type, _id } = JSON.parse(body) as WebhookBody

  if (_type === "postType") {
    await purgeCache({
      tags: ["posts", `posts:id:${_id}`],
    })
    await submitPostToIndexNow(_id)
  } else if (_type === "popupPromoConfig") {
    await purgeCache({
      tags: ["popupPromoConfig"],
    })
  } else if (_type === "adConfigType") {
    await purgeCache({
      tags: ["adConfigType"],
    })
  } else if (_type === "featuredPostsConfig") {
    await purgeCache({
      tags: ["posts", "featuredPostsConfig"],
    })
  } else if (_type === "categoryType") {
    await purgeCache({
      tags: [`category:${_id}`, "categories"],
    })
  } else if (_type === "subCategoryType") {
    await purgeCache({
      tags: [`subCategory:${_id}`],
    })
  } else if (_type === "staticPageType") {
    await purgeCache({
      tags: [`static-pages:${_id}`],
    })
  } else if (_type === "authorType") {
    await purgeCache({
      tags: ["authors", `authors:${_id}`],
    })
  }

  return null
}

export const loader: LoaderFunction = async ({ request }) => {
  const cookieHeader = request.headers.get("Cookie")
  const cookie = (await langPreferenceCookie.parse(cookieHeader)) || {}
  const langPreference = cookie.langPreference === "en" ? "fr" : "en"

  return redirect(`/${langPreference}`, { status: 404 })
}
