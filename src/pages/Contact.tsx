import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import Page from "../components/site/Page";
import { Landscape, Stars } from "../components/site/Scenery";

const email = "jared.krajewski.dev@gmail.com";
const profiles = [
  { label: "GitHub", href: "https://github.com/Jared-Krajewski" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jared-krajewski/" },
];

/** A fire lookout with a radio mast. It sends a signal each time `signals` goes up. */
function Lookout({ signals }: { signals: number }) {
  return (
    <svg viewBox="-110 -470 220 470" width={220} height={470} className="overflow-visible">
      <g stroke="#2a1d1f" strokeWidth={7} fill="none">
        <path d="M-58 0L-40 -222M58 0L40 -222" />
        <path d="M-56 -20L45 -116M56 -20L-45 -116M-48 -116L40 -214M48 -116L-40 -214M-50 -112H50" strokeWidth={4} />
        <path d="M14 -322V-450" strokeWidth={4} />
        <path d="M2 -400H26M5 -420H23M-22 -322L14 -428L30 -324" strokeWidth={2} />
      </g>
      <path d="M-74 -232H74V-218H-74Z" className="fill-[#3a2827]" />
      <path d="M-72 -256H72M-72 -232V-258M-36 -232V-258M0 -232V-258M36 -232V-258M72 -232V-258" strokeWidth={3} className="stroke-[#3a2827]" />
      <path d="M-50 -232V-290H50V-232Z" className="fill-[#6b3f34]" />
      <path d="M-46 -246V-286H-17V-246ZM-12 -246V-286H14V-246ZM19 -246V-286H46V-246Z" fill="#ffd27a" />
      <path d="M-46 -246L-17 -286V-246ZM19 -246L46 -286V-246Z" fill="#fff0bd" opacity={0.6} />
      <path d="M-66 -288L-30 -326H30L66 -288Z" className="fill-[#46302e]" />
      <path d="M30 -326L66 -288H28L8 -326Z" className="fill-[#8a5443]" />
      <circle cx={14} cy={-452} r={5} fill="#ff5a36" className="motion-safe:animate-twinkle" style={{ animationDuration: "1.8s" }} />
      {signals > 0 && (
        <g key={signals} fill="none" stroke="#fff3e4" strokeWidth={3}>
          {[0, 1, 2].map((ring) => (
            <circle key={ring} cx={14} cy={-452} r={120} opacity={0} className="motion-safe:animate-signal" style={{ transformOrigin: "14px -452px", animationDelay: `${ring * 0.22}s` }} />
          ))}
        </g>
      )}
    </svg>
  );
}

export default function Contact() {
  const [signals, setSignals] = useState(0);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setSignals((count) => count + 1);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // The address is right there to select by hand.
    }
  };

  return (
    <Page className="min-h-[max(100svh,760px)] bg-[linear-gradient(#0b1122,#15244a_24%,#2b4678_46%,#56689c_60%,#b98aa0_74%,#ee9f86_86%,#fbc796)]">
      <Stars count={130} seed={61} clear={[64, 62]} />
      <div className="md:hidden">
        <Landscape scale={0.56} summit={34}>
          <div className="absolute bottom-[54px] right-[2%] origin-bottom scale-[.5]">
            <Lookout signals={signals} />
          </div>
        </Landscape>
      </div>
      <div className="hidden md:block">
        <Landscape scale={0.82} summit={66}>
          <div className="absolute bottom-[86px] right-[7%]">
            <Lookout signals={signals} />
          </div>
        </Landscape>
      </div>

      <div className="relative px-5 pt-[82px] md:px-[5vw] md:pt-[118px]">
        <h1 className="-ml-[.04em] text-[60px] font-extrabold leading-[.9] tracking-[-.035em] md:text-[clamp(84px,8.4vw,128px)]">
          Get In Touch
        </h1>
        <p className="mt-5 max-w-[34ch] text-balance text-[18px] font-semibold leading-snug md:mt-6 md:max-w-[46ch] md:text-[21px]">
          Feel free to reach out for collaborations or just to say hi!
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={`mailto:${email}`}
            className="text-[clamp(19px,5.4vw,24px)] font-extrabold tracking-[-.02em] underline decoration-[#ff8a4a] decoration-[3px] underline-offset-[7px] hover:decoration-[5px] md:text-[clamp(30px,2.9vw,42px)]"
          >
            {email}
          </a>
          <button
            onClick={copyEmail}
            className="flex min-h-[46px] items-center gap-2 rounded-full bg-cream px-5 text-[17px] font-extrabold text-[#15244a] hover:bg-white"
          >
            {copied ? <Check className="h-4 w-4" strokeWidth={3} /> : <Copy className="h-4 w-4" strokeWidth={2.6} />}
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
        <div className="mt-6 flex gap-7 text-[19px] font-bold md:text-[22px]">
          {profiles.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
              {label} <ArrowUpRight className="h-5 w-5" />
            </a>
          ))}
        </div>
      </div>
    </Page>
  );
}
