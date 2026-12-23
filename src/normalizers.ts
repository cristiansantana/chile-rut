/** Removes grouping separators and leading zeros from a syntactically valid identifier. */
export const normalizeRutId = (rutId: string) => rutId.replace(/[.,]/g, "").replace(/^0+/, "");
