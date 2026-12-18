import type { ContributionDay } from "hello-pooh/contribution-days";

const levels = [0, 1, 2, 3, 4] as const;

const quartileBoundsOf = (days: ContributionDay[]) => {
  const counts = days
    .map((day) => day.contributionCount)
    .filter((count) => count > 0)
    .toSorted((smaller, larger) => smaller - larger);
  return [0.25, 0.5, 0.75].map(
    (share) => counts[Math.floor(counts.length * share)],
  );
};

const levelOf = (contributionCount: number, quartileBounds: number[]) => {
  if (contributionCount === 0) {
    return levels[0];
  }
  const boundsReached = quartileBounds.filter(
    (bound) => contributionCount >= bound,
  );
  return levels[1 + boundsReached.length];
};

export const withLevels = (days: ContributionDay[]) => {
  const quartileBounds = quartileBoundsOf(days);
  return days.map(({ date, contributionCount }) => ({
    date,
    contributionCount,
    level: levelOf(contributionCount, quartileBounds),
  }));
};

export type LeveledDay = ReturnType<typeof withLevels>[number];
