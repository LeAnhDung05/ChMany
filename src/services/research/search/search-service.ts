import { SearchOptions, SearchProvider, SearchProviderStatus, SearchResultItem } from "./search-provider.interface";
import { TavilySearchProvider } from "./tavily-search-provider";
import { InstitutionalIndexProvider } from "./institutional-index-provider";
import { contentFetcher } from "../fetcher/content-fetcher";
import { qualityEvaluator } from "../analysis/quality-evaluator";
import { licenseManager } from "../analysis/license-manager";
import { DiscoveredResource } from "@/types/research";
import { repository } from "@/lib/db/repository";

export class SearchService {
  private activeProvider: SearchProvider;
  private institutionalProvider: InstitutionalIndexProvider;

  constructor() {
    this.institutionalProvider = new InstitutionalIndexProvider();
    if (process.env.AI_SEARCH_API_KEY || process.env.TAVILY_API_KEY) {
      this.activeProvider = new TavilySearchProvider();
    } else {
      this.activeProvider = this.institutionalProvider;
    }
  }

  getProviderStatus(): SearchProviderStatus {
    return this.activeProvider.getStatus();
  }

  async search(options: SearchOptions): Promise<SearchResultItem[]> {
    try {
      const results = await this.activeProvider.searchEducationalResources(options);
      // Record usage metrics
      await repository.recordAiUsage({
        searchQueries: 1,
        cost: this.activeProvider instanceof TavilySearchProvider ? 0.001 : 0.0,
        provider: this.activeProvider instanceof TavilySearchProvider ? "tavily" : "institutional",
      });
      return results;
    } catch (err: any) {
      console.warn(`[SearchService] Active provider failed (${err.message}), falling back to institutional index.`);
      return this.institutionalProvider.searchEducationalResources(options);
    }
  }

  /**
   * Real Manual URL Import Workflow:
   * Fetches public page content, extracts real metadata, calculates quality score & license,
   * and registers it into Discovered Resources.
   */
  async importManualUrl(url: string, jobId?: string): Promise<DiscoveredResource> {
    const fetched = await contentFetcher.fetchPublicPage(url);
    const quality = qualityEvaluator.evaluateSource(url, fetched.institution, fetched.content);
    const license = licenseManager.detectLicense(url, fetched.content);

    const isGerman = /deutsch|germany|goethe|dw\.com|\.de|\.at|\.ch/i.test(url) || /der|die|das|und|ist/i.test(fetched.content);
    const lang = isGerman ? "de" : "zh";

    const newResource: DiscoveredResource = {
      id: `disc_import_${Date.now()}`,
      researchJobId: jobId || `job_manual_${Date.now()}`,
      title: fetched.title || url,
      originalUrl: url,
      canonicalUrl: fetched.canonicalUrl || url,
      author: fetched.author,
      institution: fetched.institution || quality.institutionName,
      publicationDate: fetched.publicationDate || new Date().toISOString(),
      lastUpdatedDate: new Date().toISOString(),
      resourceLanguage: lang,
      resourceType: "article",
      description: fetched.description || fetched.content.substring(0, 240) + "...",
      extractedContent: fetched.content.substring(0, 3000),
      educationalTopics: fetched.headings.slice(0, 4),
      levelMapping: {
        suggestedLevel: isGerman ? "A2" : "HSK 2",
        framework: isGerman ? "cefr" : "hsk_3_0",
        confidence: 85,
        mappingExplanation: "Nhập liệu thủ công từ URL công khai và phân tích ngữ liệu tự động.",
        estimatedStudyMinutes: 30,
      },
      contentLicense: license.licenseType,
      sourceQualityScore: quality.score,
      trustTier: quality.tier,
      discoveryStatus: "content_extracted",
      isPermittedForReuse: license.isPermittedForReuse,
      createdAt: new Date().toISOString(),
    };

    await repository.addDiscoveredResource(newResource);
    return newResource;
  }
}

export const searchService = new SearchService();
