import { readFileSync } from "node:fs";

const FONT_DIR = new URL("../fonts/", import.meta.url);
const readBase64 = (name) => readFileSync(new URL(name, FONT_DIR)).toString("base64");

const fontFaces = {
  title: `@font-face{font-family:Title;src:url(data:font/woff2;base64,${readBase64("fredoka.woff2")}) format("woff2");font-weight:300 700}`,
  mono: `@font-face{font-family:Mono;src:url(data:font/woff2;base64,${readBase64("dmmono.woff2")}) format("woff2")}`,
};
const titleWidths = JSON.parse(readFileSync(new URL("fredoka-widths.json", FONT_DIR)));

export const THEMES = {
  dark: {
    background: "#15172b", panel: "#1f2140", terminal: "#101122", ink: "#f4f1ff", muted: "#c3c0dc", faint: "#8e8bad", outline: "#06070f", dot: "#ffffff12", accent: "#ff7a59", accentInk: "#1a0f0c",
    levels: ["#34365a", "#1f5a3a", "#2f9457", "#38b56a", "#4ade80"],
    fills: { blue: "#234a7d", green: "#1f5c39", amber: "#7a4d1c", purple: "#4a3a82", teal: "#1c5560", red: "#7a2d3e" },
  },
  light: {
    background: "#fbf6ee", panel: "#ffffff", terminal: "#fffdf9", ink: "#201c1a", muted: "#4f4944", faint: "#827a72", outline: "#201c1a", dot: "#0000000f", accent: "#ff6340", accentInk: "#201c1a",
    levels: ["#ebe5dc", "#bfe8cc", "#86d6a2", "#4cbf75", "#2f9e5a"],
    fills: { blue: "#d4e8ff", green: "#d3f3dd", amber: "#ffe5b8", purple: "#e6dcff", teal: "#d0f0f2", red: "#ffd9d6" },
  },
};

export const escapeXml = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const titleWidth = (value, size) => [...value].reduce((total, character) => total + (titleWidths[character] ?? 0.55), 0) * size;
export const monoWidth = (value, size) => [...value].length * size * 0.6;

export const text = (x, y, value, { size = 14, fill, family = "Mono", weight = 400, anchor = "start" } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}, ${family === "Mono" ? "monospace" : "sans-serif"}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" xml:space="preserve">${escapeXml(value)}</text>`;

export const title = (x, y, value, options) => text(x, y, value, { family: "Title", weight: 600, ...options });

export const box = (x, y, width, height, theme, { fill, radius = 10, shadow = 3, stroke = 2 } = {}) =>
  `${shadow ? `<rect x="${x + shadow}" y="${y + shadow}" width="${width}" height="${height}" rx="${radius}" fill="${theme.outline}"/>` : ""}<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${theme.outline}" stroke-width="${stroke}"/>`;

export const chip = (x, y, label, theme, { fill, size = 12, family = "Mono", height = 24, ink } = {}) => {
  const width = Math.ceil((family === "Mono" ? monoWidth(label, size) : titleWidth(label, size)) + 18);
  const content = box(x, y, width, height, theme, { fill, radius: 6, shadow: 2, stroke: 1.5 }) + text(x + width / 2, y + height / 2 + size * 0.35, label, { size, family, weight: family === "Title" ? 600 : 400, fill: ink ?? theme.ink, anchor: "middle" });
  return { content, width };
};

export const chipRow = (x, y, labels, theme, colors, options = {}) => {
  let cursor = x;
  return labels
    .map((label, index) => {
      const item = chip(cursor, y, label, theme, { fill: theme.fills[colors[index % colors.length]], ...options });
      cursor += item.width + 9;
      return item.content;
    })
    .join("");
};

export const svg = (width, height, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}"><style>${fontFaces.title}${fontFaces.mono}</style>${body}</svg>`;

export const frame = (width, height, theme) =>
  `<defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${theme.dot}"/></pattern></defs><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${theme.background}" stroke="${theme.outline}" stroke-width="2"/><rect x="2" y="2" width="${width - 4}" height="${height - 4}" rx="17" fill="url(#dots)"/>`;
