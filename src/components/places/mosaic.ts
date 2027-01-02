import type { Photo } from "../../utils/places";

/** Where a photo goes, as shares of the space it's fitted into. */
export interface Tile {
  photo: Photo;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Photos fitted together with no gaps. Slightly cropped if that fills the space. */
export interface Mosaic {
  tiles: Tile[];
  width: number;
  height: number;
}

/** Side by side or stacked, each part at the shape of what's in it. */
type Block = { ratio: number; photo: Photo } | { ratio: number; isRow: boolean; parts: Block[] };

/** The most that gets cut off a photo to fill the space. The whole thing is a click away. */
const MOST_CROPPED = 0.16;
/** One photo has nothing beside it to make up the difference. */
const MOST_CROPPED_ALONE = 0.24;
/** Photos on one screen. More than that carry on below. */
const PER_SCREEN = 6;

const join = (isRow: boolean, parts: Block[]): Block => ({
  isRow,
  parts,
  ratio: isRow
    ? parts.reduce((sum, { ratio }) => sum + ratio, 0)
    : 1 / parts.reduce((sum, { ratio }) => sum + 1 / ratio, 0),
});

/** Every way to cut a list into two or more runs. */
const cuts = <Item,>(items: Item[]): Item[][][] =>
  items.length === 0
    ? [[]]
    : items.flatMap((_, index) => cuts(items.slice(index + 1)).map((rest) => [items.slice(0, index + 1), ...rest]));

/** Every way to fit photos together in order, by splitting the space into rows and columns. */
const arrangements = (photos: Photo[], isRow: boolean): Block[] =>
  photos.length === 1
    ? [{ ratio: photos[0].width / photos[0].height, photo: photos[0] }]
    : cuts(photos)
        .filter((runs) => runs.length > 1)
        .flatMap((runs) =>
          runs
            .map((run) => arrangements(run, !isRow))
            .reduce<Block[][]>((all, options) => all.flatMap((parts) => options.map((option) => [...parts, option])), [[]])
            .map((parts) => join(isRow, parts)),
        );

const place = (block: Block, x: number, y: number, width: number, height: number): Tile[] => {
  if ("photo" in block) return [{ photo: block.photo, x, y, width, height }];
  let at = 0;
  return block.parts.flatMap((part) => {
    const share = block.isRow ? part.ratio / block.ratio : block.ratio / part.ratio;
    const tiles = block.isRow
      ? place(part, x + at * width, y, width * share, height)
      : place(part, x, y + at * height, width, height * share);
    at += share;
    return tiles;
  });
};

const fitOne = (photos: Photo[], width: number, height: number): Mosaic => {
  const spare = 1 - (photos.length === 1 && width < height ? MOST_CROPPED_ALONE : MOST_CROPPED);
  const options = photos.length === 1 ? arrangements(photos, true) : [...arrangements(photos, true), ...arrangements(photos, false)];
  let best: Mosaic | undefined;
  let most = -Infinity;
  for (const block of options) {
    const ratio = Math.min(Math.max(width / height, block.ratio * spare), block.ratio / spare);
    const wide = Math.min(width, height * ratio);
    const tall = wide / ratio;
    const tiles = place(block, 0, 0, 1, 1);
    const smallest = Math.min(...tiles.map((tile) => tile.width * tile.height)) * photos.length;
    const cropped = 1 - Math.min(ratio / block.ratio, block.ratio / ratio);
    // As much of the screen as possible, without leaving any of them tiny.
    const score = (wide * tall) / (width * height) - cropped * 0.5 - Math.max(0, 0.5 - smallest) * 0.8;
    if (score > most) {
      most = score;
      best = { tiles, width: wide, height: tall };
    }
  }
  return best!;
};

/** Fits photos into the space. If there are a lot, the rest carry on below at the same width. */
export const fitPhotos = (photos: Photo[], width: number, height: number): Mosaic[] => {
  const screens = Math.ceil(photos.length / PER_SCREEN);
  const each = Math.ceil(photos.length / screens);
  const first = fitOne(photos.slice(0, each), width, height);
  const rest = Array.from({ length: screens - 1 }, (_, index) => {
    const next = fitOne(photos.slice((index + 1) * each, (index + 2) * each), first.width, height);
    return { ...next, width: first.width, height: (next.height * first.width) / next.width };
  });
  return [first, ...rest];
};
