import type { Ref } from "react";
import { Link } from "react-router-dom";
import { ChevronUp } from "lucide-react";
import { prepareGlobe } from "./prepareGlobe";

interface CrewLinkProps {
  /** LaunchScene sets --pull on this, from 0 to 1, as the page is scrolled past its top. */
  ref: Ref<HTMLAnchorElement>;
  radius: number;
  side: -1 | 1;
  /** The rocket's lean and size at the top of the page, undone here so the words sit straight. */
  tilt: number;
  scale: number;
}

/**
 * The crew photo beside the capsule, labelled like the places on the globe it opens into.
 * Scrolling past the top of the page fills the ring around it and then opens it too.
 */
export default function CrewLink({ ref, radius, side, tilt, scale }: CrewLinkProps) {
  const badge = radius * 0.78;
  return (
    <Link
      ref={ref}
      to="/places"
      data-crew
      data-bubble="crew"
      draggable={false}
      onPointerEnter={prepareGlobe}
      onPointerDown={prepareGlobe}
      onFocus={prepareGlobe}
      className="group pointer-events-auto absolute rounded-full outline-offset-8 data-[hidden]:invisible"
      style={{
        left: side * (radius + 46) - radius,
        top: -552 - radius,
        width: radius * 2,
        height: radius * 2,
        transform: `rotate(${-tilt}deg) scale(calc(1 + var(--pull, 0) * .5))`,
      }}
    >
      <span
        className="absolute inset-0 rounded-full bg-[url(/images/headshot.webp)] bg-[length:auto_130%] bg-[50%_23.3%] transition-shadow duration-200 [box-shadow:0_0_0_var(--ring)_#fff3e4] group-hover:[box-shadow:0_0_0_calc(var(--ring)*2)_#fff3e4]"
        style={{ "--ring": `${radius / 11}px` } as React.CSSProperties}
      />
      <svg viewBox="0 0 100 100" className="absolute -inset-[7%] h-[114%] w-[114%] -rotate-90" aria-hidden>
        <circle
          cx={50}
          cy={50}
          r={46}
          pathLength={1}
          fill="none"
          stroke="#ff6a3a"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="1 2"
          style={{ strokeDashoffset: "calc((1 - var(--pull, 0)) * 1px)", opacity: "calc(var(--pull, 0) * 12)" }}
        />
      </svg>
      <img
        src="/images/globe/badge.webp"
        alt=""
        draggable={false}
        className="absolute rounded-full transition-transform duration-500 group-hover:rotate-[-24deg] group-hover:scale-110 motion-reduce:transform-none"
        style={{ width: badge, height: badge, bottom: -badge * 0.16, [side < 0 ? "left" : "right"]: -badge * 0.16, boxShadow: `0 0 0 ${radius / 14}px #fff3e4` }}
      />
      <span
        className={`absolute whitespace-nowrap rounded-xl bg-[#111a38] px-3 pb-[7px] pt-1.5 text-[17px] font-extrabold leading-[1.1] tracking-[-.01em] decoration-[3px] underline-offset-4 group-hover:underline min-[900px]:text-[21px] ${side < 0 ? "right-full top-1/2 origin-right text-right" : "left-0 top-full origin-top-left"}`}
        style={{
          transform: side < 0 ? `translate(${-radius * 0.28}px, -22%) scale(${1 / scale})` : `translate(${-radius * 0.15}px, ${radius * 0.36}px) scale(${1 / scale})`,
          opacity: "calc(1 - var(--pull, 0) * 3)",
        }}
      >
        Places I've been
        <span className={`mt-0.5 flex items-center gap-1 text-[15px] font-semibold tracking-normal min-[900px]:text-[16px] ${side < 0 ? "justify-end" : ""}`}>
          <ChevronUp className="h-4 w-4 text-[#ff8a4a] motion-safe:animate-nudge [@media(pointer:coarse)]:rotate-180" strokeWidth={3.4} aria-hidden />
          <span className="[@media(pointer:coarse)]:hidden">Scroll up to explore</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Pull down to explore</span>
        </span>
      </span>
    </Link>
  );
}
