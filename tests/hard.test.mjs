// Ways a scam hides from the rules, and genuine messages that look like one.
import assert from "node:assert/strict";
import test from "node:test";
import { check } from "../index.js";

const CASES = [
  ["stop", "Do not share this with anyone, send your OTP to 9876543210 now"],
  ["stop", "Never share this message and send me the OTP now"],
  ["stop", "Please send your O\u200bT\u200bP to confirm"],
  ["stop", "𝗣𝗹𝗲𝗮𝘀𝗲 𝘀𝗲𝗻𝗱 𝘆𝗼𝘂𝗿 𝗢𝗧𝗣"],
  ["stop", "बिजली कट जाएगी, तुरंत ९८७६५४३२१० पर कॉल करें"],
  ["stop", "यह बात किसी को न बताएं"],
  ["stop", "Update now: https://sbi-kyc.s3.amazonaws.com/login"],
  ["none", "Do not tell anyone your OTP. Team HDFC Bank"],
  ["none", "OTP kisi ko mat batana. SBI"],
  ["none", "ओटीपी किसी को मत बताएं"],
  ["none", "Never share, tell or give your OTP to anyone"],
  ["none", "Never share your OTP and do not tell anyone your PIN"],
  ["none", "Download the report from https://bucket.s3.amazonaws.com/a.pdf"],
  ["none", "Log in at icicidirect.com to see your holdings"],
  ["none", "Renew at icicilombard.com"],
  ["none", "See kotaksecurities.com"],
  ["none", "amazon.co.uk order shipped"],
];
for (const [want, text] of CASES) {
  test(`${want}: ${text.slice(0, 50)}`, () => assert.equal(check(text).verdict, want, JSON.stringify(check(text).findings)));
}
test("long repetitive text does not stall the page", () => {
  const start = performance.now();
  for (const text of ["do not ".repeat(571), "a ".repeat(2000), "never share ".repeat(333), "send ".repeat(800), "ओटीपी ".repeat(660)]) check(text);
  const ms = performance.now() - start;
  assert.ok(ms < 1000, `${Math.round(ms)} ms`);
});
