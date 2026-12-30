# Ruko (रुको)

Ruko means "stop". It is an open agentic website that checks a message, link or UPI request for the signs of scams common in India, before anyone pays. People paste text into the page. Other sites' agents ask the same question through Ruko's published agent network.

Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

Live at https://saksham576.github.io/ruko/


## See it in action

[Live checker](https://saksham576.github.io/ruko/) · [Portfolio case study](https://saksham576.github.io/#ruko)

![Ruko checker interface showing a flagged scam message](https://raw.githubusercontent.com/Saksham576/Saksham576.github.io/main/img/ruko.webp)

### Architecture

```mermaid
flowchart LR
  A[Browser UI] --> C[Shared check function]
  B[External agent] --> D[Read-only agent bridge]
  D --> C
  C --> E[Text rules]
  C --> F[Link and UPI parsing]
  E --> G[Evidence and warning]
  F --> G
```

## How it works

- `js/checks.js` holds the rules: 15 for wording in English, Hindi and Hinglish, plus checks on links and UPI requests. `js/links.js` reads links and `upi://` requests without opening them.
- The page, its assistant and other sites all call the same `check()`, so they get the same answer.
- The checker runs in the browser and sends nothing. The assistant sends its chat, and any text it reads from the page, to the AI provider the visitor chooses, with the visitor's own key.
- `ruko.hocon` is the agent network. `bridge/bridge-actions.js` shares two read-only actions, `check_request` and `get_site_state`, with any site.

## Run it

Needs Node.js 22. From a checkout of [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web), with this folder beside it:

```shell
node skills/agentify-website/scripts/serve_site.mjs ../ruko --port 8080
node --test "../ruko/tests/*.test.mjs"
```

## Limits

- The rules know scams that are already common. A new one can pass, so Ruko never says "safe".
- It cannot look up who owns a UPI ID, phone number or website.
- The test messages were written for this project. They show that the rules work as intended, not how often Ruko is right on real messages.

## Credits

`runtime/` is the example browser runtime from cognizant-ai-labs/agentic-web, unchanged, under its own licence in `runtime/LICENSE.txt`. The Anek typeface by Ek Type is under the SIL Open Font License, in `fonts/OFL.txt`. Ruko was built with help from Claude, an AI assistant. The rest is under the MIT licence.
