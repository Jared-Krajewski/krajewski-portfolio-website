import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Resume from "./pages/Resume";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import { projectsByMostRecent, showBlog } from "./data/portfolioData";
import { projectPath } from "./utils/projects";
import { Analytics } from "@vercel/analytics/react";

const pageTitles: Record<string, string> = {
  "/projects": "Projects",
  "/resume": "Resume",
  "/contact": "Contact",
  ...(showBlog && { "/blog": "Blog" }),
  "/privacy": "Privacy",
};

const titleFor = (path: string) => {
  const title =
    projectsByMostRecent.find((project) => projectPath(project) === path)?.name ??
    pageTitles[`/${path.split("/")[1]}`];
  return title ? `${title} | Jared Krajewski` : "Jared Krajewski";
};

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    document.title = titleFor(location.pathname);
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:projectName" element={<Projects />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/contact" element={<Contact />} />
        {showBlog && <Route path="/blog" element={<Blog />} />}
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/privacy/:product" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-linkedin-bg dark:bg-gray-900 transition-colors">
        <Navbar />
        <AnimatedRoutes />
        <Analytics />
      </div>
    </Router>
  );
}

export default App;
