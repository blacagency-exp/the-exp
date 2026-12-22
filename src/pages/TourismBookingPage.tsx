import { useSearchParams } from "react-router-dom"
import { BaseLayout } from "../Components/layout/BaseLayout"
import { BookingRequestForm } from "../Components/Tourism/BookingRequestForm"
import { useTourismContent } from "../hooks/useTourismContent"
import { usePageMeta } from "../hooks/usePageMeta"
import { styles } from "../constants/styles"

export function TourismBookingPage() {
  const [params] = useSearchParams()
  const { packages, settings } = useTourismContent()
  usePageMeta({
    title: "Request a booking | Experience Plateau",
    description: "Choose a Plateau tour experience, pick your dates and send a booking request. No payment until you have your final itinerary and quotation.",
  })

  const adults = Number.parseInt(params.get("adults") || "", 10)

  return (
    <BaseLayout>
      <section className="bg-[#F5FFEB] pb-6 pt-12 sm:pt-16">
        <div className={styles.section.container}>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-tight text-[#141E03] sm:text-6xl">Request your booking</h1>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-[#1B2E02]/85">
            Tell us what you would like to do and when. Our team checks the arrangements and sends you a final itinerary
            and quotation. Your booking is only confirmed once that is agreed and payment is made.
          </p>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className={styles.section.container}>
          <BookingRequestForm
            packages={packages}
            rates={settings.rates}
            addOns={settings.addOns}
            notices={settings.notices}
            initialPackage={params.get("package") || undefined}
            initialAdults={Number.isFinite(adults) ? adults : undefined}
          />
        </div>
      </section>
    </BaseLayout>
  )
}
