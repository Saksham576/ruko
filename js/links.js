// Reads links and UPI requests out of text. Pure functions, no page and no network.

// Brands scammers imitate, with the domains that really belong to them. Banks also own
// their .bank.in address, which only RBI-regulated banks can register, so that suffix
// always passes for a bank.
const BRANDS = [
  { name: "SBI", tokens: ["sbi", "onlinesbi", "yono", "yonosbi"], real: ["sbi.bank.in", "sbi", "sbi.co.in", "sbicard.com"], bank: true },
  { name: "HDFC Bank", tokens: ["hdfc", "hdfcbank"], real: ["hdfc.bank.in", "hdfcbank.com", "hdfc.com"], bank: true },
  { name: "ICICI Bank", tokens: ["icici", "icicibank"], real: ["icici.bank.in", "icicibank.com", "icicidirect.com", "icicilombard.com", "iciciprulife.com", "icicipruamc.com"], bank: true },
  { name: "Axis Bank", tokens: ["axisbank"], real: ["axis.bank.in", "axisbank.com", "axisbank.co.in"], bank: true },
  { name: "Kotak", tokens: ["kotak", "kotakbank"], real: ["kotak.bank.in", "kotak.com", "kotakbank.com", "kotaksecurities.com", "kotaklife.com", "kotakmf.com"], bank: true },
  { name: "Punjab National Bank", tokens: ["pnb", "pnbindia"], real: ["pnb.bank.in", "pnbindia.in"], bank: true },
  { name: "Paytm", tokens: ["paytm"], real: ["paytm.com", "paytmbank.com", "paytm.in", "paytmmoney.com"] },
  { name: "PhonePe", tokens: ["phonepe"], real: ["phonepe.com"] },
  { name: "Amazon", tokens: ["amazon"], real: ["amazon.in", "amazon.com", "amazon.co.uk", "media-amazon.com"] },
  { name: "Flipkart", tokens: ["flipkart"], real: ["flipkart.com"] },
  { name: "IRCTC", tokens: ["irctc"], real: ["irctc.co.in", "irctc.com"] },
  { name: "India Post", tokens: ["indiapost", "indianpost"], real: ["indiapost.gov.in"], gov: true },
  { name: "Income Tax Department", tokens: ["incometax", "itr"], real: ["incometax.gov.in"], gov: true },
  { name: "Aadhaar (UIDAI)", tokens: ["uidai", "aadhaar", "aadhar"], real: ["uidai.gov.in"], gov: true },
  { name: "Parivahan (traffic challan)", tokens: ["parivahan", "echallan"], real: ["parivahan.gov.in"], gov: true },
  { name: "EPFO", tokens: ["epfo", "epfindia"], real: ["epfindia.gov.in"], gov: true },
];
const SHORTENERS = ["bit.ly", "tinyurl.com", "cutt.ly", "is.gd", "t.ly", "rb.gy", "shorturl.at", "tiny.cc", "ow.ly", "rebrand.ly"];
const LINK = /(?:https?:\/\/|www\.)[^\s<>"'`]+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|in|org|net|co|ly|gd|cc|gy|at|me|info|xyz|top|online|site|shop|live|club|vip|icu|app|link|click|buzz|sbi|uk|apk)(?:\/[^\s<>"'`]*)?(?![\w@])/gi;
const UPI = /upi:\/\/[a-z]+\?[^\s<>"'`]+/gi;

const under = (host, domain) => host === domain || host.endsWith("." + domain);

/** Compare two words, allowing one changed, missing or extra letter. */
function nearly(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}

/** The brand a host imitates, or null when it belongs to the brand or names none. */
export function imitates(host) {
  // Anyone can host a file on amazonaws.com, so that suffix says nothing about the owner:
  // the rest of the name is still checked.
  const words = host.replace(/(?:^|\.)amazonaws\.com$/, "").split(/[.-]/).map((w) => w.replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e"));
  for (const brand of BRANDS) {
    const real = brand.real.some((d) => under(host, d)) || (brand.bank && under(host, "bank.in")) || (brand.gov && under(host, "gov.in"));
    if (real) return null;
  }
  for (const brand of BRANDS) {
    for (const token of brand.tokens) {
      for (const word of words) {
        const contains = token.length >= 5 && word.includes(token);
        if (word === token || contains || (token.length >= 6 && nearly(word, token))) return brand;
      }
    }
  }
  return null;
}

/** Everything that can be read from one web link without opening it. */
export function readLink(raw) {
  const text = raw.replace(/[).,;:!?\]।]+$/, "");
  let url;
  try {
    url = new URL(/^https?:/i.test(text) ? text : "https://" + text);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const brand = imitates(host);
  return {
    text,
    host,
    brand: brand ? brand.name : null,
    realDomain: brand ? brand.real[0] : null,
    disguised: url.username !== "",
    numeric: /^[\d.]+$/.test(host) || host.startsWith("["),
    foreignLetters: host.includes("xn--"),
    short: SHORTENERS.some((d) => under(host, d)),
    app: /\.apk$/i.test(url.pathname) || host.endsWith(".apk"),
    insecure: /^http:/i.test(text),
  };
}

/** Everything a UPI request says about itself. The person who made it wrote every field. */
export function readUpi(raw) {
  const [head, query = ""] = raw.split("?");
  const q = new URLSearchParams(query);
  const amount = Number(q.get("am"));
  return {
    text: raw,
    recurring: /mandate/i.test(head),
    payee: q.get("pa") || "",
    name: q.get("pn") || "",
    amount: q.get("am") && Number.isFinite(amount) ? amount : null,
    note: q.get("tn") || "",
    business: /^\d{4}$/.test(q.get("mc") || "") && q.get("mc") !== "0000",
  };
}

export function findUpi(text) {
  return (text.match(UPI) || []).map(readUpi);
}

export function findLinks(text) {
  const seen = new Set();
  return (text.replace(UPI, " ").match(LINK) || []).map(readLink).filter((l) => l && !seen.has(l.text) && seen.add(l.text));
}
