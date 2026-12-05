// Refinements may run after a child string fails min-length validation. Do not
// throw from a nested parse: safeParse must return ordinary validation issues.
export const comparisonKey = (value: string) =>
	value.trim().normalize('NFC').toLocaleLowerCase('es');
