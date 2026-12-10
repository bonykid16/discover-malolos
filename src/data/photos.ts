import type { Photo } from "@/lib/types";
import credits from "./photo-credits.json";

/**
 * Locally hosted photographs from Wikimedia Commons.
 * License, author and source for every file were read from the Commons API
 * and stored in photo-credits.json; they are shown on /photo-credits.
 */
type CreditKey = keyof typeof credits;

const alt: Record<CreditKey, string> = {
  "barasoain-church": "Stone facade and bell tower of Barasoain Church under a blue sky",
  "malolos-cathedral": "Facade and bell tower of the Malolos Cathedral with procession floats in the plaza",
  "casa-real": "White two-storey Casa Real Shrine building on a Malolos street corner",
  "singkaban-festival-1": "Performers in red festival costumes dancing along Paseo del Congreso during Singkaban 2025",
  "singkaban-festival-2": "Street dancers in bright costumes during the Singkaban Festival parade in Malolos",
  kakanin: "A plate of Bulacan kakanin rice cakes, including suman and puto",
  "hardin-ng-bayani": "Shaded lawns and a bandstand at Hardin ng Bayani at Sining park",
  "heritage-house": "Ancestral house with ornate gates in the Malolos heritage town",
  "capitol-monument": "Bulacan Military Area Park at the Bulacan Provincial Capitol",
  "barasoain-plaza": "Barasoain Church and its brick-paved plaza on Paseo del Congreso",
  "congress-1898": "Black-and-white photograph of delegates and onlookers in the decorated nave of Barasoain Church at the opening of the Malolos Congress",
  "congress-1898-hall": "Black-and-white photograph of the Malolos Congress session hall inside Barasoain Church, with flags and rows of delegates",
  "aguinaldo-delegates-1929": "Black-and-white group photograph of Emilio Aguinaldo, seated at centre, with ten former delegates in white suits",
  "barasoain-marker": "Dark metal 1940 historical marker for the Church of Barasoain set into the church's stone wall",
  "singkaban-festival-3": "Dancers in green and gold costumes with large headdresses parading down Paseo del Congreso during Singkaban 2025",
  "cojuangco-house": "Two-storey Jose C. Cojuangco ancestral house with a wooden upper floor and red roof behind a garden and iron fence",
  "ancestral-house-pink": "Pink two-storey ancestral house with stone ground floor, wooden doors and small-paned windows in Malolos",
  "museo-republika": "Stone entrance of the Museo ng Republika ng 1899 at the Barasoain Church complex",
};

function photo(key: CreditKey): Photo {
  const c = credits[key];
  return {
    src: c.src,
    alt: alt[key],
    width: c.width,
    height: c.height,
    credit: {
      author: c.author,
      license: c.license,
      licenseUrl: c.licenseUrl || undefined,
      sourceUrl: c.sourceUrl,
    },
  };
}

export const photos = Object.fromEntries(
  (Object.keys(credits) as CreditKey[]).map((k) => [k, photo(k)]),
) as Record<CreditKey, Photo>;

export const allPhotoCredits = (Object.keys(credits) as CreditKey[]).map((k) => ({
  key: k,
  title: credits[k].title.replace(/^File:/, ""),
  ...photos[k],
}));
