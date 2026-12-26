import type { Photo } from "@/lib/types";
import credits from "./photo-credits.json";

/**
 * Locally hosted photographs, nearly all from Wikimedia Commons.
 * License, author and source of those were read from the Commons API and stored in photo-credits.json;
 * the few from elsewhere say so there. They are all shown on /photo-credits.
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
  "barasoain-interior": "The nave of Barasoain Church today, with wooden pews, white carved pillars and the gilded altar at the far end",
  "museo-republika": "Stone entrance of the Museo ng Republika ng 1899 at the Barasoain Church complex",
  "taking-of-malolos-1899": "Black-and-white photograph of American soldiers with rifles and packs standing in a wide street in Malolos, with trees, tiled-roof houses and an American flag behind them",
  "tampoy-bridge-1899": "Sepia photograph of men in uniform talking on an old stone arch bridge in Malolos, with long tin- and tile-roofed buildings and flags behind them",
  "cathedral-plaza-1900": "Old photograph of Malolos Cathedral and its bell tower across an open plaza, with bare trees in front and a stone river wall and bridge arch in the foreground",
  "aguinaldo-proclamation-1899": "Sepia photograph of a dense crowd in straw hats and lines of men with rifles around horse-drawn carriages, in front of two-storey houses in Malolos",
  "hotchkiss-bridge-1899": "Sepia photograph of American soldiers pushing a wheeled gun over a broken stone arch bridge patched with planks and bamboo poles",
  "cathedral-burning-1899": "Sepia photograph of American soldiers on foot and on horseback in the plaza before Malolos Cathedral, with thick smoke behind its bell tower",
  "cathedral-ruins-1899": "Old photograph of a barefoot man carrying a large bundle on his head across the plaza, with children behind him and Malolos Cathedral in the background",
  "casa-tribunal-1899": "Black-and-white photograph of the weathered stone Casa Tribunal in Malolos, with curved iron balconies, a wooden gate and three men at its door",
  "cathedral-after-fire-1899": "Old photograph of an empty plaza with bare trees and a tall lamp post before Malolos Cathedral, its bell tower and the long arcaded convent",
  "casa-tribunal-street-1900": "Black-and-white photograph of a quiet street between stone walls, with the balconied Casa Tribunal on the left and two men walking",
  "malolos-bell-tower-view-1900": "View from high up over the metal and thatched roofs of old Malolos, a wide road, trees and open fields, with colour added later",
  "women-of-malolos-painting": "Painting of young women in traditional dress, some with fans, around a seated Spanish officer in a blue uniform as one holds out a paper, with friars at the window",
  "filipino-soldiers-plaza-1898": "Old photograph of Filipino soldiers and townspeople filling a shaded plaza before a long arcaded convent, with a boy standing by a scalloped stone wall in front",
  "aguinaldo-arrives-congress-1898": "Old photograph from above of a procession passing under a decorated arch, between lines of soldiers, into an open churchyard in Malolos",
  "congress-opening-1898": "Old photograph of the Malolos Congress in the decorated nave of Barasoain Church, with men at a table beneath a star-covered backdrop, palms and pennants",
  "procession-stone-bridge-1898": "Old photograph of a large crowd around a triumphal arch at a stone bridge, with boats on the river below and Malolos Cathedral behind a great tree",
  "festival-river-road-1899": "Sepia photograph of a festive crowd and lines of armed men on a road in Malolos, with a decorated arch and the cathedral bell tower on the left",
  "festival-palm-arbour-1899": "Sepia photograph of a crowded Malolos street with an arbour of poles and palm fronds, tile-roofed houses and flags hanging in front",
  "advance-on-malolos-1899": "Black-and-white photograph of American soldiers standing in a dry field and aiming their rifles to the left",
  "ruined-headquarters-1899": "Black-and-white photograph of a soldier with a rifle before the roofless, arcaded convent of Malolos Cathedral, its bell tower behind trees",
  "barasoain-church-1899": "Black-and-white photograph of Barasoain Church with its tall bell tower on the left, curved facade and long convent on the right",
  "malolos-rooftops-1899": "Black-and-white view over thatched houses, fences and palms in Malolos, with a church tower on the horizon",
  "malolos-river-1900": "Black-and-white photograph of a person in a wide hat paddling an outrigger boat along a narrow river between stone and thatched houses in Malolos",
  "malolos-main-street-1900": "Black-and-white photograph of three men in loose shirts standing on a street lined with two-storey stone and wooden houses in Malolos",
  "rizal-letter-1889": "Pale blue printed cover of José Rizal's letter to the young women of Malolos, dated February 1889",
  "uitangcoy-santos-house": "Two-storey cream and grey Uitangcoy-Santos House behind a white and red fence on a Malolos street",
  "felipe-calderon": "Black-and-white oval portrait of Felipe G. Calderón in a dark suit and tie",
  "pedro-paterno": "Black-and-white oval portrait of Pedro Paterno with a moustache, in a suit and bow tie",
  "apolinario-mabini": "Black-and-white portrait of Apolinario Mabini in a dark suit, looking to the side",
  "emilio-aguinaldo": "Sepia photograph of a young Emilio Aguinaldo in a military uniform and cap",
  inipit: "A slice of inipit: two layers of pale yellow sponge cake with a thin sweet filling",
  gorgoria: "A glass bowl of fried, sugar-coated gorgoria cookies with ridged sides, on banana leaves",
  pastillas: "Rolls of pastillas de leche in coloured wrappers, unwrapped pastillas in a basket, and a bottle of carabao's milk on banana leaves",
  "pastillas-wrappers": "Long, lacy pastillas wrappers hand-cut from coloured paper, displayed at a Bulacan handicrafts show",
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
