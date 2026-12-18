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

const aWednesday = "2026-12-16";

test("a day without contributions has the empty color", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.light);

  assert.deepEqual(attributesOfCells(picture, "fill"), [palettes.light.empty]);
});

test("the days with contributions are colored by the quarter of their count", () => {
  const picture = pictureOf(
    daysFrom(aWednesday, [1, 2, 3, 4, 5, 6, 7, 8]),
    palettes.dark,
  );

  const [first, second, third, fourth] = palettes.dark.filled;
  assert.deepEqual(attributesOfCells(picture, "fill"), [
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
  const picture = pictureOf(
    daysFrom(aWednesday, [0, 0, 0, 0, 0]),
    palettes.light,
  );

  assert.deepEqual(attributesOfCells(picture, "x"), ["0", "0", "0", "0", "13"]);
  assert.deepEqual(attributesOfCells(picture, "y"), [
    "79",
    "92",
    "105",
    "118",
    "40",
  ]);
});

test("the picture is as wide as its columns", () => {
  const picture = pictureOf(
    daysFrom(aWednesday, [0, 0, 0, 0, 0]),
    palettes.light,
  );

  assert.match(picture, /<svg[^>]* width="26" height="131"/);
});

test("the first day of a month has the name of the month above its column", () => {
  const picture = pictureOf(
    daysFrom("2026-11-28", [0, 0, 0, 0]),
    palettes.light,
  );

  assert.match(picture, /<text x="13" y="32">Dec<\/text>/);
});

test("the caption gives the total with its thousands apart", () => {
  const picture = pictureOf(daysFrom(aWednesday, [1000, 234]), palettes.light);

  assert.match(
    picture,
    /<text x="0" y="12">1,234 contributions in the last year<\/text>/,
  );
});

test("the text has the color of the palette", () => {
  const picture = pictureOf(daysFrom(aWednesday, [0]), palettes.dark);

  assert.match(picture, new RegExp(`fill:${palettes.dark.text}`));
});
