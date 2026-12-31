// Every language file is held to the same bar, so a new one needs no new test code.
import assert from "node:assert/strict";
import test from "node:test";
import { ALL_LANGUAGES, check as liveCheck, createChecker, LANGUAGES, RULE_PARTS } from "../index.js";

test("a draft language is off until someone reviews it", () => {
  const draft = { ...ALL_LANGUAGES[0], reviewed: false };
  const [, text] = draft.scams[0];
  assert.ok(LANGUAGES.every((l) => l.reviewed));
  assert.equal(createChecker([draft])(text).verdict, draft.scams[0][0]);
  for (const l of ALL_LANGUAGES.filter((x) => !x.reviewed)) assert.equal(liveCheck(l.scams[0][1]).verdict, "none", l.name);
});

for (const lang of ALL_LANGUAGES) {
  // Drafts are tested as if they were on, together with every language already in use.
  const check = createChecker([...new Set([...LANGUAGES, lang])]);
  test(`${lang.name}: rules fit the ones in checks.js`, () => {
    for (const [id, parts] of Object.entries(lang.rules)) {
      assert.ok(RULE_PARTS[id], `unknown rule ${id}`);
      assert.equal(parts.length, RULE_PARTS[id], `${id} needs ${RULE_PARTS[id]} part(s)`);
      for (const p of parts) {
        assert.ok(!p.test(""), `${id} has a pattern that matches empty text`);
        assert.ok(!/[\u093c०-९]/.test(p.source), `${id}: leave out the dot below, and write digits as 0-9`);
      }
    }
    for (const p of [lang.money, lang.urgent, lang.warning]) assert.ok(!p?.test(""), "a pattern matches empty text");
  });
  test(`${lang.name}: every rule has a sample`, () => {
    const covered = new Set(lang.scams.map(([, , id]) => id));
    assert.deepEqual(Object.keys(lang.rules).filter((id) => !covered.has(id)), []);
    assert.ok(lang.genuine.length >= 3, "add at least three genuine messages");
  });
  for (const [want, text, id] of lang.scams) {
    test(`${lang.name} ${want}: ${text.slice(0, 40)}`, () => {
      const result = check(text);
      assert.equal(result.verdict, want, JSON.stringify(result.findings));
      assert.ok(result.findings.some((f) => f.id === id), `expected ${id}`);
    });
  }
  for (const text of lang.genuine) {
    test(`${lang.name} none: ${text.slice(0, 40)}`, () => assert.equal(check(text).verdict, "none", JSON.stringify(check(text).findings)));
  }
}
