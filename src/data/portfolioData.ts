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
      "Trailscale is a cross-platform tool for organizing and managing packing lists. Users can create a reusable gear list, multiple packs, categorize items, track total weight and volume, and set capacity limits for gear as well as visualize weights in drill down charts. The app supports sharing packs publicly via URL. trailscale offers responsive layouts for both mobile and desktop with drag and drop organization, and provides an intuitive interface for efficient packing and planning. Currently available on the web and on the App Store, with Android available soon.",
    publicPackLink:
      "https://trailscale.io/pack/34f20d94-34a2-4775-8f9a-01b8f1e96125",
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
      "Merge planets in this cosmic Suika style puzzler with power ups! 🪐 no ads, no paywalls, no web connection - just planets! Drop celestial bodies into your tank and watch gravity do the work. When identical planets touch, they fuse into larger worlds. In this gravity well, space is your enemy. Use strategic Power-ups to turn things around. Need the next planet first? Swap your upcoming planets! Everything stuck in an awkward pile? Gently shake your phone to stir the tank! New in 1.2: Christmas and Sports modes, plus an asteroid for that one planet ruining everything.",
    images: [
      `${imageSource}/planet-game-2.webp`,
      `${imageSource}/planet-game-1.webp`,
    ],
    technologies: ["Unity", "iOS", "C Sharp", "Android", "Game Development"],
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
      "A lightweight fitness tracking application where you can create templates to keep track of weights used for different exercises, log your workouts and see trends over time for volume lifted, session length, and training load. Includes a set timer that can be run from the lock screen and dynamic island. Available on iOS.",
    images: [
      `${imageSource}/jim-1.webp`,
      `${imageSource}/jim-2.webp`,
      `${imageSource}/jim-3.webp`,
      `${imageSource}/jim-4.webp`,
      `${imageSource}/jim-5.webp`,
    ],
    tallMedia: true,
    technologies: ["React Native", "nativewind", "Expo"],
    repoLink: "https://github.com/Jared-Krajewski/jim",
    postedDate: "2026-05-14",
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
    tallMedia: true,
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
    repoLink: "https://github.com/Jared-Krajewski/12thAndDivision",
    postedDate: "2026-05-29",
  },
  {
    id: "9",
    name: "soundSync",
    hidden: true,
    logo: `${imageSource}/soundsync-icon.webp`,
    commentLink: commentFormUrl,
    status: "Runs locally",
    description:
      "Most year-in-music recaps assume you only use one music app. soundSync takes your data exports from Spotify, Apple Music, YouTube Music and just about anything else, works out which plays are really the same song, and turns the lot into one recap with shareable cards and a full dashboard. Everything is crunched in your browser, so nobody else has to know about that one song you played 201 times.",
    images: [
      `${imageSource}/soundsync-1.webp`,
      `${imageSource}/soundsync-2.webp`,
      `${imageSource}/soundsync-3.webp`,
    ],
    technologies: ["React", "TypeScript", "Vite", "Data Visualization"],
    postedDate: "2026-12-06",
  },
  {
    id: "10",
    name: "Yearbook",
    logo: `${imageSource}/yearbook-icon.webp`,
    link: "https://yearbook-sandy.vercel.app/",
    commentLink: commentFormUrl,
    description:
      "Your year, wrapped.. but from your camera roll. Drop in your photos and videos and Yearbook reads the dates and locations tucked inside them, then plays back a story: your biggest month, your busiest day, a map of everywhere you went, your farthest adventure, and a summary card to share. It can also export the whole thing as a video sized for Instagram. It all happens on your device and your photos are never uploaded.",
    images: [
      `${imageSource}/yearbook-1.webp`,
      `${imageSource}/yearbook-2.webp`,
    ],
    technologies: [
      "React",
      "TypeScript",
      "WebCodecs",
      "Leaflet",
      "Swift",
      "Vercel",
    ],
    postedDate: "2026-12-12",
  },
  {
    id: "11",
    name: "Duet",
    logo: `${imageSource}/duet-icon.webp`,
    commentLink: commentFormUrl,
    status: "Runs locally",
    description:
      "Multi-room audio for people who already own too many computers. Duet plays the same song on every Mac and phone in the house, in sync, over your home Wi-Fi. Open a page, tap Join, done. It can also share a live browser tab, so SoundCloud, Spotify or YouTube reaches every room at once. The hard part was time itself: every device keeps its clock lined up with the server and quietly corrects for drift.",
    images: [`${imageSource}/duet-1.webp`],
    technologies: ["Python", "JavaScript", "Web Audio API", "Swift"],
    postedDate: "2026-12-14",
  },
  {
    id: "12",
    name: "MugShot",
    logo: `${imageSource}/mugshot-icon.webp`,
    commentLink: commentFormUrl,
    status: "Runs locally",
    description:
      "Finally, a use for all those photos of your friends' mostly empty coffee cups. MugShot rebuilds one picture out of a pile of others: it fingerprints each photo by color, finds the best match for every cell, and keeps repeats from sitting next to each other.",
    images: [
      `${imageSource}/mugshot-1.webp`,
      `${imageSource}/mugshot-2.webp`,
    ],
    technologies: [
      "TypeScript",
      "Bun",
      "sharp",
      "Image Processing",
      "Photo Mosaic",
    ],
    postedDate: "2026-12-22",
  },
  {
    id: "13",
    name: "openPath",
    logo: `${imageSource}/openpath-icon.webp`,
    commentLink: commentFormUrl,
    status: "Private beta",
    description:
      "Most maps tell you where the trail is. openPath tells you there's a tree on it. Drop a pin for washouts, blowdowns, water sources, campsites and more, and other hikers can vote on it, comment, or mark it resolved. It also shows current wildfires and the smoke forecast, plans routes with elevation, and saves whole areas for offline use, because trailheads are where cell service goes to die. Currently in private beta on TestFlight.",
    images: [`${imageSource}/openpath-1.webp`],
    technologies: [
      "React Native",
      "Expo",
      "TypeScript",
      "MapLibre",
      "Firebase",
      "Supabase",
    ],
    postedDate: "2026-03-26",
  },
  {
    id: "14",
    name: "WatchFX",
    logo: `${imageSource}/watchfx-icon.webp`,
    commentLink: commentFormUrl,
    status: "Private beta",
    description:
      "A light show for your wrist. WatchFX listens through your Apple Watch and turns whatever is playing into lasers, tunnels, ribbons and seven other looks that follow the actual music: deep bass bends the picture, fast rolls make it wiggle, and the big moves land on the beat. Your iPhone doubles as the remote. It was built with loud EDM shows in mind, and it knows the difference between a drop and that girl next to you screaming, so nothing moves until there's music. Currently in private beta on TestFlight.",
    images: [
      `${imageSource}/watchfx-1.mp4`,
      `${imageSource}/watchfx-2.webp`,
    ],
    technologies: [
      "Swift",
      "SwiftUI",
      "SpriteKit",
      "watchOS",
      "iOS",
      "Audio Analysis",
    ],
    postedDate: "2026-12-30",
  },
];

const sortProjectsByNewest = (left: Project, right: Project) =>
  new Date(right.postedDate).getTime() - new Date(left.postedDate).getTime();

export const projectsByMostRecent = mockProjects
  .filter((project) => !project.hidden)
  .sort(sortProjectsByNewest);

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

/**
 * The blog is off for now. Set this to true to bring back the blog page,
 * Notifications in the navbar, Recent Updates on the home page and blog posts
 * in search.
 */
export const showBlog: boolean = false;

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
      "I see AI as a tool that helps me do just that. In a sense, this reminds me of the industrial revolution and how the invention of the steam engine lead to other fast paced & significant advancements. The steam shovel could replace the job of 80-120 ditch diggers... this disruption is what fuels change and innovation. I have been able to build programs faster than I ever imagined, allowing me to focus more on the architecture, design, creative process, high level and human parts of software.",
      "Do I think that AI will replace software engineers.. not anytime soon, but I think it will create new software engineer adjacent titles and roles as well as change the way that we work and build. Either way, the need for a human to interface and tame AI will likely still exist. Much like the industrial revolution, this paradigm shift will come in waves, the first wave being the augmentation of our current workflows, and the second wave being the automation of more complex tasks leading to eventual replacement of many jobs. Lets see if I feel the same way about this next year 😊.",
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
      "My education did not come in the form of a degree, although I had contemplated a coding bootcamp. Ultimately I decided to self study through online resources like freecodecamp.com, youtube lessons & tutorials, and building projects. The learning curve was steep, but persistence always pays off. I leaned heavily on stack overflow, and open source projects to accelerate my learning and gain practical experience. After moving from Connecticut to Oregon, I found a civic tech group CODE PDX which provided mentorship, community, and real world projects to contribute to.",
      "From CODE PDX, I landed my first full time engineering role as a contractor for an agTech startup LATERAL.systems where I worked with a small team over the course of a year and a half to build edge based IoT systems for continuous monitoring of ambient and water conditions for indoor growing systems. I offered system architecture design & guidance, set up our development environment and devOps, designed frontend assets, containerized edge applications, developed bluetooth interfacing, automated deployments to local linux servers and deployed the product on site at customer locations.",
      "Now, as a software engineer, I'm channeling that drive to help people in a new way: building tools and systems that make lives easier, safer, or just more efficient.",
    ],
    date: "2025-11-01",
    image: `${imageSource}/career-transition.webp`,
    readTime: "6 min read",
    category: "Career Transition",
  },
];
