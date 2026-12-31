export type Level = "stop" | "warn";
export type Verdict = "stop" | "look" | "none";
export interface Source { name: string; url: string }
export interface Finding { id: string; level: Level; title: string; why: string; source: Source; matched: string[] }
export interface UpiSummary { payee: string; name: string; amount: string | null; direction: string; recurring: boolean }
export interface Failure { ok: false; reason: string; field: string }
export interface CheckResult {
  ok: true;
  /** "none" means no rule matched. It does not mean the message is safe. */
  verdict: Verdict;
  headline: string;
  caution: string;
  findings: Finding[];
  upi: UpiSummary[];
  links: string[];
  steps: string[];
}
export function check(input: string): CheckResult | Failure;
/** Build a check() that also reads the given language files, such as a draft under review. */
export function createChecker(languages: Language[]): typeof check;

export interface ReportFacts { when?: string; amount?: string; paidTo?: string; reference?: string; how?: string }
export function draftReport(facts: ReportFacts): { ok: true; text: string; missing: string[]; next: string[] } | Failure;

export interface LinkInfo {
  text: string; host: string; brand: string | null; realDomain: string | null;
  disguised: boolean; numeric: boolean; foreignLetters: boolean; short: boolean; app: boolean; insecure: boolean;
}
export interface UpiInfo { text: string; recurring: boolean; payee: string; name: string; amount: number | null; note: string; business: boolean }
export interface Brand { name: string; tokens: string[]; real: string[]; bank?: boolean; gov?: boolean }
export function findLinks(text: string): LinkInfo[];
export function findUpi(text: string): UpiInfo[];
export function readLink(raw: string): LinkInfo | null;
export function readUpi(raw: string): UpiInfo;
export function imitates(host: string): Brand | null;

export interface Language {
  code: string; name: string; reviewed: boolean;
  money?: RegExp; urgent?: RegExp; warning?: RegExp;
  rules: Record<string, RegExp[]>;
  scams: [Verdict, string, string][];
  genuine: string[];
}
/** Every language file, including drafts that nobody has reviewed. */
export const ALL_LANGUAGES: Language[];
/** The reviewed languages, which check() uses. */
export const LANGUAGES: Language[];
export const RULE_PARTS: Record<string, number>;
export const SOURCES: Record<string, Source>;
export const HELP: { helpline: string; portal: string };
