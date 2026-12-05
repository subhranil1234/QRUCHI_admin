import type { Restaurant } from "@/types";
import { DEFAULT_CURRENCY } from "@/lib/currency";

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: "rest-abc-cafe",
    slug: "abc-cafe",
    name: "ABC Café",
    tagline: "Café • Bakes • Conversations",
    bengaliSubtitle: "এবিসি ক্যাফে • স্বাদ ও আড্ডা",
    description:
      "A warm neighbourhood kitchen in South Kolkata blending classic Bengali pantry flavours with contemporary café plates, small-batch bakes, and single-estate brews.",
    story:
      "Born out of afternoon adda over roasted coffee and slow-simmered home recipes, ABC Café celebrates ingredients from Bengal — fragrant Gondhoraj lime, kasundi mustard, Nolen Gur, and artisanal bhetki — plated with quiet modern craft. (Fictional demonstration venue for QRUCHI).",
    logoUrl: "/branding/qruchi-logo.jpg",
    bannerImageUrl: "/images/restaurants/mirosh-cafe-hero.jpg",
    address: "42B Hindustan Park Lane, Gariahat, Kolkata 700029 (Demo Address)",
    phone: "+91 33 4000 0199 (Demo)",
    email: "hello@abccafe.example.com",
    openingHours: [
      { day: "Monday – Thursday", hours: "9:00 AM – 10:30 PM" },
      { day: "Friday – Sunday", hours: "8:30 AM – 11:30 PM" },
      { day: "Morning Bakery Counter", hours: "8:30 AM – 12:00 PM" },
    ],
    currency: DEFAULT_CURRENCY,
    taxRateBasisPoints: 500, // 5% mock GST
    taxLabel: "Demo GST (5%)",
    enabledServiceModes: ["dine-in", "takeaway"],
    isOrderingEnabled: true,
    highlights: [
      "Freshly Baked Daily",
      "Locally Sourced Kasundi & Gondhoraj",
      "Free Table Wi-Fi",
      "Vegetarian & Customisable Options",
    ],
  },
  {
    id: "rest-shantiniketan-tea",
    slug: "shantiniketan-tea-house",
    name: "Shantiniketan Tea House",
    tagline: "Heritage Tea • Craft Bakes • Poetry",
    bengaliSubtitle: "শান্তিনিকেতন টি হাউস",
    description:
      "A serene courtyard tea salon serving Darjeeling first-flush infusions and nostalgic Bengal bakery classics. Configured in menu-only browse mode.",
    story:
      "Designed as a quiet reading veranda with curated Darjeeling leaves and traditional sandesh tarts. This demo tenant showcases QRUCHI's menu-only mode where table ordering is disabled.",
    logoUrl: "/branding/qruchi-logo.jpg",
    bannerImageUrl: "/images/restaurants/mirosh-cafe-hero.jpg",
    address: "18 Santiniketan Road, Bolpur 731204 (Demo Address)",
    phone: "+91 34 6300 0102 (Demo)",
    email: "tea@shantiniketanhouse.example.com",
    openingHours: [
      { day: "Tuesday – Sunday", hours: "8:00 AM – 9:00 PM" },
      { day: "Monday", hours: "Closed", isClosed: true },
    ],
    currency: DEFAULT_CURRENCY,
    taxRateBasisPoints: 500,
    taxLabel: "Demo GST (5%)",
    enabledServiceModes: ["dine-in"],
    isOrderingEnabled: false,
    highlights: [
      "Menu-Only Mode Demonstration",
      "Single-Estate Darjeeling Teas",
      "Artisanal Bengali Bakes",
    ],
  },
];
