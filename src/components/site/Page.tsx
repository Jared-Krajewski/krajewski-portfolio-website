import { useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";

interface PageProps {
  children: ReactNode;
  className?: string;
}

/** Fades in, and starts at the top once the last page has gone. */
export default function Page({ children, className = "" }: PageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`relative overflow-hidden font-park text-cream antialiased ${className}`}
    >
      {children}
    </motion.div>
  );
}
