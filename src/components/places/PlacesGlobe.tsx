import { useEffect, useEffectEvent, useRef, useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Globe as GlobeIcon, LayoutGrid } from "lucide-react";
import { photoSrc, placeBubble, placePath, placeSlug, places, tilesPath, type Place } from "../../utils/places";
import { findBubble, onEscape } from "../site/bubbles";
import { smoothstep } from "../launch/geometry";
import CloseButton from "../site/CloseButton";
import { Stars } from "../site/Scenery";
import { useBubbleDialog } from "../site/useBubbleDialog";
import { createGlobe, type Globe } from "./globe";
import PhotoTiles from "./PhotoTiles";
import { bestView, closest, clusterPlaces, createPins, groupPlaces, isClosest, mostOpened, seatFor, viewOf, zoomToSee } from "./pins";

const photoCount = (group: Place[]) => {
  const count = group.reduce((sum, place) => sum + place.photos.length, 0);
  return `${count} ${count === 1 ? "photo" : "photos"}`;
};
const isReplaced = () => false;
const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

interface PlacesGlobeProps {
  /** The place that's open on top, if any. */
  openPlace?: Place;
  /** Whether to show every photo in tiles instead. */
  isTiled: boolean;
}

/** Switches between the globe and the tiles. */
function ViewSwitch({ isTiled }: { isTiled: boolean }) {
  return (
    <nav aria-label="View" className="pointer-events-auto flex w-fit gap-1 rounded-full bg-[#111a38] p-1 shadow-[0_0_0_2px_rgba(255,243,228,.22)]">
      {[
        { to: "/places", label: "Globe", Icon: GlobeIcon, isCurrent: !isTiled },
        { to: tilesPath, label: "Photos", Icon: LayoutGrid, isCurrent: isTiled },
      ].map(({ to, label, Icon, isCurrent }) => (
        <Link
          key={to}
          to={to}
          replace
          aria-current={isCurrent ? "page" : undefined}
          className={`flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[17px] font-extrabold transition-colors min-[1200px]:px-5 min-[1200px]:text-[19px] ${isCurrent ? "bg-cream text-[#15244a]" : "hover:bg-cream/15"}`}
        >
          <Icon className="h-5 w-5" strokeWidth={2.4} /> {label}
        </Link>
      ))}
    </nav>
  );
}

const headingClass = "text-[50px] font-extrabold leading-[.9] tracking-[-.035em] min-[900px]:text-[clamp(64px,6.7vw,104px)]";

/** The Earth, as seen from the rocket, with a bubble for everywhere there are photos of. */
export default function PlacesGlobe({ openPlace, isTiled }: PlacesGlobeProps) {
  const navigate = useNavigate();
  const { dialogRef, edgeRef, worldRef, logoRef } = useBubbleDialog<HTMLDivElement>("crew", isReplaced);
  const hostRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<Globe>(undefined);
  /** Places that shared a bubble until it was opened out, and the view they were opened in. */
  const openedRef = useRef<{ places: Place[]; lat: number; lon: number; zoom: number }>(undefined);
  const firstPlace = useRef(openPlace);
  const [still] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [seat, setSeat] = useState(() => seatFor(innerWidth, innerHeight));
  const [groups, setGroups] = useState<Place[][]>(() => places.map((place) => [place]));

  const leave = useEffectEvent(() => navigate("/"));
  const isUncovered = useEffectEvent(() => !isTiled);

  useEffect(() => {
    const host = hostRef.current;
    const surface = surfaceRef.current;
    if (!host || !surface) return;
    const pins = createPins(surface, places, still);
    let heads = new Set(places);
    let groupedAt = 0;
    let wasClosest = false;
    let wasOpened = openedRef.current;
    let isOpen = Boolean(still || firstPlace.current);
    const opening = setTimeout(() => (isOpen = true), 1100);
    const globe = createGlobe({
      host,
      surface,
      seatFor,
      start: firstPlace.current ?? bestView(places, surface.clientWidth),
      still,
      closest,
      onFrame: (current, beats) => {
        const scale = current.seat.radius * current.view.zoom;
        const isNear = isClosest(current.view.zoom, current.size);
        // They close up again once you move on.
        const from = openedRef.current;
        const { width, height } = current.size;
        if (
          from &&
          (current.view.zoom < from.zoom * 0.95 ||
            Math.hypot(current.view.lat - from.lat, current.view.lon - from.lon) * (Math.PI / 180) * scale > Math.max(130, Math.min(width, height) * 0.25))
        )
          openedRef.current = undefined;
        const opened = openedRef.current;
        if (isNear !== wasClosest || opened !== wasOpened || Math.abs(scale / groupedAt - 1) > 0.04) {
          groupedAt = scale;
          wasClosest = isNear;
          wasOpened = opened;
          const next = opened ? opened.places.map((place) => [place]) : isNear ? clusterPlaces(places, scale, current.size.width) : groupPlaces(places, scale, current.size.width);
          if (next.length !== heads.size || next.some(([head]) => !heads.has(head))) {
            heads = new Set(next.map(([head]) => head));
            setGroups(next);
          }
        }
        surface.parentElement?.style.setProperty("--close", smoothstep(1.15, 1.7, current.view.zoom).toFixed(2));
        pins.update(current, beats, heads, isOpen && isUncovered());
      },
      onLeave: () => leave(),
    });
    globeRef.current = globe;
    if (firstPlace.current) globe.view.zoom = zoomToSee(firstPlace.current, places, globe);
    else if (!still) {
      // Spins into place from a little farther out.
      const { lat, lon } = globe.view;
      Object.assign(globe.view, { lat: lat * 0.4, lon: lon - 95, zoom: 0.8 });
      void globe.flyTo({ lat, lon }, 1, 1900);
    }
    const onResize = () => setSeat(seatFor(innerWidth, innerHeight));
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(opening);
      window.removeEventListener("resize", onResize);
      pins.stop();
      globe.stop();
    };
  }, [still]);

  /** As close as the globe goes, opens out the bubble a place shares with its neighbours. */
  const openOut = (place: Place, globe: Globe) => {
    if (!isClosest(globe.view.zoom, globe.size)) return false;
    const group = clusterPlaces(places, globe.seat.radius * globe.view.zoom, globe.size.width).find((item) => item.includes(place));
    if (!group || group.length === 1) return false;
    openedRef.current = { places: group, ...globe.view };
    return true;
  };
  const openOutBehind = useEffectEvent(openOut);

  // Out of sight behind a place, the globe turns to face it and then rests.
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !openPlace) return;
    let resting = 0;
    const covered = window.setTimeout(() => {
      if (!findBubble(placeBubble(openPlace))) {
        void globe.flyTo(openPlace, zoomToSee(openPlace, places, globe), 0);
        openOutBehind(openPlace, globe);
      }
      resting = window.setTimeout(() => globe.pause(true), 600);
    }, 950);
    return () => {
      clearTimeout(covered);
      clearTimeout(resting);
      globe.pause(false);
    };
  }, [openPlace]);

  // Nothing to see behind the tiles either.
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !isTiled || openPlace) return;
    const resting = setTimeout(() => globe.pause(true), 700);
    return () => {
      clearTimeout(resting);
      globe.pause(false);
    };
  }, [isTiled, openPlace]);

  const visit = async (place: Place) => {
    const globe = globeRef.current;
    if (!isTiled && globe) {
      if (!(await globe.flyTo(place, zoomToSee(place, places, globe)))) return;
      // Gives its bubble time to come out, so there's something to open from.
      if (openOut(place, globe)) await new Promise((done) => setTimeout(done, still ? 50 : 380));
    }
    navigate(placePath(place));
  };
  /** Goes in until the places in a bubble fill the view, each with a bubble of its own. */
  const separate = async (group: Place[], globe: Globe) => {
    const { zoom, ...middle } = viewOf(group, globe);
    if (!(await globe.flyTo(middle, zoom))) return;
    if (group.length <= mostOpened(globe.size.width)) openedRef.current = { places: group, ...globe.view };
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="title-places"
      {...onEscape(() => navigate("/"))}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 font-park text-cream antialiased outline-none backdrop:bg-transparent"
    >
      <div ref={edgeRef} className="absolute inset-0 bg-cream" />
      <div ref={worldRef} className="absolute inset-0 overflow-hidden bg-[linear-gradient(200deg,#070b18,#0d1734_55%,#17285a)]">
        <Stars count={190} seed={7} />
        <div
          ref={surfaceRef}
          inert={isTiled}
          onClick={(event) => {
            if (event.target instanceof Element && !event.target.closest("a")) openedRef.current = undefined;
          }}
          className={`group/map absolute inset-0 cursor-grab touch-none select-none overflow-hidden transition-[opacity,transform] duration-500 active:cursor-grabbing motion-reduce:transition-none ${isTiled ? "scale-90 opacity-0" : ""}`}
        >
          <div ref={hostRef} className="absolute inset-0" aria-hidden />
          <div
            ref={logoRef}
            data-fades
            className="pointer-events-none absolute rounded-full bg-[url(/images/headshot.webp)] bg-[length:auto_130%] bg-[50%_23.3%] opacity-0"
            style={{ left: seat.x - seat.radius, top: seat.y - seat.radius, width: seat.radius * 2, height: seat.radius * 2 }}
          />

          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            {places.map((place) => (
              <line
                key={placeSlug(place)}
                data-line={placeSlug(place)}
                data-hidden=""
                stroke="#fff3e4"
                strokeWidth={3}
                className="transition-opacity duration-300 data-[hidden]:opacity-0"
              />
            ))}
            {places.map((place) => (
              <circle
                key={placeSlug(place)}
                data-dot={placeSlug(place)}
                data-hidden=""
                r={6}
                fill="#ff6a3a"
                stroke="#fff3e4"
                strokeWidth={2.5}
                className="transition-opacity duration-300 data-[hidden]:opacity-0"
              />
            ))}
          </svg>
          {places.map((place) => {
            const group = groups.find(([head]) => head === place) ?? [place];
            return (
              <Link
                key={placeSlug(place)}
                to={placePath(place)}
                data-pin={placeSlug(place)}
                data-hidden=""
                draggable={false}
                onClick={(event) => {
                  const globe = globeRef.current;
                  if (group.length === 1 || !globe || !isPlainClick(event)) return;
                  event.preventDefault();
                  void separate(group, globe);
                }}
                className="group absolute left-0 top-0 block hover:z-10 focus-visible:z-10 transition-[visibility] duration-300 data-[hidden]:invisible"
              >
                <span className="flex flex-col items-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(.3,1.5,.6,1)] group-data-[hidden]:scale-0 group-data-[hidden]:opacity-0 motion-reduce:transition-none">
                  <img
                    data-bubble={placeBubble(place)}
                    src={photoSrc(place.photos[0], "dot")}
                    alt=""
                    draggable={false}
                    className="h-16 w-16 rounded-full object-cover shadow-[0_0_0_4px_#fff3e4,0_10px_26px_rgba(4,8,22,.5)] transition-shadow group-hover:shadow-[0_0_0_7px_#fff3e4,0_10px_26px_rgba(4,8,22,.5)] group-data-[small]/map:h-[52px] group-data-[small]/map:w-[52px] min-[900px]:h-[104px] min-[900px]:w-[104px] min-[900px]:group-data-[small]/map:h-[78px] min-[900px]:group-data-[small]/map:w-[78px]"
                  />
                  <span className="mt-[9px] block max-w-[140px] text-balance rounded-xl bg-[#111a38] px-3 pb-[7px] pt-1.5 text-center text-[17px] font-extrabold leading-[1.1] tracking-[-.01em] group-data-[small]/map:max-w-[118px] group-data-[small]/map:px-2.5 group-data-[small]/map:text-[15px] min-[900px]:max-w-[200px] min-[900px]:text-[21px] min-[900px]:group-data-[small]/map:max-w-[150px] min-[900px]:group-data-[small]/map:text-[17px] group-data-[packed]/map:absolute group-data-[packed]/map:top-full group-data-[packed]/map:w-max group-data-[packed]/map:opacity-0 group-data-[packed]/map:group-hover:opacity-100 group-data-[packed]/map:group-focus-visible:opacity-100">
                    {group.length === 1 ? place.name : `${place.name} and ${group.length - 1} more`}
                    <span className={`mt-px text-[15px] font-semibold tracking-normal group-data-[small]/map:max-[899px]:hidden min-[900px]:text-[16px] min-[900px]:group-data-[small]/map:text-[15px] ${group.length === 1 && place.photos.length === 1 ? "hidden" : "block"}`}>{photoCount(group)}</span>
                  </span>
                </span>
              </Link>
            );
          })}

          {/* Keeps the words readable once there's land behind them */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#0b1122e6,transparent_32%)] opacity-[var(--close,0)] min-[900px]:bg-[linear-gradient(90deg,#0b1122e6_6%,transparent_36%)]" />
        </div>

        {isTiled && (
          <div className="absolute inset-0 overflow-y-auto overscroll-contain min-[900px]:pl-[calc(5vw+clamp(260px,27vw,420px)+16px)]">
            {/* On a phone there's only room for the title until you start scrolling */}
            <p aria-hidden className={`px-5 pt-7 min-[900px]:hidden ${headingClass}`}>
              Places
              <br />
              I've been
            </p>
            <div className="sticky top-[24px] z-10 mb-6 mt-4 w-fit pl-5 min-[900px]:hidden">
              <ViewSwitch isTiled />
            </div>
            <PhotoTiles isCovered={Boolean(openPlace)} />
          </div>
        )}

        <div data-rise data-obstacle className={`pointer-events-none absolute left-5 top-7 min-[900px]:left-[5vw] min-[900px]:top-[7vh] ${isTiled ? "max-[899px]:sr-only" : ""}`}>
          <h2 id="title-places" className={headingClass}>
            Places
            <br />
            I've been
          </h2>
          <div className={`mt-4 min-[900px]:mt-6 ${isTiled ? "max-[899px]:hidden" : ""}`}>
            <ViewSwitch isTiled={isTiled} />
          </div>
        </div>
        <ul
          data-rise
          data-list
          data-obstacle
          className={`${isTiled ? "max-[899px]:!hidden" : ""} absolute inset-x-0 bottom-0 flex cursor-auto touch-pan-x gap-2 overflow-x-auto overscroll-contain px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 [scrollbar-width:none] min-[900px]:inset-x-auto min-[900px]:left-[5vw] min-[900px]:block min-[900px]:max-h-[54vh] min-[900px]:w-[clamp(260px,25vw,350px)] min-[900px]:touch-pan-y min-[900px]:scroll-pb-[10vh] min-[900px]:scroll-pt-6 min-[900px]:overflow-y-auto min-[900px]:p-0 min-[900px]:pb-[8vh] min-[900px]:pr-3 min-[900px]:pt-6 min-[900px]:[mask-image:linear-gradient(transparent,#000_24px,#000_calc(100%-12vh),transparent_calc(100%-2vh))]`}
        >
          {places.map((place) => (
            <li key={placeSlug(place)} className="shrink-0">
              <Link
                to={placePath(place)}
                data-return={placeBubble(place)}
                onClick={(event) => {
                  if (!isPlainClick(event)) return;
                  event.preventDefault();
                  void visit(place);
                }}
                className="flex min-h-[46px] items-center justify-between gap-2.5 whitespace-nowrap rounded-full bg-[#111a38]/90 px-4 text-[17px] font-bold decoration-[3px] underline-offset-[5px] hover:underline min-[900px]:min-h-[42px] min-[900px]:rounded-none min-[900px]:bg-transparent min-[900px]:px-0 min-[1200px]:text-[21px]"
              >
                <span className="min-w-0 truncate">{place.name}</span>
                <span className="font-medium" aria-label={photoCount([place])}>{place.photos.length}</span>
              </Link>
            </li>
          ))}
        </ul>
        <CloseButton onClick={() => navigate("/")} />
      </div>
    </dialog>
  );
}
