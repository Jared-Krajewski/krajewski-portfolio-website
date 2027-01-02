const INK = "#23242e";
const WHITE = "#f6f2ea";

/** A band around the rocket, as seen from the side: y from a to b, radius from ra to rb. */
const band = (a: number, b: number, ra: number, rb = ra) =>
  `M${-ra} ${a}L${-rb} ${b}H${rb}L${ra} ${a}Z`;

/** Painted panels that narrow toward the edges, the way they would around a cylinder. */
const panels = (
  a: number,
  b: number,
  ra: number,
  rb: number,
  angles: [number, number][],
) =>
  angles
    .map(([from, to]) => {
      const [s, e] = [from, to].map((angle) => Math.sin((angle * Math.PI) / 180));
      return `M${ra * s} ${a}L${rb * s} ${b}H${rb * e}L${ra * e} ${a}Z`;
    })
    .join("");

const quarters: [number, number][] = [
  [-90, -48],
  [-4, 42],
];
const otherQuarters: [number, number][] = [
  [-48, -4],
  [42, 90],
];
const ribs = (a: number, b: number, r: number) =>
  [-75, -62, -50, -38, -26, -14, -2, 10, 22, 34, 46, 58, 70, 80]
    .map((angle) => `M${r * Math.sin((angle * Math.PI) / 180)} ${a}V${b}`)
    .join("");

const hull: [number, number, number, number?][] = [
  [-20, -226, 30],
  [-226, -362, 30],
  [-362, -392, 30, 20],
  [-392, -464, 20],
  [-464, -508, 20, 12],
  [-508, -541, 12],
  [-541, -561, 12, 3.4],
];

const letters = (text: string, top: number, gap: number, size: number) =>
  text.split("").map((letter, index) => (
    <text
      key={index}
      x={-15}
      y={top + index * gap}
      fontSize={size}
      fontWeight={800}
      textAnchor="middle"
      fill="#b8331f"
      transform={`matrix(.78 0 0 1 ${-3.3} 0)`}
    >
      {letter}
    </text>
  ));

interface SaturnVProps {
  /** Radius and side (-1 left, 1 right) of the crew photo beside the capsule. */
  photoRadius: number;
  photoSide: -1 | 1;
}

/** Drawn with the engines at 0,0 and the escape tower at 0,-626. */
export function SaturnV({ photoRadius, photoSide }: SaturnVProps) {
  const photoX = photoSide * (photoRadius + 46);
  const photoY = -552;

  return (
    <svg
      viewBox="-240 -700 480 720"
      width={480}
      height={720}
      className="absolute overflow-visible"
      style={{ left: -240, top: -700, fontFamily: "Arial, sans-serif" }}
      role="img"
      aria-label="A Saturn V rocket climbing into space, with Jared aboard"
    >
      <defs>
        <linearGradient id="sv-round" x1="1" x2="0">
          <stop offset="0" stopColor="#3b3f72" stopOpacity=".3" />
          <stop offset=".09" stopColor="#3b3f72" stopOpacity=".3" />
          <stop offset=".1" stopColor="#3b3f72" stopOpacity=".06" />
          <stop offset=".2" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".34" stopColor="#fff" stopOpacity=".26" />
          <stop offset=".46" stopColor="#3b3f72" stopOpacity="0" />
          <stop offset=".6" stopColor="#3b3f72" stopOpacity=".16" />
          <stop offset=".61" stopColor="#343967" stopOpacity=".3" />
          <stop offset=".8" stopColor="#2c3160" stopOpacity=".42" />
          <stop offset=".81" stopColor="#252a56" stopOpacity=".56" />
          <stop offset=".96" stopColor="#1d2149" stopOpacity=".66" />
          <stop offset="1" stopColor="#5a5f92" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="sv-fire" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a3d" stopOpacity="0" />
          <stop offset="1" stopColor="#ff9a3d" stopOpacity=".62" />
        </linearGradient>
        <linearGradient id="sv-bell">
          <stop offset="0" stopColor="#8d8894" />
          <stop offset=".35" stopColor="#c9c2c0" />
          <stop offset=".6" stopColor="#77727f" />
          <stop offset="1" stopColor="#3d3c4c" />
        </linearGradient>
      </defs>

      {/* Engines and fins */}
      {[-20, 20, 0].map((x) => (
        <path
          key={x}
          d={`M${x - 4.5} -24C${x - 5} -14 ${x - 9} -8 ${x - 10} 0H${x + 10}C${x + 9} -8 ${x + 5} -14 ${x + 4.5} -24Z`}
          fill="url(#sv-bell)"
        />
      ))}
      <path d="M-29 -52L-50 -20V-4L-45 -4L-29 -20Z" fill="#7d7c96" />
      <path d="M29 -52L50 -20V-4L45 -4L29 -20Z" fill="#e5dfd6" />
      <path d="M-30 -64L-38 -16H-22Z" fill="#8f8ea6" />
      <path d="M30 -64L38 -16H22Z" fill={WHITE} />

      {/* Stages */}
      {hull.map(([a, b, ra, rb]) => (
        <path key={a} d={band(a, b, ra, rb)} fill={a === -508 ? "#c3c6cf" : WHITE} />
      ))}
      <g fill={INK}>
        <path d={panels(-20, -62, 30, 30, quarters)} />
        <path d={panels(-112, -138, 30, 30, otherQuarters)} />
        <path d={panels(-206, -226, 30, 30, quarters)} />
        <path d={band(-226, -231, 30)} />
        <path d={panels(-231, -250, 30, 30, otherQuarters)} />
        <path d={band(-358, -363, 30)} />
        <path d={panels(-363, -391, 29.6, 20, quarters)} />
        <path d={panels(-391, -410, 20, 20, otherQuarters)} />
        <path d={band(-457, -464, 20)} />
        <path d={panels(-510, -516, 12, 12, [[-90, 90]])} />
      </g>
      <path d={panels(-518, -538, 12, 12, [[-62, -18], [24, 60]])} fill={WHITE} />
      <g stroke="#1b1c28" strokeOpacity=".22" strokeWidth={0.7} fill="none">
        <path d={ribs(-112, -138, 30)} />
        <path d={ribs(-231, -250, 30)} />
        <path d={ribs(-20, -62, 30)} />
        <path d={ribs(-391, -410, 20)} />
        <path d="M-30 -86H30M-30 -160H30M-30 -184H30M-30 -284H30M-30 -318H30M-20 -430H20M-16 -486H16M-12 -541H12" />
      </g>
      {letters("USA", -322, 22, 21)}
      {letters("UNITED STATES", -197, 4.7, 5.6)}
      <g transform="translate(6 -196)">
        <path d="M0 0H15V11H0Z" fill="#f6f2ea" />
        <path d="M0 1H15M0 4H15M0 7H15M0 10H15" stroke="#b8331f" strokeWidth={1.5} />
        <path d="M0 0H7V6H0Z" fill="#2b3f7e" />
      </g>
      {hull.map(([a, b, ra, rb]) => (
        <path key={a} d={band(a, b, ra, rb)} fill="url(#sv-round)" />
      ))}
      <path d={band(-20, -120, 30)} fill="url(#sv-fire)" />

      {/* Escape tower */}
      <path
        d="M-3.2 -561L-2 -583M3.2 -561L2 -583M-3 -563L2.3 -571L-2.4 -577L2 -583M3 -563L-2.3 -571L2.4 -577L-2 -583"
        stroke="#c5432a"
        strokeWidth={0.9}
        fill="none"
      />
      <path d="M-4.2 -582L-2.5 -590V-616L0 -627L2.5 -616V-590L4.2 -582Z" fill={WHITE} />
      <path d="M-.6 -582V-625L-2.5 -616V-590L-4.2 -582Z" fill="#7a7b98" />

      {/* Holds the crew photo, which CrewLink draws. The scene fades both out among the projects. */}
      <g data-crew>
      <path
        d={`M${photoSide * 7} ${photoY}H${photoX - photoSide * photoRadius}`}
        stroke="#fff3e4"
        strokeWidth={photoRadius / 17}
      />
      <circle cx={photoSide * 7} cy={photoY} r={photoRadius / 11} fill="#fff3e4" />
      </g>
    </svg>
  );
}
