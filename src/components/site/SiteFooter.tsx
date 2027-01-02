import { Link } from "react-router-dom";

export default function SiteFooter({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`flex flex-wrap gap-x-7 gap-y-2 px-5 pb-8 text-[17px] font-bold text-cream md:px-[5vw] ${className}`}
    >
      <Link to="/resume" className="hover:underline">
        Resume
      </Link>
      <a
        href="https://github.com/Jared-Krajewski"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:underline"
      >
        GitHub
      </a>
      <a
        href="https://www.linkedin.com/in/jared-krajewski/"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:underline"
      >
        LinkedIn
      </a>
      <Link to="/privacy" className="hover:underline">
        Privacy
      </Link>
    </footer>
  );
}
