import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { clamp } from "../launch/geometry";
import { photoSrc, placePath, whenTaken, type Photo, type Place, type Shot } from "../../utils/places";
import { onEscape, skipBubble } from "../site/bubbles";
import CloseButton from "../site/CloseButton";
import { canAutoplay, enlarge, isStill } from "./videos";

interface PhotoViewerProps {
  shots: Shot[];
  /** Which one to open on. */
  start: number;
  /** The place whose page this opened from, if it was one. */
  here?: Place;
  onClose: (shot: Shot) => void;
}

/**
 * One photo at a time, as large as it goes, in a strip that runs through all of them.
 * Swiping, scrolling, arrow keys and the buttons all move along it.
 */
export default function PhotoViewer({ shots, start, here, onClose }: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  /** Where the strip is headed, which runs ahead of `index` when keys are pressed quickly. */
  const goal = useRef(start);
  const shot = shots[index];
  const { photo, place } = shot;

  const currentId = useEffectEvent(() => photo.id);
  const fit = useEffectEvent(() => {
    const strip = stripRef.current;
    strip?.scrollTo({ left: goal.current * strip.clientWidth, behavior: "instant" });
  });
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    const page = opener?.closest("dialog");
    dialog.showModal();
    dialog.focus();
    fit();
    const refit = () => fit();
    window.addEventListener("resize", refit);
    return () => {
      window.removeEventListener("resize", refit);
      const last = page?.querySelector<HTMLElement>(`[data-photo="${currentId()}"]`);
      dialog.close();
      // Leaves off at the last photo seen, rather than the first.
      if (last) last.focus();
      else if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  const move = (by: number) => {
    const strip = stripRef.current;
    if (!strip) return;
    goal.current = clamp(goal.current + by, 0, shots.length - 1);
    strip.scrollTo({ left: goal.current * strip.clientWidth, behavior: isStill() ? "instant" : "smooth" });
  };

  const settled = useRef(0);
  const onScroll = () => {
    const strip = stripRef.current;
    if (!strip) return;
    const at = clamp(Math.round(strip.scrollLeft / strip.clientWidth), 0, shots.length - 1);
    if (at !== index) setIndex(at);
    clearTimeout(settled.current);
    settled.current = window.setTimeout(() => (goal.current = at), 140);
  };
  useEffect(() => () => clearTimeout(settled.current), []);

  // A mouse wheel goes one photo per click. A trackpad swipe coasts, so that counts once.
  const wheel = useRef({ at: 0, moved: 0, size: 0 });
  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const last = wheel.current;
    const size = Math.abs(event.deltaY);
    const isNew = event.timeStamp - last.at > 120 || (event.timeStamp - last.moved > 320 && size >= last.size);
    last.at = event.timeStamp;
    last.size = size;
    if (!isNew || size < 4) return;
    last.moved = event.timeStamp;
    move(Math.sign(event.deltaY));
  };

  // Pulling a photo down puts it away.
  const pull = useRef<{ x: number; y: number; by: number } | null>(null);
  const shift = (by: number) => {
    const strip = stripRef.current;
    if (!strip) return;
    strip.style.transform = by ? `translateY(${by}px) scale(${1 - by / 2400})` : "";
    strip.style.transition = by ? "none" : "transform .25s";
  };
  const onPointerMove = (event: PointerEvent) => {
    const from = pull.current;
    if (!from) return;
    const down = event.clientY - from.y;
    from.by = down > 12 && down > Math.abs(event.clientX - from.x) * 1.5 ? down : 0;
    shift(from.by);
  };
  const onPointerEnd = (event: PointerEvent) => {
    const by = pull.current?.by ?? 0;
    pull.current = null;
    if (!by) return;
    if (event.type === "pointerup" && by > 90) onClose(shot);
    else shift(0);
  };

  const escape = onEscape(() => onClose(shot));
  const frame = "max-h-full max-w-full rounded-lg object-contain";
  const where = [place.name, place.region].filter(Boolean).join(", ");
  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-label={photo.alt ?? place.name}
      onCancel={escape.onCancel}
      onKeyDown={(event) => {
        escape.onKeyDown(event);
        const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!by || event.target instanceof HTMLVideoElement) return;
        event.preventDefault();
        move(by);
      }}
      onWheel={onWheel}
      onPointerDown={(event) => (pull.current = event.pointerType === "touch" && event.isPrimary ? { x: event.clientX, y: event.clientY, by: 0 } : null)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#0b1122] p-0 font-park text-cream antialiased outline-none [touch-action:pan-x_pinch-zoom] motion-safe:animate-appear"
    >
      <div
        ref={stripRef}
        onScroll={onScroll}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none] [touch-action:pan-x_pinch-zoom]"
      >
        {shots.map((item, position) => {
          const label = item.photo.alt ?? `${item.photo.video ? "Video" : "Photo"} from ${item.place.name}`;
          const isCurrent = position === index;
          return (
            <div
              key={item.photo.id}
              aria-hidden={!isCurrent}
              onClick={(event) => event.target === event.currentTarget && onClose(shot)}
              className="grid h-full w-full shrink-0 cursor-zoom-out grid-cols-[100%] grid-rows-[100%] snap-center snap-always place-items-center px-3 pb-[104px] pt-3 md:px-24 md:pb-[112px] md:pt-7"
            >
              {Math.abs(position - index) > 1 ? null : item.photo.video ? (
                <WholeVideo photo={item.photo} label={label} isCurrent={isCurrent} startsItself={position === start || canAutoplay()} onClose={() => onClose(shot)} />
              ) : (
                <img
                  src={photoSrc(item.photo, "full")}
                  alt={label}
                  width={item.photo.width}
                  height={item.photo.height}
                  draggable={false}
                  onClick={() => onClose(shot)}
                  className={`${frame} h-auto w-auto bg-cover bg-center`}
                  style={{ backgroundImage: `url(${photoSrc(item.photo, "small")})` }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 px-3 pb-[max(20px,env(safe-area-inset-bottom))] md:gap-5 md:pb-7">
        {[
          { by: -1, name: "Previous photo", Icon: ChevronLeft },
          { by: 1, name: "Next photo", Icon: ChevronRight },
        ].map(({ by, name, Icon }) => (
          <button
            key={name}
            onClick={() => move(by)}
            disabled={!shots[index + by]}
            aria-label={name}
            className={`pointer-events-auto grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-cream text-[#15244a] shadow-lg disabled:opacity-35 ${by > 0 ? "order-3" : ""}`}
          >
            <Icon className="h-7 w-7" strokeWidth={2.6} />
          </button>
        ))}
        <p className="order-2 min-w-0 flex-1 text-center text-[16px] font-medium leading-snug md:max-w-[420px] md:text-[18px]" aria-live="polite">
          {here === place ? (
            <span className="block truncate text-[18px] font-extrabold md:text-[21px]">{where}</span>
          ) : (
            <Link
              to={placePath(place)}
              replace={Boolean(here)}
              onClick={() => {
                skipBubble();
                if (!here) onClose(shot);
              }}
              className="pointer-events-auto block truncate text-[18px] font-extrabold decoration-[3px] underline-offset-4 hover:underline md:text-[21px]"
            >
              {where}
            </Link>
          )}
          {[whenTaken(photo), `${index + 1} of ${shots.length}`].filter(Boolean).join(" · ")}
        </p>
      </div>
      <CloseButton onClick={() => onClose(shot)} />
    </dialog>
  );
}

interface WholeVideoProps {
  photo: Photo;
  label: string;
  isCurrent: boolean;
  startsItself: boolean;
  onClose: () => void;
}

/** Takes up the same space as its still would, so nothing shifts when it starts. */
function WholeVideo({ photo, label, isCurrent, startsItself, onClose }: WholeVideoProps) {
  const { width, height } = photo;
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<ReturnType<typeof enlarge>>(undefined);

  useLayoutEffect(() => {
    if (!isCurrent) return videoRef.current?.pause();
    if (boxRef.current) videoRef.current ??= enlarge(boxRef.current, photo, label);
    if (startsItself) videoRef.current?.play();
  }, [isCurrent, startsItself, photo, label]);
  useLayoutEffect(
    () => () => {
      videoRef.current?.putBack();
      videoRef.current = undefined;
    },
    [],
  );

  return (
    <div className="grid h-full w-full place-items-center [container-type:size]" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div
        ref={boxRef}
        className="relative cursor-auto overflow-hidden rounded-lg"
        style={{ width: `min(100cqw, ${width}px, ${(100 * width) / height}cqh)`, aspectRatio: `${width} / ${height}` }}
      >
        <img src={photoSrc(photo, "full")} alt="" draggable={false} className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${photoSrc(photo, "small")})` }} />
      </div>
    </div>
  );
}
