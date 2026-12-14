import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, matchTotp, newTotpSecret, totpAt } from "./totp";

// the test secret of RFC 6238 ("12345678901234567890") and its codes, cut to 6 digits
const SECRET = base32Encode(Buffer.from("12345678901234567890"));

describe("totp", () => {
  it("gives the codes of RFC 6238", () => {
    expect(totpAt(SECRET, Math.floor(59 / 30))).toBe("287082");
    expect(totpAt(SECRET, Math.floor(1111111109 / 30))).toBe("081804");
  });
  it("base32 goes both ways", () => {
    expect(base32Decode(SECRET).toString()).toBe("12345678901234567890");
    expect(newTotpSecret()).toMatch(/^[A-Z2-7]{32}$/);
  });
  it("accepts one step of clock difference and never the same step twice", () => {
    expect(matchTotp(SECRET, "287082", 0, 59_000)).toBe(1);
    expect(matchTotp(SECRET, "287082", 0, 89_000)).toBe(1);
    expect(matchTotp(SECRET, "287082", 1, 59_000)).toBeNull();
    expect(matchTotp(SECRET, "287082", 0, 200_000)).toBeNull();
    expect(matchTotp(SECRET, "abc", 0, 59_000)).toBeNull();
  });
});
