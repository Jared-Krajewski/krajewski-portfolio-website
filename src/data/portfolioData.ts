import type { Project } from "../types";

const imageSource = "/images";

export const commentFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSev82Zij-OwxCMow3jS082ywvSiUZG-4phAOEWOIdcVzLwVqQ/viewform?usp=publish-editor";

export const profileInterests = [
  "- IoT & Edge Infrastructure",
  "- Full-Stack Web & Mobile",
  "- Systems Architecture",
  "- AI/ML Integration",
  "- DevOps & CI/CD Pipelines",
  "- Real-Time Data Pipelines",
  "- Civic Tech & Open Source",
  "- LifeLong Learner",
] as const;

export const mockProjects: Project[] = [
  {
    id: "1",
    name: "CODE PDX Website",
    logo: `${imageSource}/code-pdx-icon.webp`,
    link: "https://www.codepdx.org/",
    commentLink: commentFormUrl,
    description:
      "Built in collaboration with other CODE PDX members, this is a static website for CODE PDX, a Portland Oregon based civic tech group focused on building technology solutions for local non-profits and community organizations. The site features information about the group, upcoming events, and a portfolio of past projects.",
    images: [`${imageSource}/code-pdx-1.webp`],
    technologies: ["React", "Material-UI", "Vercel"],
    repoLink: "https://github.com/codeforpdx/codepdx_website",
    postedDate: "2023-12-14",
  },
  {
    id: "2",
    name: "PASS",
    logo: `${imageSource}/pass-icon.webp`,
    link: "https://pass-wine.vercel.app/",
    commentLink: commentFormUrl,
    description:
      "Built in collaboration with other CODE PDX members, PASS is a web app designed to help housing-insecure individuals by providing them with a secure, digital, and decentralized place (called Pods) to store important personal documents. It also provides a platform to assist caseworkers and organizations with processing and providing the documents needed to complete the housing-assistance application process. The pod server runs in a docker container and uses community solid server.",
    images: [
      `${imageSource}/pass-1.webp`,
      `${imageSource}/pass-2.webp`,
      `${imageSource}/pass-3.webp`,
      `${imageSource}/pass-4.webp`,
    ],
    technologies: [
      "SOLID-Protocol",
      "community-solid-server",
      "React",
      "Material-UI",
      "Docker",
      "web3",
    ],
    repoLink: "https://github.com/codeforpdx/PASS",
    postedDate: "2024-09-03",
  },
  {
    id: "3",
    name: "ATS Buddy",
    logo: `${imageSource}/ats-buddy-icon.webp`,
    link: "https://ats-buddy.onrender.com/",
    commentLink: commentFormUrl,
    description:
      "ATS-Buddy is an open source tool that automatically tailors your resume to any job posting. Just paste your resume and a job URL then the app scrapes the job description, analyzes your resume and the job listing with AI, and rewrites your resume to highlight the most relevant skills and keywords. It helps you stand out to applicant tracking systems and recruiters, all through a simple web interface or private local run LLM. Due to being hosted on a free tier, you will experience system startup delays on initial use.",
    images: [`${imageSource}/ats-buddy-1.webp`],
    technologies: [
      "React",
      "TypeScript",
      "Python",
      "Ollama",
      "groq",
      "Tailwind CSS",
      "pdfplumber",
      "reportlab",
      "playwright",
      "beautifulsoup4",
      "requests",
      "ai",
      "docker",
    ],
    repoLink: "https://github.com/Jared-Krajewski/ATS-Buddy",
    postedDate: "2025-08-22",
  },
  {
    id: "4",
    name: "trailscale",
    logo: `${imageSource}/trailscale-icon.webp`,
    appleLink: "https://apps.apple.com/us/app/trailscale/id6761669404",
    link: "https://trailscale.io",
    commentLink:
      "https://docs.google.com/forms/d/e/1FAIpQLSfhBc4icYFQYkFbChSjTDUujQ-v5Hxl1wKXI4efGUM0EzeuCQ/viewform",
    description:
      "Trailscale is a cross-platform tool for organizing and managing packing lists. Users can create a reusable gear list, multiple packs, categorize items, track total weight and volume, and set capacity limits for gear as well as visualize weights in drill down charts. The app supports sharing packs publicly via URL. trailscale offers responsive layouts for both mobile and desktop with drag and drop organization, and provides anintuitive interface for efficient packing and planning. Currently available on the web and on the App Store, with Android availble soon.",
    publicPackLink:
      "https://pack-pal-gamma.vercel.app/pack/34f20d94-34a2-4775-8f9a-01b8f1e96125",
    images: [
      `${imageSource}/trailscale-1.webp`,
      "https://pztjfyvixtxmr1d3.public.blob.vercel-storage.com/pack_pal_organize_feature.webm",
      `${imageSource}/trailscale-3.webp`,
      `${imageSource}/trailscale-4.webp`,
      `${imageSource}/trailscale-5.webp`,
    ],
    initialMediaIndex: 0,
    technologies: [
      "React Native",
      "nativewind",
      "Expo",
      "Node.js",
      "Supabase",
      "Zustand",
      "OAuth",
      "iOS",
      "Android",
      "Web",
    ],
    repoLink: "https://github.com/Jared-Krajewski/Pack-Pal",
    postedDate: "2025-11-01",
  },
  {
    id: "5",
    name: "Planet Game",
    logo: `${imageSource}/planet-game-icon.webp`,
    appleLink:
      "https://apps.apple.com/us/app/planet-game-merge-puzzle/id6758787519",
    androidLink: "https://jaredkrajewski.itch.io/planet-game",
    commentLink: commentFormUrl,
    description:
      "Merge planets in this cosmic Suika style puzzler with power ups! 🪐 no ads, no paywalls, no web connection - just planets! Drop celestial bodies into your tank and watch gravity do the work. When identical planets touch, they fuse into a larger worlds. In this gravity well, space is your enemy. As the tank fills up, you'll need more than just luck to survive. Use strategic Power-ups to turn things around. Need the next planet first? Swap your upcoming planets, ensuring you always have the right tool for the next merge. Got a bad jam? Planets stuck in an awkward pile? Gently shake your phone to stir the tank!",
    images: [`${imageSource}/planet-game-1.webp`],
    technologies: ["Unity", "iOS", "C Sharp", "Android", "Game Development"],
    repoLink: "https://github.com/Jared-Krajewski",
    postedDate: "2026-02-06",
  },
  {
    id: "6",
    name: "PDXHub",
    logo: `${imageSource}/pdxhub-icon.webp`,
    link: "https://pdxhub.vercel.app/",
    commentLink: commentFormUrl,
    description:
      "PDX Hub is a real-time interactive map for Portland, OR, aggregating public data from multiple sources. It visualizes live police and fire dispatches, weather and transit alerts, bridge lifts, road closures, water advisories, and nine GIS safety overlays from City of Portland open data. Built with Next.js, MapLibre GL, and TypeScript, it delivers a unified, user-friendly view of the city’s critical information.",
    images: [`${imageSource}/pdxhub-1.webp`],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Vercel",
      "MapLibre GL",
      "ArcGIS",
    ],
    repoLink: "https://github.com/Jared-Krajewski/pdxHub",
    postedDate: "2026-04-08",
  },
  {
    id: "7",
    name: "Jim",
    logo: `${imageSource}/jim-icon.webp`,
    appleLink: "https://apps.apple.com/us/app/jim-workout-logger/id6766997118",
    link: "",
    commentLink: commentFormUrl,
    description:
      "A lightweight fitness tracking application where you can create templates to keep track of weights used for different exercises, log your workouts and see trends over time for volume lifted, session length, and training load. Includes a set timer that can be run from the lock screen and dynamic island. Available on iOS and Android.",
    images: [
      `${imageSource}/jim-1.webp`,
      `${imageSource}/jim-2.webp`,
      `${imageSource}/jim-3.webp`,
      `${imageSource}/jim-4.webp`,
      `${imageSource}/jim-5.webp`,
    ],
    technologies: ["React Native", "nativewind", "Expo"],
    repoLink: "https://github.com/Jared-Krajewski/jim",
    postedDate: "2026-5-14",
  },
  {
    id: "8",
    name: "is a train blocking 12th",
    logo: `${imageSource}/isatrainblocking12th-icon.webp`,
    link: "https://isatrainblocking12th.com/",
    commentLink: commentFormUrl,
    description:
      "Using city traffic cameras, local traffic data and image analysis, is a train blocking 12th provides near real time updates and alerts if a train is blocking 12th and Division in Portland, OR. It also provides live traffic from ODOT data, Waze, and includes detour routes.",
    images: [`${imageSource}/isatrainblocking12th-1.webp`],
    technologies: [
      "React",
      "groq ai",
      "python",
      "supabase",
      "Docker",
      "tripcheck",
      "ODOT",
      "Waze",
      "GitHub Actions",
    ],
    // repoLink: "https://github.com/Jared-Krajewski/jim", TODO:ADD REPO WHEN PUBLIC
    postedDate: "2026-5-29",
  },
];

const sortProjectsByNewest = (left: Project, right: Project) =>
  new Date(right.postedDate).getTime() - new Date(left.postedDate).getTime();

export const projectsByMostRecent = [...mockProjects].sort(
  sortProjectsByNewest,
);

export const nextProjectTemplate: Project = {
  id: String(mockProjects.length + 1),
  name: "PDXHub",
  logo: `${imageSource}/pdxhub-icon.webp`,
  link: "",
  appleLink: "",
  androidLink: "",
  commentLink: commentFormUrl,
  description: "",
  images: [`${imageSource}/pdxhub-1.webp`],
  technologies: [],
  repoLink: "",
  postedDate: "2026-04-09",
  inDevelopment: true,
};

export const githubStats = {
  commits: 1248,
  repositories: 24,
};

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string | string[];
  date: string;
  image: string;
  readTime: string;
  category: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: "1",
    title: "Building a LinkedIn-Inspired Portfolio Website",
    excerpt: [
      "Is a portfolio website necessary in 2025 (or 2026 since we are pretty much there).. I don't know. But... here we are. I built one anyways.  Welcome to my little corner of the internet.",
      "Familiarity in tech is underrated, so I aimed to create a space that feels both personal and professional. I know it's not revolutionary, but that's the point, I wanted something easy to digest. Now I can consolidate and showcase my projects as well as some insight to my life.",
      "If you're a recruiter, employer or potential client looking to hire, let's chat. If you are another dev that wants to collaborate, has questions, or just want to network, reach out! I'm always open to connecting with like minded folks in the tech community. My contact information can be found in the messaging section.",
    ],
    date: "2025-12-13",
    image: `${imageSource}/portfolio-post.webp`,
    readTime: "1 min read",
    category: "Development",
  },
  {
    id: "2",
    title: "My Thoughts on AI and Software Engineering: ",
    excerpt: [
      "When I got into software engineering, I didn't do it so I could struggle to remember syntax and intricacies of the massive amount of tools and frameworks. I did it so I could build my own software and solve problems.",
      "I see AI as a tool that helps me do just that. In a sense, this reminds me of the industrial revolution and how the invention of the steam engine lead to other fast paced & significant advancements. The steam shovel could replace the job of 80-120 ditch diggers... this disruption is what fuels change and innovation. I have been able to build programs faster than I ever imagined, allowing me to focus more on the creative process, high level and human parts of software.",
      "Do I think that AI will replace software engineers.. not anytime soon, but I think it was greatly change the way that we work and build. Either way, the need for a human to interface with the AI will likely still exist. Much like the industrial revolution, this paradigm shift will come in waves, the first wave being the augmentation of our current workflows, and the second wave being the automation of more complex tasks leading to eventual replacement of many jobs. Lets see if I feel the same way about this next year 😊.",
    ],
    date: "2025-11-14",
    image: `${imageSource}/ai-post.webp`,
    readTime: "2 min read",
    category: "AI",
  },
  {
    id: "3",
    title:
      "Quitting Healthcare for Tech: My Journey from Paramedic to Software Engineer",
    excerpt: [
      "For years, I worked as an EMT and eventually leveled up to a paramedic.. racing to emergencies, making split second decisions amid chaos, and always trying to keep my cool. It was intensely rewarding, adrenaline fueled work that forged resilience, lightning fast problem solving, and the ability to communicate clearly when every second counted. After 7 years of endless shifts, multiple workplace injuries, and facing burnout, I knew it was time for a change.",
      "Enter software engineering. With my father being a software engineer, I'd always been comfortable around computers.. building my own rigs, tweaking configs, subbing Windows for Linux, customizing everything in sight, and even dabbling in game development through modding existing ones. That latent tech curiosity finally took center stage. The transition wasn't easy: I traded stethoscopes for Stack Overflow, sirens for syntax errors, and late night calls for even later night debugging sessions (often questioning my new life choices). Sure.. the meaning of (a) code has changed quite a bit.",
      "My education did not come in the form of a degree, although I had contemplated a coding bootcamp. Ultimately I decided to self study through online resources like freecodecamp.com, youtube lessons & tutorials, and building small projects. The learning curve was steep, but persistence always pays off. I leaned heavily on stack overflow, and open source projects to accelerate my learning and gain practical experience. After moving from Connecticut to Oregon, I found a civic tech group CODE PDX which provided mentorship, community, and real world projects to contribute to.",
      "From CODE PDX, I landed my first full time engineering role as a contractor for an agTech startup LATERAL.systems where I worked with a small team over the course of a year and a half to build edge based IoT systems for continuous monitoring of ambient and water conditions for indoor growing systems. I offered system architecture design & guidance, set up our development environment and devOps, designed frontend assets, containerized edge applications, developed bluetooth interfacing, automated deployments to local linux servers and deployed the product on site at customer locations.",
      "Now, as a software engineer, I'm channeling that drive to help people in a new way: building tools and systems that make lives easier, safer, or just more efficient. If you're contemplating your own career pivot, take it from someone who went from ambulances to algorithms: if I can do it, anyone can.",
    ],
    date: "2025-11-01",
    image: `${imageSource}/career-transition.webp`,
    readTime: "6 min read",
    category: "Career Transition",
  },
];
