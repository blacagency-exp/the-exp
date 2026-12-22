import { useEffect } from "react"

// While the Tourism section is being built behind the scenes it should not be indexed.
// Flip this to true when the section is linked from the site and ready for search engines.
export const TOURISM_INDEXABLE = false

interface PageMeta {
  title: string
  description?: string
  image?: string
  /** Pages that must never be indexed (admin). Overrides TOURISM_INDEXABLE. */
  private?: boolean
}

function setMeta(attr: "name" | "property", key: string, content: string): () => void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  const created = !el
  const previous = el?.getAttribute("content") ?? null
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
  return () => {
    if (!el) return
    if (created) el.remove()
    else if (previous !== null) el.setAttribute("content", previous)
  }
}

/** Sets the tab title, description, social-sharing tags and robots directive for one page. */
export function usePageMeta({ title, description, image, private: isPrivate }: PageMeta) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title
    const undo: Array<() => void> = []
    if (description) {
      undo.push(setMeta("name", "description", description))
      undo.push(setMeta("property", "og:description", description))
    }
    undo.push(setMeta("property", "og:title", title))
    if (image) undo.push(setMeta("property", "og:image", image))
    if (isPrivate || !TOURISM_INDEXABLE) undo.push(setMeta("name", "robots", "noindex, nofollow"))
    return () => {
      document.title = previousTitle
      undo.forEach((fn) => fn())
    }
  }, [title, description, image, isPrivate])
}
