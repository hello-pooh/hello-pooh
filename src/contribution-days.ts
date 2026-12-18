import { z } from "zod";

const contributionDaySchema = z.object({
  date: z.iso.date(),
  contributionCount: z.number().int().nonnegative(),
});

const calendarResponseSchema = z.object({
  data: z.object({
    account: z.object({
      contributionsCollection: z.object({
        contributionCalendar: z.object({
          weeks: z.array(
            z.object({ contributionDays: z.array(contributionDaySchema) }),
          ),
        }),
      }),
    }),
  }),
});

export type ContributionDay = z.infer<typeof contributionDaySchema>;

interface CalendarRequest {
  query: string;
  variables?: { login: string };
}

const calendarFields =
  "contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } }";

export const calendarOfTheTokenOwner = {
  query: `query { account: viewer { ${calendarFields} } }`,
} satisfies CalendarRequest;

export const calendarOf = (login: string) => {
  return {
    query: `query($login: String!) { account: user(login: $login) { ${calendarFields} } }`,
    variables: { login },
  } satisfies CalendarRequest;
};

export const daysIn = (responseBody: unknown) =>
  calendarResponseSchema
    .parse(responseBody)
    .data.account.contributionsCollection.contributionCalendar.weeks.flatMap(
      (week) => week.contributionDays,
    );

export const fetchDays = async (
  token: string,
  calendarRequest: CalendarRequest,
) => {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}` },
    body: JSON.stringify(calendarRequest),
  });
  return daysIn(await response.json());
};

export const sumByDate = (calendars: ContributionDay[][]) => {
  const countOf = new Map<string, number>();
  for (const { date, contributionCount } of calendars.flat()) {
    countOf.set(date, (countOf.get(date) ?? 0) + contributionCount);
  }
  return Array.from(countOf)
    .toSorted(([earlier], [later]) => earlier.localeCompare(later))
    .map(
      ([date, contributionCount]) =>
        ({ date, contributionCount }) satisfies ContributionDay,
    );
};
