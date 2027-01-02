import type { KeyboardEvent, SyntheticEvent } from "react";

/**
 * The round picture a page opens out of: a project on the trail, a place on the globe, or
 * the crew. There's nothing to find while it's marked data-hidden or off the screen.
 */
export const findBubble = (id: string) => {
  const bubble = document.querySelector<HTMLElement>(`[data-bubble="${id}"]`);
  if (!bubble || bubble.closest("[data-hidden]")) return null;
  const box = bubble.getBoundingClientRect();
  return box.bottom > 0 && box.right > 0 && box.top < innerHeight && box.left < innerWidth ? bubble : null;
};

/**
 * Where the next page should grow from. Set when a picture other than its usual bubble is
 * clicked, and forgotten once that page has opened.
 */
let origin: DOMRect | "none" | null = null;

export const openFrom = (picture: Element | null) => {
  origin = picture?.getBoundingClientRect() ?? null;
  setTimeout(() => (origin = null), 400);
};

/** Has the next page fade in instead, for when there's nothing sensible to grow it from. */
export const skipBubble = () => {
  origin = "none";
  setTimeout(() => (origin = null), 400);
};

export const nextOrigin = (id: string) =>
  origin === "none" ? null : (origin ?? findBubble(id)?.getBoundingClientRect() ?? null);

/**
 * For a dialog that animates shut. Browsers only let a page hold off one Escape in a row
 * through the cancel event, so this catches the key itself and leaves cancel for Android's
 * back gesture.
 */
export const onEscape = (close: () => void) => ({
  onKeyDown: (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key !== "Escape") return;
    event.preventDefault();
    close();
  },
  onCancel: (event: SyntheticEvent) => {
    event.stopPropagation();
    event.preventDefault();
    close();
  },
});
