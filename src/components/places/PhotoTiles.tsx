import { useState } from "react";
import { Play } from "lucide-react";
import { photoSrc, shotsByDate } from "../../utils/places";
import PhotoViewer from "./PhotoViewer";
import TileVideo from "./TileVideo";

const yearOf = (index: number) => shotsByDate[index]?.photo.taken?.slice(0, 4) ?? "No date";

interface PhotoTilesProps {
  /** While a place is open on top. */
  isCovered: boolean;
}

/** Every photo from everywhere, newest first, in tiles. */
export default function PhotoTiles({ isCovered }: PhotoTilesProps) {
  const [viewed, setViewed] = useState<number | null>(null);

  return (
    <>
      <ul className="grid grid-cols-3 gap-[3px] sm:grid-cols-5 min-[900px]:grid-cols-[repeat(auto-fill,minmax(165px,1fr))] min-[900px]:gap-1 min-[1800px]:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
        {shotsByDate.map(({ photo, place }, index) => (
          <li
            key={photo.id}
            style={{ animationDelay: `${Math.min(index, 24) * 18}ms` }}
            className="relative [animation-fill-mode:backwards] motion-safe:animate-deal"
          >
            {(index === 0 || yearOf(index) !== yearOf(index - 1)) && (
              <h3 className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-[linear-gradient(#0b1122d9,transparent)] px-2.5 pb-7 pt-1.5 text-[24px] font-extrabold tracking-[-.02em] min-[900px]:px-3 min-[900px]:pt-2 min-[900px]:text-[30px]">
                {yearOf(index)}
              </h3>
            )}
            <button
              data-photo={photo.id}
              onClick={() => setViewed(index)}
              aria-label={`Enlarge ${photo.video ? "video: " : ""}${photo.alt ?? "this one"}, ${place.name}`}
              className="group/tile relative block aspect-square w-full overflow-hidden bg-cream/10 outline-none"
            >
              <span className="absolute inset-0 transition-transform duration-300 group-hover/tile:scale-105 motion-reduce:transform-none">
                <img
                  src={photoSrc(photo, "tile")}
                  alt=""
                  width={400}
                  height={400}
                  loading={index < 30 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                {photo.video && (
                  <TileVideo photo={photo} size="small" isCovered={isCovered || viewed !== null}>
                    <Play className="absolute right-2 top-2 h-6 w-6 fill-cream text-cream drop-shadow-[0_1px_4px_rgba(0,0,0,.7)]" />
                  </TileVideo>
                )}
              </span>
              <span className="absolute inset-x-0 bottom-0 hidden bg-[linear-gradient(transparent,#0b1122d9)] px-2.5 pb-2 pt-8 text-left text-[16px] font-bold leading-tight opacity-0 transition-opacity group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 min-[900px]:block">
                {place.name}
              </span>
              <span className="absolute inset-0 group-focus-visible/tile:shadow-[inset_0_0_0_4px_#fff3e4]" />
            </button>
          </li>
        ))}
      </ul>
      {viewed !== null && <PhotoViewer shots={shotsByDate} start={viewed} onClose={() => setViewed(null)} />}
    </>
  );
}
