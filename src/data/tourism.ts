// Built-in Tourism & Travel content, taken from the Experience Plateau brochure and PRD.
//
// These are the defaults. The team edits the same things in Sanity (`tourPackage` documents and the
// `tourismSettings` document); anything they publish there overrides the matching default
// (see hooks/useTourismContent.ts). Keep the slugs and day counts in step with exp-server2/tourism/catalog.js.

import culturalDance from "../assets/tourism/culture-dance.jpg"
import riyomRock from "../assets/tourism/riyom-rock.jpg"
import waterfall from "../assets/tourism/waterfall.jpg"
import lakeBoat from "../assets/tourism/lake-boat.jpg"
import waseRock from "../assets/tourism/wase-rock.jpg"
import wildlifePark from "../assets/tourism/wildlife-park.jpg"
import shereHills from "../assets/tourism/hero-rock.jpg"
import polo from "../assets/tourism/polo.jpg"
import culturalFlute from "../assets/tourism/culture-flute.jpg"
import { DEFAULT_RATES, type TourismRates } from "../utils/tourismPricing"

export interface ItineraryDay {
  title: string
  items: string[]
}

export interface TourPackage {
  slug: string
  title: string
  days: number
  tagline: string
  intro: string
  image: string
  imageAlt: string
  highlights: string[]
  itinerary: ItineraryDay[]
  inclusions?: string[]
  notices?: string[]
  seoTitle?: string
  seoDescription?: string
}

export interface AddOn {
  key: string
  label: string
  description: string
}

export interface Faq {
  question: string
  answer: string
}

export interface Destination {
  name: string
  description: string
  image?: string
  imageAlt?: string
}

export interface TourismSettings {
  rates: TourismRates
  inclusions: string[]
  exclusions: string[]
  notices: string[]
  addOns: AddOn[]
  faqs: Faq[]
}

export const TOURISM_HERO_IMAGE = shereHills
export const TOURISM_CULTURE_IMAGE = culturalFlute
export const TOURISM_POLO_IMAGE = polo

export const DEFAULT_PACKAGES: TourPackage[] = [
  {
    slug: "one-day-jos-experience",
    title: "One-Day Jos Experience",
    days: 1,
    tagline: "Discover the city, culture and lifestyle of Jos.",
    intro: "Explore the highlights of Jos through a guided city experience.",
    image: culturalDance,
    imageAlt: "Dancers in colourful traditional dress performing at a Plateau cultural event",
    highlights: ["Jos Museum and Zoo", "Terminus and local cultural markets", "Rayfield", "Shere Hills viewpoint"],
    itinerary: [
      {
        title: "What to expect",
        items: [
          "Guided tour of Jos Museum and Zoo",
          "Visit to Terminus and local cultural markets",
          "Rayfield leisure experience",
          "Shere Hills viewpoint experience",
          "Curated local lunch",
          "Cultural storytelling and local interactions",
          "Guided photography and memorable photo stops",
          "Professional tour coordination",
          "Air-conditioned transportation",
          "Bottled drinking water",
        ],
      },
    ],
  },
  {
    slug: "two-day-plateau-adventure",
    title: "Two-Day Plateau Adventure",
    days: 2,
    tagline: "Experience the city's heritage and the beauty of its highlands.",
    intro:
      "A two-day adventure combining Jos city life, cultural discovery and Plateau's remarkable natural landscapes.",
    image: riyomRock,
    imageAlt: "Giant boulders balanced on one another at Riyom Rock",
    highlights: ["Jos Museum and Zoo", "Terminus market", "Shere Hills", "Riyom Rock"],
    itinerary: [
      {
        title: "Day 1 – Jos City and Culture",
        items: [
          "Guided Jos city tour",
          "Jos Museum and Zoo",
          "Cultural heritage experience",
          "Terminus market and local craft shopping",
          "Rayfield leisure stop",
          "Curated local food experience",
        ],
      },
      {
        title: "Day 2 – Highlands and Adventure",
        items: [
          "Shere Hills exploration",
          "Riyom Rock experience",
          "Highland sightseeing and photography",
          "Nature exploration",
          "Curated local lunch",
          "Scenic leisure stops",
        ],
      },
    ],
  },
  {
    slug: "three-day-plateau-discovery",
    title: "Three-Day Plateau Discovery",
    days: 3,
    tagline: "Three days of nature, culture, food and unforgettable experiences.",
    intro:
      "Our recommended short-break experience for visitors who want to discover more of Plateau without rushing.",
    image: waterfall,
    imageAlt: "Water tumbling over a weir between green banks on the Plateau",
    highlights: ["Shere Hills", "Riyom Rock", "Kurra Falls", "Cultural village experience"],
    itinerary: [
      {
        title: "Day 1 – Jos City and Culture",
        items: [
          "Jos Museum and Zoo",
          "Cultural heritage experience",
          "Terminus market and local shopping",
          "Plateau food experience",
          "Rayfield leisure experience",
          "Evening city exploration",
        ],
      },
      {
        title: "Day 2 – Highlands and Waterfalls",
        items: [
          "Shere Hills adventure",
          "Riyom Rock experience",
          "Kurra Falls exploration",
          "Nature walks",
          "Curated picnic and lunch",
          "Scenic photography",
        ],
      },
      {
        title: "Day 3 – Culture and Community",
        items: [
          "Cultural village/community experience",
          "Traditional crafts and heritage discovery",
          "Local food experience",
          "Community interaction and storytelling",
          "Local shopping",
          "Leisure lunch and final city exploration",
        ],
      },
    ],
  },
  {
    slug: "five-day-plateau-explorer",
    title: "Five-Day Plateau Explorer",
    days: 5,
    tagline: "Go beyond the city and experience the many sides of Plateau.",
    intro: "A deeper exploration of Plateau's landscapes, communities, traditions and lifestyle.",
    image: lakeBoat,
    imageAlt: "A boat full of visitors cruising across turquoise water",
    highlights: ["Shere Hills", "Riyom Rock", "Kurra Falls", "Optional Mazah Waterfalls", "Cultural village"],
    itinerary: [
      {
        title: "Day 1 – Arrival and Jos",
        items: [
          "Arrival pickup and tour orientation",
          "Jos city exploration",
          "Jos Museum and Zoo",
          "Welcome dining experience",
        ],
      },
      {
        title: "Day 2 – Highlands and Adventure",
        items: [
          "Shere Hills exploration",
          "Riyom Rock",
          "Highland sightseeing",
          "Nature adventure",
          "Curated picnic and sunset photography",
        ],
      },
      {
        title: "Day 3 – Waterfalls and Nature",
        items: [
          "Kurra Falls experience",
          "Optional Mazah Waterfalls excursion",
          "Nature walks and exploration",
          "Picnic experience",
          "Scenic photography",
        ],
      },
      {
        title: "Day 4 – Culture and Community",
        items: [
          "Cultural village experience",
          "Traditional crafts discovery",
          "Local food experience",
          "Community interaction",
          "Heritage storytelling",
          "Curated cultural dining",
        ],
      },
      {
        title: "Day 5 – Leisure and Discovery",
        items: [
          "Leisure morning",
          "Local shopping and souvenirs",
          "Final food experience",
          "Last-minute sightseeing",
          "Departure coordination",
        ],
      },
    ],
  },
  {
    slug: "seven-day-plateau-grand-tour",
    title: "Seven-Day Plateau Grand Tour",
    days: 7,
    tagline: "The complete Plateau experience.",
    intro:
      "A comprehensive seven-day journey through Plateau's natural attractions, cultural heritage, food, adventure and leisure experiences.",
    image: waseRock,
    imageAlt: "Wase Rock rising steeply above the surrounding plain",
    highlights: ["Shere Hills", "Riyom Rock", "Kurra Falls", "Wase Rock", "Wellness and polo"],
    notices: ["Wase Rock is a dedicated excursion and must be confirmed during itinerary planning."],
    itinerary: [
      {
        title: "Day 1 – Arrival and Jos",
        items: [
          "Arrival pickup and welcome experience",
          "Jos city orientation",
          "Jos Museum and Zoo",
          "Welcome dinner",
        ],
      },
      {
        title: "Day 2 – Jos Highlands",
        items: [
          "Shere Hills exploration",
          "Hiking and scenic viewpoints",
          "Riyom Rock",
          "Curated picnic",
          "Sunset photography",
        ],
      },
      {
        title: "Day 3 – Waterfalls and Nature",
        items: [
          "Kurra Falls experience",
          "Additional waterfall excursion, subject to access",
          "Nature walks",
          "Picnic and relaxation",
          "Scenic photography",
        ],
      },
      {
        title: "Day 4 – Culture and Heritage",
        items: [
          "Cultural village experience",
          "Traditional crafts",
          "Local cuisine discovery",
          "Community interaction",
          "Heritage storytelling",
          "Cultural performance and dining",
        ],
      },
      {
        title: "Day 5 – Beyond Jos Adventure",
        items: [
          "Dedicated excursion to Wase Rock",
          "Scenic road-trip experience",
          "Local food and community discovery",
          "Photography stops",
          "Return journey or planned overnight arrangement",
        ],
      },
      {
        title: "Day 6 – Leisure and Premium Experiences",
        items: [
          "Leisure and relaxation",
          "Wellness or spa experience",
          "Horse riding/polo, subject to availability",
          "Shopping and food discovery",
          "Curated sunset dining",
        ],
      },
      {
        title: "Day 7 – Farewell Plateau",
        items: [
          "Leisure breakfast",
          "Souvenir shopping",
          "Final photographs",
          "Farewell dining experience",
          "Departure transfer",
        ],
      },
    ],
  },
]

export const DEFAULT_INCLUSIONS = [
  "Guided tours and professional tour coordination",
  "Transportation between scheduled attractions",
  "Access to listed attractions and experiences, subject to availability",
  "Curated local food experiences and scheduled meals",
  "Nature, cultural and community experiences",
  "Tour photography and designated photo stops",
  "Bottled drinking water",
  "Itinerary planning and guest support",
]

export const DEFAULT_EXCLUSIONS = [
  "Hotel accommodation (arranged separately, we can help)",
  "Optional experiences and add-ons, which are quoted separately",
]

export const DEFAULT_NOTICES = [
  "All experience prices are charged per person.",
  "Solo bookings start at ₦120,000 per day. Group bookings of two or more start at ₦100,000 per person, per day.",
  "Hotel accommodation is not included in the experience package price.",
  "Activities are subject to weather, access, safety and operator availability.",
  "Wase Rock is a dedicated excursion and must be confirmed during itinerary planning.",
  "Custom itineraries and special requests can be arranged.",
  "Final itineraries and quotations are confirmed before payment.",
]

export const DEFAULT_ADD_ONS: AddOn[] = [
  { key: "photography", label: "Professional photography session", description: "A photographer joins you for the day or for a chosen stop." },
  { key: "private-suv", label: "Private SUV transportation", description: "Your own vehicle for the group, instead of shared transport." },
  { key: "premium-picnic", label: "Premium picnic experience", description: "A styled picnic at a scenic spot on your route." },
  { key: "spa-wellness", label: "Spa and wellness session", description: "Time to unwind with a spa or wellness treatment." },
  { key: "horse-riding-polo", label: "Horse riding and polo experience", description: "Subject to availability." },
  { key: "private-cultural-dinner", label: "Private cultural dinner", description: "A dinner with local food and culture, just for your group." },
  { key: "extended-waterfall", label: "Extended waterfall excursion", description: "More time at the falls, or an extra waterfall, subject to access." },
  { key: "additional-nights", label: "Additional nights and customised sightseeing", description: "Stay longer and shape the extra days with us." },
  { key: "airport-transfers", label: "Airport and terminal transfers", description: "Pickup and drop-off at the airport or transport terminal." },
]

export const DEFAULT_FAQS: Faq[] = [
  {
    question: "Is my booking confirmed when I send the form?",
    answer:
      "No. Sending the form creates a booking request. Our team reviews availability, sends your final itinerary and quotation, and your booking is only confirmed once the arrangements and payment have been finalised. You pay nothing when you submit the request.",
  },
  {
    question: "How is the price worked out?",
    answer:
      "Packages are priced per person, per day. A solo traveller pays ₦120,000 a day. When two or more people travel together, each pays ₦100,000 a day. The estimate on the site covers the experience package only; your final quotation can vary with your activities, group size and any special arrangements.",
  },
  {
    question: "Is accommodation included?",
    answer:
      "No. Accommodation is arranged separately so you can choose the hotel, room type and comfort level you want. Tick the accommodation option on the booking form and we will help with recommendations, reservations and coordination, based on availability and budget.",
  },
  {
    question: "What does the package include?",
    answer:
      "Guided tours and coordination, transport between scheduled attractions, access to the listed attractions (subject to availability), curated local food and scheduled meals, tour photography and photo stops, bottled water, and itinerary planning and guest support.",
  },
  {
    question: "Can I change the itinerary or add extras?",
    answer:
      "Yes. Custom itineraries and special requests can be arranged, and you can add optional experiences such as photography, private SUV transport, spa sessions or polo. Add-ons are quoted separately.",
  },
  {
    question: "What if the weather or access affects an activity?",
    answer:
      "Activities depend on weather, access, safety and operator availability. If something cannot go ahead, we will talk to you about an alternative. Wase Rock is a dedicated excursion and is confirmed during itinerary planning.",
  },
]

export const DEFAULT_DESTINATIONS: Destination[] = [
  {
    name: "Shere Hills",
    description:
      "A top hiking and rock-climbing destination with panoramic views over Jos.",
    image: shereHills,
    imageAlt: "Green hillside topped by a rocky ridge at Shere Hills",
  },
  {
    name: "Riyom Rock",
    description:
      "A stunning rock formation with giant boulders stacked in perfect balance, a great spot for sightseeing and photography.",
    image: riyomRock,
    imageAlt: "Giant boulders balanced on one another at Riyom Rock",
  },
  {
    name: "Wase Rock",
    description:
      "A towering inselberg and rare bird sanctuary that draws nature lovers and birdwatchers. Visited as a dedicated excursion.",
    image: waseRock,
    imageAlt: "Wase Rock rising steeply above the surrounding plain",
  },
  {
    name: "Jos Museum and Zoo",
    description: "Heritage, culture and wildlife in the heart of Jos.",
    image: wildlifePark,
    imageAlt: "The entrance gate of the Jos Wildlife Park",
  },
  {
    name: "Kurra Falls",
    description: "Waterfalls and nature walks, with room for a picnic by the water.",
    image: waterfall,
    imageAlt: "Water tumbling over a weir between green banks on the Plateau",
  },
  {
    name: "Rayfield",
    description: "A relaxed leisure stop in Jos, built into the city tours.",
  },
]

export const DEFAULT_SETTINGS: TourismSettings = {
  rates: DEFAULT_RATES,
  inclusions: DEFAULT_INCLUSIONS,
  exclusions: DEFAULT_EXCLUSIONS,
  notices: DEFAULT_NOTICES,
  addOns: DEFAULT_ADD_ONS,
  faqs: DEFAULT_FAQS,
}

export const ACCOMMODATION_CATEGORIES = [
  { value: "budget", label: "Budget" },
  { value: "mid-range", label: "Mid-range" },
  { value: "premium", label: "Premium" },
  { value: "luxury", label: "Luxury" },
]

export const BOOKING_STATUSES: Record<string, string> = {
  new_request: "New Request",
  under_review: "Under Review",
  awaiting_customer_response: "Awaiting Customer Response",
  quotation_sent: "Quotation Sent",
  awaiting_payment: "Awaiting Payment",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
}

export const SUCCESS_MESSAGE =
  "Your booking request has been received. Our team will review your selections and contact you with your final itinerary and quotation. Your booking will only be confirmed after the arrangements and payment have been finalised."
