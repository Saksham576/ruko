// What other agent sites may ask Ruko. Everything here is public and reads only, so any
// site may call it. The checks run in the visitor's browser, on this site's own code.
import { App } from "../js/app.js";
import { CHECK_ACTION, stateAction } from "../js/actions.js";

const shared = (action) => ({ ...action, availability: "bridge", callerOrigins: ["*"] });

export function registerActions(actions) {
  actions.register(shared(stateAction(() => App.facts(), "")));
  actions.register(shared(CHECK_ACTION));
}
