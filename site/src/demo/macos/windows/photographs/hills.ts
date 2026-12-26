import { drawDisc, gradient, type Ctx } from "../../canvas";
import { PHOTOGRAPH } from "./size";

/** `seed` moves the sun and the hills, so no two look the same. */
const landscapes = {
  ridge: {
    seed: 0,
    sky: ["#f8c79a", "#f3e2cf"],
    sun: "#fff3dc",
    hills: ["#d99a78", "#a96a5e", "#5c4250"],
  },
  valley: {
    seed: 1,
    sky: ["#8fbfe6", "#e4eff6"],
    sun: "#ffffff",
    hills: ["#9db9b0", "#5f8f7c", "#2f5d50"],
  },
  dusk: {
    seed: 2,
    sky: ["#38406e", "#b27f9b"],
    sun: "#ffe6c9",
    hills: ["#6d5a86", "#40406c", "#20264a"],
  },
  meadow: {
    seed: 3,
    sky: ["#bfd8d3", "#f3efe0"],
    sun: "#fffdf2",
    hills: ["#c9c79a", "#93a66b", "#53703f"],
  },
  coast: {
    seed: 4,
    sky: ["#5fa6cf", "#cfe6ea"],
    sun: "#ffffff",
    hills: ["#7fb4c4", "#3e84a0", "#1d5574"],
  },
  dawn: {
    seed: 5,
    sky: ["#f2a08a", "#f9dcb9"],
    sun: "#fff0d0",
    hills: ["#e07f6a", "#b2505a", "#642f4c"],
  },
};

/** Three rows of hills under a low sun. */
export function drawHills(ctx: Ctx, name: keyof typeof landscapes) {
  const { width, height } = PHOTOGRAPH;
  const { seed, sky, sun, hills } = landscapes[name];
  ctx.fillStyle = gradient(ctx, [0, 0, 0, height * 0.75], sky);
  ctx.fillRect(0, 0, width, height);
  drawSun(ctx, width * (0.3 + 0.13 * ((seed * 7) % 4)), height * 0.36, sun);
  hills.forEach((color, row) => {
    const crest = height * (0.5 + row * 0.16);
    const tallest = height * (0.14 - row * 0.025);
    const wavelength = width * (0.34 + 0.09 * row);
    const phase = seed * 1.7 + row * 2.3;
    const step = width / 60;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i <= 60; i++) {
      const x = i * step;
      const rise =
        Math.sin((x / wavelength) * 3 + phase) +
        0.45 * Math.sin((x / wavelength) * 7.1 + phase * 2) +
        0.12 * Math.sin((x / wavelength) * 19 + phase);
      ctx.lineTo(x, crest - tallest * rise);
    }
    ctx.lineTo(width, height);
    const nextColor = hills[Math.min(hills.length - 1, row + 1)];
    ctx.fillStyle = gradient(ctx, [0, crest - tallest, 0, height], [color, nextColor]);
    ctx.fill();
  });
}

function drawSun(ctx: Ctx, x: number, y: number, color: string) {
  const { width, height } = PHOTOGRAPH;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, height * 0.5);
  glow.addColorStop(0, "rgba(255,255,255,0.7)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  drawDisc(ctx, x, y, height * 0.09, color);
}
