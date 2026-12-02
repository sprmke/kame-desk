/** Shared dashboard card chrome so sibling cards in a row stay even. */
export const dashboardCardClass = "flex h-full min-w-0 flex-col";

/** Today / Queue: content-sized, light floor so sparse days still read as a card. */
export const dashboardListBodyClass =
  "flex min-h-[9rem] flex-col overflow-y-auto !px-6 !py-4";

/** Follow-up modules: same body as Today / Queue. */
export const dashboardFollowUpBodyClass = dashboardListBodyClass;

/** Calendar + upcoming: shared week band. */
export const dashboardWeekBodyClass =
  "flex min-h-[16rem] flex-col overflow-hidden !px-6 !py-4";

/** 14-day trend: same band as upcoming so the row stays even. */
export const dashboardChartBodyClass =
  "flex min-h-[16rem] flex-col overflow-hidden !px-6 !py-4";
