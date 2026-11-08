import { LanguageCode } from "@/types";

export interface SearchResultItem {
  title: string;
  url: string;
  snippet: string;
  publishedDate?: string;
  author?: string;
  institution?: string;
  score?: number;
  rawContent?: string;
}

export interface SearchOptions {
  query: string;
  language?: LanguageCode;
  maxResults?: number;
  domainFilter?: string[];
  category?: string;
}

export interface SearchProviderStatus {
  provider: string;
  isConfigured: boolean;
  modelOrApi: string;
  canPerformLiveSearch: boolean;
  manualImportSupported: boolean;
}

export interface SearchProvider {
  name: string;
  getStatus(): SearchProviderStatus;
  searchWeb(options: SearchOptions): Promise<SearchResultItem[]>;
  searchEducationalResources(options: SearchOptions): Promise<SearchResultItem[]>;
}
