import { describe, it, expect } from "vitest";
import { parseGa4Id } from "@/lib/ga4";

const eq = (a: unknown, b: unknown) => expect(a).toBe(b);

describe("parseGa4Id", () => {
  it("returns null when unset or blank", () => {
    eq(parseGa4Id(undefined), null);
    eq(parseGa4Id(null), null);
    eq(parseGa4Id(""), null);
    eq(parseGa4Id("   "), null);
  });

  it("accepts a valid G- ID and trims it", () => {
    eq(parseGa4Id("G-ABC123XYZ9"), "G-ABC123XYZ9");
    eq(parseGa4Id("  G-ABC123XYZ9\n"), "G-ABC123XYZ9");
  });

  it("normalises case", () => {
    eq(parseGa4Id("g-abc123"), "G-ABC123");
  });

  it("rejects other Google tag types and malformed values", () => {
    eq(parseGa4Id("AW-123456789"), null);
    eq(parseGa4Id("GTM-ABC123"), null);
    eq(parseGa4Id("UA-12345-1"), null);
    eq(parseGa4Id("G-"), null);
    eq(parseGa4Id("G-ABC 123"), null);
    eq(parseGa4Id("G-ABC123');alert(1);//"), null);
    eq(parseGa4Id("G-ABC123\nG-DEF456"), null);
  });
});
