import type { ContributionDay } from "hello-pooh/contribution-days";

export const palettes = {
  light: {
    text: "#1f2328",
    empty: "#ebedf0",
    filled: ["#9be9a8", "#40c463", "#30a14e", "#216e39"],
  },
  dark: {
    text: "#e6edf3",
    empty: "#161b22",
    filled: ["#0e4429", "#006d32", "#26a641", "#39d353"],
  },
} as const;

export type Palette = (typeof palettes)[keyof typeof palettes];

const daysInAWeek = 7;
const cellSize = 10;
const cellStep = 13;
const captionBaseline = 12;
const monthBaseline = 32;
const gridTop = 40;

const weekdayOf = (date: string) => new Date(date).getUTCDay();

const monthOf = (date: string) =>
  new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(
    new Date(date),
  );

const weekdayOfTheFirstOf = (days: ContributionDay[]) => {
  const first = days.at(0);
  if (first === undefined) {
    return 0;
  }
  return weekdayOf(first.date);
};

const placedInWeeks = (days: ContributionDay[]) => {
  const slotsBeforeTheFirstDay = weekdayOfTheFirstOf(days);
  return days.map((day, index) => {
    const slot = slotsBeforeTheFirstDay + index;
    return {
      day,
      x: Math.floor(slot / daysInAWeek) * cellStep,
      y: gridTop + (slot % daysInAWeek) * cellStep,
    };
  });
};

const quartileBoundsOf = (days: ContributionDay[]) => {
  const counts = days
    .map((day) => day.contributionCount)
    .filter((count) => count > 0)
    .toSorted((smaller, larger) => smaller - larger);
  return [0.25, 0.5, 0.75].map(
    (share) => counts[Math.floor(counts.length * share)] ?? 0,
  );
};

const colorOf = (
  contributionCount: number,
  quartileBounds: number[],
  palette: Palette,
) => {
  if (contributionCount === 0) {
    return palette.empty;
  }
  const boundsReached = quartileBounds.filter(
    (bound) => contributionCount >= bound,
  );
  return palette.filled[boundsReached.length];
};

export const pictureOf = (days: ContributionDay[], palette: Palette) => {
  const cells = placedInWeeks(days);
  const quartileBounds = quartileBoundsOf(days);
  const total = days.reduce((sum, day) => sum + day.contributionCount, 0);
  const caption = `${total.toLocaleString("en")} contributions in the last year`;
  const width =
    Math.ceil((weekdayOfTheFirstOf(days) + days.length) / daysInAWeek) *
    cellStep;
  const height = gridTop + daysInAWeek * cellStep;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${caption}">`,
    `<style>text{font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;fill:${palette.text}}</style>`,
    `<text x="0" y="${captionBaseline}">${caption}</text>`,
    ...cells
      .filter(({ day }) => day.date.endsWith("-01"))
      .map(
        ({ day, x }) =>
          `<text x="${x}" y="${monthBaseline}">${monthOf(day.date)}</text>`,
      ),
    ...cells.map(
      ({ day, x, y }) =>
        `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2" fill="${colorOf(day.contributionCount, quartileBounds, palette)}"/>`,
    ),
    "</svg>",
  ].join("\n");
};
