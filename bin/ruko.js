#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { check } from "../index.js";

const USAGE = `Usage: ruko-check [--json] <message, link or upi:// request>
       some-command | ruko-check [--json]

Exit code: 0 no known signs, 1 look closer, 2 stop, 64 bad input.
Exit code 0 does not mean the message is safe.`;

const args = process.argv.slice(2);
const end = args.indexOf("--");
const flags = (end < 0 ? args : args.slice(0, end)).filter((a) => a.startsWith("--"));
const words = args.filter((a, i) => (end >= 0 && i > end) || !a.startsWith("--"));
const unknown = flags.find((f) => !["--json", "--help"].includes(f));

if (flags.includes("--help")) {
  console.log(USAGE);
} else if (unknown || (!words.length && process.stdin.isTTY)) {
  console.error(unknown ? `Unknown option ${unknown}\n\n${USAGE}` : USAGE);
  process.exitCode = 64;
} else {
  const result = check(words.length ? words.join(" ") : readFileSync(0, "utf8"));
  if (flags.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else if (!result.ok) console.error(result.reason);
  else {
    console.log(result.headline);
    if (result.caution) console.log(result.caution);
    for (const f of result.findings) console.log(`\n- ${f.title}\n  ${f.why}\n  Source: ${f.source.name}, ${f.source.url}`);
    console.log("\nWhat to do:");
    for (const step of result.steps) console.log(`- ${step}`);
  }
  process.exitCode = result.ok ? { none: 0, look: 1, stop: 2 }[result.verdict] : 64;
}
