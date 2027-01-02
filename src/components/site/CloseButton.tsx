import { X } from "lucide-react";

export default function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      data-rise
      onClick={onClick}
      aria-label="Close"
      className="absolute right-5 top-5 z-20 grid h-[52px] w-[52px] place-items-center rounded-full bg-cream text-[#15244a] shadow-lg transition-transform hover:scale-110 motion-reduce:transform-none md:right-7 md:top-7"
    >
      <X className="h-6 w-6" strokeWidth={2.6} />
    </button>
  );
}
