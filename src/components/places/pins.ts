import { clamp } from "../launch/geometry";
import { placeSlug, type Place } from "../../utils/places";
import type { Globe, Seat, Size, Spot } from "./globe";

const RAD = Math.PI / 180;

export const isCompact = (width: number) => width < 900;

export const seatFor = (width: number, height: number): Seat =>
  isCompact(width)
    ? { x: width * 0.5 + 20, y: height * 0.63, radius: Math.min(width * 0.846, height * 0.42) }
    : { x: width * 0.632, y: height * 0.57, radius: Math.min(width * 0.33, height * 0.513) };

const angleBetween = (a: Spot, b: Spot) =>
  Math.acos(
    clamp(
      Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD) +
        Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lon - b.lon) * RAD),
      -1,
    ),
  );

/** The side of the Earth with the most places on it. */
export const bestView = (places: Place[], width: number): Spot => {
  const reach = isCompact(width) ? 0.45 : 1.15;
  let best = { lat: 38, lon: -54 };
  let most = 0;
  for (let lat = -20; lat <= 44; lat += 8)
    for (let lon = -180; lon < 180; lon += 6) {
      const angles = places.map((place) => angleBetween(place, { lat, lon }));
      const inView = angles.filter((angle) => angle < reach);
      // Ties go to the view with everything closest to the middle.
      const score = inView.length * 100 - inView.reduce((sum, angle) => sum + angle ** 4, 0);
      if (score > most) {
        most = score;
        best = { lat, lon };
      }
    }
  return best;
};

/** Dots closer together than this, in pixels, always share a bubble. */
const touching = (width: number) => (isCompact(width) ? 32 : 42);

/** Puts each place with the first one that's within `spread` pixels of it. */
export const clusterPlaces = (places: Place[], scale: number, width: number, spread = touching(width)) => {
  const groups: Place[][] = [];
  for (const place of places) {
    const home = groups.find(([head]) => angleBetween(head, place) < spread / scale);
    if (home) home.push(place);
    else groups.push([place]);
  }
  return groups;
};

/**
 * Gathers places that would crowd each other into one bubble. `scale` is how many pixels
 * the globe's radius is, so zooming in breaks the groups back up.
 */
export const groupPlaces = (places: Place[], scale: number, width: number) => {
  const elbowRoom = (isCompact(width) ? 120 : 170) / scale;
  /** The most neighbours a bubble can have up close, and in the wider area around it. */
  const [most, mostAround] = width < 360 ? [2, 2] : isCompact(width) ? [3, 3] : [4, 7];
  let groups: Place[][] = [];
  for (let spread = touching(width); spread < 300; spread += 10) {
    groups = clusterPlaces(places, scale, width, spread);
    const isCrowded = groups.some(([head]) => {
      const distances = groups.map(([other]) => angleBetween(head, other));
      return (
        distances.filter((distance) => distance < elbowRoom).length - 1 > most ||
        distances.filter((distance) => distance < elbowRoom * 2.2).length - 1 > mostAround
      );
    });
    if (!isCrowded) break;
  }
  return groups;
};

/** As far in as the globe goes. Only places that are nearly touching still share a bubble there. */
export const closest = ({ width, height }: Size) => (isCompact(width) ? clamp(5600 / height, 7.5, 10) : 8);
export const isClosest = (zoom: number, size: Size) => zoom > closest(size) * 0.97;

/** How far to zoom in for a place to get a bubble of its own, or as close to that as it gets. */
export const zoomToSee = (place: Place, places: Place[], globe: Globe) => {
  const { width } = globe.size;
  for (let zoom = globe.view.zoom; zoom < closest(globe.size); zoom += 0.5)
    if (groupPlaces(places, globe.seat.radius * zoom, width).some((group) => group.length === 1 && group[0] === place)) return zoom;
  return closest(globe.size);
};

/** The view that a bubble's places fill, or as far in as the globe goes if they're closer together than that. */
export const viewOf = (group: Place[], { seat, size, view }: Globe) => {
  const middleOf = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
  const lat = middleOf(group.map((place) => place.lat));
  // Measured from the first one, for groups on both sides of the date line.
  const east = group.map((place) => ((place.lon - group[0].lon + 540) % 360) - 180);
  const lon = group[0].lon + middleOf(east);
  const reachX = ((Math.max(...east) - Math.min(...east)) / 2) * RAD * Math.cos(lat * RAD);
  const reachY = ((Math.max(...group.map((place) => place.lat)) - Math.min(...group.map((place) => place.lat))) / 2) * RAD;
  const [beside, above] = isCompact(size.width) ? [50, 80] : [110, 130];
  const list = isCompact(size.width) ? 0 : size.width * 0.05 + 350;
  const roomX = Math.max(80, Math.min(size.width - seat.x, seat.x - list) - beside);
  const roomY = Math.max(80, Math.min(seat.y, size.height - seat.y) - above);
  const fit = Math.min(roomX / Math.max(reachX, 1e-6), roomY / Math.max(reachY, 1e-6)) / seat.radius;
  return { lat, lon, zoom: Math.min(closest(size), Math.max(fit, view.zoom * 1.5)) };
};

/** The most places a click opens out at once. Bigger groups come apart into smaller ones first. */
export const mostOpened = (width: number) => (width < 360 ? 4 : isCompact(width) ? 7 : 9);

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Point {
  x: number;
  y: number;
}

interface Pin {
  place: Place;
  bubble: HTMLElement;
  line: SVGLineElement;
  dot: SVGCircleElement;
  /** Which way the bubble leans from its dot, away from its neighbours. */
  away: Point;
  /** The spot found for it the last time the globe stopped, measured from its dot. */
  fanned: Point;
  /** The same, while that's still being worked out. */
  draft: Point;
  /** Where the bubble is trying to be and where it's drawn, measured from its dot. */
  goal: Point;
  shown: Point;
  isHidden: boolean;
  /** Whether there's no good spot for it, so it stays a dot for now. */
  isCramped: boolean;
  width: number;
  height: number;
}

const GAP = 10;

const sizeOf = (width: number, isSmall: boolean) => (isCompact(width) ? (isSmall ? 52 : 64) : isSmall ? 78 : 104);
/** Bubbles shrink once they've nearly all come out, and on small windows, where there's less room around the list. */
const needsSmall = (zoom: number, size: Size) =>
  isClosest(zoom, size) || (!isCompact(size.width) && (size.width - 350) * size.height < 850_000);

/** Whether there are too many bubbles to fit all their names on the page too. */
const isPacked = (count: number, { width, height }: Size, obstacles: Box[]) => {
  const taken = obstacles.reduce(
    (sum, { left, top, right, bottom }) =>
      sum + (Math.min(right, width) - Math.max(left, 0)) * (Math.min(bottom, height) - Math.max(top, 0)),
    0,
  );
  return count * (isCompact(width) ? 11_000 : 20_000) > (width * height - taken) * 0.42;
};

/** The closest a bubble gets to the edge of the page. */
const EDGE = { x: 12, y: 16 };
const boxAt = ({ width, height }: Pin, { x, y }: Point, size: number): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - size / 2,
  bottom: y - size / 2 + height,
});
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) + GAP) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) + GAP);
const turns = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0;
/** Whether the line from `a` to `b` crosses the one from `c` to `d`. */
const crosses = (a: Point, b: Point, c: Point, d: Point) =>
  turns(a, c, d) !== turns(b, c, d) && turns(a, b, c) !== turns(a, b, d);
const cutsThrough = (a: Point, b: Point, { left, top, right, bottom }: Box) =>
  crosses(a, b, { x: left, y: top }, { x: right, y: bottom }) || crosses(a, b, { x: right, y: top }, { x: left, y: bottom });
/** Whether a line passes so close to a dot that it looks like it belongs to it. */
const grazes = (from: Point, to: Point, dot: Point) => {
  const x = to.x - from.x;
  const y = to.y - from.y;
  const along = ((dot.x - from.x) * x + (dot.y - from.y) * y) / (x * x + y * y);
  return along > 0 && along < 1 && Math.hypot(from.x + x * along - dot.x, from.y + y * along - dot.y) < 9;
};
const holds = (box: Box, { x, y }: Point) => x > box.left - 7 && x < box.right + 7 && y > box.top - 7 && y < box.bottom + 7;

/** A bubble's dot, where it is on the page. */
interface Seen {
  pin: Pin;
  x: number;
  y: number;
}

const ANGLES = Array.from({ length: 24 }, (_, step) => (step * Math.PI) / 12);
/** How far a bubble can be from its dot, for the smaller bubbles. */
const RINGS = [64, 84, 106, 130, 158, 190, 226, 268, 316, 372];

/**
 * Finds room for every bubble at once. Each in turn moves to the best spot around its dot,
 * close by and on the page, with nothing covered and no lines crossed, until they're all happy.
 *
 * Yields between steps so it can be spread over several frames. Nothing moves until it's done.
 */
function* fanOut(seen: Seen[], size: number, page: Size, obstacles: Box[]): Generator<void, void> {
  // Shortest first, so the long ones can be ruled out without checking them.
  const reach = size / 78;
  const options = RINGS.flatMap((ring) => ANGLES.map((angle) => ({ x: Math.cos(angle) * ring * reach, y: Math.sin(angle) * ring * reach })));
  const endOf = ({ pin, x, y }: Seen): Point => ({ x: x + pin.draft.x, y: y + pin.draft.y });
  const othersOf = (one: Seen, all = seen) =>
    all.flatMap((other) => {
      const end = endOf(other);
      return other === one ? [] : [{ dot: other, end, box: boxAt(other.pin, end, size) }];
    });
  /** How bad a spot is. Gives up early once it's worse than `limit`. */
  const costOf = (one: Seen, spot: Point, others: ReturnType<typeof othersOf>, limit = Infinity) => {
    const { pin } = one;
    const length = Math.hypot(spot.x, spot.y);
    let cost = length * (1 + length / 400) - ((spot.x * pin.away.x + spot.y * pin.away.y) / length) * size * 0.3;
    if (cost > limit) return cost;
    const end = { x: one.x + spot.x, y: one.y + spot.y };
    const box = boxAt(pin, end, size);
    const outside =
      Math.max(0, EDGE.x - box.left) + Math.max(0, box.right - page.width + EDGE.x) +
      Math.max(0, EDGE.y - box.top) + Math.max(0, box.bottom - page.height + EDGE.y);
    if (outside) cost += 2000 + outside * 20;
    for (const obstacle of obstacles) if (overlap(box, obstacle)) cost += 4000;
    for (const other of others) {
      if (cost > limit) return cost;
      const covered = overlap(box, other.box);
      if (covered) cost += 3000 + covered;
      if (holds(box, other.dot)) cost += 1200;
      if (holds(other.box, one)) cost += 1200;
      if (crosses(one, end, other.dot, other.end)) cost += 900;
      if (cutsThrough(one, end, other.box)) cost += 700;
      if (cutsThrough(other.dot, other.end, box)) cost += 700;
      if (grazes(one, end, other.dot) || grazes(other.dot, other.end, one)) cost += 120;
    }
    return cost;
  };
  function* arrange() {
    for (let round = 0; round < 16; round++) {
      let isSettled = true;
      for (const one of seen) {
        const { pin } = one;
        const others = othersOf(one);
        let best = { spot: pin.draft, cost: costOf(one, pin.draft, others) };
        for (const spot of options) {
          const cost = costOf(one, spot, others, best.cost);
          if (cost < best.cost - 1) best = { spot, cost };
        }
        if (best.spot !== pin.draft) isSettled = false;
        pin.draft = best.spot;
        // Two lines that cross always come undone by trading bubbles.
        for (const other of seen) {
          if (other === one) continue;
          const end = endOf(one);
          const otherEnd = endOf(other);
          if (!crosses(one, end, other, otherEnd)) continue;
          pin.draft = { x: otherEnd.x - one.x, y: otherEnd.y - one.y };
          other.pin.draft = { x: end.x - other.x, y: end.y - other.y };
          isSettled = false;
        }
      }
      yield;
      if (isSettled) break;
    }
  }

  // Keeps where things already are if that can work, so bubbles don't jump around for nothing.
  // If not, it's worth trying a few other ways in and taking the best.
  const middle = {
    x: seen.reduce((sum, { x }) => sum + x, 0) / seen.length,
    y: seen.reduce((sum, { y }) => sum + y, 0) / seen.length,
  };
  const toward = (x: number, y: number, far: number) => {
    const length = Math.hypot(x, y) || 1;
    return { x: (x / length) * size * far, y: (y / length) * size * far };
  };
  const random = (seed: number) => (Math.sin(seed * 127.1) * 43758.5) % 1;
  const starts: ((one: Seen, index: number) => Point)[] = [
    ({ pin }) => pin.fanned,
    ({ pin }) => toward(pin.away.x, pin.away.y, 1),
    ({ x, y }) => toward(x - middle.x, y - middle.y, 2.5),
    ({ x, y }) => toward((x - middle.x) * 3, y - middle.y, 2),
    ...Array.from({ length: 10 }, (_, attempt) => ({ x, y }: Seen, index: number) =>
      toward(x - middle.x + random(index + attempt * 50) * 160, y - middle.y + random(index + attempt * 50 + 25) * 160, 2)),
  ];
  let best = { cost: Infinity, spots: [] as Point[] };
  for (const [attempt, start] of starts.entries()) {
    seen.forEach((one, index) => (one.pin.draft = start(one, index)));
    yield* arrange();
    const costs = seen.map((one) => costOf(one, one.pin.draft, othersOf(one)));
    // What's already there gets a head start.
    const cost = costs.reduce((sum, each) => sum + each, 0) * (attempt ? 1 : 0.8);
    if (cost < best.cost) best = { cost, spots: seen.map(({ pin }) => pin.draft) };
  }
  seen.forEach(({ pin }, index) => (pin.fanned = pin.draft = best.spots[index]));

  // Rather than cover something up, the ones that fit worst stay dots until there's more room.
  let fitting = seen;
  for (;;) {
    const costs = fitting.map((one) => costOf(one, one.pin.draft, othersOf(one, fitting)));
    const worst = Math.max(...costs);
    if (!(worst >= 2000)) break;
    fitting = fitting.filter((_, index) => index !== costs.indexOf(worst));
  }
  seen.forEach((one) => (one.pin.isCramped = !fitting.includes(one)));
}

/** Keeps every bubble near its dot without covering its neighbours, the title or the list. */
export function createPins(surface: HTMLElement, places: Place[], still: boolean) {
  const find = <T extends Element>(name: string, place: Place) =>
    surface.querySelector<T>(`[data-${name}="${placeSlug(place)}"]`);
  const pins = places.flatMap((place): Pin[] => {
    const bubble = find<HTMLElement>("pin", place);
    const line = find<SVGLineElement>("line", place);
    const dot = find<SVGCircleElement>("dot", place);
    if (!bubble || !line || !dot) return [];
    const lean = { x: 0, y: -0.02 };
    for (const other of places) {
      if (other === place) continue;
      const x = (place.lon - other.lon) * Math.cos(place.lat * RAD);
      const y = other.lat - place.lat;
      const apart = Math.max(0.05, Math.hypot(x, y));
      lean.x += x / apart ** 2;
      lean.y += y / apart ** 2;
    }
    const length = Math.hypot(lean.x, lean.y);
    const away = { x: lean.x / length, y: lean.y / length };
    return [{ place, bubble, line, dot, away, fanned: { x: away.x * 78, y: away.y * 78 }, draft: away, goal: { x: 0, y: 0 }, shown: { x: 0, y: 0 }, isHidden: true, isCramped: false, width: 0, height: 0 }];
  });

  let obstacles: Box[] = [];
  /** The view the bubbles were last fanned out for, and how long it's been holding still. */
  let fannedFor = "";
  let search: ReturnType<typeof fanOut> | null = null;
  let lastView = "";
  let lastHeads: Set<Place> | undefined;
  let rested = 0;
  const measureBubbles = () =>
    pins.forEach((pin) => {
      pin.width = pin.bubble.offsetWidth;
      pin.height = pin.bubble.offsetHeight;
    });
  const measure = () => {
    fannedFor = "";
    measureBubbles();
    obstacles = [...(surface.parentElement ?? surface).querySelectorAll<HTMLElement>("[data-obstacle]")].map((element) => {
      const { offsetLeft: left, offsetTop: top } = element;
      const bottom = top + element.offsetHeight;
      // Takes in the gap beside it too, so nothing gets stuck against the edge of the page.
      return {
        left: left < surface.clientWidth * 0.1 ? -9999 : left,
        top: top < surface.clientHeight * 0.1 ? -9999 : top,
        right: left + element.offsetWidth,
        bottom: bottom > surface.clientHeight * 0.9 ? 9999 : bottom,
      };
    });
    // The close button
    obstacles.push({ left: surface.clientWidth - 90, top: -9999, right: 9999, bottom: 90 });
  };
  const observer = new ResizeObserver(measure);
  observer.observe(surface);
  pins.forEach((pin) => observer.observe(pin.bubble));
  measure();

  /** How far to slide `box` along one axis to clear `other`, or null if they don't touch. */
  const clearance = (box: Box, other: Box) => {
    const x = Math.min(box.right - other.left, other.right - box.left) + GAP;
    const y = Math.min(box.bottom - other.top, other.bottom - box.top) + GAP;
    if (x <= 0 || y <= 0) return null;
    const toRight = box.left + box.right > other.left + other.right;
    const toBottom = box.top + box.bottom > other.top + other.bottom;
    return x < y ? { x: toRight ? x : -x, y: 0 } : { x: 0, y: toBottom ? y : -y };
  };

  return {
    /** `heads` are the places with a bubble of their own right now. */
    update(globe: Globe, beats: number, heads: Set<Place>, isOpen: boolean) {
      const { width, height } = globe.size;
      const isSmall = needsSmall(globe.view.zoom, globe.size);
      if (surface.hasAttribute("data-small") !== isSmall) {
        surface.toggleAttribute("data-small", isSmall);
        surface.removeAttribute("data-packed");
        measure();
      }
      const size = sizeOf(width, isSmall);
      const inView: Seen[] = [];
      for (const pin of pins) {
        const { x, y, facing } = globe.project(pin.place);
        const isBehindWords = obstacles.some(({ left, top, right, bottom }) => x > left + 50 && x < right - 50 && y > top + 12 && y < bottom - 12);
        const isOnScreen = facing > 0.25 && x > -6 && y > -6 && x < width + 6 && y < height + 6 && !isBehindWords;
        pin.dot.toggleAttribute("data-hidden", !isOpen || !isOnScreen);
        pin.dot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        const isHidden = !isOpen || !isOnScreen || !heads.has(pin.place);
        if (isHidden) pin.isCramped = false;
        pin.bubble.toggleAttribute("data-hidden", isHidden || pin.isCramped);
        pin.line.toggleAttribute("data-hidden", isHidden || pin.isCramped);
        if (!isHidden) {
          // Starts out on its own side, so neighbours don't get tangled up sorting it out.
          if (pin.isHidden) {
            pin.goal = { ...pin.fanned };
            pin.shown = { ...pin.goal };
          }
          inView.push({ pin, x, y });
        }
        pin.isHidden = isHidden;
      }

      // Every bubble gets its spot once the globe stops moving, and keeps it until it stops again.
      const view = [inView.length, globe.view.lat.toFixed(3), globe.view.lon.toFixed(3), globe.view.zoom.toFixed(3), width, height].join();
      rested = view === lastView ? rested + beats : 0;
      lastView = view;
      if (heads !== lastHeads && rested > 8) fannedFor = "";
      lastHeads = heads;
      if (isOpen && fannedFor !== view && (rested > 8 || !fannedFor)) {
        const packed = isClosest(globe.view.zoom, globe.size) && isPacked(inView.length, globe.size, obstacles);
        if (surface.hasAttribute("data-packed") !== packed) {
          surface.toggleAttribute("data-packed", packed);
          measureBubbles();
        }
        fannedFor = view;
        search = fanOut(inView, size, globe.size, obstacles);
      } else if (fannedFor !== view) search = null;
      for (const began = performance.now(); search && performance.now() - began < 4; ) if (search.next().done) search = null;
      const hasSpots = fannedFor === view && !search;
      if (hasSpots) inView.forEach(({ pin }) => (pin.goal = { ...pin.fanned }));

      const boxOf = ({ pin, x, y }: Seen) => boxAt(pin, { x: x + pin.goal.x, y: y + pin.goal.y }, size);
      const settle = hasSpots ? 0 : still ? 60 : 1;
      for (let round = 0; round < settle; round++) {
        const ease = 1 - Math.pow(0.92, still ? 1 : beats);
        for (const { pin } of inView) {
          pin.goal.x += (pin.fanned.x - pin.goal.x) * ease;
          pin.goal.y += (pin.fanned.y - pin.goal.y) * ease;
        }
        for (let pass = 0; pass < 10; pass++) {
          const shown = inView.filter(({ pin }) => !pin.isCramped);
          shown.forEach((one, index) => {
            for (const other of shown.slice(index + 1)) {
              const push = clearance(boxOf(one), boxOf(other));
              if (!push) continue;
              one.pin.goal.x += push.x / 2;
              one.pin.goal.y += push.y / 2;
              other.pin.goal.x -= push.x / 2;
              other.pin.goal.y -= push.y / 2;
            }
          });
          for (const one of shown) {
            for (const other of inView) {
              const push = clearance(boxOf(one), { left: other.x - 4, right: other.x + 4, top: other.y - 4, bottom: other.y + 4 });
              if (!push) continue;
              one.pin.goal.x += push.x * 0.3;
              one.pin.goal.y += push.y * 0.3;
            }
            for (const obstacle of obstacles) {
              const push = clearance(boxOf(one), obstacle);
              if (!push) continue;
              one.pin.goal.x += push.x;
              one.pin.goal.y += push.y;
            }
            const box = boxOf(one);
            one.pin.goal.x += Math.max(0, EDGE.x - box.left) - Math.max(0, box.right - width + EDGE.x);
            one.pin.goal.y += Math.max(0, EDGE.y - box.top) - Math.max(0, box.bottom - height + EDGE.y);
          }
        }
      }

      const follow = still ? 1 : 1 - Math.pow(0.8, beats);
      for (const { pin, x, y } of inView) {
        pin.shown.x += (pin.goal.x - pin.shown.x) * follow;
        pin.shown.y += (pin.goal.y - pin.shown.y) * follow;
        const at = { x: x + pin.shown.x, y: y + pin.shown.y };
        pin.bubble.style.transform = `translate(${(at.x - pin.width / 2).toFixed(1)}px, ${(at.y - size / 2).toFixed(1)}px)`;
        pin.line.setAttribute("x1", x.toFixed(1));
        pin.line.setAttribute("y1", y.toFixed(1));
        pin.line.setAttribute("x2", at.x.toFixed(1));
        pin.line.setAttribute("y2", at.y.toFixed(1));
      }
    },
    stop() {
      observer.disconnect();
    },
  };
}
