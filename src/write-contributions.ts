import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  calendarOf,
  calendarOfTheTokenOwner,
  fetchDays,
  sumByDate,
} from "hello-pooh/contribution-days";
import { withLevels } from "hello-pooh/levels";
import { captionOf, palettes, pictureOf } from "hello-pooh/picture";
import { z } from "zod";

const environment = z
  .object({
    GITHUB_TOKEN: z.string().min(1),
    GITHUB_REPOSITORY_OWNER: z.string().min(1),
    OTHER_ACCOUNT_TOKENS: z
      .string()
      .transform((tokens) =>
        tokens.split(/\s+/).filter((token) => token !== ""),
      ),
  })
  .parse(process.env);
const folder = z.string().min(1).parse(process.argv[2]);

const calendars = await Promise.all([
  fetchDays(
    environment.GITHUB_TOKEN,
    calendarOf(environment.GITHUB_REPOSITORY_OWNER),
  ),
  ...environment.OTHER_ACCOUNT_TOKENS.map((token) =>
    fetchDays(token, calendarOfTheTokenOwner),
  ),
]);
const days = withLevels(sumByDate(calendars));

await mkdir(folder, { recursive: true });
for (const [name, palette] of Object.entries(palettes)) {
  await writeFile(
    join(folder, `contributions-${name}.svg`),
    pictureOf(days, palette),
  );
}
await writeFile(
  join(folder, "contributions.json"),
  JSON.stringify({ caption: captionOf(days), palettes, days }),
);
