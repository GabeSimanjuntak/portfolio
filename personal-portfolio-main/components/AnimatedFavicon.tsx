"use client";

import { useEffect } from "react";

const pathData = [
  "M46 8C22 9 5 27 5 50C5 74 23 92 46 92V51H27L31 59H36V83C26 79 19 67 19 50C19 31 30 16 46 8Z",
  "M53 8C76 8 90 17 90 30C90 39 85 45 78 48C89 52 95 60 95 70C95 84 78 92 53 92ZM62 17C72 18 77 22 77 30C77 39 71 44 62 44ZM62 54C75 54 81 60 81 69C81 78 74 83 62 83Z",
  "M17 87C32 102 66 102 84 88C66 97 36 98 17 87Z",
];

export default function AnimatedFavicon() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const originalIcons = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d");
    if (!context) return;

    const shapes = pathData.map((data) => new Path2D(data));
    const darkMode = window.matchMedia("(prefers-color-scheme: dark)");
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    originalIcons.forEach((icon) => icon.remove());
    document.head.appendChild(link);

    const render = (now: number) => {
      const t = (now / 1000) % 4;
      context.clearRect(0, 0, 64, 64);
      context.save();
      context.translate(32, 32);
      context.scale(t < 1 ? Math.cos(t * Math.PI * 2) : 1, 1);
      context.translate(-32, -32);
      context.scale(0.64, 0.64);
      context.translate(0, -4);

      let fill: string | CanvasGradient = darkMode.matches ? "#fff" : "#4b4b4b";
      if (t > 1.5 && t < 2.5) {
        const position = (t - 1.5) * 160 - 30;
        const gradient = context.createLinearGradient(position - 25, 0, position + 25, 25);
        gradient.addColorStop(0, darkMode.matches ? "#fff" : "#4b4b4b");
        gradient.addColorStop(0.5, "#a8a8a8");
        gradient.addColorStop(1, darkMode.matches ? "#fff" : "#4b4b4b");
        fill = gradient;
      }

      context.fillStyle = fill;
      shapes.forEach((shape) => context.fill(shape, "evenodd"));
      context.restore();
      link.href = canvas.toDataURL("image/png");
    };

    render(performance.now());
    let lastFrame = 0;
    let animationFrame = 0;
    const animate = (now: number) => {
      if (now - lastFrame >= 1000 / 30) {
        lastFrame = now;
        render(now);
      }
      animationFrame = window.requestAnimationFrame(animate);
    };
    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      link.remove();
      originalIcons.forEach((icon) => document.head.appendChild(icon));
    };
  }, []);

  return null;
}

