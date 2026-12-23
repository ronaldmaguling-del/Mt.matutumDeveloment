import test from "node:test";
import assert from "node:assert/strict";
import { analyzeText } from "./analysis.js";

test("detects a high-risk OTP and transfer scam", () => {
  const result = analyzeText(
    "Send your OTP and a processing fee immediately to claim your prize.",
    "Facebook",
  );
  assert.equal(result.level, "high");
  assert.ok(result.score >= 55);
  assert.ok(result.signals.includes("Credential or security-code request"));
});

test("detects guaranteed investment scams", () => {
  const result = analyzeText("Guaranteed profit: risk-free trading, double your money.");
  assert.equal(result.level, "medium");
  assert.ok(result.signals.includes("Guaranteed investment return"));
});

test("returns low risk for ordinary text", () => {
  const result = analyzeText("Please meet me at the library at 5 pm.");
  assert.equal(result.level, "safe");
  assert.ok(result.score < 25);
});

test("empty input asks for content", () => {
  const result = analyzeText("   ");
  assert.equal(result.score, 0);
  assert.equal(result.level, "safe");
});
