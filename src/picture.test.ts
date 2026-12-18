import assert from "node:assert/strict";
import { test } from "node:test";

import type { LeveledDay } from "hello-pooh/levels";
import { palettes, pictureOf } from "hello-pooh/picture";

const daysFrom = (firstDate: string, levels: LeveledDay["level"][]) =>
  levels.map((level, index) => {
    const date = new Date(firstDate);
    date.setUTCDate(date.getUTCDate() + index);
    return {
      date: date.toISOString().slice(0, 10),
      contributionCount: level,
      level,
    };
  });

const attributesOfCells = (picture: string, attribute: string) =>
  Array.from(
    picture.matchAll(new RegExp(`<rect[^>]* ${attribute}="([^"]+)"`, "g")),
    (match) => match[1],
  );

const cellsOfTheLegend = 5;
const aWednesday = "2026-12-16";

test("a day has the color of its level", () => {
  const picture = pictureOf(
    daysFrom(aWednesday, [0, 1, 2, 3, 4]),
    palettes.dark,
  );

  assert.deepEqual(attributesOfCells(picture, "fill").slice(0, 5), [
    palettes.dark.empty,
    ...palettes.dark.filled,
  ]);
});

test("a day stands in the row of its weekday and a Sunday starts a column", () => {
  const picture = pictureOf(
    daysFrom(aWednesday, [0, 0, 0, 0, 0]),
    palettes.light,
  );

  assert.deepEqual(attributesOfCells(picture, "x").slice(0, 5), [
    "32",
    "32",
    "32",
    "32",
    "45",
  ]);
  assert.deepEqual(attributesOfCells(picture, "y").slice(0, 5), [
    "87",
    "100",
    "113",
    "126",
    "48",
  ]);
});

test("the picture is as wide as its columns and as high as its legend", () => {
  const picture = pictureOf(
    daysFrom(aWednesday, [0, 0, 0, 0, 0]),
    palettes.light,
  );

  assert.match(picture, /<svg[^>]* width="55" height="158"/);
});

test("the first day of a month has the name of the month above its column", () => {
  const picture = pictureOf(
    daysFrom("2026-11-28", [0, 0, 0, 0]),
    palettes.light,
  );

  assert.match(picture, /<text x="45" y="40">Dec<\/text>/);
});

test("Monday, Wednesday and Friday are named beside their rows", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.light);

  assert.match(picture, /<text x="0" y="70">Mon<\/text>/);
  assert.match(picture, /<text x="0" y="96">Wed<\/text>/);
  assert.match(picture, /<text x="0" y="122">Fri<\/text>/);
});

test("the legend shows the colors from the empty one to the fullest", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.light);

  assert.deepEqual(
    attributesOfCells(picture, "fill").slice(-cellsOfTheLegend),
    [palettes.light.empty, ...palettes.light.filled],
  );
  assert.match(picture, />Less<\/text>/);
  assert.match(picture, />More<\/text>/);
});

test("the caption gives the total with its thousands apart", () => {
  const days = [
    { date: "2026-12-16", contributionCount: 1000, level: 4 },
    { date: "2026-12-17", contributionCount: 234, level: 1 },
  ] satisfies LeveledDay[];

  assert.match(
    pictureOf(days, palettes.light),
    /<text class="caption" x="0" y="16">1,234 contributions in the last year across my accounts<\/text>/,
  );
});

test("the text has the color of the palette", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.dark);

  assert.match(picture, new RegExp(`fill:${palettes.dark.text}`));
});
