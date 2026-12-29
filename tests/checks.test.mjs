import assert from "node:assert/strict";
import test from "node:test";
import { check, draftReport } from "../js/checks.js";
import { imitates } from "../js/links.js";
import { GENUINE, SCAMS } from "./samples.mjs";

for (const [want, text] of SCAMS) {
  test(`${want}: ${text.slice(0, 50)}`, () => assert.equal(check(text).verdict, want, JSON.stringify(check(text).findings)));
}
for (const text of GENUINE) {
  test(`none: ${text.slice(0, 50)}`, () => assert.equal(check(text).verdict, "none", JSON.stringify(check(text).findings)));
}
test("never calls anything safe", () => assert.match(check(GENUINE[0]).caution, /does not mean it is safe/));
test("refuses empty and oversized input", () => {
  assert.equal(check("  ").ok, false);
  assert.equal(check("a".repeat(4001)).ok, false);
  assert.equal(check("a".repeat(4000)).ok, true);
});
test("real brand sites are not imitations", () => {
  for (const host of ["sbi.bank.in", "netbanking.hdfcbank.com", "uidai.gov.in", "amazon.in", "analytics.example.com"]) assert.equal(imitates(host), null, host);
  for (const host of ["sbi.bank.in.verify-kyc.top", "amaz0n-offers.shop", "paytm-refund.site"]) assert.ok(imitates(host), host);
});
test("the site behind an @ sign is named", () => assert.match(check("open https://sbi.bank.in@evil.top/login").findings[0].title, /evil\.top/));
test("report lists what is missing", () => {
  const report = draftReport({ amount: "₹5,000", paidTo: "x@ybl" });
  assert.match(report.text, /₹5,000/);
  assert.equal(report.missing.length, 3);
  assert.equal(draftReport({}).ok, false);
});
test("a fake bank site names the real one", () => assert.match(check("http://sbi-kyc-update.online/login").findings.find((f) => f.id === "fake_site").why, /sbi\.bank\.in/));
