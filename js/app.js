// The page: one checker, one report form. The assistant uses App.page too.
import { check, draftReport, HELP, SOURCES } from "./checks.js";

const EXAMPLES = [
  ["Digital arrest", "This is Inspector Sharma, Mumbai Police Crime Branch. A parcel in your name has drugs. You are under digital arrest. Stay on the video call and do not tell anyone."],
  ["Refund by QR", "Sir aapka refund ₹4,999 aa gaya hai, QR scan karke UPI PIN daliye, paise aa jayenge"],
  ["Bank KYC link", "Dear customer your SBI YONO account will be blocked today. Update KYC: http://sbi-kyc-update.online/login"],
  ["बिजली बिल", "बिजली बिल अपडेट नहीं है, आज रात कनेक्शन काट दिया जाएगा। तुरंत 9876543210 पर कॉल करें"],
  ["Mum's new number", "Hi beta my phone is broken, this is my new number. Need 15000 urgently, please send"],
  ["An ordinary bill", "Your electricity bill of ₹1,830 is due on 5 January. Pay in the BESCOM app or at any counter."],
];
const $ = (id) => document.getElementById(id);

function el(tag, text, props = {}) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return Object.assign(node, props);
}

class Page {
  constructor() {
    this.result = null;
    for (const [name, text] of EXAMPLES) {
      const button = el("button", name, { type: "button" });
      button.addEventListener("click", () => this.fromVisitor(text));
      const item = el("li");
      item.append(button);
      $("examples").append(item);
    }
    $("check-form").addEventListener("submit", (event) => {
      event.preventDefault();
      this.fromVisitor($("message").value);
    });
    $("report-form").addEventListener("submit", (event) => {
      event.preventDefault();
      this.writeReport(Object.fromEntries(new FormData(event.target)));
    });
    $("network-url").textContent = new URL("ruko", document.baseURI).href;
    this.copyButton("copy-url", () => $("network-url").textContent, "Copy address");
    this.copyButton("copy-report", () => $("report-text").textContent, "Copy report");
  }

  copyButton(id, read, label) {
    $(id).addEventListener("click", async () => {
      let done = "Copied";
      try {
        await navigator.clipboard.writeText(read());
      } catch {
        done = "Select the text to copy it";
      }
      $(id).textContent = done;
      setTimeout(() => ($(id).textContent = label), 2000);
    });
  }

  fromVisitor(text) {
    if (this.showCheck(text).ok) $("result").focus({ preventScroll: matchMedia("(min-width: 900px)").matches });
    else $("message").focus();
  }

  /** Put a text in the box, check it and show the answer. */
  showCheck(text) {
    const result = check(text);
    $("message-error").textContent = result.ok ? "" : result.reason;
    if (!result.ok) return result;
    $("message").value = text;
    this.result = result;
    $("result").dataset.verdict = result.verdict;
    $("headline").textContent = result.headline;
    $("caution").textContent = result.caution;
    const parts = [];
    for (const u of result.upi) {
      const box = el("dl", "", { className: "upi" });
      const rows = [["Direction", u.direction], ["Goes to", u.payee || "Not stated"], ["Name typed on it", u.name || "None"], ["Amount", u.amount || "You choose"]];
      for (const [k, v] of rows) box.append(el("dt", k), el("dd", v));
      parts.push(box);
    }
    if (result.findings.length) {
      const list = el("ul", "", { className: "findings" });
      for (const f of result.findings) {
        const item = el("li", "", { className: f.level });
        const found = el("p", "", { className: "found" });
        f.matched.forEach((m) => found.append(el("q", m), " "));
        const why = el("p", f.why + " ");
        why.append(el("a", f.source.name, { href: f.source.url, target: "_blank", rel: "noopener" }));
        item.append(el("h3", f.title), found, why);
        list.append(item);
      }
      parts.push(list);
    }
    const steps = el("ol", "", { className: "steps" });
    result.steps.forEach((s) => steps.append(el("li", s)));
    parts.push(el("h3", "What to do now"), steps);
    $("details").replaceChildren(...parts);
    return result;
  }

  writeReport(facts) {
    const report = draftReport(facts);
    $("report-error").textContent = report.ok ? "" : report.reason;
    $("report").hidden = !report.ok;
    if (report.ok) {
      $("report-text").textContent = report.text;
      $("report-missing").textContent = report.missing.length ? "Still to find: " + report.missing.join(", ") + "." : "";
    }
    return report;
  }

  getState() {
    return { currentCheck: this.result, pastedText: this.result ? $("message").value : "", ...App.facts() };
  }
}

export class App {
  /** What Ruko is and is not, shared with other agent sites. Needs no page. */
  static facts() {
    return {
      what: "Ruko checks a message, web link or UPI payment request for the signs of scams common in India.",
      verdicts: { stop: "Matches a known scam", look: "Has a warning sign", none: "No known sign found. This never means safe." },
      limits: "Fixed rules on the text only. It cannot look up who owns a UPI ID, phone number or website, and it cannot recover money or file a complaint.",
      ifAlreadyPaid: { first: `Call ${HELP.helpline}`, then: "Call your bank", file: HELP.portal },
      sources: Object.values(SOURCES),
    };
  }
}
App.page = typeof document !== "undefined" && document.getElementById("check-form") ? new Page() : null;
