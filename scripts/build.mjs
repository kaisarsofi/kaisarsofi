import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { githubStats, heatmap, hero, lineChart, linkBadge, projectCard, sectionLabel, stackCard, terminal } from "./cards.mjs";
import { fetchData } from "./fetch.mjs";
import { THEMES, escapeXml } from "./svg.mjs";

const ROOT = new URL("../", import.meta.url);
const ASSETS = new URL("assets/", ROOT);
const SIX_MONTHS_IN_DAYS = 183;

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const profile = JSON.parse(readFileSync(new URL("profile.json", ROOT)));
const data = await fetchData(profile, token);

rmSync(ASSETS, { recursive: true, force: true });
mkdirSync(ASSETS);

const write = (name, content) => writeFileSync(new URL(name, ASSETS), content);
const total = (value) => value.toLocaleString("en-US");
const link = (url, content) => `<a href="${url}">${content}</a>`;
const details = (summary, content) => `<details><summary>${summary}</summary>\n\n${content}\n\n</details>`;
const centered = (content) => `<p align="center">\n${content}\n</p>`;

const responsive = (name, render, alt) => {
  for (const [themeName, theme] of Object.entries(THEMES)) {
    write(`${name}-${themeName}.svg`, render(theme, false));
    write(`${name}-phone-${themeName}.svg`, render(theme, true));
  }
  return `<picture><source media="(prefers-color-scheme: dark) and (max-width: 600px)" srcset="assets/${name}-phone-dark.svg"><source media="(max-width: 600px)" srcset="assets/${name}-phone-light.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" width="100%" alt="${escapeXml(alt)}"></picture>`;
};

const themed = (name, render, alt, attributes) => {
  for (const [themeName, theme] of Object.entries(THEMES)) write(`${name}-${themeName}.svg`, render(theme, themeName));
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" ${attributes} alt="${escapeXml(alt)}"></picture>`;
};

const graph = (name, days, count, label, shortLabel) => responsive(name, (theme, phone) => heatmap(days, { total: total(count), label, shortLabel }, theme, phone), `${total(count)} ${label}`);

const recentDays = data.lastYear.days.slice(-SIX_MONTHS_IN_DAYS);
const recentTotal = recentDays.reduce((sum, day) => sum + day.contributionCount, 0);
const footerLinks = profile.more.map((item) => link(item.url, item.name)).join(" · ");
const contact = profile.email ? ` · 📫 ${link(`mailto:${profile.email}`, profile.email)}` : "";

const sections = [
  link(profile.site.url, responsive("hero", (theme, phone) => hero(profile, theme, phone), `Hi, I'm ${profile.displayName}. ${profile.tagline}`)),
  centered(profile.links.map((item) => link(item.url, themed(`badge-${item.id}`, (theme) => linkBadge(item, theme), item.label, 'height="44"'))).join("\n")),
  responsive("github", (theme, phone) => githubStats(data, theme, phone), `On GitHub: ${total(data.lastYear.total)} contributions in the last year`),
  graph("graph-6m", recentDays, recentTotal, "contributions in the last 6 months", "in the last 6 months"),
  details(`Last 12 months: ${total(data.lastYear.total)} contributions`, graph("graph-12m", data.lastYear.days, data.lastYear.total, "contributions in the last 12 months", "in the last 12 months")),
  ...data.years.map((entry) => details(`${entry.year}: ${total(entry.total)} contributions`, graph(`graph-${entry.year}`, entry.days, entry.total, `contributions in ${entry.year}`, `in ${entry.year}`))),
  responsive("line-30d", (theme, phone) => lineChart(data.lastYear.days, theme, phone), "Contributions in the last 30 days"),
  responsive("whoami", (theme, phone) => terminal(profile, theme, phone), `${profile.firstName}, ${profile.terminal.role}, ${profile.terminal.place}. ${profile.terminal.about}`),
  responsive("stack", (theme, phone) => stackCard(profile.stack, theme, phone), `My stack: ${profile.stack.flatMap((entry) => entry.items).join(", ")}`),
  responsive("label-ship", (theme, phone) => sectionLabel("What I ship", `${profile.projects.length} flagship projects`, theme, phone), "What I ship"),
  centered(profile.projects.map((project) => link(project.url, themed(`app-${project.id}`, (theme, themeName) => projectCard(project, data, theme, themeName), `${project.name}: ${project.lines.join(" ")}`, 'width="49%"'))).join("\n")),
  centered(`<sub>more ships: ${footerLinks}${contact}</sub>`),
  centered(`<sub>Numbers redrawn every night by a GitHub Action · ${link(profile.site.url, profile.site.label)}</sub>`),
];

writeFileSync(new URL("README.md", ROOT), `${sections.join("\n\n")}\n`);
