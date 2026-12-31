// Ruko's rules. The page, its assistant and every agent site that calls Ruko all use
// check() below, so they always give the same answer for the same text.
import { LANGUAGES } from "./languages/index.js";
import { findLinks, findUpi } from "./links.js";

export const SOURCES = {
  npci: { name: "NPCI, UPI Safety Shield", url: "https://npci.org.in/what-we-do/upi/upi-safety-shield" },
  arrest: { name: "I4C advisory, reported by ThePrint", url: "https://theprint.in/india/cbi-ed-police-dont-arrest-people-through-video-calls-indian-cyber-crime-coordination-centre/2299608" },
  bankin: { name: "RBI circular on .bank.in", url: "https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=12837" },
  portal: { name: "National Cyber Crime Reporting Portal", url: "https://cybercrime.gov.in" },
};

export const HELP = {
  helpline: "1930",
  portal: "https://cybercrime.gov.in",
};

const MONEY = /₹|\brs\.?\s?\d|\binr\b|rupee|\bpay\b|payment|transfer|deposit|\bfees?\b|charges?|recharge|paisa|paise|पैसे|रुपय|भुगतान|जमा|फीस|शुल्क/i;
const PHONE = /(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/;
const URGENT = /urgent|immediately|right now|within \d+\s?(?:min|hour|hrs?)|in \d+ minutes|tonight|last chance|final (?:notice|warning)|turant|jaldi|abhi ke abhi|तुरंत|जल्दी|आज रात|अभी/i;

// Sentences that warn people, such as "Never share your OTP", are how real banks write.
// They are removed before the rules run, so a genuine alert is not read as a scam.
const SECRET = /\b(?:otp|cvv|u?pin|password|passcode)\b|ओटीपी|पिन|पासवर्ड|सीवीवी/i;
const WARNS = /\b(?:never|do not|don'?t|kabhi)\b.*\b(?:share|disclose|reveal|give|batay?e?n?)\b|(?:साझा|शेयर) (?:न|ना|मत)(?=\s|$)/i;
// These words also open a scammer's "do not tell anyone", so they count only beside a secret.
const WARNS_WITH_SECRET = /\b(?:never|do not|don'?t)\b.*\btell\b|\b(?:mat|na)\s+(?:bata|share|bhej|de\b|den\b|do\b)|(?:^|\s)(?:न|ना|मत) (?:बता|दें|दीजिए|भेज)/i;
// "Do not share this with anyone, send me the OTP" warns and asks at once. The ask wins.
const ASKS_ANYWAY = /(?:[,;:]|\b(?:and|then|but|just|aur|phir)\b|और)\s*(?:(?:please|pls|kindly|just|now|quickly)\s+)*(?:send|share|tell|give|forward|provide|confirm|bata|bhej|बता|भेज)(?![^,]*\bor\b)[^,]*(?:\b(?:otp|cvv|pin|password)\b|ओटीपी|पिन|पासवर्ड)/i;

function isWarning(sentence, languages) {
  const warns = WARNS.test(sentence) || (SECRET.test(sentence) && WARNS_WITH_SECRET.test(sentence)) || languages.some((l) => l.warning?.test(sentence));
  return warns && !ASKS_ANYWAY.test(sentence);
}

const withoutWarnings = (text, languages) => text.split(/(?<=[.!?\n।])/).map((s) => (isWarning(s, languages) ? " " : s)).join("");

/** Undo tricks that keep a word readable to people but hide it from a rule. */
function plain(text) {
  return text.normalize("NFKC").replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, "");
}

/** For rules only: one spelling for Devanagari letters with a dot below, and one set of digits. */
function comparable(text) {
  return text.replace(/\u093c/g, "").replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
}

/** Add the words each language file offers for the same part of the same rule. */
function extend(pattern, words) {
  const all = words.filter(Boolean).map((w) => w.source);
  return all.length ? new RegExp([pattern.source, ...all].join("|"), "i") : pattern;
}

const BASE_RULES = [
  {
    id: "video_arrest", level: "stop",
    all: [/\bcbi\b|\bed\b|police|customs|narcotics|\bncb\b|crime branch|\btrai\b|court|judge|पुलिस|सीबीआई|कोर्ट/i, /digital(?:ly)? arrest|video call|skype|arrest|warrant|money laundering|गिरफ्तार|अरेस्ट|वारंट/i],
    title: "Someone claiming to be the police or a court is threatening you",
    why: "Indian police, the CBI, customs, the ED and judges do not arrest anyone over a call or video call.",
    source: "arrest",
  },
  {
    id: "pin_to_receive", level: "stop",
    all: [/\b(?:upi )?pin\b|\bqr\b|\bscan\b|\bapprove\b|पिन|स्कैन/i, /receive|refund|cash\s?back|credited to you|get your money|prize|reward|paisa aa|paise aa|milega|milenge|प्राप्त|रिफंड|कैशबैक|मिलेगा|मिलेंगे|पाने/i],
    title: "You are told to scan, approve or enter a PIN to get money",
    why: "A UPI PIN only takes money out. You never need a PIN or a QR code to receive money.",
    source: "npci",
  },
  {
    id: "secret_code", level: "stop",
    all: [/(?:share|send|tell|give|forward|provide|confirm|bata|bhej|बता|भेज)[^.!?\n।]{0,40}(?:\botp\b|\bcvv\b|\bpin\b|password|ओटीपी|पिन|पासवर्ड)|(?:\botp\b|\bcvv\b|\bpin\b|password|ओटीपी|पिन)[^.!?\n।]{0,30}(?:share|send|tell|bata|bhej|बता|भेज)/i],
    title: "You are asked for an OTP, PIN, CVV or password",
    why: "Whoever has these can take your money. Type your UPI PIN only on your own app's PIN page.",
    source: "npci",
  },
  {
    id: "screen_app", level: "stop",
    all: [/any\s?desk|team\s?viewer|quick\s?support|rust\s?desk|air\s?droid|screen[\s-]?shar/i],
    title: "You are asked to install a screen-sharing app",
    why: "It lets a stranger watch your screen, including your bank app and your OTPs.",
    source: "npci",
  },
  {
    id: "paid_task", level: "stop",
    all: [/\btasks?\b|part[\s-]?time|work from home|\blikes?\b|ratings?|reviews?|टास्क|पार्ट टाइम|घर बैठे/i, /prepaid|deposit|recharge|unlock|upgrade|merchant task|security money|registration fee|जमा|रिचार्ज/i],
    title: "A job that asks you to pay first",
    why: "Small early payouts are bait. A real employer does not ask you to deposit money to get your pay.",
    source: "portal",
  },
  {
    id: "prize_fee", level: "stop",
    all: [/lottery|lucky draw|you(?:'ve| have)? won|winner|\bkbc\b|jackpot|लॉटरी|इनाम|विजेता/i, /\bfees?\b|\btax\b|\bpay\b|charges?|deposit|processing|शुल्क|टैक्स|फीस|जमा/i],
    title: "You must pay to collect a prize",
    why: "A real prize is not released by paying a fee or tax to the person who called you.",
    source: "portal",
  },
  {
    id: "sure_profit", level: "stop",
    all: [/guaranteed|assured|risk[\s-]?free|double your|daily (?:profit|income|return)|\d{2,}\s?% (?:profit|return|daily|monthly|per)|गारंटी|दोगुना/i, /profit|return|invest|trading|crypto|\bipo\b|stock|निवेश|मुनाफा/i],
    title: "Guaranteed or very high returns",
    why: "No honest investment can promise this. Fake trading apps show profits you can never withdraw.",
    source: "portal",
  },
  {
    id: "secrecy", level: "stop",
    all: [/don'?t tell (?:anyone|any one|your)|do not (?:tell|inform|discuss)|keep (?:this|it) (?:secret|confidential)|stay on (?:the )?(?:call|line)|do not (?:cut|disconnect) the call|kisi ko mat bata|किसी को (?:मत|न) बता/i],
    title: "You are told to keep it secret or stay on the call",
    why: "It keeps you away from anyone who would spot the scam. Hang up and tell one person you trust.",
    source: "arrest",
  },
  {
    id: "account_block", level: "warn", withContact: "stop",
    all: [/\bkyc\b|\bpan\b|aadha?ar|\byono\b|net\s?banking|\bsim\b|your (?:bank )?account|debit card|credit card|wallet|केवाईसी|खाता|आधार/i, /block|suspend|expir|deactivat|freeze|update|band ho|बंद|ब्लॉक|अपडेट/i],
    title: "Your account or SIM will supposedly be blocked",
    why: "Open your bank's own app, or call the number printed on your card. Do not use the link or number in the message.",
    source: "bankin",
  },
  {
    id: "power_cut", level: "warn", withContact: "stop",
    all: [/electricity|power (?:supply|connection)|gas connection|bijli|बिजली/i, /disconnect|cut off|will be cut|kat (?:jay|di)|काट|कट जा/i],
    title: "A threat to cut your electricity or gas",
    why: "Check the bill in your supplier's own app, or call the number on an old bill.",
    source: "portal",
  },
  {
    id: "parcel", level: "warn",
    all: [/parcel|courier|package|consignment|shipment|पार्सल|कूरियर/i, /held|stuck|on hold|undeliver|incomplete address|update (?:your )?address|returned|illegal|drugs|customs|रुका|अवैध/i],
    title: "A parcel problem you did not expect",
    why: "Look up the parcel yourself on the courier's own site, using the number from your order.",
    source: "portal",
  },
  {
    id: "new_number", level: "warn",
    all: [/new number|changed my number|number change|naya number|phone (?:is )?(?:broken|lost)|accident|hospital|emergency|नया नंबर|एक्सीडेंट|अस्पताल/i, /send|transfer|need|bhej|भेज|चाहिए/i],
    title: "Someone you know, on a new number, needs money",
    why: "Call them on the old number, or ask something only they would know. Voices can be faked too.",
    source: "portal",
  },
  {
    id: "wrong_transfer", level: "warn",
    all: [/by mistake|mistakenly|wrong(?:ly)? (?:sent|transferred|number|account)|accidentally|galti se|गलती से/i, /return|send (?:it )?back|refund|wapas|वापस/i],
    title: "Money supposedly sent to you by mistake",
    why: "Check your balance in your bank app, not in an SMS. If money did arrive, ask your bank to reverse it.",
    source: "portal",
  },
  {
    id: "seller_story", level: "warn",
    all: [/\barmy\b|\bcisf\b|\bcrpf\b|defen[cs]e (?:officer|personnel)|cantonment|gate pass|फौज|आर्मी/i, /advance|token|deposit|\bqr\b|\bpay\b|transfer/i],
    title: "A buyer, seller or landlord using an army story",
    why: "This is a well-worn script on classified and rental sites. See the item or the flat before paying anything.",
    source: "portal",
  },
];

/** Rule ids a language file may extend, and how many parts each rule has. */
export const RULE_PARTS = Object.fromEntries(BASE_RULES.map((rule) => [rule.id, rule.all.length]));

/** The part of the text a rule matched, to show the reader what set it off. */
function matched(rule, text) {
  const found = [];
  for (const pattern of rule.all) {
    const hit = text.match(pattern);
    if (!hit) return null;
    found.push(hit[0].trim());
  }
  return [...new Set(found)];
}

function linkFindings(link) {
  const out = [];
  const add = (id, level, title, why, source) => out.push({ id, level, title, why, source, matched: [link.text] });
  if (link.app) add("app_file", "stop", "The link installs an app from outside the Play Store", "Apps sent this way can read your SMS and OTPs. Do not install it.", "npci");
  if (link.brand) add("fake_site", "stop", `${link.host} is not ${link.brand}`, `The name is made to look like ${link.brand}, whose own site is ${link.realDomain}.`, "bankin");
  if (link.disguised) add("hidden_site", "stop", `The link really opens ${link.host}`, "Everything before the @ sign is decoration meant to mislead you.", "portal");
  if (link.numeric) add("number_site", "warn", "The link opens a bare number, not a named site", "Banks and shops use a name you can read.", "portal");
  if (link.foreignLetters) add("lookalike_letters", "warn", "The link uses look-alike letters", "Some letters in this address only resemble the ones you know.", "portal");
  if (link.short) add("short_link", "warn", "A shortened link hides where it goes", "Ask for the full address, or find the site yourself.", "portal");
  return out;
}

function upiFindings(upi) {
  const out = [];
  const add = (id, level, title, why) => out.push({ id, level, title, why, source: "npci", matched: [upi.payee || upi.text] });
  const amount = upi.amount === null ? "money" : rupees(upi.amount);
  if (/refund|cash\s?back|receive|prize|reward|credit|रिफंड/i.test(`${upi.note} ${upi.name}`)) {
    add("fake_refund", "stop", `This says refund, but it would take ${amount} from you`, "Every UPI payment link and QR code sends money out of your account.");
  }
  if (upi.recurring) add("autopay", "warn", "This sets up repeated payments", "Approving it lets the payee collect again later. Check the limit and the end date in your app.");
  if (!upi.business && /bank|police|customs|govt|government|electricity|court|income tax|\brbi\b/i.test(upi.name)) {
    add("claimed_name", "stop", `"${upi.name}" is only a label typed by whoever made this`, `The money would go to ${upi.payee}, and the request has no business code.`);
  }
  return out;
}

export const rupees = (n) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

const STEPS = {
  stop: ["Do not pay, click, scan or reply.", "End the call or chat.", "Tell one person you trust what happened.", `If you already paid, call ${HELP.helpline} now.`],
  look: ["Do not use the number or link in the message.", "Contact the person or company another way, such as the number on your card or an old bill.", "Pay only once they confirm it."],
  none: ["Check that you know who is asking, and why.", "Read the payee's name in your UPI app before you enter your PIN."],
};

/**
 * Check a message, link or payment request.
 *
 * The answer is never "safe": a scam worded in a new way can pass every rule.
 */
export const check = createChecker(LANGUAGES);

/** Build a check() that also reads the given language files, such as a draft under review. */
export function createChecker(languages) {
  const rules = BASE_RULES.map((rule) => ({ ...rule, all: rule.all.map((p, i) => extend(p, languages.map((l) => l.rules[rule.id]?.[i]))) }));
  const money = extend(MONEY, languages.map((l) => l.money));
  const urgent = extend(URGENT, languages.map((l) => l.urgent));
  return (input) => runCheck(input, { languages, rules, money, urgent });
}

function runCheck(input, words) {
  const raw = String(input ?? "").trim();
  if (raw.length < 4) return { ok: false, reason: "Paste the message, link or payment request first.", field: "text" };
  if (raw.length > 4000) return { ok: false, reason: "That is over 4,000 characters. Paste only the part that asks for something.", field: "text" };
  const text = plain(raw);
  const links = findLinks(text);
  const upi = findUpi(text);
  const body = withoutWarnings(comparable(text), words.languages);
  const hasContact = links.length > 0 || PHONE.test(body);
  const findings = [];
  for (const rule of words.rules) {
    const hit = matched(rule, body);
    if (hit) {
      const level = rule.withContact && hasContact ? rule.withContact : rule.level;
      findings.push({ id: rule.id, level, title: rule.title, why: rule.why, source: rule.source, matched: hit });
    }
  }
  for (const link of links) findings.push(...linkFindings(link));
  for (const request of upi) findings.push(...upiFindings(request));
  const urgent = body.match(words.urgent);
  if (urgent && (findings.length || words.money.test(body))) {
    findings.push({ id: "hurry", level: "warn", title: "You are being rushed", why: "Hurry is the tool. A genuine payment can wait ten minutes.", source: "portal", matched: [urgent[0]] });
  }
  const stops = findings.filter((f) => f.level === "stop");
  const verdict = stops.length ? "stop" : findings.length ? "look" : "none";
  findings.sort((a, b) => (a.level === b.level ? 0 : a.level === "stop" ? -1 : 1));
  return {
    ok: true,
    verdict,
    headline: { stop: "Stop. This matches a known scam.", look: "Look closer before you pay.", none: "No known warning signs found." }[verdict],
    caution: verdict === "none" ? "This does not mean it is safe. A new scam can pass every rule here." : "",
    findings: findings.map((f) => ({ ...f, source: SOURCES[f.source] })),
    upi: upi.map((u) => ({ payee: u.payee, name: u.name, amount: u.amount === null ? null : rupees(u.amount), direction: "Money goes out of your account", recurring: u.recurring })),
    links: links.map((l) => l.host),
    steps: STEPS[verdict],
  };
}

const REPORT_FIELDS = { when: "When it happened", amount: "Amount lost", paidTo: "Paid to (UPI ID, account or number)", reference: "Transaction reference (UTR)", how: "What happened" };

/** Write the facts a 1930 operator or the portal asks for, in one block to read out or paste. */
export function draftReport(facts) {
  const lines = [];
  const missing = [];
  for (const [key, label] of Object.entries(REPORT_FIELDS)) {
    const value = String(facts?.[key] ?? "").trim().slice(0, 1200);
    if (value) lines.push(`${label}: ${value}`);
    else missing.push(label);
  }
  if (!lines.length) return { ok: false, reason: "Fill in at least one detail.", field: "how" };
  return {
    ok: true,
    text: ["Report of online financial fraud", "", ...lines].join("\n"),
    missing,
    next: [`Call ${HELP.helpline} first. Speed matters most.`, "Call your bank and ask it to block the payment and your card or UPI.", `Then file it at ${HELP.portal}, with screenshots.`],
  };
}
