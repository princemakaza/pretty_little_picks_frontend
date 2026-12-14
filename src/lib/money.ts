/** Format integer cents as South African Rand, e.g. 3000 → "R30.00" */
export function formatZAR(cents: number): string {
  const rands = cents / 100;
  const [whole, dec] = Math.abs(rands).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${cents < 0 ? "-" : ""}R${grouped}.${dec}`;
}

/** Amount as "123.45" (used in Product structured data) */
export function centsToDecimalString(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function randsToCents(rands: number): number {
  return Math.round(rands * 100);
}
