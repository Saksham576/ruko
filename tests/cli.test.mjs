import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const BIN = fileURLToPath(new URL("../bin/ruko.js", import.meta.url));
const run = (args, input = "") => spawnSync(process.execPath, [BIN, ...args], { input, encoding: "utf8" });

test("exit code follows the verdict", () => {
  assert.equal(run(["Please send your OTP"]).status, 2);
  assert.equal(run(["Claim your offer: bit.ly/3xYzabc"]).status, 1);
  assert.equal(run(["Meeting moved to 4 pm"]).status, 0);
});
test("reads standard input and prints JSON", () => {
  const { stdout, status } = run(["--json"], "Please install AnyDesk");
  assert.equal(JSON.parse(stdout).verdict, "stop");
  assert.equal(status, 2);
});
test("bad input is an error, not a clean result", () => {
  assert.equal(run(["--nope", "hello there"]).status, 64);
  assert.equal(run([], "").status, 64);
});
test("text after -- may start with dashes", () => assert.equal(run(["--", "--send your OTP"]).status, 2));
test("a clean result still warns", () => assert.match(run(["Meeting moved to 4 pm"]).stdout, /does not mean it is safe/));
