export type LawId =
  | 'bnss'
  | 'bns'
  | 'bsa'
  | 'constitution'
  | 'divorce-act'
  | 'hindu-marriage-act'
  | 'motor-vehicles-act'
  | 'negotiable-instruments-act';

export interface LawMetadata {
  id: LawId;
  name: string;
  abbreviation: string;
  fileName: string;
  category: string;
  shortSummary: string;
  purpose: string;
  scope: string;
  subjectAreas: string[];
  importantSectionNumbers: string[];
}

export interface LegalSection {
  id: string;
  lawId: LawId;
  lawName: string;
  abbreviation: string;
  number: string;
  title: string;
  chapter?: string;
  originalText: string;
  plainSummary: string;
  keyPoints: string[];
  keywords: string[];
  relatedSections: string[];
}

export interface RetrievedLaw {
  rank: number;
  score: number;
  source: string;
  article?: string;
  section?: string;
  clause?: string;
  subclause?: string;
  title?: string;
  content: string;
  relevance?: string;
}

export interface SectionContextPayload {
  law_name: string;
  section_number: string;
  section_title?: string;
  original_text?: string;
}

export interface ConsultationRequest {
  session_id: string;
  message: string;
  mode: 'common';
  intent?: 'consultation' | 'explain_law';
  section_context?: SectionContextPayload;
}

export interface ConsultationResponse {
  session_id?: string;
  mode?: string;
  answer?: string;
  summary?: string;
  laws?: RetrievedLaw[];
  next_steps?: string[];
  judgments?: string[];
  strategy?: string;
  citations?: string[];
  model_used?: string;
  isDemo?: boolean;
}

export interface ChatTurn {
  id: string;
  question: string;
  response: ConsultationResponse;
  timestamp: string;
}

export type FaqCategory =
  | 'Family and Marriage Rights'
  | 'Divorce and Maintenance'
  | 'Road Safety and Motor Vehicle Rights'
  | 'Criminal Law and Personal Safety'
  | 'Constitutional Rights'
  | 'Financial and Cheque-related Disputes';

export interface FaqRelatedLaw {
  lawId: LawId;
  actName: string;
  sectionNumber: string;
  label: string;
}

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  relatedLaws: FaqRelatedLaw[];
  relatedTopics: string[];
  aiPrompt: string;
}

export interface AppSettings {
  brandName: string;
  userName: string;
  userLocation: string;
  stateJurisdiction: string;
  language: 'en' | 'ta' | 'hi';
  simpleLanguageDefault: boolean;
  notificationsEnabled: boolean;
  compactCards: boolean;
}
