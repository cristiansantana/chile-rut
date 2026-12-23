import { INVALID_RUT_ID_MESSAGE } from "./errors";
import { readRutIdFormat } from "./formats";

export const calculateCheckDigit = (id: string) => {
    let sum = 0;

    for (let offset = 0; offset < id.length; offset++) {
        const digit = Number(id[id.length - 1 - offset]);
        const factor = 2 + (offset % 6);
        sum += digit * factor;
    }

    const remainder = sum % 11;
    if (remainder === 0) {
        return "0";
    }
    if (remainder === 1) {
        return "K";
    }

    return String(11 - remainder);
};

/**
 * Calculates the modulo-11 check digit for a supported RUT identifier.
 *
 * @throws When the identifier has an invalid format, exceeds either length limit, or consists only of zeros.
 */
export const getCheckDigit = (rutId: string) => {
    const id = readRutIdFormat(rutId);
    if (id === null || id === "") {
        throw new Error(INVALID_RUT_ID_MESSAGE);
    }

    return calculateCheckDigit(id);
};
