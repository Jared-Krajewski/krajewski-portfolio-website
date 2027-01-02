import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { photoSrc, placeBubble, placePath, placeSlug, places, shotsByPlace, whenVisited, type Photo, type Place } from "../../utils/places";
import { onEscape, openFrom, skipBubble } from "../site/bubbles";
import CloseButton from "../site/CloseButton";
import Glow from "../site/Glow";
import { useBubbleDialog } from "../site/useBubbleDialog";
import { fitPhotos, type Mosaic } from "./mosaic";
import PhotoViewer from "./PhotoViewer";
import TileVideo from "./TileVideo";

const isPlace = () => places.some((place) => placePath(place) === location.pathname);

/** Both sizes, so small screens only download the small one. */
const sourcesFor = (photo: Photo) => {
  const shrink = Math.min(1, 800 / Math.max(photo.width, photo.height));
  return shrink === 1
    ? undefined
    : `${photoSrc(photo, "small")} ${Math.round(photo.width * shrink)}w, ${photoSrc(photo, "full")} ${photo.width}w`;
};

const areaOf = ({ width, height }: Mosaic) => width * height;

/** The biggest a name can be in the space it has, going by roughly how wide its letters are. */
const sizeFor = (name: string, width: number, height: number, biggest: number) => {
  const words = name.split(" ").map((word) => word.length + (word.match(/[mw]/gi)?.length ?? 0) / 2);
  let size = biggest;
  for (; size > 24; size -= 1) {
    const perLine = width / (size * 0.58);
    let lines = 1;
    let used = -1;
    for (const length of words) {
      if (used + 1 + length > perLine) {
        lines += 1;
        used = -1;
      }
      used += 1 + length;
    }
    if (Math.max(...words) <= perLine && lines * size * 0.95 <= height) break;
  }
  return size;
};

/** Splits the page between the photos and the name, which goes beside or under them, whichever leaves the photos bigger. */
const layOut = (place: Place, width: number, height: number) => {
  const isSmall = width < 768;
  const caption = isSmall ? 146 : Math.min(190, height * 0.3);
  const under = fitPhotos(place.photos, width, height - caption);
  const narrowest = Math.min(Math.max(250, width * 0.27), 440);
  const beside = fitPhotos(place.photos, width - narrowest, height);
  const edge = isSmall ? 20 : Math.min(Math.max(20, width * 0.03), 52);
  const leavesMargins = under[0].width < width - 1;
  if (width >= 640 && width > height * 1.05 && (leavesMargins || areaOf(beside[0]) > areaOf(under[0]))) {
    const panel = width - beside[0].width;
    return { isBeside: true, screens: beside, panel, size: sizeFor(place.name, panel - edge * 2, height * 0.6, Math.min(150, height * 0.18)) };
  }
  const room = height - under[0].height - (isSmall ? 76 : 96);
  return { isBeside: false, screens: under, panel: width, size: sizeFor(place.name, width - edge * 2, room, isSmall ? 84 : 110) };
};

interface PlaceWorldProps {
  place: Place;
  /** The address it closes back to. */
  home: string;
}

/** A place's bubble, grown to fill the screen with everything from there. */
export default function PlaceWorld({ place, home }: PlaceWorldProps) {
  const navigate = useNavigate();
  const { dialogRef, edgeRef, worldRef, logoRef } = useBubbleDialog(placeBubble(place), isPlace);
  const [viewed, setViewed] = useState<number | null>(null);
  const index = places.indexOf(place);
  const where = [place.region, whenVisited(place)].filter(Boolean).join(", ");
  const { photos } = place;
  const [{ isBeside, size, panel, screens }, setLayout] = useState(() => layOut(place, innerWidth, innerHeight));

  useEffect(() => {
    const onResize = () => setLayout(layOut(place, innerWidth, innerHeight));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [place]);

  const showPhotos = (screen: Mosaic, number: number) => (
    <div
      key={number}
      style={{ width: screen.width, height: screen.height }}
      className={`relative mx-auto shrink-0 overflow-hidden ${number ? "order-2 mt-1" : ""}`}
    >
      {/* Each one has half the gap around it, which hangs over at the edges of the page */}
      <ul className="absolute -inset-0.5">
        {screen.tiles.map(({ photo, x, y, width, height }) => {
          const label = `${photo.video ? "video" : "photo"} ${photos.indexOf(photo) + 1}`;
          return (
            <li
              key={photo.id}
              data-rise="far"
              className="absolute p-0.5"
              style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${width * 100}%`, height: `${height * 100}%` }}
            >
              <button
                data-photo={photo.id}
                onClick={() => setViewed(shotsByPlace.findIndex((shot) => shot.photo === photo))}
                aria-label={`Enlarge ${photo.video && photo.alt ? "video: " : ""}${photo.alt ?? label}`}
                className="group/photo relative block h-full w-full cursor-zoom-in overflow-hidden bg-black/20 outline-none"
              >
                <img
                  src={photoSrc(photo, photo.width > 800 || photo.height > 800 ? "small" : "full")}
                  srcSet={sourcesFor(photo)}
                  sizes={`${Math.round(width * screen.width)}px`}
                  alt={photo.alt ?? `${place.name}, ${label}`}
                  loading={number ? "lazy" : "eager"}
                  fetchPriority={number ? "auto" : "high"}
                  className="h-full w-full object-cover"
                />
                {photo.video && (
                  <TileVideo photo={photo} size="full" isCovered={viewed !== null}>
                    <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full bg-cream text-[#15244a]">
                      <Play className="h-5 w-5 fill-current" />
                    </span>
                  </TileVideo>
                )}
                <span className="absolute inset-0 group-focus-visible/photo:shadow-[inset_0_0_0_5px_#fff3e4]" />
              </button>
            </li>
          );
        })}
      </ul>
      {number === 0 && (
        // What the bubble turns into on its way here
        <img
          ref={logoRef}
          data-fades
          src={photoSrc(photos[0], "dot")}
          alt=""
          style={{ left: `${(screen.tiles[0].x + screen.tiles[0].width / 2) * 100}%`, top: `${(screen.tiles[0].y + screen.tiles[0].height / 2) * 100}%` }}
          className="pointer-events-none absolute -ml-20 -mt-20 h-40 w-40 rounded-full object-cover opacity-0"
        />
      )}
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={`title-${placeSlug(place)}`}
      {...onEscape(() => navigate(home))}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 font-park text-cream antialiased outline-none backdrop:bg-transparent"
    >
      <div ref={edgeRef} className="absolute inset-0 bg-cream" />
      <div ref={worldRef} className="absolute inset-0 overflow-hidden bg-[#15244a]">
        <Glow src={photoSrc(photos[0], "small")} />
        <div className="absolute inset-0 bg-[linear-gradient(#0d142a73,#0d142ac7_75%)]" />

        {/* Same spot on every place, so it can be clicked again and again. */}
        <nav data-rise aria-label="Other places" className="absolute right-20 top-5 z-20 grid grid-cols-[52px_52px] gap-2 md:right-[92px] md:top-7 md:gap-3">
          <Neighbour label="Previous" place={places[index - 1]} />
          <Neighbour label="Next" place={places[index + 1]} />
        </nav>

        <div className="absolute inset-0 overflow-y-auto overscroll-contain">
          <article className={`flex min-h-full ${isBeside ? "" : "flex-col"}`}>
            {/* After the first screen of photos when it's under them, so it's there without scrolling */}
            <div
              style={{ width: panel }}
              className={`flex shrink-0 flex-col justify-end px-5 md:px-[clamp(20px,3vw,52px)] ${isBeside ? "sticky top-0 h-dvh self-start pb-[clamp(20px,3vw,48px)]" : "order-1 grow pb-6 pt-4 md:pb-8"}`}
            >
              <h2
                data-rise
                id={`title-${placeSlug(place)}`}
                style={{ fontSize: size }}
                className="text-balance font-extrabold leading-[.92] tracking-[-.035em]"
              >
                {place.name}
              </h2>
              {where && (
                <p data-rise className={`text-[17px] font-semibold md:text-[21px] ${isBeside ? "mt-4" : "mt-2 md:mt-3"}`}>
                  {where}
                </p>
              )}
            </div>

            {isBeside ? <div className="relative">{screens.map(showPhotos)}</div> : screens.map(showPhotos)}
          </article>
        </div>

        <CloseButton onClick={() => navigate(home)} />
        {viewed !== null && (
          <PhotoViewer
            shots={shotsByPlace}
            start={viewed}
            here={place}
            onClose={(shot) => {
              if (shot.place === place) return setViewed(null);
              // They've moved on to somewhere else, so that's the page to come back to.
              skipBubble();
              navigate(placePath(shot.place), { replace: true });
            }}
          />
        )}
      </div>
    </dialog>
  );
}

function Neighbour({ label, place }: { label: "Previous" | "Next"; place?: Place }) {
  // Nothing on this side, but its spot stays so the other button doesn't move.
  if (!place) return <span />;
  const Arrow = label === "Next" ? ChevronRight : ChevronLeft;
  return (
    <Link
      to={placePath(place)}
      onClick={(event) => openFrom(event.currentTarget.querySelector("img"))}
      aria-label={`${label}: ${place.name}`}
      className="group relative grid h-[52px] w-[52px] place-items-center rounded-full shadow-lg"
    >
      <img src={photoSrc(place.photos[0], "dot")} alt="" className="h-full w-full rounded-full object-cover" />
      <span className="absolute inset-0 grid place-items-center rounded-full border-[3px] border-cream bg-[#0d142a]/50 transition-colors group-hover:bg-[#0d142a]/20">
        <Arrow className="h-7 w-7 drop-shadow-[0_1px_3px_rgba(13,20,42,.9)]" strokeWidth={3} />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 top-full mt-2 whitespace-nowrap rounded-full bg-[#111a38] px-3.5 py-1.5 text-[15px] font-bold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {place.name}
      </span>
    </Link>
  );
}
