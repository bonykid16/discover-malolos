import type { Group } from "three";

/** A place to stand: `turn` and `lift` are angles from straight in front, `far` and `at` are metres. */
export type Standpoint = { label: string; turn: number; lift: number; far: number; at: [number, number, number] };

/** A finished model. `move` advances whatever the wind stirs, by a number of seconds. */
export type BuiltPlace = { group: Group; move?: (dt: number) => void };

export type PlaceModel = {
  title: string;
  hint: string;
  /** What the model shows, for people who cannot see it. */
  alt: string;
  build: () => Promise<BuiltPlace>;
  /** The first is where the visitor starts. */
  views: Standpoint[];
  /** How far the view may turn. It stops before the sides no photograph shows. */
  turn: [number, number];
  /** Middle of the lit ground, and how much larger than Casa Real the surroundings are. */
  middle: [number, number, number];
  size: number;
};

/** Places with a 3D model on their page, by slug. Each model is fetched only when it is needed. */
export const placeModels: Record<string, PlaceModel> = {
  "casa-real-shrine": {
    title: "Walk around Casa Real",
    hint: "Drag to turn the house, or choose a side.",
    alt: "3D model of Casa Real Shrine: a two-storey grey house with a red tiled roof, a white porch and balcony on the street, and a long white terrace on the garden side",
    build: () => import("./casa-real-model").then((m) => m.buildCasaReal()),
    views: [
      { label: "Corner", turn: 0.74, lift: 0.12, far: 34, at: [-4.5, 3.9, -5.5] },
      { label: "Street side", turn: 0, lift: 0.07, far: 31, at: [-9, 3.8, 0] },
      { label: "Garden side", turn: 1.62, lift: 0.13, far: 33, at: [0, 3.2, -11.5] },
    ],
    turn: [-0.55, 2.05],
    middle: [-7, 0, -9],
    size: 1,
  },
  "malolos-cathedral": {
    title: "Stand before the cathedral",
    hint: "Drag to turn the church, or choose a view.",
    alt: "3D model of Malolos Cathedral: a cream façade with white columns and urns, the old convent on its left, and an eight-sided bell tower on its right carrying a tall white statue of the Virgin Mary",
    build: () => import("./cathedral-model").then(async (m) => ({ group: await m.buildCathedral() })),
    views: [
      { label: "Plaza", turn: -0.24, lift: 0.04, far: 60, at: [-2, 14.8, 0] },
      { label: "Façade", turn: -0.13, lift: 0.01, far: 42, at: [0, 11.4, 0] },
      { label: "Statue", turn: 0.28, lift: -0.02, far: 14.5, at: [14.5, 29.3, -1.6] },
      { label: "Bell tower", turn: 0.3, lift: -0.02, far: 46, at: [12, 19, 0] },
      { label: "Convent", turn: -0.3, lift: 0.05, far: 34, at: [-19, 8.6, 0] },
      { label: "From above", turn: 0.2, lift: 0.54, far: 80, at: [-4, 10, -13] },
    ],
    turn: [-0.75, 0.8],
    middle: [-2, 0, 2],
    size: 1.55,
  },
};
