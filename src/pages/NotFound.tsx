import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HeartPulse } from "lucide-react";

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-[600px] mx-auto px-4 py-20 text-center"
    >
      <HeartPulse className="w-12 h-12 mx-auto text-linkedin-blue" />
      <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
        404: no pulse
      </h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        I checked twice and there's no page at this address. The rest of the
        site is stable.
      </p>
      <Link
        to="/"
        className="inline-block mt-6 px-4 py-2 rounded bg-linkedin-blue text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
      >
        Back to the feed
      </Link>
    </motion.div>
  );
}
