import assert from "node:assert/strict";
import { test } from "node:test";

import {
  type ContributionDay,
  daysIn,
  sumByDate,
} from "hello-pooh/contribution-days";

const responseWithWeeks = (weeks: ContributionDay[][]) => ({
  data: {
    account: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: weeks.map((contributionDays) => ({ contributionDays })),
        },
      },
    },
  },
});

test("the days of every week of a response come out as one list", () => {
  const saturday = { date: "2026-12-12", contributionCount: 3 };
  const sunday = { date: "2026-12-13", contributionCount: 0 };

  assert.deepEqual(daysIn(responseWithWeeks([[saturday], [sunday]])), [
    saturday,
    sunday,
  ]);
});

test("a response that holds no calendar is refused", () => {
  assert.throws(() => daysIn({ message: "Bad credentials" }));
});

test("the counts of one date are added across calendars", () => {
  assert.deepEqual(
    sumByDate([
      [{ date: "2026-12-12", contributionCount: 3 }],
      [{ date: "2026-12-12", contributionCount: 4 }],
    ]),
    [{ date: "2026-12-12", contributionCount: 7 }],
  );
});

test("the summed days are in the order of their dates", () => {
  assert.deepEqual(
    sumByDate([
      [{ date: "2026-12-13", contributionCount: 1 }],
      [{ date: "2026-12-12", contributionCount: 2 }],
    ]),
    [
      { date: "2026-12-12", contributionCount: 2 },
      { date: "2026-12-13", contributionCount: 1 },
    ],
  );
});
