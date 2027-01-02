import { useEffect, useMemo, useRef, type RefObject } from "react";
import { seededRandom, smoothstep, type Geometry } from "./geometry";

const SPRITE = 192;
const TILE = 520;
const ROWS = { high: 0, low: 1 };

interface SmokeProps {
  geometry: Geometry;
  still: boolean;
  /** Where the rocket's engines are right now. Nothing is drawn above them. */
  rocketY: RefObject<number>;
  /** How thick the smoke around the pad is, from 0 to 1. */
  padSmoke: RefObject<number>;
}

/**
 * The trail is cut into short canvases that scroll with the page, and only the
 * ones on screen are redrawn, so a very long trail costs the same as a short one.
 */
export default function Smoke({ geometry, still, rocketY, padSmoke }: SmokeProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const tiles = useMemo(() => {
    const { nozzle, ground, trailX, trailRadius } = geometry;
    const top = nozzle - 30;
    const count = Math.ceil((ground - top) / TILE);
    return Array.from({ length: count }, (_, index) => {
      const y = top + index * TILE;
      const height = Math.min(TILE, ground - y);
      const margin = trailRadius(y + height) * 2.3;
      const ends = [trailX(y), trailX(y + height), trailX(y + height / 2)];
      const x = Math.floor(Math.min(...ends) - margin);
      return { x, y, width: Math.ceil(Math.max(...ends) + margin - x), height };
    });
  }, [geometry]);

  const pad = useMemo(() => {
    const reach = geometry.compact ? 190 : 430;
    const height = geometry.compact ? 190 : 330;
    return { x: Math.round(geometry.padX - reach), y: geometry.ground - height + 26, width: reach * 2, height };
  }, [geometry]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const { nozzle, ground, padX, compact, trailX, trailRadius } = geometry;
    const length = ground - nozzle;
    const random = seededRandom(19);
    const puffCount = Math.round(length / (compact ? 10 : 16));
    const puffs = Array.from({ length: puffCount }, (_, index) => ({
      start: index / puffCount,
      lane: random() * 2 - 1,
      size: 0.82 + random() * 0.5,
      sprite: Math.floor(random() * 6),
      turn: random() * 0.7 - 0.35,
    }));
    const clouds = Array.from({ length: 44 }, () => {
      const side = random() * 2 - 1;
      return { side, lift: random(), start: random(), size: 0.7 + random() * 0.6, sprite: Math.floor(random() * 6) };
    }).sort((a, b) => b.lift - a.lift);

    const sprites = new Image();
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const canvases = [...root.querySelectorAll("canvas")];
    const visible = new Set<HTMLCanvasElement>();
    let frame = 0;
    let lastDraw = 0;
    let lastEngines = rocketY.current;
    let stopped = false;

    const stamp = (
      context: CanvasRenderingContext2D,
      row: number,
      sprite: number,
      x: number,
      y: number,
      radius: number,
      turn: number,
      alpha: number,
    ) => {
      if (alpha <= 0.01) return;
      const size = radius * 2.3;
      context.globalAlpha = Math.min(1, alpha);
      context.translate(x, y);
      context.rotate(turn);
      context.drawImage(sprites, sprite * SPRITE, row * SPRITE, SPRITE, SPRITE, -size / 2, -size / 2, size, size);
      context.rotate(-turn);
      context.translate(-x, -y);
    };

    const drawTrail = (context: CanvasRenderingContext2D, seconds: number, top: number, bottom: number) => {
      const engines = rocketY.current;
      const reach = compact ? 130 : 230;
      // Oldest first, so a puff starting over at the top never lands on top of its neighbours.
      const shift = (seconds / 95) % 1;
      const first = Math.ceil((1 - shift) * puffCount) % puffCount;
      for (let order = 1; order <= puffCount; order++) {
        const puff = puffs[(first - order + puffCount) % puffCount];
        const age = (puff.start + shift) % 1;
        const y = nozzle + length * (1 - Math.pow(1 - age, 1.6));
        // Fresh smoke starts narrow and fills out behind the rocket.
        const radius = trailRadius(y) * puff.size * (0.78 + 0.22 * smoothstep(0, compact ? 300 : 620, y - engines));
        if (y + radius * 1.3 < top || y - radius * 1.3 > bottom || y < engines) continue;
        const x = trailX(y) + puff.lane * trailRadius(y) * 0.62;
        const turn = puff.turn + Math.sin(seconds * 0.25 + puff.start * 40) * 0.08;
        const warm = smoothstep(0.66, 0.9, y / ground);
        const born = smoothstep(reach * 0.34, reach * 0.8, y - engines);
        if (warm < 1) stamp(context, ROWS.high, puff.sprite, x, y, radius, turn, born);
        stamp(context, ROWS.low, puff.sprite, x, y, radius, turn, warm * born);
      }
    };

    const drawPad = (context: CanvasRenderingContext2D, seconds: number) => {
      const reach = pad.width / 2;
      for (const cloud of clouds) {
        const age = (cloud.start + seconds / 46) % 1;
        const spread = Math.sign(cloud.side) * (Math.abs(cloud.side) * 0.62 + age * 0.16);
        const low = 1 - Math.abs(spread);
        const radius = (compact ? 26 : 54) * cloud.size * (0.72 + age * 0.5) * (0.62 + low * 0.55);
        const y = ground - radius * 0.35 - cloud.lift * low * low * (compact ? 78 : 150);
        stamp(context, ROWS.low, cloud.sprite, padX + spread * reach, y, radius, cloud.side * 0.3, smoothstep(0, 0.14, age) * (1 - smoothstep(0.8, 1, age)) * padSmoke.current);
      }
    };

    const draw = (now: number) => {
      const seconds = still ? 40 : now / 1000 + 40;
      for (const canvas of visible) {
        const index = canvases.indexOf(canvas);
        const box = index < tiles.length ? tiles[index] : pad;
        const context = canvas.getContext("2d");
        if (!context) continue;
        context.setTransform(density, 0, 0, density, -box.x * density, -box.y * density);
        context.clearRect(box.x, box.y, box.width, box.height);
        if (index < tiles.length) drawTrail(context, seconds, box.y, box.y + box.height);
        else drawPad(context, seconds);
      }
    };

    const loop = (now: number) => {
      if (stopped) return;
      // About 30 frames a second is plenty for smoke, but the flame has to keep up with a moving rocket.
      if (now - lastDraw > 30 || rocketY.current !== lastEngines) {
        lastDraw = now;
        lastEngines = rocketY.current;
        draw(now);
      }
      frame = requestAnimationFrame(loop);
    };

    canvases.forEach((canvas, index) => {
      const box = index < tiles.length ? tiles[index] : pad;
      canvas.width = Math.round(box.width * density);
      canvas.height = Math.round(box.height * density);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) visible.add(target as HTMLCanvasElement);
          else visible.delete(target as HTMLCanvasElement);
        });
        if (still && sprites.complete) draw(0);
      },
      { rootMargin: "200px 0px" },
    );

    sprites.onload = () => {
      if (stopped) return;
      if (still) draw(0);
      else frame = requestAnimationFrame(loop);
    };
    sprites.src = "/images/scene/puffs.webp";
    canvases.forEach((canvas) => observer.observe(canvas));

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [geometry, tiles, pad, still, rocketY, padSmoke]);

  return (
    <div ref={rootRef} aria-hidden>
      {[...tiles, pad].map((box, index) => (
        <canvas
          key={index}
          className="pointer-events-none absolute"
          style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
        />
      ))}
    </div>
  );
}
