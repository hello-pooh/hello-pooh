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
const cellGap = cellStep - cellSize;
const textBaselineInACell = 9;
const captionBaseline = 16;
const monthBaseline = 40;
const gridLeft = 32;
const gridTop = 48;
const legendTop = gridTop + daysInAWeek * cellStep + 6;
const legendWordWidth = 32;
const labeledWeekdays = [
  { name: "Mon", row: 1 },
  { name: "Wed", row: 3 },
  { name: "Fri", row: 5 },
];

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
      x: gridLeft + Math.floor(slot / daysInAWeek) * cellStep,
      y: gridTop + (slot % daysInAWeek) * cellStep,
    };
  });
};

const widthOf = (days: ContributionDay[]) => {
  const weeks = Math.ceil(
    (weekdayOfTheFirstOf(days) + days.length) / daysInAWeek,
  );
  return gridLeft + weeks * cellStep - cellGap;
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

const cellAt = (x: number, y: number, color: string) =>
  `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2" fill="${color}"/>`;

const legendOf = (width: number, palette: Palette) => {
  const colors = [palette.empty, ...palette.filled];
  const cellsLeft = width - legendWordWidth - colors.length * cellStep;
  const baseline = legendTop + textBaselineInACell;
  return [
    `<text x="${cellsLeft - cellGap}" y="${baseline}" text-anchor="end">Less</text>`,
    ...colors.map((color, index) =>
      cellAt(cellsLeft + index * cellStep, legendTop, color),
    ),
    `<text x="${cellsLeft + colors.length * cellStep}" y="${baseline}">More</text>`,
  ];
};

export const pictureOf = (days: ContributionDay[], palette: Palette) => {
  const cells = placedInWeeks(days);
  const quartileBounds = quartileBoundsOf(days);
  const total = days.reduce((sum, day) => sum + day.contributionCount, 0);
  const caption = `${total.toLocaleString("en")} contributions in the last year`;
  const width = widthOf(days);
  const height = legendTop + cellSize + cellGap;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${caption}">`,
    `<style>text{font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;fill:${palette.text}}.caption{font-size:16px}</style>`,
    `<text class="caption" x="0" y="${captionBaseline}">${caption}</text>`,
    ...cells
      .filter(({ day }) => day.date.endsWith("-01"))
      .map(
        ({ day, x }) =>
          `<text x="${x}" y="${monthBaseline}">${monthOf(day.date)}</text>`,
      ),
    ...labeledWeekdays.map(
      ({ name, row }) =>
        `<text x="0" y="${gridTop + row * cellStep + textBaselineInACell}">${name}</text>`,
    ),
    ...cells.map(({ day, x, y }) =>
      cellAt(x, y, colorOf(day.contributionCount, quartileBounds, palette)),
    ),
    ...legendOf(width, palette),
    "</svg>",
  ].join("\n");
};
