import { useMemo } from "react";
import { seededRandom } from "../launch/geometry";

const art = (name: string) => `/images/scene/${name}.webp`;

interface StarsProps {
  count?: number;
  seed?: number;
  /** Keeps stars out from behind words in the top left, as percentages across and down. */
  clear?: [number, number];
}

/** Scattered by percentage, so it fits any box. Fades out toward the bottom. */
export function Stars({ count = 120, seed = 23, clear = [0, 0] }: StarsProps) {
  const [across, down] = clear;
  const stars = useMemo(() => {
    const random = seededRandom(seed);
    return Array.from({ length: count }, (_, id) => ({
      id,
      x: random() * 100,
      y: Math.pow(random(), 1.3) * 100,
      r: 0.6 + Math.pow(random(), 3) * 1.6,
      twinkle: random() < 0.22 ? 2.5 + random() * 4 : 0,
    })).filter(({ x, y }) => x > across || y > down);
  }, [count, seed, across, down]);

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {stars.map(({ id, x, y, r, twinkle }) => (
        <circle
          key={id}
          cx={`${x}%`}
          cy={`${y}%`}
          r={r}
          fill="#fff3e4"
          opacity={0.9 - y * 0.0075}
          className={twinkle ? "motion-safe:animate-twinkle" : undefined}
          style={twinkle ? { animationDuration: `${twinkle}s`, animationDelay: `-${id % 7}s` } : undefined}
        />
      ))}
    </svg>
  );
}

interface LandscapeProps {
  /** Scales everything. 1 is the size on the home page. */
  scale?: number;
  /** Where Mt. Hood's summit sits, as a percentage from the left. Leave out for no mountain. */
  summit?: number;
  /** Leaves the firs out, for when something else stands in front. */
  children?: React.ReactNode;
}

/** Foothills and firs along the bottom of its container, with Mt. Hood behind if asked. */
export function Landscape({ scale = 1, summit, children }: LandscapeProps) {
  const hood = 1960 * scale;
  const hills = 400 * scale;
  const firs = 300 * scale;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 top-0 overflow-hidden" aria-hidden>
      {summit !== undefined && (
        <img
          src={art("hood")}
          alt=""
          width={hood}
          height={hood * 0.33}
          className="absolute max-w-none"
          style={{ left: `calc(${summit}% - ${hood * 0.498}px)`, bottom: 26 * scale }}
        />
      )}
      <img
        src={art("hills")}
        alt=""
        className="absolute left-1/2 max-w-none -translate-x-1/2 object-cover"
        style={{ height: hills, width: `max(${hills * 6}px, 100%)`, bottom: -26 * scale }}
      />
      {children}
      <div
        className="absolute inset-x-0 -bottom-1"
        style={{
          height: firs,
          backgroundImage: `url(${art("firs")})`,
          backgroundSize: `auto ${firs}px`,
          backgroundPosition: "center bottom",
          backgroundRepeat: "repeat-x",
        }}
      />
    </div>
  );
}
