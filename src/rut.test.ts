import { formatRut, parseRut } from ".";

describe("parseRut", () => {
    test.each(["18.765.002-k", "18,765,002-K", "00018765002-k", "\t 00.018.765.002-K \r\n"])("normalizes %s", (input) => {
        expect(parseRut(input)).toEqual({
            ok: true,
            id: "18765002",
            checkDigit: "K",
            canonical: "18765002-K",
        });
    });

    test.each([undefined, null, 123456785, {}, "", "123456785", "12.345.678 -5", "12.345,678-5", "0-X"])(
        "rejects invalid syntax for %p",
        (input) => {
            expect(parseRut(input)).toEqual({ ok: false, reason: "invalid_format" });
        },
    );

    test.each(["0-0", "000-5", " 0.000-k ", "0,000-0"])("rejects a zero-only identifier %s", (input) => {
        expect(parseRut(input)).toEqual({ ok: false, reason: "zero_id" });
    });

    test("accepts 64 characters and nine significant digits", () => {
        const input = " 000.123.456.789-2".padEnd(64);
        expect(parseRut(input)).toEqual({ ok: true, id: "123456789", checkDigit: "2", canonical: "123456789-2" });
    });

    test.each([" 000.123.456.789-2".padEnd(65), "12345678-5".padStart(65, "0")])(
        "rejects input longer than 64 characters before removing padding",
        (input) => {
            expect(parseRut(input)).toEqual({ ok: false, reason: "input_too_long" });
        },
    );

    test.each(["1234567890-3", " 0,001,234,567,890-3 ", "1.234.567.890-0"])(
        "rejects more than nine significant digits in %s",
        (input) => {
            expect(parseRut(input)).toEqual({ ok: false, reason: "id_too_long" });
        },
    );

    test("rejects an incorrect check digit", () => {
        expect(parseRut("12.345.678-6")).toEqual({ ok: false, reason: "invalid_check_digit" });
    });
});

describe("formatRut", () => {
    test.each([
        [" 00,018,765,002-k ", "18765002-K", "18.765.002-K"],
        ["6-k", "6-K", "6-K"],
        ["123456-0", "123456-0", "123.456-0"],
        ["0.123.456.789-2", "123456789-2", "123.456.789-2"],
    ])("formats %s in both styles and preserves the canonical value", (input, plain, dotted) => {
        const plainResult = formatRut(input, { style: "plain" });
        const dottedResult = formatRut(input, { style: "dotted" });

        expect(plainResult).toBe(plain);
        expect(dottedResult).toBe(dotted);
        expect(parseRut(plainResult)).toMatchObject({ ok: true, canonical: plain });
        expect(parseRut(dottedResult)).toMatchObject({ ok: true, canonical: plain });
    });

    test.each(["123456785", "0-0", "12.345.678-6", "1234567890-3", "12345678-5".padEnd(65)])(
        "returns null for invalid RUT %p",
        (input) => {
            expect(formatRut(input, { style: "dotted" })).toBeNull();
        },
    );

    test.each([undefined, null, {}, { style: "unknown" }])("returns null for invalid options %p", (options) => {
        expect(Reflect.apply(formatRut, undefined, ["18.765.002-k", options])).toBeNull();
    });
});
