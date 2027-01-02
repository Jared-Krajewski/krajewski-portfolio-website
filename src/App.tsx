import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import SiteHeader from "./components/site/SiteHeader";
import SheetPage from "./components/site/SheetPage";
import Home from "./pages/Home";
import Resume from "./pages/Resume";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import { projectsByMostRecent, showBlog } from "./data/portfolioData";
import { placePath, places, tilesPath } from "./utils/places";
import { projectPath } from "./utils/projects";
import { Analytics } from "@vercel/analytics/react";

const pageTitles: Record<string, string> = {
  "/projects": "Projects",
  "/places": "Places",
  [tilesPath]: "Photos",
  "/resume": "Resume",
  "/contact": "Contact",
  ...(showBlog && { "/blog": "Blog" }),
  "/privacy": "Privacy",
};

const titleFor = (path: string) => {
  const title =
    projectsByMostRecent.find((project) => projectPath(project) === path)?.name ??
    places.find((place) => placePath(place) === path)?.name ??
    pageTitles[path] ??
    pageTitles[`/${path.split("/")[1]}`];
  return title ? `${title} | Jared Krajewski` : "Jared Krajewski";
};

/** The home page, and the projects and places that open out of it, are one scene. */
const isScene = (path: string) => /^\/((projects|places)(\/|$)|$)/.test(path);

/** Moving between addresses with the same key updates the page instead of rebuilding it. */
const pageKey = (path: string) =>
  isScene(path) ? "scene" : path.startsWith("/privacy") ? "privacy" : path;

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    document.title = titleFor(location.pathname);
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes
        location={location}
        key={pageKey(location.pathname)}
      >
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Home />} />
        <Route path="/projects/:projectName" element={<Home />} />
        <Route path="/places" element={<Home />} />
        <Route path="/places/:placeName" element={<Home />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/contact" element={<Contact />} />
        {showBlog && <Route path="/blog" element={<SheetPage title="Blog"><Blog /></SheetPage>} />}
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/privacy/:product" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

function PageHeader() {
  return <SiteHeader isHome={isScene(useLocation().pathname)} />;
}

function App() {
  return (
    <Router>
      <div className="relative min-h-screen bg-[#0b1122]">
        <PageHeader />
        <AnimatedRoutes />
        <Analytics />
      </div>
    </Router>
  );
}

export default App;
