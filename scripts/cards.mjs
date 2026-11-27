import { readFileSync } from "node:fs";
import { box, chip, chipRow, frame, monoWidth, svg, text, title, titleWidth } from "./svg.mjs";

const formatNumber = (value) => value.toLocaleString("en-US");
const plural = (count, noun) => `${formatNumber(count)} ${noun}${count === 1 ? "" : "s"}`;
const formatDate = (isoDate, options) => new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const sizeFor = (phone) => (phone ? 440 : 880);

export const hero = (profile, theme, phone) => {
  const width = sizeFor(phone);
  const height = phone ? 330 : 244;
  const logo = (x, y) => `<rect x="${x + 7}" y="${y + 7}" width="82" height="82" rx="20" fill="${theme.accent}"/>` + box(x, y, 82, 82, theme, { fill: "#fbf6ee", radius: 20, shadow: 0 }) + title(x + 41, y + 61, profile.initial, { size: 58, fill: "#201c1a", anchor: "middle" });
  const heading = (x, y, size) => {
    const lead = "Hi, I'm";
    const nameX = x + titleWidth(lead, size) + 22;
    return title(x, y, lead, { size, fill: theme.ink }) + `<rect x="${nameX - 8}" y="${y - size * 0.86}" width="${titleWidth(profile.displayName, size) + 16}" height="${size * 1.12}" rx="10" fill="${theme.fills.red}"/>` + title(nameX, y, profile.displayName, { size, fill: theme.ink });
  };
  const sticker = (x, y) => {
    const stickerWidth = titleWidth(profile.site.label, 16) + 28;
    return `<g transform="rotate(5 ${x} ${y})">${box(x - stickerWidth / 2, y - 17, stickerWidth, 34, theme, { fill: theme.accent, radius: 8 })}${title(x, y + 6, profile.site.label, { size: 16, fill: theme.accentInk, anchor: "middle" })}</g>`;
  };
  const tagColors = ["blue", "amber", "purple", "red"];
  const options = { family: "Title", size: 13, height: 27 };
  const body = phone
    ? logo(32, 32) + sticker(340, 56) + heading(32, 184, 38) + title(32, 222, "I build and ship mobile and web", { size: 17, fill: theme.muted }) + title(32, 245, "products end-to-end.", { size: 17, fill: theme.muted }) + chipRow(32, 272, profile.tags, theme, tagColors, { ...options, size: 12 })
    : logo(44, 46) + sticker(780, 54) + heading(170, 106, 56) + title(170, 148, profile.tagline, { size: 18, fill: theme.muted }) + chipRow(170, 170, profile.tags, theme, tagColors, options);
  return svg(width, height, `Hi, I'm ${profile.displayName}. ${profile.tagline}`, frame(width, height, theme) + body);
};

export const linkBadge = (link, theme) => {
  const width = Math.ceil(monoWidth(link.label, 13) + 40);
  return svg(width, 46, link.label, box(4, 4, width - 10, 34, theme, { fill: theme.fills[link.color], radius: 9 }) + text(width / 2 - 1, 26, link.label, { size: 13, fill: theme.ink, anchor: "middle" }));
};

const streaks = (days) => {
  let longest = 0;
  let running = 0;
  let since = null;
  days.forEach((day, index) => {
    if (day.contributionCount > 0) {
      since = running === 0 ? day.date : since;
      running += 1;
      longest = Math.max(longest, running);
    } else if (index !== days.length - 1) {
      running = 0;
    }
  });
  return { current: running, since, longest };
};

const ICONS = {
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  flame: "M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 1-2 0-5 1-8z",
  trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v5M8 20h8",
  bars: "M5 20v-7M12 20V5M19 20v-11",
  folder: "M3 6h6l2 3h10v10H3z",
  star: "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
};

const icon = (name, x, y, theme) => `<path transform="translate(${x} ${y})" d="${ICONS[name]}" fill="none" stroke="${theme.accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;

export const githubStats = (data, theme, phone) => {
  const width = sizeFor(phone);
  const height = phone ? 560 : 340;
  const streak = streaks([...data.years].reverse().flatMap((entry) => entry.days));
  const allTime = data.years.reduce((total, entry) => total + entry.total, 0);
  const firstYear = data.years[data.years.length - 1].year;
  const packageDownloads = Object.values(data.downloads).reduce((total, count) => total + count, 0);
  const tiles = [
    { color: "blue", icon: "calendar", value: formatNumber(data.lastYear.total), lines: ["contributions in", "the last year"] },
    { color: "green", icon: "flame", value: plural(streak.current, "day"), lines: ["current streak,", streak.current ? `since ${formatDate(streak.since, { day: "numeric", month: "short" })}` : "starting soon"] },
    { color: "amber", icon: "trophy", value: plural(streak.longest, "day"), lines: ["longest streak", "ever"] },
    { color: "purple", icon: "bars", value: formatNumber(allTime), lines: ["contributions", `since ${firstYear}`] },
  ];
  const pills = [
    { color: "teal", value: formatNumber(data.publicRepos), label: "public repos", icon: "folder", x: 30, width: 235 },
    { color: "red", value: formatNumber(data.totalStars), label: "stars earned", icon: "star", x: 285, width: 235 },
    { color: "green", value: formatNumber(packageDownloads), label: "npm downloads / month", icon: "download", x: 540, width: 310 },
  ];
  const tileWidth = phone ? 186 : 192;
  const tileMarkup = tiles
    .map((tile, index) => {
      const x = phone ? 26 + (index % 2) * 202 : 30 + index * 210;
      const y = phone ? 82 + Math.floor(index / 2) * 146 : 82;
      const lines = tile.lines.map((line, lineIndex) => text(x + 16, y + 88 + lineIndex * 18, line, { size: 13, fill: theme.muted })).join("");
      return `<g transform="rotate(${index % 2 ? 1 : -1} ${x + tileWidth / 2} ${y + 65})">${box(x, y, tileWidth, 130, theme, { fill: theme.fills[tile.color], radius: 14, shadow: 4 })}${icon(tile.icon, x + tileWidth - 38, y + 12, theme)}${title(x + 16, y + 62, tile.value, { size: 32, fill: theme.ink })}${lines}</g>`;
    })
    .join("");
  const pillMarkup = pills
    .map((pill, index) => {
      const x = phone ? 26 : pill.x;
      const y = phone ? 380 + index * 56 : 242;
      return box(x, y, phone ? 388 : pill.width, phone ? 44 : 60, theme, { fill: theme.fills[pill.color], radius: 14, shadow: 4 }) + icon(pill.icon, x + 16, y + (phone ? 10 : 18), theme) + title(x + 50, y + (phone ? 31 : 40), pill.value, { size: 28, fill: theme.ink }) + text(x + 62 + titleWidth(pill.value, 28), y + (phone ? 28 : 37), pill.label, { size: 13, fill: theme.muted });
    })
    .join("");
  const stamp = `redrawn every night · ${formatDate(data.today, { day: "numeric", month: "short", year: "numeric" })}`;
  const header = title(30, 48, "On GitHub", { size: 26, fill: theme.ink }) + (phone ? text(30, 68, stamp, { size: 11, fill: theme.faint }) : text(850, 46, stamp, { size: 13, fill: theme.muted, anchor: "end" }));
  const label = `On GitHub: ${data.lastYear.total} contributions in the last year, ${streak.current}-day current streak, longest ${streak.longest} days, ${allTime} since ${firstYear}.`;
  return svg(width, height, label, frame(width, height, theme) + header + tileMarkup + pillMarkup);
};

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

export const heatmap = (days, heading, theme, phone) => {
  const width = sizeFor(phone);
  const leading = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells = days.map((day, index) => ({ ...day, column: Math.floor((index + leading) / 7), row: (index + leading) % 7 }));
  const columns = cells[cells.length - 1].column + 1;
  const columnsPerBand = phone ? 14 : columns;
  const bands = Math.ceil(columns / columnsPerBand);
  const step = Math.min((width - 88) / Math.min(columns, columnsPerBand), 30);
  const size = step - 3;
  const bandHeight = 7 * step + 30;
  const height = Math.ceil(bands * bandHeight + 130);
  const showCounts = step >= 22;
  let body = frame(width, height, theme) + box(24, 22, width - 48, height - 46, theme, { fill: theme.panel, radius: 14, shadow: 4 });
  body += title(44, 62, heading.total, { size: 22, fill: theme.ink }) + text(52 + titleWidth(heading.total, 22), 61, phone ? heading.shortLabel : heading.label, { size: phone ? 12 : 14, fill: theme.ink });
  let previousMonth = "";
  let previousLabelColumn = -4;
  for (const cell of cells) {
    const band = Math.floor(cell.column / columnsPerBand);
    const x = 44 + (cell.column % columnsPerBand) * step;
    const top = 76 + band * bandHeight;
    const y = top + 22 + cell.row * step;
    const month = cell.date.slice(0, 7);
    if (month !== previousMonth && cell.column - previousLabelColumn >= 3) {
      body += text(x, top + 14, formatDate(cell.date, { month: "short" }), { size: 12, fill: theme.muted });
      previousMonth = month;
      previousLabelColumn = cell.column;
    }
    const level = LEVELS[cell.contributionLevel];
    body += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="${Math.min(5, size / 4)}" fill="${theme.levels[level]}"/>`;
    if (showCounts) body += text((x + size / 2).toFixed(1), (y + size / 2 + 3.5).toFixed(1), cell.contributionCount, { size: 10, fill: level > 2 ? "#0c1f13" : level ? theme.ink : theme.faint, anchor: "middle" });
  }
  body += text(44, height - 44, "contributions per day", { size: 12, fill: theme.muted });
  const legendX = width - 190;
  const swatches = theme.levels.map((color, index) => `<rect x="${legendX + 38 + index * 17}" y="${height - 55}" width="13" height="13" rx="3" fill="${color}"/>`).join("");
  body += text(legendX, height - 44, "Less", { size: 12, fill: theme.muted }) + swatches + text(legendX + 128, height - 44, "More", { size: 12, fill: theme.muted });
  return svg(width, height, `${heading.total} ${heading.label}`, body);
};

export const lineChart = (days, theme, phone) => {
  const width = sizeFor(phone);
  const height = 398;
  const recent = days.slice(-30);
  const total = formatNumber(recent.reduce((sum, day) => sum + day.contributionCount, 0));
  const peak = Math.max(4, ...recent.map((day) => day.contributionCount));
  const left = 72;
  const right = width - 48;
  const top = 100;
  const bottom = 316;
  const points = recent.map((day, index) => [left + (index * (right - left)) / (recent.length - 1), bottom - (day.contributionCount / peak) * (bottom - top)]);
  const clamp = (value) => Math.min(bottom, Math.max(top, value));
  const curve = points
    .slice(1)
    .map((point, index) => {
      const before = points[Math.max(0, index - 1)];
      const start = points[index];
      const after = points[Math.min(points.length - 1, index + 2)];
      return `C${start[0] + (point[0] - before[0]) / 6} ${clamp(start[1] + (point[1] - before[1]) / 6)} ${point[0] - (after[0] - start[0]) / 6} ${clamp(point[1] - (after[1] - start[1]) / 6)} ${point[0]} ${point[1]}`;
    })
    .join("");
  const line = `M${points[0][0]} ${points[0][1]}${curve}`;
  let body = frame(width, height, theme) + box(24, 22, width - 48, height - 46, theme, { fill: theme.panel, radius: 14, shadow: 4 });
  body += title(44, 62, total, { size: 22, fill: theme.ink }) + text(52 + titleWidth(total, 22), 61, phone ? "in the last 30 days" : "contributions in the last 30 days", { size: phone ? 12 : 14, fill: theme.ink });
  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    const y = bottom - fraction * (bottom - top);
    body += `<line x1="${left}" x2="${right}" y1="${y}" y2="${y}" stroke="${theme.faint}" stroke-opacity="0.45" stroke-dasharray="4 5"/>` + text(left - 10, y + 4, Math.round(peak * fraction), { size: 12, fill: theme.muted, anchor: "end" });
  }
  body += `<path d="${line}L${right} ${bottom}L${left} ${bottom}Z" fill="${theme.accent}" fill-opacity="0.18"/><path d="${line}" fill="none" stroke="${theme.accent}" stroke-width="2.5"/>`;
  recent.forEach((day, index) => {
    const [x, y] = points[index];
    body += `<circle cx="${x}" cy="${y}" r="${phone ? 3 : 4}" fill="${theme.accent}" stroke="${theme.outline}" stroke-width="1.5"/>`;
    if (!phone || index % 4 === 0) {
      body += text(x, bottom + 20, Number(day.date.slice(8)), { size: 12, fill: theme.muted, anchor: "middle" });
      if (index === 0 || day.date.endsWith("-01")) body += text(x, bottom + 37, formatDate(day.date, { month: "short" }), { size: 12, fill: theme.muted, anchor: "middle" });
    }
  });
  return svg(width, height, `${total} contributions in the last 30 days`, body);
};

const wrap = (value, limit) =>
  value.split(" ").reduce((lines, word) => {
    const candidate = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    return lines.length && candidate.length <= limit ? [...lines.slice(0, -1), candidate] : [...lines, word];
  }, []);

export const terminal = (profile, theme, phone) => {
  const width = sizeFor(phone);
  const { host, role, place, about, now } = profile.terminal;
  const limit = phone ? 40 : 82;
  const size = phone ? 13 : 15;
  const prompt = (command) => ({ marker: "$", value: command, color: theme.ink });
  const plain = (value, color) => wrap(value, limit).map((part) => ({ value: part, color }));
  const lines = [
    prompt("whoami"),
    ...plain(`${profile.firstName.toLowerCase()} · ${role} · ${place}`, theme.ink),
    ...plain(about, theme.muted),
    { gap: true },
    prompt("cat now.txt"),
    ...now.flatMap((item) => wrap(item, limit - 2).map((part, index) => ({ marker: index ? "" : "→", value: part, color: theme.muted, markerColor: theme.levels[3] }))),
    prompt(""),
  ];
  let cursor = 100;
  const content = lines
    .map((line) => {
      if (line.gap) {
        cursor += 10;
        return "";
      }
      const y = cursor;
      cursor += 24;
      const indent = line.marker === undefined ? 44 : 44 + size * 1.4;
      return (line.marker ? text(44, y, line.marker, { size, fill: line.markerColor ?? theme.accent }) : "") + text(indent, y, line.value, { size, fill: line.color });
    })
    .join("");
  const height = cursor + 28;
  const caret = `<rect x="${44 + size * 1.4}" y="${cursor - 38}" width="9" height="17" fill="${theme.ink}"><animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/></rect>`;
  const dots = [theme.accent, "#d99b3d", "#4ade80"].map((color, index) => `<circle cx="${46 + index * 20}" cy="43" r="5" fill="${color}"/>`).join("");
  const chrome = box(24, 22, width - 48, height - 46, theme, { fill: theme.terminal, radius: 12, shadow: 4 }) + dots + text(width / 2, 48, `${host}: ~`, { size: 13, fill: theme.muted, anchor: "middle" }) + `<line x1="24" x2="${width - 24}" y1="64" y2="64" stroke="${theme.faint}" stroke-opacity="0.25"/>`;
  return svg(width, height, `${profile.firstName}, ${role}, ${place}. ${about}`, frame(width, height, theme) + chrome + content + caret);
};

export const sectionLabel = (heading, note, theme, phone) => {
  const width = sizeFor(phone);
  const headingWidth = titleWidth(heading, 24) + 30;
  const body = `<g transform="rotate(-1.5 ${headingWidth / 2} 33)">${box(12, 12, headingWidth, 42, theme, { fill: theme.fills.amber, radius: 10 })}${title(12 + headingWidth / 2, 41, heading, { size: 24, fill: theme.ink, anchor: "middle" })}</g>` + chip(headingWidth + 30, 21, note, theme, { fill: theme.panel }).content;
  return svg(width, 66, heading, body);
};

const readImage = (name) => readFileSync(new URL(name, import.meta.url)).toString("base64");

const projectIcon = (project, theme, themeName) => {
  if (project.logo) {
    return box(34, 34, 62, 62, theme, { fill: project.logo.background ?? theme.terminal, radius: 14 }) + `<image x="42" y="42" width="46" height="46" href="data:image/${project.logo[themeName].endsWith(".svg") ? "svg+xml" : "png"};base64,${readImage(project.logo[themeName])}"/>`;
  }
  if (!project.image) {
    const glyphSize = { 1: 36, 2: 26 }[project.glyph.length] ?? 22;
    return box(34, 34, 62, 62, theme, { fill: theme.fills[project.color], radius: 14 }) + title(65, 74, project.glyph, { size: glyphSize, fill: theme.ink, anchor: "middle" });
  }
  const encoded = readImage(project.image);
  return `<clipPath id="icon"><rect x="34" y="34" width="62" height="62" rx="14"/></clipPath><image x="34" y="34" width="62" height="62" clip-path="url(#icon)" href="data:image/png;base64,${encoded}"/><rect x="34" y="34" width="62" height="62" rx="14" fill="none" stroke="${theme.outline}" stroke-width="2"/>`;
};

export const projectCard = (project, data, theme, themeName) => {
  const footer = project.package ? `${formatNumber(data.downloads[project.package])} npm downloads / month${data.stars[project.repo] ? ` · ${plural(data.stars[project.repo], "star")}` : ""}` : project.footer;
  const body =
    `<rect x="1" y="1" width="438" height="302" rx="18" fill="${theme.background}" stroke="${theme.outline}" stroke-width="2"/>` +
    box(18, 18, 400, 264, theme, { fill: theme.panel, radius: 16, shadow: 5 }) +
    projectIcon(project, theme, themeName) +
    title(112, 58, project.name, { size: 26, fill: theme.ink }) +
    chip(112, 70, project.badge, theme, { fill: theme.levels[3], size: 11, height: 22, ink: "#0c1f13" }).content +
    box(374, 30, 30, 30, theme, { fill: theme.accent, radius: 8, shadow: 2 }) +
    `<path d="M383 51L395 39M385 39H395V49" fill="none" stroke="${theme.accentInk}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    project.lines.map((line, index) => title(34, 134 + index * 24, line, { size: 17, fill: theme.ink })).join("") +
    chipRow(34, 188, project.chips, theme, ["green", "red", "purple"], { size: 11, height: 24 }) +
    text(34, 254, footer, { size: 12, fill: theme.muted });
  return svg(440, 304, `${project.name}: ${project.lines.join(" ")}`, body);
};

export const stackCard = (stack, theme, phone) => {
  const width = sizeFor(phone);
  const startX = phone ? 30 : 170;
  let cursorY = 78;
  let body = title(30, 48, "My stack", { size: 26, fill: theme.ink });
  for (const { group, color, items } of stack) {
    body += title(30, cursorY + 20, group, { size: 18, fill: theme.muted });
    cursorY += phone ? 34 : 0;
    let cursorX = startX;
    for (const item of items) {
      const options = { fill: theme.fills[color], size: 13, height: 30 };
      if (cursorX + chip(0, 0, item, theme, options).width > width - 30) {
        cursorX = startX;
        cursorY += 42;
      }
      const placed = chip(cursorX, cursorY, item, theme, options);
      body += placed.content;
      cursorX += placed.width + 12;
    }
    cursorY += 48;
  }
  const label = `My stack: ${stack.flatMap((entry) => entry.items).join(", ")}`;
  return svg(width, cursorY + 12, label, frame(width, cursorY + 12, theme) + body);
};
