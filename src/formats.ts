import { normalizeRutId } from "./normalizers";

const MAX_RUT_INPUT_LENGTH = 64;
const MAX_RUT_ID_DIGITS = 9;

const rutIdPattern = /[0-9]{1,3}(?:\.[0-9]{3})+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+/;
const checkDigitPattern = /[0-9kK]/;
const validRutIdRegex = new RegExp(`^(?:${rutIdPattern.source})$`);
const validRutRegex = new RegExp(`^(${rutIdPattern.source})-(${checkDigitPattern.source})$`);
const validRutCheckDigitRegex = new RegExp(`^${checkDigitPattern.source}$`);

export type RutFormatError = "invalid_format" | "input_too_long" | "id_too_long";

export const readRutFormat = (input: unknown): { id: string; checkDigit: string } | RutFormatError => {
    if (typeof input !== "string") {
        return "invalid_format";
    }

    if (input.length > MAX_RUT_INPUT_LENGTH) {
        return "input_too_long";
    }

    const match = validRutRegex.exec(input.trim());
    if (!match) {
        return "invalid_format";
    }

    const [, rawId, rawCheckDigit] = match;
    const id = normalizeRutId(rawId);
    if (id.length > MAX_RUT_ID_DIGITS) {
        return "id_too_long";
    }

    return { id, checkDigit: rawCheckDigit.toUpperCase() };
};

export const readRutIdFormat = (input: string): string | null => {
    if (typeof input !== "string" || input.length > MAX_RUT_INPUT_LENGTH) {
        return null;
    }

    const rawId = input.trim();
    if (!validRutIdRegex.test(rawId)) {
        return null;
    }

    const id = normalizeRutId(rawId);
    return id.length > MAX_RUT_ID_DIGITS ? null : id;
};

/**
 * Checks the syntax and length limits of a complete RUT.
 */
export const validateRutFormat = (rut: string) => typeof readRutFormat(rut) !== "string";

/**
 * Checks the syntax and length limits of a RUT identifier.
 */
export const validateRutIdFormat = (rut: string) => readRutIdFormat(rut) !== null;

/**
 * Checks whether a value is a single numeric check digit or the letter K.
 */
export const validateRutCheckDigitFormat = (checkDigit: string) =>
    typeof checkDigit === "string" && validRutCheckDigitRegex.test(checkDigit);
