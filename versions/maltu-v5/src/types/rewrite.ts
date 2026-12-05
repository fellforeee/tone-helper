export type RecipientType = 'general' | 'professor' | 'boss' | 'coworker' | 'customer' | 'landlord' | 'partner' | 'peer';

export type ToneType = 'soft' | 'neutral' | 'firm';

export type PurposeType =
  | 'general'
  | 'decline'
  | 'extension'
  | 'apology'
  | 'complaint'
  | 'payment'
  | 'extra_work';

export type ExplanationLanguage = 'en' | 'vi' | 'ko';

// v3: the rewritten message can be Korean or English.
export type OutputLanguage = 'ko' | 'en';

export type PromptMode = 'guided' | 'baseline';

export interface RewriteRequest {
  message: string;
  recipient: RecipientType;
  tone: ToneType;
  purpose: PurposeType;
  explanationLang: ExplanationLanguage;
  outputLang: OutputLanguage;
  mode: PromptMode;
}

// v5 (one button): three versions that differ in approach + a short comment, from ONE request.
export interface RewriteVariation {
  id: 'soft' | 'standard' | 'short';
  labelKo: string;
  labelEn: string;
  koreanText: string; // name kept from v1; can be English
  backTranslation: string;
  added: string[]; // sentences the AI suggested that the user did not say (highlighted)
}

export interface RewritePoint {
  from: string;
  to: string;
  why: string;
}

export interface GuidedRewriteResult {
  mode: 'guided';
  modelUsed?: string;
  detectedInputLanguage: string;
  speechLevelUsed: string;
  overall: string;
  points: RewritePoint[];
  tip: string;
  variations: RewriteVariation[];
  preservedFacts: string[];
}

export interface BaselineRewriteResult {
  mode: 'baseline';
  promptSent: string;
  rawOutput: string;
}

export type RewriteResponse = GuidedRewriteResult | BaselineRewriteResult;

export interface TestCaseItem {
  id: string;
  number: number;
  category: 'Korean Mad to Normal' | 'Foreign Draft to Korean';
  title: string;
  recipient: RecipientType;
  tone: ToneType;
  purpose: PurposeType;
  message: string;
  watchFor: string;
}

export interface DevlogEntry {
  caseId: string;
  baselineScore: number | null;
  guidedScore: number | null;
  notes: string;
}
