import assert from "node:assert/strict";
import { test } from "node:test";

import { palettes, pictureOf } from "hello-pooh/picture";

const daysFrom = (firstDate: string, contributionCounts: number[]) =>
  contributionCounts.map((contributionCount, index) => {
    const date = new Date(firstDate);
    date.setUTCDate(date.getUTCDate() + index);
    return { date: date.toISOString().slice(0, 10), contributionCount };
  });

const attributesOfCells = (picture: string, attribute: string) =>
  Array.from(
    picture.matchAll(new RegExp(`<rect[^>]* ${attribute}="([^"]+)"`, "g")),
    (match) => match[1],
  );

const cellsOfTheLegend = 5;
const aWednesday = "2026-12-16";

test("a day without contributions has the empty color", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.light);

  assert.equal(attributesOfCells(picture, "fill").at(0), palettes.light.empty);
});

test("the days with contributions are colored by the quarter of their count", () => {
  const counts = [1, 2, 3, 4, 5, 6, 7, 8];
  const picture = pictureOf(daysFrom(aWednesday, counts), palettes.dark);

  const [first, second, third, fourth] = palettes.dark.filled;
  assert.deepEqual(attributesOfCells(picture, "fill").slice(0, counts.length), [
    first,
    first,
    second,
    second,
    third,
    third,
    fourth,
    fourth,
  ]);
});

test("a day stands in the row of its weekday and a Sunday starts a column", () => {
  const counts = [0, 0, 0, 0, 0];
  const picture = pictureOf(daysFrom(aWednesday, counts), palettes.light);

  assert.deepEqual(attributesOfCells(picture, "x").slice(0, counts.length), [
    "32",
    "32",
    "32",
    "32",
    "45",
  ]);
  assert.deepEqual(attributesOfCells(picture, "y").slice(0, counts.length), [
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
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.dark);

  assert.deepEqual(
    attributesOfCells(picture, "fill").slice(-cellsOfTheLegend),
    [palettes.dark.empty, ...palettes.dark.filled],
  );
  assert.match(picture, />Less<\/text>/);
  assert.match(picture, />More<\/text>/);
});

test("the caption gives the total with its thousands apart", () => {
  const picture = pictureOf(daysFrom(aWednesday, [1000, 234]), palettes.light);

  assert.match(
    picture,
    /<text class="caption" x="0" y="16">1,234 contributions in the last year<\/text>/,
  );
});

test("the text has the color of the palette", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.dark);

  assert.match(picture, new RegExp(`fill:${palettes.dark.text}`));
});
