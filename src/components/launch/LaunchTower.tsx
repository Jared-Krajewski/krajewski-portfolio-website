import { DECK } from "./geometry";

const LEFT = 100;
const RIGHT = 190;
const TOP = -652;
const FLARE = -150;

/** Where each arm meets the rocket: height, and how wide the hull is there. */
const arms = [
  { y: -104, hull: 30 },
  { y: -212, hull: 30 },
  { y: -243, hull: 30 },
  { y: -274, hull: 30 },
  { y: -352, hull: 30 },
  { y: -408, hull: 20 },
  { y: -478, hull: 17 },
];
const CREW_ARM = -549;

/** A zigzag of braces between two lines. */
const lattice = (from: number, to: number, a: number, b: number, step: number) => {
  const count = Math.max(1, Math.round(Math.abs(to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) =>
    `${index ? "L" : "M"}${from + ((to - from) * index) / count} ${index % 2 ? a : b}`,
  ).join("");
};

const floors = Array.from({ length: 15 }, (_, index) => FLARE - index * 36);

interface LaunchTowerProps {
  /** Drawn mirrored on phones, where the light still has to come from the right. */
  flipped: boolean;
}

/**
 * The Saturn V's red umbilical tower and its platform, drawn around the rocket: 0,0 is
 * where the engines are when it has landed. --dock swings the arms out to meet the hull.
 */
export default function LaunchTower({ flipped }: LaunchTowerProps) {
  const red = { lit: "#f2784c", main: "#d14a30", shade: "#98303a", deep: "#5d2538" };
  const steel = { top: "#d6cac8", lit: "#8b8699", main: "#5f5c73", shade: "#3f3c52" };
  const cream = "#fff0dc";
  const [near, far] = flipped ? [red.lit, red.shade] : [red.shade, red.lit];
  const arm = { transformOrigin: `${LEFT}px 0`, transform: "scaleX(var(--dock, .3))" };

  return (
    <svg
      viewBox="-120 -780 390 850"
      width={390}
      height={850}
      className="absolute overflow-visible"
      style={{ left: -120, top: -780 }}
      aria-hidden
    >
      {/* Far side of the tower */}
      <g fill="none" stroke={red.deep}>
        <path d={`M118 ${DECK}V${TOP}M172 ${DECK}V${TOP}`} strokeWidth={5} />
        <path
          d={floors.map((y) => `M118 ${y}L172 ${y - 36}M172 ${y}L118 ${y - 36}`).join("")}
          strokeWidth={2.2}
        />
        <path d={`M96 ${DECK}L172 ${FLARE}M194 ${DECK}L118 ${FLARE}M100 -70H190`} strokeWidth={3} />
      </g>

      {/* Lift shaft and the pipes that fed the rocket */}
      <path d={`M136 ${DECK}H156V${TOP}H136Z`} fill={red.shade} />
      <path d={`M146 ${DECK}H156V${TOP}H146Z`} fill={flipped ? red.deep : red.main} />
      <path
        d={floors.map((y, index) => (index % 3 === 1 ? `M140 ${y - 8}V${y - 22}H152V${y - 8}Z` : "")).join("")}
        fill={cream}
      />
      <g fill="none" stroke={cream} strokeWidth={2.6} strokeLinejoin="round">
        <path d="M166 14V-286H128V-352M128 -408V-372H178V-478H124M178 -478V-560H132" />
      </g>

      {/* Near side: legs, floors and braces */}
      <g fill="none" strokeLinejoin="round">
        <path
          d={floors
            .slice(0, -1)
            .map((y, index) => (index % 2 ? `M${LEFT} ${y}L${RIGHT} ${y - 36}` : `M${RIGHT} ${y}L${LEFT} ${y - 36}`))
            .join("")}
          stroke={red.main}
          strokeWidth={3}
        />
        <path d={`M84 -52L${RIGHT} ${FLARE}M206 -52L${LEFT} ${FLARE}M74 ${DECK}L145 -52L216 ${DECK}`} stroke={red.main} strokeWidth={4} />
        <path d={`M${LEFT} ${TOP}V${FLARE}L72 ${DECK}`} stroke={near} strokeWidth={6.5} />
        <path d={`M${RIGHT} ${TOP}V${FLARE}L218 ${DECK}`} stroke={far} strokeWidth={6.5} />
      </g>
      {[-52, ...floors, TOP].map((y) => {
        const spread = y > FLARE ? 20 : 0;
        return (
          <g key={y}>
            <path d={`M${LEFT - 7 - spread} ${y - 3}H${RIGHT + 9 + spread}V${y + 1}H${LEFT - 7 - spread}Z`} fill={red.lit} />
            <path d={`M${LEFT - 7 - spread} ${y + 1}H${RIGHT + 9 + spread}V${y + 4}H${LEFT - 7 - spread}Z`} fill={red.shade} />
          </g>
        );
      })}
      <path
        d={floors.map((y) => `M${RIGHT + 8} ${y - 3}V${y - 13}H${RIGHT - 4}M${LEFT - 6} ${y - 3}V${y - 13}H${LEFT + 4}`).join("")}
        fill="none"
        stroke={red.main}
        strokeWidth={1.4}
      />

      {/* Crane, its counterweight and the lightning mast */}
      <g fill="none" stroke={red.main} strokeLinejoin="round">
        <path d={`M145 ${TOP}V-762`} stroke={red.lit} strokeWidth={3} />
        <path d="M145 -722L30 -684M145 -722L204 -690" strokeWidth={1.8} />
        <path d={lattice(-46, 128, -684, -670, 11)} strokeWidth={1.8} />
        <path d="M128 -670H-38L-46 -678V-684H128" stroke={red.lit} strokeWidth={3} />
        <path d="M-12 -670V-650M-15 -650H-9V-645H-15Z" stroke={steel.shade} strokeWidth={1.6} />
      </g>
      <path d="M124 -690H166V-664H124Z" fill={red.main} />
      <path d="M130 -685H142V-675H130Z" fill={cream} />
      <path d="M166 -688H222V-668H166Z" fill={cream} />
      <path d="M166 -674H222V-668H166Z" fill={steel.lit} />
      <path d="M112 -664H178V-655H112Z" fill={red.shade} />

      {/* Arms */}
      {arms.map(({ y, hull }, index) => {
        const reach = hull + 5;
        const deep = index === 0 ? 9 : 13;
        return (
          <g key={y} style={arm}>
            <path d={lattice(LEFT, reach, y, y + deep, 9)} fill="none" stroke={red.main} strokeWidth={2} />
            <path d={`M${LEFT} ${y - 2}H${reach}V${y + 1.5}H${LEFT}Z`} fill={red.lit} />
            <path d={`M${LEFT} ${y + deep - 1}H${reach}V${y + deep + 2}H${LEFT}Z`} fill={red.shade} />
            <path d={`M${LEFT} ${y - 6}C80 ${y - 15} 62 ${y + 1} ${reach} ${y - 6}`} fill="none" stroke={cream} strokeWidth={2} />
            <path d={`M${hull - 0.5} ${y - 9}H${reach + 2}V${y + deep + 3}H${hull - 0.5}Z`} fill={index === 0 ? "#e9a93c" : steel.lit} />
          </g>
        );
      })}
      {/* The crew walked across this one, into the white room beside the capsule */}
      <g style={arm}>
        <path d={lattice(LEFT, 26, CREW_ARM - 9, CREW_ARM + 7, 9)} fill="none" stroke={red.main} strokeWidth={2} />
        <path d={`M${LEFT} ${CREW_ARM - 11}H26V${CREW_ARM - 7.5}H${LEFT}Z`} fill={red.lit} />
        <path d={`M${LEFT} ${CREW_ARM + 5}H26V${CREW_ARM + 9}H${LEFT}Z`} fill={red.shade} />
        <path d={`M9 ${CREW_ARM - 12}H30V${CREW_ARM + 10}H9Z`} fill={cream} />
        <path d={`M9 ${CREW_ARM + 4}H30V${CREW_ARM + 10}H9Z`} fill={steel.lit} />
      </g>

      {/* Hold-down arms, then the platform on its stands */}
      <path d={`M-48 ${DECK}L-44 -14H-33L-31 ${DECK}ZM48 ${DECK}L44 -14H33L31 ${DECK}Z`} fill={steel.shade} />
      <path d={`M-88 ${DECK + 46}H-64L-60 62H-92ZM-24 ${DECK + 46}H0L4 62H-28ZM84 ${DECK + 46}H108L112 62H80ZM196 ${DECK + 46}H220L224 62H192Z`} fill={steel.shade} />
      <path d={`M-106 ${DECK}H244V${DECK + 46}H-106Z`} fill={steel.main} />
      <path d={`M-106 ${DECK + 34}H244V${DECK + 46}H-106Z`} fill={steel.shade} />
      <path d={`M-112 ${DECK - 3}H250V${DECK + 5}H-112Z`} fill={steel.top} />
      <path
        d={Array.from({ length: 11 }, (_, index) => `M${-78 + index * 30} ${DECK + 5}V${DECK + 46}`).join("")}
        stroke={steel.shade}
        strokeWidth={2}
      />
      <path d={`M${flipped ? -106 : 222} ${DECK + 5}h22v29h-22Z`} fill={steel.lit} />
      <path d={`M-106 ${DECK - 3}V${DECK - 14}H-54M58 ${DECK - 14}H70M222 ${DECK - 14}H244V${DECK - 3}M-80 ${DECK - 3}v-11M234 ${DECK - 3}v-11`} fill="none" stroke={steel.lit} strokeWidth={1.6} />
    </svg>
  );
}
