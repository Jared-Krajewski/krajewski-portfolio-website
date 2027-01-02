import { useEffect, useRef } from "react";
import { usePresence } from "framer-motion";
import { findBubble, nextOrigin } from "./bubbles";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const middleOf = (box: DOMRect) => ({
  x: box.left + box.width / 2,
  y: box.top + box.height / 2,
});
const circle = (radius: number, { x, y }: { x: number; y: number }) =>
  `circle(${radius}px at ${x}px ${y}px)`;
/** Big enough to reach the farthest corner of the screen. */
const fullRadius = ({ x, y }: { x: number; y: number }) =>
  Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 24;

/**
 * Opens a full-screen dialog out of a round picture, and shrinks it back in when it leaves,
 * including when the browser's back button closes it.
 *
 * `worldRef` is the page, `edgeRef` a slightly larger circle behind it, and `logoRef` the
 * picture that flies to its new spot, dissolving on the way if it's marked data-fades.
 * Anything marked data-rise drifts in around them.
 * `isReplaced` says whether another page just like this one is opening on top.
 */
export function useBubbleDialog<Logo extends HTMLElement = HTMLImageElement>(id: string, isReplaced: () => boolean) {
  const [isPresent, remove] = usePresence();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<Logo>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const world = worldRef.current;
    const edge = edgeRef.current;
    const logo = logoRef.current;
    if (!dialog || !world || !edge || !logo) return;
    dialog.showModal();
    dialog.focus();

    const from = nextOrigin(id);
    const animations: Animation[] = [];
    if (isStill() || !from) {
      animations.push(dialog.animate([{ opacity: 0 }, { opacity: 1 }], 200));
    } else {
      const start = middleOf(from);
      const end = middleOf(logo.getBoundingClientRect());
      const radius = from.width / 2;
      const size = from.width / logo.offsetWidth;
      const lifted = { x: start.x, y: start.y - radius * 0.35 };
      const grow = (extra: number) => [
        { clipPath: circle(radius + extra, start), easing: "cubic-bezier(.3,1.5,.6,1)" },
        { clipPath: circle(radius * 1.32 + extra * 2, lifted), offset: 0.26, easing: "cubic-bezier(.7,0,.25,1)" },
        { clipPath: circle(fullRadius(start) + extra * 4, start) },
      ];
      const timing = { duration: 820, fill: "backwards" as const };
      animations.push(
        world.animate(grow(0), timing),
        edge.animate(grow(5), timing),
        logo.animate(
          [
            { transform: `translate(${start.x - end.x}px, ${start.y - end.y}px) scale(${size})`, easing: "cubic-bezier(.3,1.5,.6,1)" },
            { transform: `translate(${lifted.x - end.x}px, ${lifted.y - end.y}px) scale(${size * 1.28})`, offset: 0.26, easing: "cubic-bezier(.65,0,.2,1)" },
            { transform: "none" },
          ],
          timing,
        ),
      );
      if ("fades" in logo.dataset)
        animations.push(logo.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0, offset: 0.9 }, { opacity: 0 }], timing));
      // Everything else drifts out from where the bubble was.
      dialog.querySelectorAll<HTMLElement>("[data-rise]").forEach((element, order) => {
        const at = middleOf(element.getBoundingClientRect());
        const pull = element.dataset.rise === "far" ? 0.42 : 0.12;
        animations.push(
          element.animate(
            [
              { opacity: 0, transform: `translate(${(start.x - at.x) * pull}px, ${(start.y - at.y) * pull}px) scale(${1 - pull})` },
              { opacity: 1, transform: "none" },
            ],
            { duration: 620, delay: 300 + Math.min(order, 9) * 55, easing: "cubic-bezier(.2,.9,.25,1)", fill: "backwards" },
          ),
        );
      });
    }
    return () => {
      animations.forEach((animation) => animation.cancel());
      dialog.close();
    };
  }, [id]);

  // Leaving: back into the bubble, or straight away if another one just opened on top.
  useEffect(() => {
    if (isPresent) return;
    const dialog = dialogRef.current;
    const world = worldRef.current;
    const edge = edgeRef.current;
    const logo = logoRef.current;
    if (isReplaced()) {
      const timer = setTimeout(remove, 850);
      return () => clearTimeout(timer);
    }
    const bubble = findBubble(id);
    const finish = () => {
      // Nothing outside an open dialog can take focus, so it has to close first.
      dialog?.close();
      const opener =
        document.querySelector(`[data-return="${id}"]`) ?? document.querySelector(`[data-bubble="${id}"]`)?.closest("a");
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
      remove();
    };
    if (!dialog || !world || !edge || !logo || !bubble || isStill()) {
      const fade = dialog?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
      if (fade) fade.onfinish = finish;
      else finish();
      return;
    }
    const to = bubble.getBoundingClientRect();
    const end = middleOf(to);
    const start = middleOf(logo.getBoundingClientRect());
    const timing = { duration: 560, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" as const };
    dialog.querySelectorAll<HTMLElement>("[data-rise]").forEach((element) =>
      element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }),
    );
    edge.animate([{ clipPath: circle(fullRadius(end) + 20, end) }, { clipPath: circle(to.width / 2 + 4, end) }], timing);
    logo.animate(
      [{ transform: "none" }, { transform: `translate(${end.x - start.x}px, ${end.y - start.y}px) scale(${to.width / logo.offsetWidth})` }],
      timing,
    );
    if ("fades" in logo.dataset) logo.animate([{ opacity: 0 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], timing);
    world.animate([{ clipPath: circle(fullRadius(end), end) }, { clipPath: circle(to.width / 2, end) }], timing).onfinish = () => {
      finish();
      bubble.animate(
        [{ transform: "scale(1)" }, { transform: "scale(.84)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }],
        { duration: 380, easing: "ease-out" },
      );
    };
  }, [isPresent, isReplaced, remove, id]);

  return { dialogRef, edgeRef, worldRef, logoRef };
}
