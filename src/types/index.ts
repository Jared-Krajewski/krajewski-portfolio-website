export interface Project {
  id: string;
  name: string;
  logo: string;
  link?: string;
  appleLink?: string;
  androidLink?: string;
  commentLink?: string;
  description: string;
  images: string[];
  initialMediaIndex?: number;
  /** The images are portrait, so they need the full height on phones too. */
  tallMedia?: boolean;
  technologies: string[];
  liveDemo?: string;
  repoLink?: string;
  postedDate: string;
  inDevelopment?: boolean;
  /** Keeps the post here but off the site. Remove it to show the post again. */
  hidden?: boolean;
  /** Short label next to the date, for projects people can't just open yet. */
  status?: string;
  publicPackLink?: string;
}

export interface GitHubStats {
  commits: number;
  repositories: number;
}
