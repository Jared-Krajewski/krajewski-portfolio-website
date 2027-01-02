import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { projectsByMostRecent } from "../../data/portfolioData";
import { parseDay } from "../../utils/dates";
import { projectPath, projectSlug } from "../../utils/projects";
import type { Project } from "../../types";
import { onEscape, openFrom } from "../site/bubbles";
import CloseButton from "../site/CloseButton";
import Glow from "../site/Glow";
import { useBubbleDialog } from "../site/useBubbleDialog";

const isVideo = (src: string) => /\.(webm|mp4)($|\?)/i.test(src);
const isProject = () =>
  projectsByMostRecent.some((item) => projectPath(item) === location.pathname);

interface ProjectWorldProps {
  project: Project;
  onClose: () => void;
}

/**
 * A project's bubble, grown to fill the screen. It opens out of its spot on the
 * trail and shrinks back into it, including when the browser's back button closes it.
 */
export default function ProjectWorld({ project, onClose }: ProjectWorldProps) {
  const slug = projectSlug(project);
  const { dialogRef, edgeRef, worldRef, logoRef } = useBubbleDialog(slug, isProject);
  const factsRef = useRef<HTMLDivElement>(null);
  const index = projectsByMostRecent.indexOf(project);
  const neighbours = [
    { label: "Newer", item: projectsByMostRecent[index - 1] },
    { label: "Older", item: projectsByMostRecent[index + 1] },
  ].filter(({ item }) => item);

  // The facts stay put while the screenshots scroll past, unless they're taller than the screen.
  useEffect(() => {
    const facts = factsRef.current;
    if (!facts) return;
    const settle = () => {
      facts.style.top = `${Math.min(innerHeight * 0.1, innerHeight - facts.offsetHeight - 32)}px`;
    };
    const observer = new ResizeObserver(settle);
    observer.observe(facts);
    window.addEventListener("resize", settle);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", settle);
    };
  }, []);

  const links = [
    { label: "Open website", href: project.link },
    { label: "App Store", href: project.appleLink },
    { label: "Android", href: project.androidLink },
    { label: "Code", href: project.repoLink },
    { label: "Example pack", href: project.publicPackLink },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href?.trim()));
  const glow = project.images.find((src) => !isVideo(src)) ?? project.logo;

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={`title-${slug}`}
      {...onEscape(onClose)}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 font-park text-cream antialiased outline-none backdrop:bg-transparent"
    >
      <div ref={edgeRef} className="absolute inset-0 bg-cream" />
      <div ref={worldRef} className="absolute inset-0 overflow-hidden bg-[#15244a]">
        <Glow src={glow} />
        <div className="absolute inset-0 bg-[#0d142a]/70" />

        <div className="absolute inset-0 overflow-y-auto overscroll-contain">
          <article className="grid min-h-[calc(100%+1px)] content-start gap-x-[5vw] gap-y-9 px-5 pb-14 pt-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-[5vw] md:pb-[10vh] md:pt-[10vh]">
            <div ref={factsRef} className="self-start md:sticky">
              <img
                ref={logoRef}
                src={project.logo}
                alt=""
                className="h-[92px] w-[92px] rounded-full bg-white object-cover md:h-[128px] md:w-[128px]"
              />
              <h2
                data-rise
                id={`title-${slug}`}
                className="mt-5 text-balance text-[46px] font-extrabold leading-[.95] tracking-[-.035em] md:mt-6 md:text-[clamp(54px,5.6vw,88px)]"
              >
                {project.name}
              </h2>
              <p data-rise className="mt-3 text-[17px] font-semibold md:text-[19px]">
                {parseDay(project.postedDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                {project.status && `, ${project.status.charAt(0).toLowerCase()}${project.status.slice(1)}`}
                {project.inDevelopment && ", in development"}
              </p>
              <p data-rise className="mt-5 max-w-[62ch] whitespace-pre-line text-[17px] font-medium leading-[1.55] md:text-[18px]">
                {project.description}
              </p>
              {links.length > 0 && (
                <div data-rise className="mt-6 flex flex-wrap gap-2.5">
                  {links.map((link, position) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex min-h-[46px] items-center gap-1.5 rounded-full px-5 text-[17px] font-bold ${
                        position === 0
                          ? "bg-[#c93f16] text-white hover:bg-[#b03510]"
                          : "bg-cream/[.16] hover:bg-cream/[.27]"
                      }`}
                    >
                      {link.label} <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              )}
              <p data-rise className="mt-6 max-w-[62ch] text-[16px] font-medium leading-[1.5]">
                <span className="font-extrabold">Made with </span>
                {project.technologies.join(", ")}
              </p>
              <nav data-rise aria-label="Other projects" className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
                {neighbours.map(({ label, item }) => (
                  <Link
                    key={label}
                    to={projectPath(item)}
                    onClick={(event) => openFrom(event.currentTarget.querySelector("img"))}
                    className="group flex items-center gap-3"
                  >
                    <img
                      src={item.logo}
                      alt=""
                      className="h-[54px] w-[54px] rounded-full bg-white object-cover shadow-[0_0_0_3px_rgba(255,243,228,.3)] transition-shadow group-hover:shadow-[0_0_0_4px_#fff3e4]"
                    />
                    <span className="text-[17px] font-extrabold leading-tight">
                      <span className="block text-[15px] font-medium">{label}</span>
                      {item.name}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className={project.tallMedia ? "grid grid-cols-2 items-start gap-4 md:gap-6" : "space-y-4 md:space-y-6"}>
              {project.images.map((src, position) => {
                const frame = "w-full rounded-xl border-4 border-cream bg-black/20 shadow-[0_16px_44px_rgba(0,0,0,.35)]";
                return isVideo(src) ? (
                  <video key={src} data-rise="far" src={src} controls muted loop playsInline preload="metadata" aria-label={`${project.name}, video ${position + 1}`} className={frame} />
                ) : (
                  <img key={src} data-rise="far" src={src} alt={`${project.name}, screenshot ${position + 1}`} className={frame} />
                );
              })}
            </div>
          </article>
        </div>

        <CloseButton onClick={onClose} />
      </div>
    </dialog>
  );
}
