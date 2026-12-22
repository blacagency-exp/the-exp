import { BaseLayout } from "../Components/layout/BaseLayout"
import { TourismHero } from "../Components/Tourism/TourismHero"
import { PackageGrid } from "../Components/Tourism/PackageGrid"
import {
  AddOnsSection,
  ClosingCta,
  DestinationsSection,
  FaqSection,
  IncludedSection,
  IntroSection,
} from "../Components/Tourism/LandingSections"
import { useTourismContent } from "../hooks/useTourismContent"
import { usePageMeta } from "../hooks/usePageMeta"
import { TOURISM_HERO_IMAGE } from "../data/tourism"

export function TourismPage() {
  const { packages, settings } = useTourismContent()
  usePageMeta({
    title: "Plateau Tour Experiences | Experience Plateau",
    description:
      "Guided tours of Jos and Plateau State, from a one-day city experience to a seven-day grand tour. Choose your experience and we take care of the adventure.",
    image: TOURISM_HERO_IMAGE,
  })

  return (
    <BaseLayout>
      <div className="selection:bg-[#97E12B] selection:text-[#141E03]">
        <TourismHero packages={packages} rates={settings.rates} />
        <IntroSection />
        <PackageGrid packages={packages} rates={settings.rates} />
        <IncludedSection inclusions={settings.inclusions} exclusions={settings.exclusions} />
        <DestinationsSection />
        <AddOnsSection addOns={settings.addOns} />
        <FaqSection faqs={settings.faqs} />
        <ClosingCta />
      </div>
    </BaseLayout>
  )
}
