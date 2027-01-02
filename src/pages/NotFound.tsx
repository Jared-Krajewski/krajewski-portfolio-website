import { Link } from "react-router-dom";
import Page from "../components/site/Page";
import { Stars } from "../components/site/Scenery";

export default function NotFound() {
  return (
    <Page className="min-h-[max(100svh,640px)] bg-[linear-gradient(#05080f,#0b1122_40%,#15244a)]">
      <Stars count={170} seed={87} clear={[64, 66]} />
      <img
        src="/images/scene/moon.webp"
        alt=""
        className="absolute -right-16 bottom-[-70px] w-[300px] md:-right-24 md:bottom-auto md:top-[16%] md:w-[520px]"
      />
      <div className="relative px-5 pt-[90px] md:px-[5vw] md:pt-[150px]">
        <h1 className="-ml-[.04em] text-[58px] font-extrabold leading-[.92] tracking-[-.035em] md:text-[clamp(84px,8.4vw,128px)]">
          404: no pulse
        </h1>
        <p className="mt-5 max-w-[40ch] text-[18px] font-semibold leading-snug md:mt-7 md:text-[21px]">
          I checked twice and there's no page at this address. The rest of the
          site is stable.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-[50px] items-center rounded-full bg-[#c93f16] px-7 text-[19px] font-extrabold text-white shadow-[0_4px_0_#7d2209] hover:bg-[#b53711] active:translate-y-[3px] active:shadow-none"
        >
          Back home
        </Link>
      </div>
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[16%] h-[120px] w-full md:h-[160px]" aria-hidden>
        <path
          d="M0 90H150L166 74L182 90H204L214 104L232 14L250 142L262 90H296Q316 62 336 90H480L496 78L512 90H534L544 100L562 40L580 124L592 90H626Q646 72 666 90H1440"
          pathLength={1}
          fill="none"
          stroke="#ff8a4a"
          strokeWidth={4}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          strokeDasharray={1}
          className="motion-safe:animate-trace"
        />
      </svg>
    </Page>
  );
}
