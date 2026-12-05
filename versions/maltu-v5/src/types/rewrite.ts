export type RecipientType = 'general' | 'professor' | 'boss' | 'coworker' | 'customer' | 'landlord' | 'peer';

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

// learning tab: what to change into what
export interface CoachEdit {
  from: string;
  to: string;
  why: string;
  kind: string;
}
export interface CoachResult {
  mode: 'coach';
  modelUsed?: string;
  edits: CoachEdit[];
  overall: string;
  rewriteRecommended: boolean;
  rewrite: string;
  rewriteMeaning: string;
}

export interface RewriteRequest {
  message: string;
  recipient: RecipientType;
  tone: ToneType;
  purpose: PurposeType;
  explanationLang: ExplanationLanguage;
  outputLang: OutputLanguage;
  mode: PromptMode;
}

export interface RewriteVariation {
  id: 'short' | 'full' | 'alternative';
  labelKo: string;
  labelEn: string;
  koreanText: string;
  backTranslation: string;
}

export interface GuidedRewriteResult {
  mode: 'guided';
  detectedInputLanguage: string;
  speechLevelUsed: string;
  variations: RewriteVariation[];
  whyBullets: string[];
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
