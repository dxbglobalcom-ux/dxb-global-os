// Sums and means of the decimal numbers as they are written, not of their binary neighbours (contract §3, §6).

const PLACES = 12, ONE = 10n ** BigInt(PLACES);

/** A written decimal as a whole number of 10^-12. Exact numbers are added and multiplied by token counts as they are. */
export const exactly = (number) => BigInt(number.toFixed(PLACES).replace(".", ""));
export const exactSum = (numbers) => numbers.reduce((total, n) => total + n, 0n);
/** The quotient of two exact numbers above or at 0, as a whole number, a half up. */
const rounded = (over, under) => Number((2n * over + under) / (2n * under));

/** Dollars, to a whole micro-dollar, of an exact number of micro-dollars. */
export const dollarsOf = (micros) => rounded(micros, ONE) / 1e6;

/** Σ weight × value / Σ weight over `[weight, value]` pairs, rounded once, to 6 decimals. */
export function weightedMean(pairs) {
  const top = exactSum(pairs.map(([weight, value]) => exactly(weight) * exactly(value)));
  const weights = exactSum(pairs.map(([weight]) => exactly(weight)));
  return rounded(top * 1000000n, weights * ONE) / 1e6;
}

/** A figure of 6 decimals, dollars or a score, as the whole number the rules compare. */
export const millionths = (figure) => Math.round(figure * 1e6);
