// Number of tables in the restaurant. Change it here if tables are added.
export const MAX_TABLES = 100;

// Returns an error message, or "" when the table number is valid
export function getTableError(value: string) {
  // digits only, not starting with 0: blocks 0, negatives, decimals and letters
  const isWholeNumber = /^[1-9]\d*$/.test(value.trim());
  if (!isWholeNumber || Number(value) > MAX_TABLES) {
    return `Please enter a table number from 1 to ${MAX_TABLES}.`;
  }
  return "";
}
