export type HomeData = {
  /** Daily closes, oldest first. The last entry is today's capital in MAD cents. */
  dailyCapitalCents: readonly number[];
};
