import { normalizeRutId } from "./normalizers";

describe("internal normalizers", () => {
    test("removes grouping and leading zeros from identifiers", () => {
        expect(normalizeRutId("00.012.345.678")).toBe("12345678");
        expect(normalizeRutId("12,345,678")).toBe("12345678");
        expect(normalizeRutId("0.000")).toBe("");
    });
});
