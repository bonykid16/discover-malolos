import type { Article, Business, Category, CityEvent, Destination, GalleryItem, SiteSettings } from "@/lib/types";
import { photos } from "./photos";

/**
 * Temporary sample content used until Supabase is connected (Phase 4).
 *
 * Rules followed here:
 * - Only well-documented landmarks; descriptions stay to widely published facts.
 * - Coordinates come from Wikidata (item IDs noted) — none are estimated.
 * - No events, businesses or articles are invented: those lists stay empty until
 *   real records are published from the admin dashboard.
 * - No contact details are invented: settings stay empty until set in admin.
 */

export const categories: Record<string, Category> = {
  heritage: { slug: "heritage", name: "Heritage & History" },
  culture: { slug: "festivals-culture", name: "Festivals & Culture" },
  food: { slug: "food-dining", name: "Food & Dining" },
  parks: { slug: "parks-recreation", name: "Parks & Recreation" },
};

export const destinations: Destination[] = [
  {
    id: "sample-barasoain",
    slug: "barasoain-church",
    name: "Barasoain Church",
    category: categories.heritage,
    summary:
      "The church where the Malolos Congress convened and the First Philippine Republic was inaugurated. It is a national symbol of Filipino independence.",
    description: [
      "Barasoain Church on Paseo del Congreso is one of the most important historic sites in the Philippines. In 1898 it served as the session hall of the Malolos Congress, which drafted the Malolos Constitution.",
      "On January 23, 1899, the First Philippine Republic was inaugurated here, earning the church its reputation as the cradle of democracy in the East.",
    ],
    address: "Paseo del Congreso, Malolos, Bulacan",
    latitude: 14.84638,
    longitude: 120.8123,
    coordinateSource: "Wikidata Q4858463",
    visitorInfo: null,
    image: photos["barasoain-plaza"],
    featured: true,
  },
  {
    id: "sample-cathedral",
    slug: "malolos-cathedral",
    name: "Malolos Cathedral",
    category: categories.heritage,
    summary:
      "The Minor Basilica of the Immaculate Conception, seat of the Diocese of Malolos and a landmark of the city's historic center.",
    description: [
      "Standing at the heart of Malolos, the Basilica Minore of Our Lady of the Immaculate Conception is more than a place of worship. It is a landmark that has witnessed centuries of faith, cultural transformation, and defining moments in Philippine history.",
      "Established in 1580 by the Augustinian missionaries, the cathedral has endured fires, earthquakes, and the upheavals of revolution. Its historic convent became associated with President Emilio Aguinaldo and the First Philippine Republic, while its grounds witnessed the remarkable story of the Twenty Women of Malolos, who courageously sought access to education in 1888.",
      "Today, the cathedral serves as the mother church of the Diocese of Malolos and remains a significant symbol of the city’s religious and historical heritage.",
      "Discover the stories behind one of Bulacan’s most treasured landmarks.",
    ],
    story: {
      title: "A Legacy of Faith, History, and Filipino Identity",
      chaptersTitle: "A Church That Witnessed History",
      chapters: [
        {
          title: "The Twenty Women of Malolos",
          text: "In 1888, twenty women from Malolos made a historic appeal to Spanish Governor-General Valeriano Weyler for the opportunity to study Spanish. Their determination became an important chapter in the struggle for education and women’s participation in society.",
        },
        {
          title: "The Presidential Residence",
          text: "During the First Philippine Republic, the convent of Malolos Church served as a presidential residence associated with Emilio Aguinaldo, connecting the cathedral complex to the country’s early republican government.",
        },
        {
          title: "A Minor Basilica",
          text: "In 1999, Pope John Paul II elevated Malolos Cathedral to the rank of Minor Basilica, recognizing its importance within the Catholic Church.",
        },
      ],
      seeTitle: "Explore Its Heritage",
      see: [
        "The historic church facade",
        "The bell tower and statue of the Immaculate Conception",
        "The main altar and religious artwork",
        "The church interior and stained-glass windows",
        "The historic convent and its connection to the First Philippine Republic",
      ],
      closing: "More than four centuries of faith. A witness to history. A lasting symbol of Malolos.",
    },
    address: "Malolos Historic Town Center, Malolos, Bulacan",
    latitude: 14.84233,
    longitude: 120.811589,
    coordinateSource: "Wikidata Q1659761",
    visitorInfo: null,
    image: photos["malolos-cathedral"],
  },
  {
    id: "sample-casa-real",
    slug: "casa-real-shrine",
    name: "Casa Real Shrine",
    category: categories.heritage,
    summary:
      "A Spanish colonial-era government house in the heritage district, now a shrine housing the Museum of Philippine Political History.",
    description: [
      "Casa Real is one of the historic buildings of the Malolos town center. Today it is a national shrine under the National Historical Commission of the Philippines.",
      "It houses the Museo ng Kasaysayang Pampulitika ng Pilipinas (the Museum of Philippine Political History).",
      "According to its historical marker, the first Casa Real was built of bamboo and cogon in 1580 and redone in wood and nipa in the same century. It was built in stone in 1767 and in brick and mortar in 1786, rebuilt in 1843, then embellished and given a balcony in 1918.",
      "Under Spanish rule it was the office of the gobernadorcillo, the town’s chief. During the British occupation of Manila it served as the treasury of the Spanish government.",
      "Newspapers were printed here too: La Independencia, El Heraldo de la Independencia, El Heraldo de la Revolucion, Kalayaan and Kaibigan ng Bayan.",
      "The building later fell into ruin. Work to restore it began in 1980, from the walls and posts that were left.",
    ],
    address: "Malolos Historic Town Center, Malolos, Bulacan",
    latitude: 14.84428,
    longitude: 120.81157,
    coordinateSource: "Wikidata Q55231339",
    visitorInfo: null,
    heritageStatus: "National Shrine (Level I)",
    marker: {
      title: "Casa Real",
      text: "Unang ipinatayong yari sa kawayan at kogon, 1580; pinaayos sa kahoy at nipa noong ika-16 na dantaon. Ipinagawang yari sa bato, 1767; ng ladrilyo at mortar 1786, pamuling ipinatayo, 1843, pinaganda at nagkaroon ng balkonahe, 1918. Naging tanggapan ng gobernadorcillo noong panahon ng Kastila; tesoreriya ng pamahalaang Kastila noong panahon ng pananakop ng mga Ingles sa Maynila; dito nilimbag ang La Independencia, El Heraldo de la Independencia, El Heraldo de la Revolucion, Kalayaan, at Kaibigan ng Bayan. Nasira sa kalaunan at mula sa nalalabing pader at haligi, pinasimulang ayusin at papanumbalikin sa dating kaayusan ang makasaysayang gusaling ito, 1980.",
      lang: "fil",
      installedBy: "National Historical Institute",
      installedOn: "11 June 1990",
    },
    image: photos["casa-real"],
  },
  {
    id: "sample-hardin",
    slug: "hardin-ng-bayani-at-sining",
    name: "Hardin ng Bayani at Sining",
    category: categories.parks,
    summary: "A public garden in Malolos with shaded lawns, walkways and a bandstand, a shaded stop between heritage sites.",
    description: [
      "Hardin ng Bayani at Sining (Garden of Heroes and Arts) is a public park in Malolos with mature shade trees, open lawns and a bandstand.",
    ],
    address: "Malolos, Bulacan",
    // No verified coordinates yet, so this place is not shown on the map.
    latitude: null,
    longitude: null,
    visitorInfo: null,
    image: photos["hardin-ng-bayani"],
  },
];

/** Intentionally empty: events are only shown once real, published records exist. */
export const events: CityEvent[] = [];

/** Intentionally empty: businesses are only shown once real, published listings exist. */
export const businesses: Business[] = [];

/** Intentionally empty: articles are written and published from the admin dashboard. */
export const articles: Article[] = [];

export const gallery: GalleryItem[] = [
  { id: "g1", caption: "Barasoain Church", category: "Heritage", photo: photos["barasoain-church"] },
  { id: "g2", caption: "Singkaban Festival 2025", category: "Festivals", photo: photos["singkaban-festival-1"] },
  { id: "g3", caption: "Malolos Cathedral", category: "Heritage", photo: photos["malolos-cathedral"] },
  { id: "g4", caption: "Hardin ng Bayani at Sining", category: "Parks", photo: photos["hardin-ng-bayani"] },
  { id: "g5", caption: "Bulacan kakanin", category: "Food", photo: photos.kakanin },
  { id: "g6", caption: "Heritage town houses", category: "Heritage", photo: photos["heritage-house"] },
  { id: "g7", caption: "Singkaban street dancing", category: "Festivals", photo: photos["singkaban-festival-2"] },
  { id: "g8", caption: "Casa Real Shrine", category: "Heritage", photo: photos["casa-real"] },
  { id: "g9", caption: "Barasoain Church plaza", category: "Heritage", photo: photos["barasoain-plaza"] },
  { id: "g10", caption: "Bulacan Military Area Park, Provincial Capitol", category: "Parks", photo: photos["capitol-monument"] },
];

export const settings: SiteSettings = {
  siteName: "Discover Malolos",
  tagline: "Explore our heritage. Discover our city. Experience Malolos.",
  contactEmail: null,
  contactPhone: null,
  contactAddress: null,
  socials: [],
};
