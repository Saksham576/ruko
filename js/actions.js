// Actions that need no page, so Ruko's own assistant and other agent sites share them.
import { check, draftReport } from "./checks.js";

const text = (maxLength, description) => ({ type: "string", maxLength, description });

export const CHECK_ACTION = {
  name: "check_request",
  description: "Check a message, web link or UPI request (upi://...) for known scam signs. Call it for every request, call or link the visitor describes, and never judge one without it. Pass the exact words when you have them, otherwise a faithful plain description. Returns verdict stop, look or none, findings with reasons and sources, and steps. None does not mean safe. Changes nothing.",
  effect: "read",
  inputSchema: { type: "object", additionalProperties: false, required: ["text"], properties: { text: { type: "string", minLength: 1, maxLength: 4000, description: "The message, link, UPI request, or a description of the call." } } },
  execute: ({ text: value }) => check(value),
};

export const REPORT_ACTION = {
  name: "draft_report",
  description: "Write the report text for someone who already lost money, from facts they gave. Tell them to call 1930 first. Leave out what they have not said. It sends and files nothing.",
  effect: "read",
  inputSchema: {
    type: "object", additionalProperties: false, properties: {
      when: text(80, "When it happened, in their words."),
      amount: text(40, "Amount lost."),
      paidTo: text(120, "UPI ID, account or number it went to."),
      reference: text(60, "Transaction reference (UTR)."),
      how: text(1200, "What happened, in their words."),
    },
  },
  execute: (facts) => draftReport(facts),
};

export function stateAction(read, extra) {
  return {
    name: "get_site_state",
    description: `Read what Ruko does, its limits, its sources, and what to do after paying a scammer. ${extra} Call it before answering about any of these.`.replace("  ", " "),
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: read,
  };
}
