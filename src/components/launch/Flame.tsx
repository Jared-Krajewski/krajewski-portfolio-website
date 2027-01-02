import { useEffect, useRef, type RefObject } from "react";
import { seededRandom, smoothstep } from "./geometry";

const WIDTH = 220;
const HEIGHT = 440;
const TOP = 6;
const SPRITE = 192;
const HOT_ROW = 2;

interface FlameProps {
  still: boolean;
  /** 0 is engines off, 1 is a steady climb. */
  power: RefObject<number>;
  /** How far below the engines the ground is, which is where the flame has to stop. */
  room: RefObject<number>;
}

/** Travels with the rocket, so it never falls behind. The engines are at 0,0. */
export default function Flame({ still, power, room }: FlameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * density;
    canvas.height = HEIGHT * density;

    const random = seededRandom(5);
    const embers = Array.from({ length: 24 }, (_, index) => ({
      start: index / 24,
      lane: random() * 2 - 1,
      sprite: index % 6,
    }));
    const sprites = new Image();
    sprites.src = "/images/scene/puffs.webp";
    let frame = 0;
    let isClear = true;

    const draw = (seconds: number) => {
      const strength = power.current;
      if (strength < 0.02) {
        if (!isClear) context.clearRect(-WIDTH, -TOP, WIDTH * 2, HEIGHT);
        isClear = true;
        return;
      }
      isClear = false;
      context.setTransform(density, 0, 0, density, (WIDTH / 2) * density, TOP * density);
      context.clearRect(-WIDTH, -TOP, WIDTH * 2, HEIGHT);
      context.save();
      context.beginPath();
      context.rect(-WIDTH, -TOP, WIDTH * 2, TOP + room.current);
      context.clip();
      const reach = Math.min(300 * Math.min(1.3, 0.25 + strength * 0.75), room.current * 1.4);
      const width = 24 * Math.min(1.12, 0.6 + strength * 0.4);

      for (const ember of embers) {
        const age = (ember.start + seconds * 1.1) % 1;
        const size = width * (0.95 - age * 0.35) * 2.3;
        context.globalAlpha = smoothstep(0, 0.25, age) * (1 - smoothstep(0.45, 1, age)) * 0.9;
        if (context.globalAlpha < 0.02 || !sprites.naturalWidth) continue;
        context.drawImage(sprites, ember.sprite * SPRITE, HOT_ROW * SPRITE, SPRITE, SPRITE, ember.lane * width * 0.55 - size / 2, reach * (0.5 + age * 0.62) - size / 2, size, size);
      }
      context.globalAlpha = 1;

      const plume = (size: number, tall: number, color: string, speed: number) => {
        const steps = 22;
        const edge = (side: number, step: number): [number, number] => {
          const u = step / steps;
          const wave = Math.sin(u * 13 - seconds * speed + side * 1.7) * 0.2 + Math.sin(u * 29 - seconds * speed * 1.6) * 0.1;
          const half = size * (0.92 + Math.sin(Math.min(1, u * 1.35) * Math.PI) * 0.34) * (1 - Math.pow(u, 2.4)) * (1 + wave * u * 1.5);
          return [side * half, -3 + u * tall];
        };
        context.fillStyle = color;
        context.beginPath();
        for (let step = 0; step <= steps; step++) context.lineTo(...edge(-1, step));
        for (let step = steps; step >= 0; step--) context.lineTo(...edge(1, step));
        context.fill();
      };
      const flicker = 1 + Math.sin(seconds * 23) * 0.03 + Math.sin(seconds * 37) * 0.025;
      plume(width * 1.3, reach * 0.98 * flicker, "#f4702a", 17);
      plume(width * 1.06, reach * 0.86 * flicker, "#ffa63a", 19);
      plume(width * 0.84, reach * 0.7 * flicker, "#ffdb70", 21);
      plume(width * 0.6, reach * 0.5 * flicker, "#fffbe6", 24);
      context.restore();
    };

    const loop = (now: number) => {
      draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };
    if (still) sprites.onload = () => draw(3);
    else frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      sprites.onload = null;
    };
  }, [still, power, room]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute max-w-none"
      style={{ left: -WIDTH / 2, top: -TOP, width: WIDTH, height: HEIGHT }}
    />
  );
}
