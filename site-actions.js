// The actions Ruko's assistant can call on this page. Each wraps what the page itself uses.
import { App } from "./js/app.js";
import { CHECK_ACTION, REPORT_ACTION, stateAction } from "./js/actions.js";

export function registerActions(actions) {
  actions.register(stateAction(() => App.page.getState(), "It also returns the text and result now on the page, if any."));
  actions.register(CHECK_ACTION);
  actions.register({
    name: "show_check",
    description: "Put a text in the page's checker and show its result there, replacing what is shown. Call it only when the visitor asks to see it on the page.",
    effect: "write",
    inputSchema: { type: "object", additionalProperties: false, required: ["text"], properties: { text: { type: "string", minLength: 1, maxLength: 4000, description: "The exact text the visitor gave." } } },
    execute: ({ text }) => App.page.showCheck(text),
  });
  actions.register(REPORT_ACTION);
}
