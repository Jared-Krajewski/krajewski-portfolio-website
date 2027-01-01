import type { Project } from "../types";

/** The last part of a project's address, e.g. "Planet Game" -> /projects/planetgame */
export const projectSlug = (project: Pick<Project, "name">) =>
  project.name.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

export const projectPath = (project: Pick<Project, "name">) =>
  `/projects/${projectSlug(project)}`;
