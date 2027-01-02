import { Link, useLocation } from "react-router-dom";
import { showBlog } from "../../data/portfolioData";

const pages = [
  { label: "Places", path: "/places" },
  { label: "Resume", path: "/resume" },
  { label: "Contact", path: "/contact" },
  ...(showBlog ? [{ label: "Blog", path: "/blog" }] : []),
];

interface SiteHeaderProps {
  /** The home page already says the name in very large letters. */
  isHome: boolean;
}

/** Floats over the sky at the top of every page. */
export default function SiteHeader({ isHome }: SiteHeaderProps) {
  const { pathname } = useLocation();

  return (
    <header className="absolute inset-x-0 top-0 z-30 flex items-center px-5 pt-5 font-park text-[16px] font-bold text-cream antialiased md:px-[5vw] md:pt-7 md:text-[19px]">
      {!isHome && (
        <Link to="/" className="mr-4 hover:underline md:mr-8">
          <span className="md:hidden">Home</span>
          <span className="hidden md:inline">Jared Krajewski</span>
        </Link>
      )}
      <nav className="ml-auto flex items-center gap-5 md:gap-8">
        {pages.map(({ label, path }) => {
          const isCurrent = !isHome && pathname.startsWith(path);
          return (
            <Link
              key={path}
              to={path}
              aria-current={isCurrent ? "page" : undefined}
              className={`decoration-[3px] underline-offset-[6px] hover:underline ${isCurrent ? "underline decoration-[#ff8a4a]" : ""}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
