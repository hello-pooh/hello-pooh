import assert from "node:assert/strict";
import { test } from "node:test";

import { withLevels } from "hello-pooh/levels";

const daysWith = (contributionCounts: number[]) =>
  contributionCounts.map((contributionCount, index) => ({
    date: `2026-12-${String(index + 1).padStart(2, "0")}`,
    contributionCount,
  }));

const levelsOf = (contributionCounts: number[]) =>
  withLevels(daysWith(contributionCounts)).map((day) => day.level);

test("a day without contributions has the level 0", () => {
  assert.deepEqual(levelsOf([0, 5]), [0, 4]);
});

test("the days with contributions have the level of the quarter of their count", () => {
  assert.deepEqual(
    levelsOf([1, 2, 3, 4, 5, 6, 7, 8]),
    [1, 1, 2, 2, 3, 3, 4, 4],
  );
});

test("the quarters are those of the counts in their order, not in the order of the days", () => {
  assert.deepEqual(
    levelsOf([8, 1, 7, 2, 6, 3, 5, 4]),
    [4, 1, 4, 1, 3, 2, 3, 2],
  );
});

test("a day keeps its date and its count", () => {
  assert.deepEqual(withLevels(daysWith([3])), [
    { date: "2026-12-01", contributionCount: 3, level: 4 },
  ]);
});
