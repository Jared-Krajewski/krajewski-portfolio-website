import { useEffect, useEffectEvent } from "react";
import { clamp } from "./geometry";

/** How far to scroll, or drag a finger, past the top of the page. */
const WHEEL = 460;
const DRAG = 130;
/** A drag that starts within this much of the top can run on into a pull. */
const NEAR_TOP = 120;

interface PullOptions {
  /** Off while something else is open on top of the page. */
  isOn: boolean;
  /** Hears how far along the pull is, from 0 to 1, every time that changes. */
  onPull: (amount: number) => void;
  onStart: () => void;
  onFull: () => void;
}

/**
 * Notices someone scrolling up when the page is already at its top. Coasting in from
 * farther down doesn't count: it has to be a new scroll, and it slips back if they stop.
 */
export function usePull({ isOn, ...events }: PullOptions) {
  const onPull = useEffectEvent(events.onPull);
  const onStart = useEffectEvent(events.onStart);
  const onFull = useEffectEvent(events.onFull);

  // Otherwise the page would bounce, and a phone would reload it. That holds while the globe is opening too.
  useEffect(() => {
    const root = document.documentElement;
    root.style.overscrollBehaviorY = "none";
    return () => {
      root.style.overscrollBehaviorY = "";
    };
  }, []);

  useEffect(() => {
    if (!isOn) {
      // Stays full until whatever it opened has covered it.
      const timer = setTimeout(() => onPull(0), 900);
      return () => clearTimeout(timer);
    }
    let goal = 0;
    let shown = 0;
    let frame = 0;
    let lastFrame = 0;
    let lastPush = 0;
    let fingerFrom: number | null = null;

    const show = (now: number) => {
      const beats = clamp((now - lastFrame) / 16.7, 0, 4);
      lastFrame = now;
      if (fingerFrom === null && now - lastPush > 380) goal = Math.max(0, goal - 0.035 * beats);
      shown += (goal - shown) * (1 - Math.pow(0.8, beats));
      if (goal === 0 && shown < 0.004) shown = 0;
      onPull(shown);
      if (shown > 0.985) {
        frame = 0;
        onFull();
      } else frame = shown || goal ? requestAnimationFrame(show) : 0;
    };
    const pullTo = (amount: number) => {
      goal = clamp(amount);
      lastPush = performance.now();
      if (frame || !goal) return;
      onStart();
      lastFrame = lastPush;
      frame = requestAnimationFrame(show);
    };

    // A scroll that just closed something is still coasting, so the page waits for it to end.
    const opened = performance.now();
    let lastCoast = opened;
    const onCoast = (event: WheelEvent) => {
      const isOver = event.timeStamp - lastCoast > 140 || event.timeStamp - opened > 1800;
      lastCoast = event.timeStamp;
      if (isOver) window.removeEventListener("wheel", onCoast);
      else event.preventDefault();
    };
    window.addEventListener("wheel", onCoast, { passive: false });

    let lastWheel = 0;
    let lastPower = 0;
    let arrived = 0;
    let wasAtTop = window.scrollY <= 0;
    let isNewScroll = false;
    const onWheel = (event: WheelEvent) => {
      const now = event.timeStamp;
      const pause = now - lastWheel;
      const isAtTop = window.scrollY <= 0;
      lastWheel = now;
      if (isAtTop && !wasAtTop) arrived = now;
      wasAtTop = isAtTop;
      if (!isAtTop || event.deltaY >= 0 || event.ctrlKey) {
        isNewScroll = false;
        if (event.deltaY > 0) goal = 0;
        return;
      }
      const power = -event.deltaY * (event.deltaMode === 1 ? 33 : 1);
      // A swipe's momentum only fades, so getting stronger again means another swipe.
      if (pause > 140 || (now - arrived > 250 && power > lastPower * 1.6 + 4)) isNewScroll = true;
      lastPower = power;
      if (isNewScroll) pullTo(goal + power / WHEEL);
    };

    let canPull = false;
    const onTouchStart = () => {
      canPull = window.scrollY < NEAR_TOP;
      fingerFrom = null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!canPull) return;
      if (event.touches.length > 1 || window.scrollY > 0) {
        fingerFrom = null;
        return;
      }
      // Counts from wherever the page ran out.
      const finger = event.touches[0].clientY;
      fingerFrom ??= finger;
      const pulled = finger - fingerFrom;
      if (pulled <= 0 && !goal) return;
      if (event.cancelable) event.preventDefault();
      pullTo((pulled - 12) / DRAG);
    };
    const onTouchEnd = () => {
      fingerFrom = null;
      lastPush = 0;
    };

    // Only listens this closely near the top, so scrolling everywhere else stays smooth.
    let isListening = false;
    const onScroll = () => {
      const isNear = window.scrollY < NEAR_TOP;
      if (isNear === isListening) return;
      isListening = isNear;
      if (isNear) window.addEventListener("touchmove", onTouchMove, { passive: false });
      else window.removeEventListener("touchmove", onTouchMove);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onCoast);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [isOn]);
}
