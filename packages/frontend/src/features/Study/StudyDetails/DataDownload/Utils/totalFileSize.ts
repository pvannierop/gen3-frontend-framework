/**
 * Adds up the `file_size` (bytes) of the files.
 * @returns the total, or undefined when a file has no valid size
 */
export const totalFileSize = (files: unknown): number | undefined => {
  if (!Array.isArray(files)) return undefined;
  let total = 0;
  for (const file of files) {
    const value: unknown = file?.file_size;
    if (value === undefined || value === null || value === '') return undefined;
    const size = Number(value);
    if (!Number.isFinite(size) || size < 0) return undefined;
    total += size;
  }
  return total;
};
