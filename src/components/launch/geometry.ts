/** Where everything sits on the page. All numbers are pixels from the top of the scene. */
export interface Geometry {
  width: number;
  compact: boolean;
  /** The bottom of the rocket's engines once it has finished climbing. */
  nozzle: number;
  /** The surface of the ground. */
  ground: number;
  height: number;
  padX: number;
  rocketScale: (y: number) => number;
  towerScale: number;
  /** Where the engines sit when the rocket is standing on the pad. */
  landing: number;
  /** How far below the engines a project is when it pops out of the exhaust. */
  reveal: number;
  projectY: (index: number) => number;
  /** The middle of the smoke trail at a given height. */
  trailX: (y: number) => number;
  /** Half the width of the smoke trail at a given height. */
  trailRadius: (y: number) => number;
  tilt: (y: number) => number;
}

/** How deep each layer starts below the surface, then the bottom. Matches ground() in design/scene/art.js. */
export const layerDepths = [44, 290, 540, 790, 1200];

/** From the engines down to the platform's deck, and to the grass it stands on, before scaling. */
export const DECK = 14;
export const PAD_HEIGHT = 62;
/** From the engines to the tip, before scaling. */
export const ROCKET_LENGTH = 690;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** A fixed shuffle, so the stars and smoke look the same on every visit. */
export const seededRandom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export function getGeometry(width: number, projectCount: number): Geometry {
  const compact = width < 900;
  const nozzle = compact ? 560 : 670;
  const first = compact ? 690 : 850;
  const step = compact ? 108 : 168;
  const ground = first + step * (projectCount - 1) + (compact ? 560 : 780);
  const length = ground - nozzle;
  const padX = width * (compact ? 0.74 : 0.56);
  const topX = width * (compact ? 0.85 : 0.67);
  // Small enough that the whole tower fits on screen with the rocket standing beside it.
  const towerScale = compact ? 0.5 : 0.72;
  const topScale = compact ? 0.5 : 0.88;
  const landing = ground + 4 - PAD_HEIGHT * towerScale;
  const cruising = compact ? 0.42 : 0.66;
  const climbed = (y: number) => clamp((ground - y) / length);

  return {
    width,
    compact,
    nozzle,
    ground,
    height: ground + layerDepths[layerDepths.length - 1],
    padX,
    towerScale,
    landing,
    reveal: first - nozzle + 10,
    // Biggest at the top, a little farther away among the projects, then matched to its tower.
    rocketScale: (y) =>
      cruising +
      (topScale - cruising) * (1 - smoothstep(0, 420, y - nozzle)) +
      (towerScale - cruising) * (1 - smoothstep(0, 420, landing - y)),
    projectY: (index) => first + step * index,
    trailX: (y) =>
      padX +
      (topX - padX) *
        (compact
          ? smoothstep(0, 0.27, climbed(y))
          : Math.pow(climbed(y), 1.7)),
    trailRadius: (y) => {
      const age = Math.pow(1 - climbed(y), 0.7);
      return compact ? 10 + 17 * age : 18 + 34 * age;
    },
    tilt: (y) => (compact ? 3 : 6) * smoothstep(0, 1, climbed(y)),
  };
}
