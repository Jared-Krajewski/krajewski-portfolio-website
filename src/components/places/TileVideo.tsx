import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Photo } from "../../utils/places";
import { canAutoplay, discard, makeVideo, play } from "./videos";

interface TileVideoProps {
  photo: Photo;
  size: "full" | "small";
  /** While something else is open on top. */
  isCovered: boolean;
  /** Marks it as a video if it can't play by itself. */
  children: ReactNode;
}

/** Plays a video over its still whenever that's on screen, cropped just the same. */
export default function TileVideo({ photo, size, isCovered, children }: TileVideoProps) {
  const tileRef = useRef<HTMLSpanElement>(null);
  const [isMoving, setIsMoving] = useState(canAutoplay);
  const [isSeen, setIsSeen] = useState(false);

  useEffect(() => {
    const tile = tileRef.current;
    if (!tile || !isMoving) return;
    const video = makeVideo(photo, size);
    tile.append(video);
    const observer = new IntersectionObserver((entries) => setIsSeen(entries[entries.length - 1].isIntersecting), { threshold: 0.15 });
    observer.observe(tile);
    return () => {
      observer.disconnect();
      discard(video);
    };
  }, [photo, size, isMoving]);

  const isPlaying = isSeen && !isCovered;
  useEffect(() => {
    // It isn't here while it's enlarged.
    const video = tileRef.current?.querySelector("video");
    if (!video) return;
    if (isPlaying) void play(video).then((isAllowed) => isAllowed || setIsMoving(false));
    else video.pause();
  }, [isPlaying]);

  return (
    <>
      <span ref={tileRef} data-video={photo.id} aria-hidden className="absolute inset-0" />
      {!isMoving && children}
    </>
  );
}
