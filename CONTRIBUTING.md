# Contributing to Ruko

You need Node.js 20 or newer. There is nothing to install.

```shell
npm test
```

## Report a miss or a false alarm

Open an issue with the message. Issues are public, so replace names, phone numbers, account numbers and UPI IDs with made-up ones first.

## Add or review a language

English, Hindi and Hinglish are built into `js/checks.js`. Every other language is one file in `js/languages/`.

1. Copy `js/languages/mr.js` to your language's code, such as `ta.js` for Tamil.
2. Replace the patterns. Keep the rule ids and the number of parts: a rule fires only when every part matches. Leave out any rule you are unsure of.
3. Write one scam message for each rule and at least three genuine ones, including a real bank's "never share your OTP" wording.
4. Add the file to `js/languages/index.js` and run `npm test`. The tests check a new language without any new test code.

Two things to know when writing patterns:

- `\b` does not work next to Indian scripts. Use a longer word or phrase instead.
- The checker turns ०-९ into 0-9 and drops the dot below a letter (फ़ becomes फ), so write patterns that way.

A new language is tested but switched off while `reviewed` is `false`. Set it to `true` only once someone who speaks the language has read every line. **The Marathi draft needs that review now.**

## Change a rule

Add the message that shows the problem to `tests/hard.test.mjs` first, then change the rule. A rule that catches one more scam but flags ordinary messages is not worth it: people stop listening.

Ruko never says "safe". Please keep it that way.
