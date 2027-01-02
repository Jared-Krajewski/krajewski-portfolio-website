import list from "../data/places.json";

export interface Photo {
  id: string;
  width: number;
  height: number;
  /** Whether there's a silent video to go with the still. */
  video?: boolean;
  /** When it was taken by the clock there, as YYYY-MM-DD, with the time after it if that's known. */
  taken?: string;
  /** What's in the picture, for people who can't see it. */
  alt?: string;
}

export interface Place {
  name: string;
  region: string;
  lat: number;
  lon: number;
  photos: Photo[];
}

const lastVisit = (place: Place) =>
  place.photos.reduce((last, { taken = "" }) => (taken > last ? taken : last), "");

/** Most recent first. Written by `bun run photos`; see photos/README.md. */
export const places: Place[] = (list as Place[]).sort((a, b) =>
  lastVisit(b).localeCompare(lastVisit(a)),
);

export const placeSlug = (place: Place) =>
  place.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Every photo at once, in tiles. */
export const tilesPath = "/places/photos";
export const placePath = (place: Place) => `/places/${placeSlug(place)}`;
export const placeBubble = (place: Place) => `place-${placeSlug(place)}`;

export const photoSrc = (photo: Photo, size: "full" | "small" | "tile" | "dot") =>
  `/photos/${photo.id}${size === "full" ? "" : `-${size}`}.webp`;
export const videoSrc = (photo: Photo, size: "full" | "small") =>
  `/photos/${photo.id}${size === "full" ? "" : "-small"}.webm`;

/** "September 2026", or "July to September 2026" for a place visited more than once. */
export const whenVisited = (place: Place) => {
  const months = place.photos
    .flatMap((photo) => photo.taken ?? [])
    .sort()
    .map((day) => new Date(`${day.slice(0, 10)}T12:00:00`));
  if (!months.length) return "";
  const say = (date: Date, options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString("en-US", options);
  const first = months[0];
  const last = months[months.length - 1];
  const end = say(last, { month: "long", year: "numeric" });
  if (say(first, { month: "long", year: "numeric" }) === end) return end;
  return first.getFullYear() === last.getFullYear()
    ? `${say(first, { month: "long" })} to ${end}`
    : `${first.getFullYear()} to ${last.getFullYear()}`;
};

/** "June 2025" */
export const whenTaken = ({ taken }: Photo) =>
  taken
    ? new Date(`${taken.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "";

/** A photo, and where it's from. */
export interface Shot {
  photo: Photo;
  place: Place;
}

export const shotsByPlace: Shot[] = places.flatMap((place) => place.photos.map((photo) => ({ photo, place })));
/** Newest first, with any that have no date at the end. */
export const shotsByDate = [...shotsByPlace].sort((a, b) =>
  (b.photo.taken ?? "").localeCompare(a.photo.taken ?? ""),
);
