/**
 * Data for the Luxury Marketing Statistics pillar page (/luxury-marketing-statistics).
 *
 * Everything the page shows lives here so numbers can be updated without
 * touching layout. Each stat is one self-contained line.
 *
 * Rules:
 *  - Third-party stats come only from original sources, each with a name,
 *    a date, and a link. If a number cannot be traced to its origin, it is
 *    left out.
 *  - Proprietary stats are never invented. They sit here as empty templated
 *    slots (value left blank) until real aggregated, anonymized numbers are
 *    supplied. The page does not render a proprietary stat until it has a
 *    value. No client is ever named.
 */

export interface Stat {
  /** The statistic as a self-contained line, written to follow `value`. */
  stat: string;
  /** The headline figure, e.g. "85%", "1.44 trillion euros", "1,093". Blank = not published yet. */
  value: string;
  sourceName: string;
  sourceUrl: string;
  /** Source year or publication date. */
  sourceDate: string;
  proprietary: boolean;
}

export interface StatSection {
  /** Anchor id, also the long-tail search target. */
  id: string;
  h2: string;
  stats: Stat[];
  /** One plain link to the matching Surroundings Group page. */
  cta: { label: string; href: string };
}

export const LUXURY_STATS_META = {
  title: "Luxury Marketing Statistics 2026: Yachts, Private Aviation, Real Estate, and More",
  description:
    "Current luxury marketing statistics for 2026 across yachts, private aviation, real estate, automotive, and affluent consumers, with sources.",
  /** Shown on the page and used in schema. Update when stats change. */
  lastUpdated: "2026-11-11",
};

/**
 * Our own benchmark. Empty templated slots only. Fill `value` and finish the
 * `stat` wording when the aggregated, anonymized numbers are ready, then the
 * page will render them. Keep every finding client-anonymous.
 */
export const keyFindings: Stat[] = [
  {
    stat: "The 2026 Surroundings Group Luxury Marketing Benchmark found that [finding], based on [N] campaigns.",
    value: "",
    sourceName: "Surroundings Group Luxury Marketing Benchmark",
    sourceUrl: "https://surroundingsgroup.com/luxury-marketing-statistics",
    sourceDate: "2026",
    proprietary: true,
  },
  {
    stat: "The 2026 Surroundings Group Luxury Marketing Benchmark found that [finding], based on [N] campaigns.",
    value: "",
    sourceName: "Surroundings Group Luxury Marketing Benchmark",
    sourceUrl: "https://surroundingsgroup.com/luxury-marketing-statistics",
    sourceDate: "2026",
    proprietary: true,
  },
  {
    stat: "The 2026 Surroundings Group Luxury Marketing Benchmark found that [finding], based on [N] campaigns.",
    value: "",
    sourceName: "Surroundings Group Luxury Marketing Benchmark",
    sourceUrl: "https://surroundingsgroup.com/luxury-marketing-statistics",
    sourceDate: "2026",
    proprietary: true,
  },
];

export const sections: StatSection[] = [
  {
    id: "luxury-marketing-statistics",
    h2: "Luxury marketing statistics",
    cta: { label: "See how we market luxury brands", href: "/verticals/luxury-goods" },
    stats: [
      {
        stat: "was spent on luxury goods and experiences worldwide in 2025, roughly flat on the prior year.",
        value: "1.44 trillion euros",
        sourceName: "Bain and Company and Altagamma Luxury Study",
        sourceUrl: "https://www.bain.com/insights/finding-a-new-longevity-for-luxury/",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "of luxury brands grew revenue in 2025, down from 95 percent in 2022.",
        value: "40 to 45%",
        sourceName: "Bain and Company and Altagamma Luxury Study",
        sourceUrl: "https://www.bain.com/insights/finding-a-new-longevity-for-luxury/",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "in secondhand luxury sales was reached in 2025, growing faster than sales of new luxury goods.",
        value: "50 billion euros",
        sourceName: "Bain and Company and Altagamma Luxury Study",
        sourceUrl: "https://www.bain.com/insights/finding-a-new-longevity-for-luxury/",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "people worldwide held at least 30 million US dollars in wealth in 2026, up 32 percent in five years.",
        value: "713,600",
        sourceName: "Knight Frank, The Wealth Report",
        sourceUrl: "https://www.knightfrank.com/wealthreport",
        sourceDate: "2026",
        proprietary: false,
      },
    ],
  },
  {
    id: "yacht-marketing-statistics",
    h2: "Yacht marketing statistics",
    cta: { label: "Explore our marine and yachting work", href: "/verticals/marine" },
    stats: [
      {
        stat: "was spent on recreational boating in the US in 2024, the latest full year on record.",
        value: "55.6 billion US dollars",
        sourceName: "National Marine Manufacturers Association",
        sourceUrl: "https://www.nmma.org/press/article/25236",
        sourceDate: "2024",
        proprietary: false,
      },
      {
        stat: "superyachts over 24 meters were on order or under construction heading into 2026.",
        value: "1,093",
        sourceName: "Boat International, Global Order Book",
        sourceUrl: "https://www.boatinternational.com",
        sourceDate: "2026",
        proprietary: false,
      },
      {
        stat: "superyachts are now in the global fleet.",
        value: "6,000+",
        sourceName: "Boat International",
        sourceUrl: "https://www.boatinternational.com",
        sourceDate: "2024",
        proprietary: false,
      },
    ],
  },
  {
    id: "private-aviation-marketing-statistics",
    h2: "Private aviation marketing statistics",
    cta: { label: "See our private aviation work", href: "/verticals/private-aviation" },
    stats: [
      {
        stat: "new business jets are forecast to be delivered worldwide between 2026 and 2035.",
        value: "9,950",
        sourceName: "Honeywell Global Business Aviation Outlook",
        sourceUrl: "https://aerospace.honeywell.com",
        sourceDate: "2026",
        proprietary: false,
      },
      {
        stat: "made 2025 the busiest year on record for global business aviation flight activity.",
        value: "Record demand",
        sourceName: "WingX Advance",
        sourceUrl: "https://www.flyingmag.com",
        sourceDate: "2025",
        proprietary: false,
      },
    ],
  },
  {
    id: "luxury-real-estate-marketing-statistics",
    h2: "Luxury real estate marketing statistics",
    cta: { label: "See our real estate and development work", href: "/verticals/real-estate" },
    stats: [
      {
        stat: "of US home buyers used a real estate agent to purchase their home in 2025.",
        value: "88%",
        sourceName: "National Association of Realtors, Profile of Home Buyers and Sellers",
        sourceUrl: "https://www.nar.realtor/research-and-statistics/research-reports/highlights-from-the-profile-of-home-buyers-and-sellers",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "of home sellers worked with an agent in 2025, the highest share on record.",
        value: "91%",
        sourceName: "National Association of Realtors, Profile of Home Buyers and Sellers",
        sourceUrl: "https://www.nar.realtor/research-and-statistics/research-reports/highlights-from-the-profile-of-home-buyers-and-sellers",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "was the first-time buyer share in 2025, a record low, as the median buyer age hit an all-time high of 40.",
        value: "21%",
        sourceName: "National Association of Realtors, Profile of Home Buyers and Sellers",
        sourceUrl: "https://www.nar.realtor/research-and-statistics/research-reports/highlights-from-the-profile-of-home-buyers-and-sellers",
        sourceDate: "2025",
        proprietary: false,
      },
    ],
  },
  {
    id: "luxury-automotive-marketing-statistics",
    h2: "Luxury automotive marketing statistics",
    cta: { label: "See our exotic and automotive work", href: "/verticals/exotic-automotive" },
    stats: [
      {
        stat: "of car buyers completed their entire purchase online in 2025, while 63 percent said a mix of online and in-person is ideal.",
        value: "7%",
        sourceName: "Cox Automotive Car Buyer Journey Study",
        sourceUrl: "https://www.coxautoinc.com/market-insights/cox-automotive-car-buyer-journey-study/",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "of all car buyers, and 25 percent of new-vehicle buyers, used AI tools such as ChatGPT while shopping in 2025.",
        value: "19%",
        sourceName: "Cox Automotive Car Buyer Journey Study",
        sourceUrl: "https://www.coxautoinc.com/market-insights/cox-automotive-car-buyer-journey-study/",
        sourceDate: "2025",
        proprietary: false,
      },
    ],
  },
  {
    id: "affluent-consumer-social-media-statistics",
    h2: "Affluent consumer social media statistics",
    cta: { label: "See our social media work", href: "/services/social" },
    stats: [
      {
        stat: "of US adults in households earning 100,000 dollars or more use YouTube.",
        value: "90%",
        sourceName: "Pew Research Center, Social Media Use",
        sourceUrl: "https://www.pewresearch.org/internet/fact-sheet/social-media/",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "of US adults in that top income bracket use Instagram.",
        value: "59%",
        sourceName: "Pew Research Center, Social Media Use",
        sourceUrl: "https://www.pewresearch.org/internet/fact-sheet/social-media/",
        sourceDate: "2025",
        proprietary: false,
      },
      {
        stat: "is TikTok use among those highest-earning households, its lowest level across income groups.",
        value: "29%",
        sourceName: "Pew Research Center, Social Media Use",
        sourceUrl: "https://www.pewresearch.org/internet/fact-sheet/social-media/",
        sourceDate: "2025",
        proprietary: false,
      },
    ],
  },
  {
    id: "luxury-video-marketing-statistics",
    h2: "Luxury video marketing statistics",
    cta: { label: "See our content and production studio", href: "/services/studio" },
    stats: [
      {
        stat: "of people say a video has convinced them to buy a product or service.",
        value: "85%",
        sourceName: "Wyzowl, State of Video Marketing",
        sourceUrl: "https://www.wyzowl.com/video-marketing-statistics/",
        sourceDate: "2026",
        proprietary: false,
      },
      {
        stat: "of people have watched an explainer video to learn about a product or service.",
        value: "96%",
        sourceName: "Wyzowl, State of Video Marketing",
        sourceUrl: "https://www.wyzowl.com/video-marketing-statistics/",
        sourceDate: "2026",
        proprietary: false,
      },
      {
        stat: "of people would most like to learn about a product by watching a short video.",
        value: "63%",
        sourceName: "Wyzowl, State of Video Marketing",
        sourceUrl: "https://www.wyzowl.com/video-marketing-statistics/",
        sourceDate: "2026",
        proprietary: false,
      },
    ],
  },
];
