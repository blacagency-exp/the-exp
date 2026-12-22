import { Link } from "react-router-dom"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { styles } from "../../constants/styles"
import { TOURISM_HERO_IMAGE, type TourPackage } from "../../data/tourism"
import type { TourismRates } from "../../utils/tourismPricing"
import { TripPlanner } from "./TripPlanner"

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#97E12B] px-7 py-3.5 text-base font-semibold text-[#141E03] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
export const outlineLightButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white hover:text-[#141E03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

const ease = [0.16, 1, 0.3, 1] as const

export function TourismHero({ packages, rates }: { packages: TourPackage[]; rates: TourismRates }) {
  const reduce = useReducedMotion()
  return (
    <div className="bg-white">
      <section className="relative isolate overflow-hidden bg-[#141E03] text-white">
        <motion.img
          src={TOURISM_HERO_IMAGE}
          alt="A rocky ridge rising out of green hills on the Plateau under a heavy sky"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_40%] saturate-[1.2]"
          initial={reduce ? false : { scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 9, ease }}
          fetchPriority="high"
        />
        {/* The scrim sits where the words are; the rock on the right keeps its colour. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#141E03]/90 via-[#141E03]/75 to-[#141E03]/55 sm:via-[#141E03]/35 sm:to-[#141E03]/0" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-[#141E03]/80 to-transparent" />

        <div className={`${styles.section.container} flex min-h-[min(44rem,calc(100svh-5rem))] flex-col justify-end pb-32 pt-32 sm:pb-36 lg:pb-40`}>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.15 }}
            className="max-w-4xl"
          >
            <h1 className="text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.035em] sm:text-7xl lg:text-[5.5rem]">
              Plateau Tour Experiences
            </h1>
            <p className="mt-5 text-2xl font-medium text-[#97E12B] sm:text-3xl">Discover. Experience. Share.</p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90">
              Guided tours of Jos and the Plateau highlands, from a single day in the city to a seven-day grand tour.
              Choose your experience and we take care of the adventure.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#packages" className={primaryButton}>
                Explore Tour Packages
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
              <Link to="/tourism/book" className={outlineLightButton}>
                Plan Your Trip
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease, delay: 0.45 }}
        className={`${styles.section.container} relative z-10 pb-16 pt-6 sm:pb-20 lg:-mt-20 lg:pt-0`}
      >
        <TripPlanner packages={packages} rates={rates} />
      </motion.div>
    </div>
  )
}
