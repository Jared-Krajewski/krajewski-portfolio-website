import { videoSrc, type Photo } from "../../utils/places";

interface Connection {
  saveData?: boolean;
}

export const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Whether videos can start without being asked to. */
export const canAutoplay = () =>
  !isStill() && !(navigator as Navigator & { connection?: Connection }).connection?.saveData;

/** See-through until it has something to show, so whatever still is under it shows first. */
export const makeVideo = (photo: Photo, size: "full" | "small") => {
  const video = document.createElement("video");
  video.className = "absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300";
  video.dataset.size = size;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "none";
  video.src = videoSrc(photo, size);
  return video;
};

const show = (video: HTMLVideoElement) => video.classList.remove("opacity-0");
const hasPicture = (video: HTMLVideoElement) => video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;

/** Says whether the browser let it play. */
export const play = async (video: HTMLVideoElement, isShown = true) => {
  if (isShown) {
    if (hasPicture(video)) show(video);
    else video.addEventListener("playing", () => show(video), { once: true });
  }
  try {
    await video.play();
    return true;
  } catch (error) {
    // Being paused again before it got going doesn't count.
    return error instanceof DOMException && error.name === "AbortError";
  }
};

/** Stops it downloading, which taking it off the page doesn't. */
export const discard = (video: HTMLVideoElement) => {
  video.remove();
  video.pause();
  video.removeAttribute("src");
  video.load();
};

/** What the video is showing right now, to leave in its place. */
const freeze = (video: HTMLVideoElement) => {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.className = "absolute inset-0 h-full w-full object-cover";
  canvas.getContext("2d")?.drawImage(video, 0, 0);
  return canvas;
};

/** Gets `next` to the same moment as `current`, out of sight, then shows it on top. */
const takeOver = (next: HTMLVideoElement, current: HTMLVideoElement) => {
  let frame = 0;
  const step = () => {
    const behind = current.currentTime - next.currentTime;
    if (next.seeking || next.paused || !hasPicture(next)) {
      // Not ready yet
    } else if (Math.abs(behind) < 0.03) {
      next.playbackRate = 1;
      next.controls = true;
      return show(next);
    } else if (Math.abs(behind) > 1) {
      next.currentTime = current.currentTime;
    } else {
      next.playbackRate = behind > 0 ? 1.5 : 0.5;
    }
    frame = requestAnimationFrame(step);
  };
  next.addEventListener("loadedmetadata", () => (next.currentTime = current.currentTime), { once: true });
  void play(next, false);
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
};

/**
 * Shows a whole video in `box`. If it's already playing in a tile on the page underneath, that same
 * video moves over and back again, so it never stops. A small one plays until the full one catches up.
 */
export const enlarge = (box: HTMLElement, photo: Photo, label: string) => {
  const page = box.closest("dialog")?.parentElement?.closest("dialog");
  const tile = page?.querySelector<HTMLElement>(`[data-video="${photo.id}"]`);
  const playing = tile?.querySelector("video");
  const moved = playing && (playing.dataset.size === "full" || hasPicture(playing)) ? playing : undefined;
  const isSmall = moved?.dataset.size === "small";
  const main = moved && !isSmall ? moved : makeVideo(photo, "full");
  main.ariaLabel = label;

  let frozen: HTMLCanvasElement | undefined;
  if (tile && moved) {
    if (hasPicture(moved)) tile.append((frozen = freeze(moved)));
    box.append(moved);
  }
  let stop: (() => void) | undefined;
  if (isSmall) {
    box.append(main);
    stop = takeOver(main, moved);
  } else {
    main.controls = true;
    if (!moved) {
      // Right away, so there's something to press if it doesn't start by itself.
      show(main);
      box.append(main);
    }
  }

  return {
    play: () => {
      if (moved) void play(moved);
      if (main !== moved) void play(main, !isSmall);
    },
    pause: () => {
      moved?.pause();
      main.pause();
    },
    putBack: () => {
      stop?.();
      if (main !== moved) {
        // It may have been paused or skipped along while it was large.
        if (moved && !main.classList.contains("opacity-0") && Math.abs(main.currentTime - moved.currentTime) > 0.3) moved.currentTime = main.currentTime;
        discard(main);
      }
      if (!moved) return;
      moved.controls = false;
      tile?.append(moved);
      frozen?.remove();
    },
  };
};
