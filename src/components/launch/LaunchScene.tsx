import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { projectsByMostRecent } from "../../data/portfolioData";
import { jobs } from "../../data/jobsData";
import { parseDay } from "../../utils/dates";
import { projectPath, projectSlug } from "../../utils/projects";
import type { Project } from "../../types";
import {
  DECK,
  ROCKET_LENGTH,
  clamp,
  getGeometry,
  layerDepths,
  seededRandom,
  smoothstep,
  type Geometry,
} from "./geometry";
import LaunchTower from "./LaunchTower";
import CrewLink from "./CrewLink";
import { prepareGlobe } from "./prepareGlobe";
import { usePull } from "./usePull";
import { SaturnV } from "./SaturnV";
import Flame from "./Flame";
import Smoke from "./Smoke";
import SiteFooter from "../site/SiteFooter";

const art = (name: string) => `/images/scene/${name}.webp`;

const sky =
  "#0b1122 0%, #15244a 22%, #2b4678 50%, #56689c 78%, #b98aa0 87%, #ee9f86 94%, #fbc796 100%";

const monthOf = (project: Project) =>
  parseDay(project.postedDate).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

const previewOf = (project: Project) =>
  project.images.find((src) => !/\.(webm|mp4)($|\?)/i.test(src));

/** Small stars behind everything, kept out from behind the words. */
const makeStars = ({ width, ground, compact, projectY }: Geometry) => {
  const random = seededRandom(23);
  const fadeEnd = ground * 0.62;
  return Array.from({ length: compact ? 110 : 260 }, (_, id) => ({
    id,
    x: random() * width,
    y: Math.pow(random(), 1.25) * fadeEnd,
    r: 0.6 + Math.pow(random(), 3) * 1.7,
    twinkle: random() < 0.22 ? 2.5 + random() * 4 : 0,
  })).filter(({ x, y }) => {
    if (y < 64 || (y < (compact ? 290 : 400) && x < (compact ? width : 700))) return false;
    return !projectsByMostRecent.some((_, index) => {
      if (Math.abs(projectY(index) - y) > 42) return false;
      return compact || (index % 2 ? x < width * 0.66 && x > width * 0.3 : x > width * 0.56 && x < width * 0.95);
    });
  });
};

interface LaunchSceneProps {
  /** The project that's open, if any. */
  openProject?: Project;
  /** Changes each time someone asks for the projects, which scrolls down to the trail. */
  trailVisit?: string;
  /** Whether a project or the globe is open on top. */
  isCovered: boolean;
  /** Called when someone scrolls up past the top of the page. */
  onPastTop: () => void;
}

export default function LaunchScene({ openProject, trailVisit, isCovered, onPastTop }: LaunchSceneProps) {
  const [width, setWidth] = useState(() => document.documentElement.clientWidth);
  /** Projects that have been pointed at. Their screenshot is only downloaded then. */
  const [peeked, setPeeked] = useState<string[]>([]);
  const [still] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const geometry = useMemo(
    () => getGeometry(width, projectsByMostRecent.length),
    [width],
  );
  const { compact, nozzle, landing, reveal, ground, padX, rocketScale, towerScale, projectY, trailX, trailRadius, tilt } = geometry;
  const stars = useMemo(() => makeStars(geometry), [geometry]);

  const sceneRef = useRef<HTMLDivElement>(null);
  const berthRef = useRef<HTMLDivElement>(null);
  const rocketRef = useRef<HTMLDivElement>(null);
  const towerRef = useRef<HTMLDivElement>(null);
  const rocketY = useRef(nozzle);
  const power = useRef(1);
  const padSmoke = useRef(1);
  const flameRoom = useRef(1000);
  /** How far down the screen the engines sit: on the way up, and while standing on the pad. */
  const perch = useRef({ cruise: 0, dock: 0 });
  const crewRef = useRef<HTMLAnchorElement>(null);
  /** How far the page has been scrolled past its top, from 0 to 1. */
  const pull = useRef(0);
  const isLaunching = useRef(false);
  /** When the tower's arms let go during a launch. */
  const letGo = useRef(0);
  const stopLaunch = useRef<() => void>(undefined);
  /** Whether the page was opened partway down, so the rocket should already be in place. */
  const hasArrived = useRef(false);
  const startedLower = useRef(Boolean(openProject || trailVisit));

  useEffect(() => {
    const onResize = () => setWidth(document.documentElement.clientWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!startedLower.current) window.scrollTo({ top: 0, behavior: "instant" });
    return () => stopLaunch.current?.();
  }, []);

  /**
   * The browser itself holds the rocket in view while the page scrolls (it's sticky), so
   * this only adds the life: sway, flame, size, and the projects popping out as it passes.
   */
  useEffect(() => {
    const scene = sceneRef.current;
    const berth = berthRef.current;
    const rocket = rocketRef.current;
    if (!scene || !berth || !rocket) return;
    const crew = rocket.querySelectorAll<HTMLElement | SVGElement>("[data-crew]");
    const pose = (y: number, offset: number) => {
      rocketY.current = y;
      flameRoom.current = (landing - y) / rocketScale(y) + DECK;
      rocket.style.transform = `translate(${trailX(y)}px, ${offset}px) rotate(${tilt(y)}deg) scale(${rocketScale(y)})`;
      // On tall screens the rocket rests a little below its usual highest spot.
      const shown = 1 - smoothstep(20, 170, y - Math.max(nozzle, perch.current.cruise));
      crew.forEach((element) => {
        element.style.opacity = String(shown);
        element.toggleAttribute("data-hidden", shown < 0.5);
      });
    };
    if (still) {
      pose(nozzle, 0);
      return;
    }

    const projects = [...scene.querySelectorAll<HTMLElement>("[data-project]")].map(
      (element, index) => ({ element, y: projectY(index), away: compact || index % 2 ? -1 : 1 }),
    );
    const findPerch = () => {
      berth.style.top = "";
      const cruise = parseFloat(getComputedStyle(berth).top) || window.innerHeight * 0.6;
      const screen = cruise / 0.6;
      const dock = screen / 2 + 313 * towerScale;
      perch.current = { cruise, dock: Math.max(cruise, Math.min(screen - 150, dock)) };
    };
    findPerch();
    window.addEventListener("resize", findPerch);

    let frame = 0;
    let lastTime = performance.now();
    let lastScroll = window.scrollY;
    let lastY: number | null = null;
    let sway = 0;
    let dock = 0;
    let arrival = startedLower.current || hasArrived.current ? 0 : 420;

    const tick = (now: number) => {
      // A busy browser can hand over a time from before this started.
      const beats = clamp((now - lastTime) / 16.7, 0, 4);
      const scroll = window.scrollY;
      // It lifts off in the middle of the screen, then drifts up to where it rides the trail.
      const { cruise, dock: docked } = perch.current;
      const belowPerch = landing - docked - scroll;
      const top = cruise + (docked - cruise) * (1 - smoothstep(0, compact ? 340 : 480, belowPerch));
      berth.style.top = `${top.toFixed(1)}px`;
      const held = clamp(scroll + top, nozzle, landing);
      const isCruising = held > nozzle + 1 && held < landing - 1;
      sway = clamp(sway - (isCruising ? (scroll - lastScroll) * 0.3 : 0), -70, 70) * Math.pow(0.88, beats);
      arrival *= Math.pow(0.957, beats);
      if (arrival < 1) hasArrived.current = true;
      // Scrolling past the top of the page sends the rocket a little higher still.
      const y = Math.min(landing, held + sway + arrival) - pull.current * (compact ? 44 : 60);
      pose(y, y - held);

      const climb = lastY === null || !beats ? 0 : (lastY - y) / beats;
      const burn = Math.max(smoothstep(2, 150, landing - y), isLaunching.current ? 1 : 0);
      power.current += (burn * (1 + clamp(climb * 0.02, -0.35, 0.4)) - power.current) * Math.min(1, 0.14 * beats);
      padSmoke.current += ((burn > 0.05 ? 1 : 0.05) - padSmoke.current) * Math.min(1, 0.025 * beats);

      // The tower's arms reach out for the last few feet, and let go just before liftoff.
      const isHeld = !isLaunching.current || now < letGo.current;
      const grip = isHeld ? 1 - smoothstep(0, 110, landing - y) : 0;
      if (Math.abs(grip - dock) > 0.002) {
        dock += (grip - dock) * Math.min(1, 0.13 * beats);
        towerRef.current?.style.setProperty("--dock", String(0.3 + 0.7 * dock));
      }

      for (const project of projects) {
        const isOut = "out" in project.element.dataset;
        const isPassed = isLaunching.current ? project.y > y - ROCKET_LENGTH * 0.7 * rocketScale(y) : project.y < y + reveal;
        if (!isOut && isPassed) project.element.dataset.out = "";
        // Anything already out gets rocked by the exhaust.
        else if (isOut && lastY !== null && lastY < project.y !== y < project.y)
          project.element.querySelector("[data-bubble]")?.animate(
            [
              { transform: "none" },
              { transform: `translateX(${project.away * 13}px) rotate(${project.away * 9}deg)`, offset: 0.3 },
              { transform: `translateX(${project.away * -4}px) rotate(${project.away * -4}deg)`, offset: 0.65 },
              { transform: "none" },
            ],
            { duration: 620, easing: "ease-out" },
          );
      }
      lastTime = now;
      lastScroll = scroll;
      lastY = y;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", findPerch);
    };
  }, [geometry, still, compact, nozzle, landing, reveal, towerScale, trailX, tilt, rocketScale, projectY]);

  usePull({
    isOn: !isCovered,
    onStart: prepareGlobe,
    onPull: (amount) => {
      pull.current = amount;
      crewRef.current?.style.setProperty("--pull", amount.toFixed(3));
    },
    onFull: onPastTop,
  });

  /** Settles the pad mid-screen, lifts off and carries the page up to the top, unveiling the projects again on the way. */
  const launch = () => {
    if (still) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    stopLaunch.current?.();
    const from = window.scrollY;
    const pad = Math.max(0, landing - perch.current.dock);
    const projects = [...(sceneRef.current?.querySelectorAll<HTMLElement>("[data-project]") ?? [])];
    projects.forEach((element, index) => {
      if (projectY(index) < Math.min(from, pad) - 60) delete element.dataset.out;
    });
    isLaunching.current = true;
    if (sceneRef.current) sceneRef.current.dataset.launching = "";
    const ignition = performance.now();
    const liftoff = ignition + 1500;
    letGo.current = liftoff - 450;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      ["wheel", "pointerdown", "keydown"].forEach((name) => window.removeEventListener(name, stop));
      isLaunching.current = false;
      delete sceneRef.current?.dataset.launching;
      stopLaunch.current = undefined;
      projects.forEach((element) => (element.dataset.out = ""));
    };
    const step = (now: number) => {
      if (now < liftoff) {
        window.scrollTo({ top: from + (pad - from) * smoothstep(0, 900, now - ignition), behavior: "instant" });
        frame = requestAnimationFrame(step);
        return;
      }
      const t = clamp((now - liftoff) / 7000);
      const eased = t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4;
      // Mostly a steady climb, with a slow lift-off and a gentle arrival.
      window.scrollTo({ top: pad * (1 - (eased * 0.45 + t * t * (3 - 2 * t) * 0.55)), behavior: "instant" });
      if (t < 1) frame = requestAnimationFrame(step);
      else stop();
    };
    frame = requestAnimationFrame(step);
    ["wheel", "pointerdown", "keydown"].forEach((name) => window.addEventListener(name, stop, { passive: true }));
    stopLaunch.current = stop;
  };

  const peek = (id: string) => {
    if (!peeked.includes(id)) setPeeked([...peeked, id]);
  };

  const openIndex = openProject ? projectsByMostRecent.indexOf(openProject) : -1;
  useEffect(() => {
    if (openIndex < 0) return;
    startedLower.current = false;
    const project = sceneRef.current?.querySelectorAll<HTMLElement>("[data-project]")[openIndex];
    if (project) project.dataset.out = "";
    // A bubble that's already in view opens from where it is.
    const fromTop = projectY(openIndex) - window.scrollY;
    if (fromTop > 70 && fromTop < window.innerHeight - 70) return;
    window.scrollTo({
      top: projectY(openIndex) - window.innerHeight / 2,
      behavior: "instant",
    });
  }, [openIndex, projectY, still]);

  useEffect(() => {
    if (!trailVisit) return;
    window.scrollTo({
      top: projectY(0) - window.innerHeight * 0.3,
      behavior: startedLower.current || still ? "instant" : "smooth",
    });
    startedLower.current = false;
  }, [trailVisit, projectY, still]);

  // Far things move a little slower than near things.
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || still) return;
    const layers = [...scene.querySelectorAll<HTMLElement>("[data-depth]")];
    let frame = 0;
    const move = () => {
      frame = 0;
      const middle = window.scrollY + window.innerHeight / 2;
      layers.forEach((layer) => {
        const offset = (middle - Number(layer.dataset.middle)) * Number(layer.dataset.depth);
        layer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(move);
    };
    move();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [still, geometry]);

  const crewRadius = compact ? 58 : 46;
  const crewSide = compact ? -1 : 1;
  const hoodWidth = compact ? 1180 : Math.max(1960, width * 1.3);
  const hoodHeight = (hoodWidth * 660) / 2000;
  const hoodTop = ground - hoodHeight - (compact ? 20 : 30);
  const hillsHeight = compact ? 250 : 400;
  const firsHeight = compact ? 190 : 320;
  const cloudy = ground - (compact ? 400 : 560);
  const clouds = compact
    ? [
        { art: 1, x: -150, y: cloudy - 30, width: 380, seconds: 70, opacity: 0.9 },
        { art: 2, x: width - 130, y: cloudy + 70, width: 320, seconds: 90, opacity: 0.85 },
      ]
    : [
        { art: 3, x: -330, y: ground * 0.5, width: 560, seconds: 110, opacity: 0.35 },
        { art: 2, x: width - 210, y: ground * 0.62, width: 600, seconds: 120, opacity: 0.5 },
        { art: 1, x: -390, y: cloudy - 130, width: 640, seconds: 90, opacity: 0.85 },
        { art: 2, x: width * 0.66, y: cloudy + 10, width: 720, seconds: 100, opacity: 0.95 },
        { art: 3, x: width * 0.1, y: cloudy + 200, width: 620, seconds: 80, opacity: 0.8 },
      ];

  return (
    <div
      ref={sceneRef}
      className="relative overflow-clip bg-[#1e242c] font-park text-cream antialiased"
      style={{ height: geometry.height }}
    >
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: ground + 30, background: `linear-gradient(${sky})` }}
      />

      <svg className="absolute left-0 top-0" width={width} height={ground * 0.64} aria-hidden>
        {stars.map(({ id, x, y, r, twinkle }) => (
          <circle
            key={id}
            cx={x}
            cy={y}
            r={r}
            fill="#fff3e4"
            opacity={0.95 - (y / (ground * 0.62)) * 0.75}
            className={twinkle ? "motion-safe:animate-twinkle" : undefined}
            style={twinkle ? { animationDuration: `${twinkle}s`, animationDelay: `-${id % 7}s` } : undefined}
          />
        ))}
      </svg>
      <div data-depth={0.12} data-middle={450} className="absolute" style={compact ? { left: -56, top: 330 } : { right: -90, top: 70 }}>
        <img src={art("moon")} alt="" width={compact ? 210 : 330} height={compact ? 210 : 330} />
      </div>

      {/* Mt. Hood, clouds and foothills */}
      <div
        data-depth={0.05}
        data-middle={ground - 200}
        className="absolute"
        style={{ left: width * (compact ? 0.14 : 0.27) - hoodWidth * 0.498, top: hoodTop }}
      >
        <img src={art("hood")} alt="Mt. Hood" loading="lazy" width={hoodWidth} height={hoodHeight} className="max-w-none" />
      </div>
      {clouds.map((cloud, index) => (
        <div key={index} data-depth={0.03 + index * 0.012} data-middle={cloud.y} className="pointer-events-none absolute" style={{ left: cloud.x, top: cloud.y, opacity: cloud.opacity }}>
          <img
            src={art(`cloud-${cloud.art}`)}
            alt=""
            loading="lazy"
            width={cloud.width}
            height={(cloud.width * 220) / 750}
            className="max-w-none motion-safe:animate-drift"
            style={{ animationDuration: `${cloud.seconds}s`, animationDelay: `-${index * 23}s` }}
          />
        </div>
      ))}
      <div data-depth={0.02} data-middle={ground - 200} className="pointer-events-none absolute left-1/2" style={{ top: ground - hillsHeight + 30 }}>
        <img src={art("hills")} alt="" loading="lazy" className="max-w-none -translate-x-1/2 object-cover" style={{ width: Math.max(hillsHeight * 6, width), height: hillsHeight }} />
      </div>

      <div
        ref={towerRef}
        className="absolute"
        style={{ left: trailX(landing), top: landing, transform: `scale(${compact ? -towerScale : towerScale}, ${towerScale})` }}
      >
        <LaunchTower flipped={compact} />
      </div>

      {/* Two halves of the same row of firs, leaving a clearing for the pad */}
      {[
        { side: "right" as const, style: { right: width - padX + (compact ? 104 : 96), left: 0 } },
        { side: "left" as const, style: { left: padX + (compact ? 62 : 192), right: 0 } },
      ].map(({ side, style }) => (
        <div
          key={side}
          className="pointer-events-none absolute"
          style={{
            ...style,
            top: ground - firsHeight + 14,
            height: firsHeight,
            backgroundImage: `url(${art("firs")})`,
            backgroundSize: `auto ${firsHeight}px`,
            backgroundPosition: `${side} bottom`,
            backgroundRepeat: "repeat-x",
          }}
        />
      ))}

      <Smoke geometry={geometry} still={still} rocketY={rocketY} padSmoke={padSmoke} />

      <img
        src={art("ground")}
        alt=""
        loading="lazy"
        className="absolute left-1/2 max-w-none -translate-x-1/2 object-cover"
        style={{ top: ground - 40, height: 1240, width: Math.max(2400, width) }}
      />

      {/* Sticky inside a track that runs from the sky to the pad, where it comes to rest */}
      <div className="pointer-events-none absolute left-0 top-0 w-0" style={{ height: landing, paddingTop: nozzle }}>
        <div ref={berthRef} className={`h-0 w-0 ${still ? "relative" : "sticky top-[60vh] supports-[top:60svh]:top-[60svh]"}`}>
          <div ref={rocketRef} className="absolute h-0 w-0 will-change-transform" style={{ transform: "translateY(200vh)" }}>
            <div className="motion-safe:animate-rumble">
              <Flame still={still} power={power} room={flameRoom} />
              <SaturnV photoRadius={crewRadius} photoSide={crewSide} />
              <CrewLink ref={crewRef} radius={crewRadius} side={crewSide} tilt={tilt(nozzle)} scale={rocketScale(nozzle)} />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute left-5 top-[76px] md:left-[5vw] md:top-[112px]">
        <h1 className="-ml-[.04em] text-[66px] font-extrabold leading-[.88] tracking-[-.035em] md:text-[clamp(92px,9vw,136px)]">
          Jared
          <br />
          Krajewski
        </h1>
        <p className="mt-4 max-w-[230px] text-[18px] font-semibold leading-snug md:mt-7 md:max-w-none md:text-[21px]">
          Full Stack &amp; IoT Developer in Portland, Oregon.
        </p>
      </div>

      <main>
        <h2 className="sr-only">Projects</h2>
        {projectsByMostRecent.map((project, index) => {
          const y = projectY(index);
          const onLeft = compact || index % 2 === 1;
          const gap = trailRadius(y) + (compact ? 16 : 40);
          const edge = compact
            ? { left: 20, right: width - trailX(y) + gap }
            : onLeft
              ? { right: width - trailX(y) + gap }
              : { left: trailX(y) + gap };
          const preview = previewOf(project);
          return (
            <div
              key={project.id}
              data-project
              className="group"
              style={{ "--tuck": `${onLeft && !compact ? gap + 42 : compact ? trailX(y) - 51 : -gap - 42}px` } as CSSProperties}
              onPointerEnter={() => peek(project.id)}
              onFocus={(event) => {
                event.currentTarget.dataset.out = "";
                peek(project.id);
              }}
            >
              <Link
                to={projectPath(project)}
                className={`absolute flex -translate-y-1/2 items-center gap-3.5 rounded-full outline-none md:gap-[18px] ${
                  onLeft && !compact ? "flex-row-reverse text-right" : ""
                } motion-safe:pointer-events-none motion-safe:group-data-[out]:pointer-events-auto`}
                style={{ top: y, ...edge, maxWidth: compact ? undefined : Math.min(400, onLeft ? width * 0.3 : width - trailX(y) - gap - 20) }}
              >
                <span data-bubble={projectSlug(project)} className="block h-[62px] w-[62px] shrink-0 will-change-transform md:h-[84px] md:w-[84px]">
                  <img
                    src={project.logo}
                    alt=""
                    width={84}
                    height={84}
                    className={`h-full w-full rounded-full bg-white object-cover shadow-[0_0_0_4px_rgba(255,243,228,.26)] transition-[transform,opacity,box-shadow] duration-[650ms] ${
                      // It travels farther on phones, where a big bounce would leave the screen.
                      compact ? "ease-[cubic-bezier(.3,1.1,.5,1)]" : "ease-[cubic-bezier(.3,1.55,.5,1)]"
                    } group-hover:shadow-[0_0_0_6px_#fff3e4] group-has-[:focus-visible]:shadow-[0_0_0_5px_#ff8a4a] motion-safe:translate-x-[var(--tuck)] motion-safe:scale-0 motion-safe:group-data-[out]:translate-x-0 motion-safe:group-data-[out]:scale-100`}
                  />
                </span>
                <span className="text-[19px] font-extrabold leading-[1.15] tracking-[-.01em] transition-opacity delay-200 duration-300 motion-safe:opacity-0 motion-safe:group-data-[out]:opacity-100 md:text-[23px]">
                  {project.name}
                  <span className="mt-[3px] block text-[15px] font-medium tracking-normal md:text-[16px]">
                    {monthOf(project)}
                  </span>
                </span>
              </Link>
              {preview && !compact && peeked.includes(project.id) && (
                <img
                  src={preview}
                  alt=""
                  className="pointer-events-none absolute z-10 h-[200px] w-[320px] max-w-[26vw] -translate-y-1/2 rounded-xl border-4 border-cream bg-white object-cover object-top opacity-0 shadow-2xl transition-opacity duration-200 group-has-[:focus-visible]:opacity-100 group-hover:opacity-100 [[data-launching]_&]:invisible"
                  style={{ top: y, ...(onLeft ? { left: trailX(y) + gap } : { right: width - trailX(y) + gap }) }}
                />
              )}
            </div>
          );
        })}
      </main>

      <button
        onClick={launch}
        className="absolute min-h-[48px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c93f16] px-7 text-[19px] font-extrabold text-white shadow-[0_4px_0_#7d2209] transition-transform hover:-translate-y-[54%] active:translate-y-[-44%] active:shadow-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-cream"
        style={{ left: padX, top: ground + 46 }}
      >
        Launch
      </button>

      <section aria-label="Work history">
        {jobs.map((job, index) => {
          const top = ground + layerDepths[index];
          const light = index === 1 || index === 2;
          return (
            <div
              key={job.title}
              className={`absolute left-5 right-5 flex flex-col justify-center gap-1 md:left-[5vw] md:right-[5vw] md:flex-row md:items-center md:justify-start md:gap-0 ${
                light ? "text-[#2a1409]" : ""
              }`}
              style={{ top: top + 14, height: (index === 3 ? 290 : layerDepths[index + 1] - layerDepths[index]) - 14 }}
            >
              <p className="text-[34px] font-extrabold leading-none tracking-[-.03em] md:w-[230px] md:text-[60px]">
                {job.year}
              </p>
              <div>
                <h3 className="text-[27px] font-extrabold leading-[1.08] tracking-[-.02em] md:text-[40px]">
                  {job.title}
                </h3>
                <p className="mt-1.5 text-[17px] font-semibold leading-snug md:text-[19px]">
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-2 underline-offset-[5px] hover:decoration-4"
                  >
                    {job.company}
                  </a>
                  {job.years && `, ${job.years}`}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <SiteFooter className="absolute inset-x-0 bottom-0" />
    </div>
  );
}
