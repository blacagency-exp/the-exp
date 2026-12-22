import { useId, useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

export interface AccordionItem {
  id: string
  title: ReactNode
  content: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  /** ids that start open */
  defaultOpen?: string[]
  tone?: "light" | "dark"
}

/** Buttons controlling panels, so it works with a keyboard and screen readers. Panels hold plain text only (no links), so collapsed content has nothing focusable. Height animates with grid rows. */
export function Accordion({ items, defaultOpen = [], tone = "light" }: AccordionProps) {
  const [open, setOpen] = useState<Set<string>>(new Set(defaultOpen))
  const base = useId()
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const dark = tone === "dark"
  return (
    <div className={`divide-y ${dark ? "divide-white/15 border-y border-white/15" : "divide-[#141E03]/15 border-y border-[#141E03]/15"}`}>
      {items.map((item) => {
        const isOpen = open.has(item.id)
        const panelId = `${base}-${item.id}-panel`
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className={`flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00] ${
                  dark ? "text-white hover:text-[#97E12B]" : "text-[#141E03] hover:text-[#3F6600]"
                }`}
              >
                <span>{item.title}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className={`pb-6 ${dark ? "text-white/85" : "text-[#1B2E02]/85"}`}>
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
