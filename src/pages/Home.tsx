import { lazy, Suspense } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import LaunchScene from "../components/launch/LaunchScene";
import ProjectWorld from "../components/launch/ProjectWorld";
import { projectsByMostRecent } from "../data/portfolioData";
import { projectSlug } from "../utils/projects";

const Places = lazy(() => import("../components/places/Places"));

/**
 * These addresses share one scene: "/" starts at the rocket, /projects at the trail
 * behind it, /projects/:projectName opens that project's bubble, and /places opens the
 * globe out of the crew photo.
 */
export default function Home() {
  const { projectName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const project = projectsByMostRecent.find(
    (item) => projectSlug(item) === projectName,
  );
  const isExploring = location.pathname.startsWith("/places");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <LaunchScene
        openProject={project}
        trailVisit={location.pathname === "/projects" ? location.key : undefined}
        isCovered={Boolean(project) || isExploring}
        onPastTop={() => navigate("/places")}
      />
      <AnimatePresence>
        {project && (
          <ProjectWorld
            key={project.id}
            project={project}
            onClose={() => navigate("/")}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isExploring && (
          <Suspense key="places">
            <Places />
          </Suspense>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
