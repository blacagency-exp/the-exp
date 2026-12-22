import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion"
import { Marquee } from "../Home/Marquee"

// Minimal shape the rack needs. The page's own Product type satisfies this structurally.
export interface RackProduct {
  id: string
  name: string
  category: string
  price: number
  promoPrice: number | null
  bgColor: string
  textColor: string
  image?: string // model photo
  imageFront?: string // transparent cut-out of the garment ON its hanger (hook at the top edge), front
  imageBack?: string // same, back
  imageSide?: string // same, side profile, cropped at the same scale as imageFront. Shown while resting on the rail.
  sideHookX?: number // where the hook sits across imageSide, 0-1 (default 0.5), so the hooks line up as the piece turns
}

interface JerseyRackProps<P extends RackProduct> {
  products: P[]
  unitPrice: (product: P, quality: string) => number
  onAddToCart: (product: P) => void
  onBuyNow: (product: P) => void
}

const GREEN = "#1A6B2C"
const YELLOW = "#F7D000"
const CONDENSED = "'Barlow Condensed', sans-serif"

const TICKER_PHRASES = [
  "Plateau United FC",
  "The Peace Boys",
  "Official Collection 2026",
  "Tin City Soldiers",
]

function formatNGN(n: number) {
  return `₦${n.toLocaleString()}`
}

const SIDE_ANGLE = -48 // how far a piece is turned away from the viewer while resting on the rail (0 = facing front)
const HANGER_RATIO = 0.52 // hanger svg height / width

// Fallback hanger, only used behind the framed model photo when a product has no hanger cut-out.
function HangerSvg({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 100 52" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true">
      <path d="M50 15 V10.5 C50 10.5 56.5 9.5 56.5 5.2 C56.5 1.8 52 0.9 50 3.8" stroke="#a9a9a3" strokeWidth="2" />
      <path d="M50 16 C38 22 20 31 5 43" stroke="#3d2b21" strokeWidth="5.5" />
      <path d="M50 16 C62 22 80 31 95 43" stroke="#3d2b21" strokeWidth="5.5" />
      <path d="M5 43.5 H95" stroke="#3d2b21" strokeWidth="5.5" />
      <path d="M50 17.5 C39 23 22 31.5 8 42" stroke="#6b4e3a" strokeWidth="1" opacity="0.7" />
      <path d="M50 17.5 C61 23 78 31.5 92 42" stroke="#6b4e3a" strokeWidth="1" opacity="0.7" />
    </svg>
  )
}

// Hangs `children` (the framed model photo) from a drawn hanger placed behind it. Garment cut-outs
// (`imageFront`) already include their own hanger and don't use this.
function Hung({
  children,
  shoulder = 6,
  widthPct = 46,
  className = "",
}: {
  children: React.ReactNode
  shoulder?: number
  widthPct?: number
  className?: string
}) {
  const hangerH = widthPct * HANGER_RATIO // % of width
  const headroom = 1.2
  const pad = Math.max(0, hangerH * 0.85 - shoulder) + headroom
  return (
    <div className={`relative ${className}`}>
      <div style={{ paddingTop: `${pad}%` }} />
      <HangerSvg
        className="absolute left-1/2 top-0 z-0 h-auto"
        style={{ width: `${widthPct}%`, marginTop: `${headroom}%`, transform: "translateX(-50%)" }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}

function PriceTag({
  label,
  active,
  onClick,
  rotate,
}: {
  label: string
  active?: boolean
  onClick?: () => void
  rotate: number
}) {
  const Tag = onClick ? "button" : "div"
  return (
    <div className="flex flex-col items-center" style={{ transform: `rotate(${rotate}deg)`, transformOrigin: "top center" }}>
      <span className="block w-px h-8 bg-[#8a8a84]" />
      <Tag
        {...(onClick ? { onClick, type: "button" as const, "aria-pressed": !!active } : {})}
        className={`px-3 py-2 text-[10px] tracking-widest uppercase font-bold border transition-colors ${
          active ? "text-[#111] border-[#111]" : "text-white border-transparent"
        }`}
        style={{
          backgroundColor: active ? YELLOW : GREEN,
          writingMode: "horizontal-tb",
        }}
      >
        {label}
      </Tag>
    </div>
  )
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [query])
  return matches
}

// Focus-view garment: the front view turns to the side profile while the pointer rests on it (or when "Side" is picked,
// which is the route on touch screens). Same turn as the rack, so the hanger hook stays put as the piece swings round.
function TurningGarment({
  name,
  front,
  side,
  sideHookX = 0.5,
  forceSide,
  direction,
}: {
  name: string
  front: string
  side: string
  sideHookX?: number
  forceSide: boolean
  direction: number
}) {
  const reduceMotion = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const turned = hovered || forceSide
  const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 170, damping: 17 }
  const fade = { duration: reduceMotion ? 0 : 0.2 }

  return (
    <motion.div
      initial={{ rotate: -3 * direction }}
      animate={{ rotate: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 7 }}
      style={{ transformOrigin: "top center" }}
      onPointerEnter={e => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={e => e.pointerType === "mouse" && setHovered(false)}
      className="relative w-full"
    >
      <motion.img
        src={front}
        alt={name}
        draggable={false}
        style={{ transformPerspective: 900, transformOrigin: "50% 0%" }}
        animate={{ rotateY: turned ? 90 : 0, opacity: turned ? 0 : 1 }}
        transition={{ rotateY: spring, opacity: fade }}
        className="block w-full h-auto drop-shadow-[0_24px_18px_rgba(0,0,0,0.3)]"
      />
      <motion.img
        src={side}
        alt=""
        draggable={false}
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          x: `-${sideHookX * 100}%`,
          height: "100%",
          width: "auto",
          maxWidth: "none",
          transformPerspective: 900,
          transformOrigin: `${sideHookX * 100}% 0%`,
          pointerEvents: "none",
        }}
        animate={{ rotateY: turned ? 0 : -90, opacity: turned ? 1 : 0 }}
        transition={{ rotateY: spring, opacity: fade }}
        className="drop-shadow-[0_24px_18px_rgba(0,0,0,0.3)]"
      />
    </motion.div>
  )
}

export function JerseyRack<P extends RackProduct>({ products, unitPrice, onAddToCart, onBuyNow }: JerseyRackProps<P>) {
  const [activeId, setActiveId] = useState<string | null>(null) // piece currently turned to face front
  const pointerType = useRef("mouse")
  const reduceMotion = useReducedMotion()
  const isDesktop = useMediaQuery("(min-width: 768px)")
  const restW = isDesktop ? 132 : 86 // footprint of a piece on the rail
  const fullW = isDesktop ? 210 : 168 // width of a piece when it faces front
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [direction, setDirection] = useState(1)
  const [grade, setGrade] = useState("Fan grade")
  const [view, setView] = useState<"front" | "back" | "side" | "model">("front")

  const focusedIndex = focusedId ? products.findIndex(p => p.id === focusedId) : -1
  const focused = focusedIndex >= 0 ? products[focusedIndex] : null
  const active = products.find(p => p.id === activeId) ?? null

  const open = (id: string) => {
    setGrade("Fan grade")
    setView("front")
    setDirection(1)
    setFocusedId(id)
  }

  const onItemClick = (e: React.MouseEvent<HTMLElement>, id: string) => {
    if (pointerType.current === "touch" && activeId !== id) {
      setActiveId(id)
      e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
      return
    }
    open(id)
  }

  const close = useCallback(() => {
    setFocusedId(null)
    setActiveId(null)
  }, [])

  const step = useCallback(
    (delta: number) => {
      if (focusedIndex < 0 || products.length < 2) return
      const next = (focusedIndex + delta + products.length) % products.length
      setDirection(delta)
      setGrade("Fan grade")
      setView("front")
      setFocusedId(products[next].id)
    },
    [focusedIndex, products],
  )

  // Keyboard controls + body scroll lock while the focus view is open
  useEffect(() => {
    if (!focused) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      else if (e.key === "ArrowLeft") step(-1)
      else if (e.key === "ArrowRight") step(1)
    }
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [focused, close, step])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -80) step(1)
    else if (info.offset.x > 80) step(-1)
  }

  if (products.length === 0) return null

  const isKit = (p: P) => p.category === "kits"

  const viewOptions: { v: "front" | "back" | "side" | "model"; label: string }[] = [{ v: "front", label: "Front" }]
  if (focused?.imageBack) viewOptions.push({ v: "back", label: "Back" })
  if (focused?.imageFront && focused?.imageSide) viewOptions.push({ v: "side", label: "Side" })
  if (focused?.image) viewOptions.push({ v: "model", label: "On model" })

  return (
    <div className="bg-[#F4F4F2]">
      {/* ── Rack ─────────────────────────────────────── */}
      <div
        className="px-4 md:px-8 lg:px-14 pt-10 md:pt-14"
        onPointerLeave={e => e.pointerType === "mouse" && setActiveId(null)}
      >
        <div className="overflow-x-auto md:overflow-visible hide-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pt-2 pb-8">
          <div className="relative flex min-w-max md:min-w-0 md:w-full justify-start md:justify-center gap-1 px-[52px] md:px-0 pt-[2px]">
            {/* rail */}
            <div
              className="absolute left-0 right-0 top-[3px] h-[4px] rounded-full bg-gradient-to-b from-[#dcdcd7] via-[#8a8a84] to-[#c9c9c4] shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
              aria-hidden="true"
            />

            {products.map((product, i) => {
              const isActive = product.id === activeId
              const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 170, damping: 17 }
              return (
                // Each piece keeps a fixed footprint on the rail; the front-facing view overlaps its neighbours,
                // so hovering never reflows the rail (no flicker).
                <motion.div
                  key={product.id}
                  className="relative shrink-0"
                  style={{ width: restW, zIndex: isActive ? 30 : 1 }}
                  initial={reduceMotion ? false : { y: -30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 120, damping: 10, delay: reduceMotion ? 0 : i * 0.07 }}
                >
                  {/* idle sway on the rail */}
                  <motion.div
                    style={{ transformOrigin: "50% 0%" }}
                    animate={reduceMotion || isActive ? { rotate: 0 } : { rotate: [0, 0.9, 0, -0.9, 0] }}
                    transition={
                      reduceMotion || isActive
                        ? { duration: 0.3 }
                        : { duration: 5 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }
                    }
                  >
                    <button
                      type="button"
                      aria-label={`View ${product.name}`}
                      onPointerDown={e => { pointerType.current = e.pointerType }}
                      onKeyDown={() => { pointerType.current = "key" }}
                      onPointerEnter={e => e.pointerType === "mouse" && setActiveId(product.id)}
                      onFocus={e => e.currentTarget.matches(":focus-visible") && setActiveId(product.id)}
                      onClick={e => onItemClick(e, product.id)}
                      className="block w-full text-left focus:outline-none cursor-pointer"
                    >
                      {/* turns from side profile to front */}
                      <motion.div
                        style={{
                          position: "relative",
                          left: "50%",
                          x: "-50%",
                          width: fullW,
                          transformPerspective: 900,
                          transformOrigin: "50% 0%",
                        }}
                        animate={{
                          rotateY: isActive || product.imageSide ? 0 : SIDE_ANGLE,
                          scale: isActive ? 1.04 : 1,
                          y: isActive ? -6 : 0,
                          filter: isActive ? "brightness(1)" : "brightness(0.9)",
                        }}
                        transition={spring}
                      >
                        {product.imageFront && product.imageSide ? (
                          // real side-profile photo: side view at rest, swings round to the front view on hover
                          <div className="relative w-full">
                            <motion.img
                              src={product.imageFront}
                              alt={product.name}
                              loading="lazy"
                              draggable={false}
                              style={{ transformPerspective: 900, transformOrigin: "50% 0%" }}
                              animate={{ rotateY: isActive ? 0 : 90, opacity: isActive ? 1 : 0 }}
                              transition={{ rotateY: spring, opacity: { duration: reduceMotion ? 0 : 0.2 } }}
                              className="block w-full h-auto drop-shadow-[0_16px_12px_rgba(0,0,0,0.28)]"
                            />
                            <motion.img
                              src={product.imageSide}
                              alt=""
                              loading="lazy"
                              draggable={false}
                              style={{
                                position: "absolute",
                                top: 0,
                                left: "50%",
                                x: `-${(product.sideHookX ?? 0.5) * 100}%`,
                                height: "100%",
                                width: "auto",
                                maxWidth: "none",
                                transformPerspective: 900,
                                transformOrigin: `${(product.sideHookX ?? 0.5) * 100}% 0%`,
                              }}
                              animate={{ rotateY: isActive ? -90 : 0, opacity: isActive ? 0 : 1 }}
                              transition={{ rotateY: spring, opacity: { duration: reduceMotion ? 0 : 0.2 } }}
                              className="drop-shadow-[0_16px_12px_rgba(0,0,0,0.28)]"
                            />
                          </div>
                        ) : product.imageFront ? (
                          <img
                            src={product.imageFront}
                            alt={product.name}
                            loading="lazy"
                            draggable={false}
                            className="block w-full h-auto drop-shadow-[0_16px_12px_rgba(0,0,0,0.28)]"
                          />
                        ) : (
                          <Hung shoulder={3}>
                            <span
                              className="relative block w-full overflow-hidden shadow-[0_18px_28px_-14px_rgba(0,0,0,0.4)]"
                              style={{ aspectRatio: "3/4", backgroundColor: product.bgColor }}
                            >
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  loading="lazy"
                                  draggable={false}
                                  className="absolute inset-0 w-full h-full object-cover object-top"
                                />
                              ) : (
                                <span className="absolute inset-0 flex items-center justify-center">
                                  <svg width="70%" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                                    <path
                                      d="M20 12 L10 28 L22 30 L22 68 L58 68 L58 30 L70 28 L60 12 L50 18 C50 18 46 22 40 22 C34 22 30 18 30 18 Z"
                                      fill={product.textColor}
                                      opacity="0.7"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                              )}
                            </span>
                          </Hung>
                        )}
                      </motion.div>
                    </button>
                  </motion.div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* caption + CTA */}
        <div className="flex flex-col items-center pt-2 pb-8 md:pb-10 min-h-[150px]">
          {active ? (
            <>
              <p
                className="text-[22px] font-black uppercase tracking-tight text-[#111]"
                style={{ fontFamily: CONDENSED }}
              >
                {active.name}
              </p>
              <p className="text-xs text-gray-500 mt-1 tracking-widest uppercase">
                {isKit(active) ? "From " : ""}
                {formatNGN(unitPrice(active, "Fan grade"))}
              </p>
              <button
                type="button"
                onClick={() => open(active.id)}
                className="mt-5 border border-[#111] rounded-full px-6 py-2 text-[10px] tracking-widest uppercase text-[#111] hover:bg-[#111] hover:text-white transition-colors"
              >
                See availability
              </button>
            </>
          ) : (
            <p className="mt-4 text-[10px] tracking-widest uppercase text-gray-400">
              {isDesktop ? "Hover a piece to turn it · Click to open" : "Tap a piece to turn it · Tap again to open"}
            </p>
          )}
        </div>
      </div>

      {/* ── Ticker ───────────────────────────────────── */}
      <div style={{ backgroundColor: GREEN }} className="py-2.5 overflow-hidden" aria-hidden="true">
        <Marquee>
          {[0, 1, 2].flatMap(r =>
            TICKER_PHRASES.map(phrase => (
              <span
                key={`${r}-${phrase}`}
                className="px-5 text-[11px] font-bold uppercase tracking-[0.25em] whitespace-nowrap"
                style={{ color: YELLOW }}
              >
                {phrase} <span className="px-3 text-white/60">·</span>
              </span>
            )),
          )}
        </Marquee>
      </div>

      {/* ── Focus view ───────────────────────────────── */}
      <AnimatePresence>
        {focused && (
          <motion.div
            key="focus"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[39] bg-[#F4F4F2] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label={focused.name}
          >
            <div className="min-h-full flex flex-col items-center px-4 pt-20 md:pt-24 pb-6 md:pb-10">
              <div className="w-full max-w-5xl flex items-center justify-between">
                <p className="text-[10px] tracking-widest uppercase text-gray-400">
                  {focusedIndex + 1} / {products.length}
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="text-[10px] tracking-widest uppercase text-[#111] hover:opacity-60 transition-opacity"
                >
                  Close ✕
                </button>
              </div>

              <div className="relative flex-1 w-full max-w-5xl flex items-center justify-center gap-2 md:gap-8 py-6">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous product"
                  className="shrink-0 w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-[#111] hover:bg-[#111] hover:text-white hover:border-[#111] transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M15 18l-6-6 6-6" /></svg>
                </button>

                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={focused.id}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -60 }}
                    transition={{ duration: 0.22 }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.35}
                    onDragEnd={onDragEnd}
                    className="flex flex-col items-center touch-pan-y"
                  >
                    <div className="relative flex items-start justify-center">
                      <div className="w-[min(64vw,400px,33vh)]">
                        {focused.imageFront && focused.imageSide && (view === "front" || view === "side") ? (
                          <TurningGarment
                            key={focused.id}
                            name={focused.name}
                            front={focused.imageFront}
                            side={focused.imageSide}
                            sideHookX={focused.sideHookX}
                            forceSide={view === "side"}
                            direction={direction}
                          />
                        ) : focused.imageFront && view !== "model" ? (
                          <motion.img
                            key={view}
                            src={view === "back" && focused.imageBack ? focused.imageBack : focused.imageFront}
                            alt={focused.name}
                            draggable={false}
                            initial={{ rotate: -3 * direction }}
                            animate={{ rotate: 0 }}
                            transition={{ type: "spring", stiffness: 120, damping: 7 }}
                            style={{ transformOrigin: "top center" }}
                            className="block w-full h-auto drop-shadow-[0_24px_18px_rgba(0,0,0,0.3)]"
                          />
                        ) : (
                          <Hung>
                          <motion.div
                            initial={{ rotate: -3 * direction }}
                            animate={{ rotate: 0 }}
                            transition={{ type: "spring", stiffness: 120, damping: 7 }}
                            style={{
                              transformOrigin: "top center",
                              aspectRatio: "3/4",
                              backgroundColor: focused.bgColor,
                            }}
                            className="w-full relative overflow-hidden shadow-[0_28px_40px_-18px_rgba(0,0,0,0.45)]"
                          >
                            {focused.image && (
                              <img
                                src={focused.image}
                                alt={focused.name}
                                draggable={false}
                                className="absolute inset-0 w-full h-full object-cover object-top"
                              />
                            )}
                          </motion.div>
                          </Hung>
                        )}
                      </div>

                      {/* hanging tags */}
                      <div className="hidden md:flex absolute left-full top-2 ml-4 gap-2">
                        {isKit(focused) ? (
                          <>
                            <PriceTag
                              label={`Fan ${formatNGN(unitPrice(focused, "Fan grade"))}`}
                              active={grade === "Fan grade"}
                              onClick={() => setGrade("Fan grade")}
                              rotate={-4}
                            />
                            <PriceTag
                              label={`Player ${formatNGN(unitPrice(focused, "Player grade"))}`}
                              active={grade === "Player grade"}
                              onClick={() => setGrade("Player grade")}
                              rotate={3}
                            />
                          </>
                        ) : (
                          <PriceTag label={formatNGN(unitPrice(focused, grade))} active rotate={-3} />
                        )}
                      </div>
                    </div>

                    <h3
                      className="mt-8 text-[clamp(26px,5vw,44px)] font-black uppercase tracking-tight text-[#111] text-center leading-none"
                      style={{ fontFamily: CONDENSED }}
                    >
                      {focused.name}
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      {isKit(focused) ? `${grade} · ` : ""}
                      {focused.promoPrice && !isKit(focused) && (
                        <span className="line-through mr-2">{formatNGN(focused.price)}</span>
                      )}
                      <span className="text-[#111]">{formatNGN(unitPrice(focused, grade))}</span>
                    </p>

                    {focused.imageFront && (
                      <div className="mt-4 flex gap-4">
                        {viewOptions.map(({ v, label }) => (
                          <button
                            key={v}
                            type="button"
                            aria-pressed={view === v}
                            onClick={() => setView(v)}
                            className={`pb-1 text-[10px] tracking-widest uppercase transition-colors ${
                              view === v ? "text-[#111] border-b border-[#111]" : "text-gray-400 hover:text-gray-600"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}

                    {isKit(focused) && (
                      <div className="md:hidden mt-4 flex gap-2">
                        {(["Fan grade", "Player grade"] as const).map(g => (
                          <button
                            key={g}
                            type="button"
                            aria-pressed={grade === g}
                            onClick={() => setGrade(g)}
                            className={`px-3 py-1.5 text-[10px] tracking-widest uppercase font-bold border transition-colors ${
                              grade === g ? "bg-[#F7D000] border-[#111] text-[#111]" : "bg-[#1A6B2C] border-transparent text-white"
                            }`}
                          >
                            {g === "Fan grade" ? "Fan" : "Player"} {formatNGN(unitPrice(focused, g))}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => onAddToCart(focused)}
                        className="px-8 py-3 text-[11px] tracking-widest uppercase text-white transition-colors hover:brightness-90"
                        style={{ backgroundColor: GREEN }}
                      >
                        See availability
                      </button>
                      <button
                        type="button"
                        onClick={() => onBuyNow(focused)}
                        className="px-8 py-3 text-[11px] tracking-widest uppercase border border-[#111] text-[#111] hover:bg-[#111] hover:text-white transition-colors"
                      >
                        Buy now
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next product"
                  className="shrink-0 w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-[#111] hover:bg-[#111] hover:text-white hover:border-[#111] transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
