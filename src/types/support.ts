import { LanguageCode } from "./index";

export type IssueCategory =
  | "wrong_answer"
  | "audio_issue"
  | "typo_grammar"
  | "ui_bug"
  | "feedback";

export type IssueContextType = "question" | "lesson" | "exam" | "game" | "general";

export type IssueStatus = "pending" | "in_review" | "resolved" | "rejected";

export interface ContentIssueReport {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  category: IssueCategory;
  language: LanguageCode;
  targetLevel?: string;
  contextType: IssueContextType;
  contextId?: string;
  contextTitle?: string;
  pageUrl?: string;
  description: string;
  status: IssueStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface CreateIssueReportRequest {
  category: IssueCategory;
  language: LanguageCode;
  targetLevel?: string;
  contextType?: IssueContextType;
  contextId?: string;
  contextTitle?: string;
  pageUrl?: string;
  description: string;
}

