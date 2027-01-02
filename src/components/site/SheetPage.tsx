import type { ReactNode } from "react";
import Page from "./Page";
import SiteFooter from "./SiteFooter";
import { Landscape, Stars } from "./Scenery";

interface SheetPageProps {
  title: string;
  /** Sits beside the title. */
  action?: ReactNode;
  children: ReactNode;
}

/** A sheet of paper in the ground, for the pages people come to read. */
export default function SheetPage({ title, action, children }: SheetPageProps) {
  return (
    <Page className="flex min-h-screen flex-col bg-[#1e242c]">
      <div className="relative h-[330px] bg-[linear-gradient(#15244a,#2b4678_34%,#56689c_58%,#b98aa0_78%,#ee9f86)] md:h-[440px]">
        <Stars count={70} seed={41} clear={[50, 100]} />
        <Landscape scale={0.56} />
        <div className="relative flex items-end justify-between gap-5 px-5 pt-[78px] md:px-[5vw] md:pt-[104px]">
          <h1 className="-ml-[.04em] text-[min(52px,13.5vw)] font-extrabold leading-[.9] tracking-[-.035em] md:text-[104px]">
            {title}
          </h1>
          {action}
        </div>
      </div>
      <div className="relative flex-1">
        <img
          src="/images/scene/ground.webp"
          alt=""
          className="pointer-events-none absolute left-1/2 top-[-40px] h-[1240px] w-[max(2400px,100%)] max-w-none -translate-x-1/2 object-cover"
        />
        {/* Long pages run deeper than the picture, so it fades into plain rock */}
        <div className="pointer-events-none absolute inset-x-0 top-[780px] h-[422px] bg-[linear-gradient(transparent,#1e242c_88%)]" />
        <div className="relative mx-auto mt-[74px] max-w-[920px] px-3 pb-12 md:px-6">
          <div className="rounded-[6px] bg-[#fff8ef] px-5 py-8 text-[#241a18] shadow-[0_18px_50px_rgba(20,8,4,.45)] md:px-16 md:py-14">
            {children}
          </div>
        </div>
      </div>
      <SiteFooter className="relative" />
    </Page>
  );
}
