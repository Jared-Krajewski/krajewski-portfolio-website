import { useEffect, useRef } from "react";

/** A picture shrunk to a few pixels and stretched back into soft color. */
export default function Glow({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () =>
      canvasRef.current?.getContext("2d")?.drawImage(image, 0, 0, 24, 15);
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={15}
      aria-hidden
      className="absolute -left-[10%] -top-[10%] h-[120%] w-[120%] blur-[46px] saturate-[1.7]"
    />
  );
}
