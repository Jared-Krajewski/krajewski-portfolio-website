import { useState, useRef, useEffect } from "react";
import type { Project } from "../types";
import { timeSince } from "../utils/dates";
import { projectPath } from "../utils/projects";
import {
  ExternalLink,
  Github,
  Globe,
  Link as LinkIcon,
  Play,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ThumbsUp,
  MessageCircle,
  Share2,
  Send,
  Mail,
  Copy,
  Check,
  type LucideIcon,
} from "lucide-react";

function BootstrapAppleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.width ?? 16}
      height={props.height ?? 16}
      fill="currentColor"
      viewBox="0 0 16 16"
      aria-hidden={props['aria-hidden'] ?? true}
      className={props.className}
    >
      <path d="M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516s1.52.087 2.475-1.258.762-2.391.728-2.43m3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422s1.675-2.789 1.698-2.854-.597-.79-1.254-1.157a3.7 3.7 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56s.625 1.924 1.273 2.796c.576.984 1.34 1.667 1.659 1.899s1.219.386 1.843.067c.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758q.52-1.185.473-1.282" />
    </svg>
  );
}

interface ProjectPostProps {
  project: Project;
}

type ProjectLinkKey = "website" | "apple" | "android";
type ShareLinkKey = ProjectLinkKey | "repo" | "post";

interface ProjectLinkItem {
  key: ProjectLinkKey;
  label: string;
  href: string;
  icon: LucideIcon;
  headerText: string;
}

const isVideoMedia = (src: string) => /\.(webm|mp4)($|\?)/i.test(src);

const formatUrlForDisplay = (url: string) =>
  url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const createFallbackImage = (message: string, width = 800, height = 400) =>
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='" +
  width +
  "' height='" +
  height +
  "'%3E%3Crect width='100%25' height='100%25' fill='%23e5e7eb'/%3E%3Ctext x='50%25' y='50%25' font-size='24' fill='%239ca3af' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3E" +
  message +
  "%3C/text%3E%3C/svg%3E";

export default function ProjectPost({ project }: ProjectPostProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(
    project.initialMediaIndex ?? 0,
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"left" | "right">(
    "right",
  );
  const [nextImageIndex, setNextImageIndex] = useState(0);
  const [outgoingImageIndex, setOutgoingImageIndex] = useState(0);
  const [animateIn, setAnimateIn] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showSendMenu, setShowSendMenu] = useState(false);
  const [copiedShare, setCopiedShare] = useState<ShareLinkKey | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [liked, setLiked] = useState(() => {
    try {
      if (typeof window === "undefined") return false;
      const raw = sessionStorage.getItem("likedProjects");
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      return Boolean(parsed[project.id]);
    } catch {
      return false;
    }
  });
  const mediaRef = useRef<HTMLDivElement>(null);
  const [isNearby, setIsNearby] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const sendMenuRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const projectLinks: ProjectLinkItem[] = [
    project.link?.trim()
      ? {
          key: "website",
          label: "Website",
          href: project.link,
          icon: Globe,
          headerText: formatUrlForDisplay(project.link),
        }
      : null,
    project.appleLink?.trim()
      ? {
          key: "apple",
          label: "App Store",
          href: project.appleLink,
          icon: BootstrapAppleIcon,
          headerText: "App Store",
        }
      : null,
    project.androidLink?.trim()
      ? {
          key: "android",
          label: "Android",
          href: project.androidLink,
          icon: Play,
          headerText: "Android",
        }
      : null,
  ].filter((projectLink): projectLink is ProjectLinkItem =>
    Boolean(projectLink),
  );
  const postLink = `${window.location.origin}${projectPath(project)}`;
  const shareLinks: {
    key: ShareLinkKey;
    label: string;
    href: string;
    icon: LucideIcon;
  }[] = [
    { key: "post", label: "Link to this post", href: postLink, icon: LinkIcon },
    ...projectLinks,
    ...(project.repoLink?.trim()
      ? [
          {
            key: "repo" as const,
            label: "Repository",
            href: project.repoLink,
            icon: Github,
          },
        ]
      : []),
  ];
  const emailShareHref = `mailto:?subject=${encodeURIComponent(
    `Check out ${project.name}`,
  )}&body=${encodeURIComponent(
    [
      `I thought you might be interested in this project: ${project.name}`,
      "",
      project.description,
      "",
      `Post: ${postLink}`,
      ...projectLinks.map(({ label, href }) => `${label}: ${href}`),
      ...(project.repoLink ? [`Repository: ${project.repoLink}`] : []),
    ].join("\n"),
  )}`;

  const currentMedia = project.images[currentImageIndex];
  const outgoingMedia = project.images[outgoingImageIndex];
  const incomingMedia = project.images[nextImageIndex];

  const renderImage = (
    src: string,
    alt: string,
    className: string,
    decorative = false,
  ) => (
    <img
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative}
      loading="eager"
      decoding="async"
      className={className}
      onError={(e) => {
        const target = e.target as HTMLImageElement;
        target.src = createFallbackImage("Image not found");
      }}
    />
  );

  const renderVideo = (
    src: string,
    label: string,
    className: string,
    decorative = false,
  ) => (
    <video
      src={src}
      aria-hidden={decorative}
      aria-label={decorative ? undefined : label}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      className={className}
      onClick={(e) => {
        if (decorative) {
          e.preventDefault();
        }
      }}
    />
  );

  const renderMediaLayer = (
    src: string,
    label: string,
    layerClassName: string,
    decorative = false,
  ) =>
    isVideoMedia(src)
      ? renderVideo(src, label, layerClassName, decorative)
      : renderImage(src, label, layerClassName, decorative);

  const renderCarouselMedia = (
    src: string,
    index: number,
    transitionClass = "",
  ) => {
    const label = `${project.name} media ${index + 1}`;

    return (
      <>
        {renderMediaLayer(
          src,
          label,
          getBackdropLayerClasses(transitionClass),
          true,
        )}
        {renderMediaLayer(
          src,
          label,
          getImageLayerClasses(transitionClass),
          false,
        )}
      </>
    );
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        shareMenuRef.current &&
        !shareMenuRef.current.contains(event.target as Node)
      ) {
        setShowShareMenu(false);
      }
      if (
        sendMenuRef.current &&
        !sendMenuRef.current.contains(event.target as Node)
      ) {
        setShowSendMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      try {
        const raw = sessionStorage.getItem("likedProjects");
        const parsed = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
        parsed[project.id] = next;
        sessionStorage.setItem("likedProjects", JSON.stringify(parsed));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const copyToClipboard = async (text: string, which: ShareLinkKey) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(which);
      setTimeout(() => setCopiedShare(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const nextImage = () => {
    if (isTransitioning) return;
    const newIndex = (currentImageIndex + 1) % project.images.length;
    setOutgoingImageIndex(currentImageIndex);
    setNextImageIndex(newIndex);
    setSlideDirection("right");
    setIsTransitioning(true);
    setAnimateIn(false);
    requestAnimationFrame(() => setAnimateIn(true));
    setTimeout(() => {
      setCurrentImageIndex(newIndex);
      setIsTransitioning(false);
      setAnimateIn(false);
    }, 300);
  };

  const prevImage = () => {
    if (isTransitioning) return;
    const newIndex =
      (currentImageIndex - 1 + project.images.length) % project.images.length;
    setOutgoingImageIndex(currentImageIndex);
    setNextImageIndex(newIndex);
    setSlideDirection("left");
    setIsTransitioning(true);
    setAnimateIn(false);
    requestAnimationFrame(() => setAnimateIn(true));
    setTimeout(() => {
      setCurrentImageIndex(newIndex);
      setIsTransitioning(false);
      setAnimateIn(false);
    }, 300);
  };

  const getImageLayerClasses = (transitionClass = "") =>
    `absolute inset-0 w-full h-full object-contain ${transitionClass}`.trim();

  // Swipe left or right to change images on a touch screen.
  const handleTouchEnd = (endX: number) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || project.images.length < 2) return;
    const distance = endX - startX;
    if (distance < -40) nextImage();
    if (distance > 40) prevImage();
  };

  const getBackdropLayerClasses = (transitionClass = "") =>
    `absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-40 ${transitionClass}`.trim();

  // Only download a post's images and videos once it's about to scroll into view.
  useEffect(() => {
    if (!mediaRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setIsNearby(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(mediaRef.current);
    return () => observer.disconnect();
  }, []);

  // Prefetch the next carousel image to reduce flicker during transitions.
  useEffect(() => {
    if (!isNearby || !project.images || project.images.length === 0) return;
    const nextIdx = (currentImageIndex + 1) % project.images.length;
    const nextMedia = project.images[nextIdx];
    if (isVideoMedia(nextMedia)) return;
    const img = new Image();
    img.src = nextMedia;
    return () => {
      // release reference
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      img.src && (img.src = "");
    };
  }, [currentImageIndex, isNearby, project.images]);

  return (
    <article
      className={`bg-white dark:bg-linkedin-dark rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden relative ${
        project.inDevelopment ? "opacity-70 grayscale" : ""
      }`}
    >
      {project.inDevelopment && (
        <div className="pointer-events-none select-none absolute z-20 inset-0 flex items-center justify-center">
          <span
            className="text-[32px] md:text-[48px] font-extrabold text-red-500/30 dark:text-red-400/30 uppercase tracking-widest rotate-[-20deg] drop-shadow-lg"
            style={{
              textShadow:
                "0 2px 8px rgba(0,0,0,0.12), 0 0px 1px rgba(255,255,255,0.12)",
            }}
          >
            In Development
          </span>
        </div>
      )}

      {/* Header */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-start justify-between">
          <div className="flex gap-2">
            <img
              src={project.logo}
              alt={project.name}
              loading="eager"
              decoding="async"
              className="w-12 h-12 rounded-full object-cover bg-gray-200 dark:bg-gray-700"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src =
                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect width='48' height='48' fill='%230a66c2'/%3E%3Ctext x='24' y='24' font-size='20' fill='white' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3E" +
                  project.name.charAt(0) +
                  "%3C/text%3E%3C/svg%3E";
              }}
            />
            <div>
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white hover:underline cursor-pointer">
                {project.name}
              </h3>
              {projectLinks.length > 0 && (
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {projectLinks.map((projectLink) => {
                    const Icon = projectLink.icon;

                    return (
                      <a
                        key={projectLink.key}
                        href={projectLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-gray-600 dark:text-gray-400 hover:text-linkedin-blue hover:underline inline-flex items-center gap-1.5"
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {projectLink.headerText}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    );
                  })}
                </div>
              )}
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                {timeSince(project.postedDate)} • 🌐
                {project.status && (
                  <span className="ml-1.5 inline-block rounded-full border border-gray-300 dark:border-gray-600 px-2 py-px text-[11px]">
                    {project.status}
                  </span>
                )}
              </p>
            </div>
          </div>
          <button className="text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-full">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Description */}
      <div className="px-4 pb-3">
        <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">
          {project.description}
        </p>
        {project.publicPackLink && (
          <a
            href={project.publicPackLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-linkedin-blue hover:underline text-sm"
          >
            View Public Shared Pack Example
            <ExternalLink className="inline ml-1 w-4 h-4 align-text-bottom" />
          </a>
        )}
        <div className="flex flex-wrap gap-2 mt-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="text-xs text-linkedin-blue hover:underline cursor-pointer"
            >
              #{tech.toLowerCase().replace(/\s+/g, "")}
            </span>
          ))}
        </div>
      </div>

      {/* Image Carousel */}
      {project.images.length > 0 && (
        <div
          className={`relative bg-black group overflow-hidden flex items-center justify-center cursor-zoom-in ${
            project.tallMedia
              ? "h-[700px]"
              : "h-[340px] sm:h-[520px] lg:h-[700px]"
          }`}
          onClick={() => setShowImageModal(true)}
          onTouchStart={(e) => {
            touchStartX.current =
              e.touches.length === 1 ? e.touches[0].clientX : null;
          }}
          onTouchEnd={(e) => handleTouchEnd(e.changedTouches[0].clientX)}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60" />
          <div ref={mediaRef} className="relative w-full h-full">
            {!isNearby ? null : !isTransitioning ? (
              renderCarouselMedia(currentMedia, currentImageIndex)
            ) : (
              <>
                {renderCarouselMedia(
                  outgoingMedia,
                  outgoingImageIndex,
                  `transition-transform duration-300 ${
                    slideDirection === "right"
                      ? "-translate-x-full"
                      : "translate-x-full"
                  }`,
                )}

                {renderCarouselMedia(
                  incomingMedia,
                  nextImageIndex,
                  `transition-transform duration-300 ${
                    animateIn
                      ? "translate-x-0"
                      : slideDirection === "right"
                        ? "translate-x-full"
                        : "-translate-x-full"
                  }`,
                )}
              </>
            )}
          </div>

          {project.images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-800/90 p-2 rounded-full [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:bg-white dark:hover:bg-gray-700 z-10"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5 text-gray-900 dark:text-white" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-gray-800/90 p-2 rounded-full [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:bg-white dark:hover:bg-gray-700 z-10"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5 text-gray-900 dark:text-white" />
              </button>

              {/* Image dots indicator */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {project.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex(index);
                    }}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentImageIndex
                        ? "bg-white w-6"
                        : "bg-white/60 hover:bg-white/80"
                    }`}
                    aria-label={`Go to media ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
        {(projectLinks.length > 0 || project.repoLink) && (
          <div className="flex flex-wrap gap-2 mb-3">
            {projectLinks.map((projectLink) => {
              const Icon = projectLink.icon;
              const isWebsiteLink = projectLink.key === "website";

              return (
                <a
                  key={projectLink.key}
                  href={projectLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2 rounded transition-colors text-sm font-semibold ${
                    isWebsiteLink
                      ? "bg-linkedin-blue text-white hover:bg-blue-700"
                      : "border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {projectLink.label}
                </a>
              );
            })}
            {project.repoLink && (
              <a
                href={project.repoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm font-semibold"
              >
                <Github className="w-4 h-4" />
                Repository
              </a>
            )}
          </div>
        )}

        {/* Social Interactions */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={toggleLike}
            aria-pressed={liked}
            className={`flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-2 sm:px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors ${
              liked ? "text-linkedin-blue" : "text-gray-600 dark:text-gray-400"
            }`}
          >
            <ThumbsUp className="w-5 h-5" />
            <span className="text-sm font-semibold">Like</span>
          </button>

          {project.commentLink ? (
            <a
              href={project.commentLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-2 sm:px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm font-semibold">Comment</span>
            </a>
          ) : (
            <button className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-2 sm:px-4 py-2 text-gray-400 rounded transition-colors cursor-not-allowed">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm font-semibold">Comment</span>
            </button>
          )}

          {/* Share Menu */}
          <div className="relative" ref={shareMenuRef}>
            <button
              onClick={() => {
                setShowShareMenu(!showShareMenu);
                setShowSendMenu(false);
              }}
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-2 sm:px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span className="text-sm font-semibold">Share</span>
            </button>

            {showShareMenu && (
              <div className="absolute bottom-full -right-12 sm:right-0 mb-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                <div className="p-2">
                  {shareLinks.map((shareLink) => {
                    const Icon = shareLink.icon;

                    return (
                      <div
                        key={shareLink.key}
                        className="flex items-center gap-2"
                      >
                        <a
                          href={shareLink.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                        >
                          <Icon className="w-4 h-4" />
                          <span>{shareLink.label}</span>
                        </a>
                        <button
                          onClick={() =>
                            copyToClipboard(shareLink.href, shareLink.key)
                          }
                          className="p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                          aria-label={`Copy ${shareLink.label.toLowerCase()} link`}
                        >
                          {copiedShare === shareLink.key ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Send Menu */}
          <div className="relative" ref={sendMenuRef}>
            <button
              onClick={() => {
                setShowSendMenu(!showSendMenu);
                setShowShareMenu(false);
              }}
              className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-2 sm:px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            >
              <Send className="w-5 h-5" />
              <span className="text-sm font-semibold">Send</span>
            </button>

            {showSendMenu && (
              <div className="absolute bottom-full right-0 mb-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                <div className="p-2">
                  <a
                    href={emailShareHref}
                    className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Share via Email</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full Size Media Modal */}
      {showImageModal && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setShowImageModal(false)}
        >
          <button
            onClick={() => setShowImageModal(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
            aria-label="Close modal"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          {isVideoMedia(currentMedia) ? (
            <video
              src={currentMedia}
              aria-label={`${project.name} full size video`}
              autoPlay
              loop
              muted
              playsInline
              controls
              className="max-w-full max-h-full object-contain cursor-zoom-out"
              onClick={() => setShowImageModal(false)}
            />
          ) : (
            <img
              src={currentMedia}
              alt={`${project.name} full size`}
              className="max-w-full max-h-full object-contain cursor-zoom-out"
              onClick={() => setShowImageModal(false)}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = createFallbackImage("Image not found");
              }}
            />
          )}
        </div>
      )}
    </article>
  );
}
