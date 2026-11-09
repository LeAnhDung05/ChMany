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
   * Search specifically across Tier-A official authority domains (Goethe, DW, CTI, SC-TOP, CoE)
   */
  async searchOfficialSources(options: SearchOptions): Promise<SearchResultItem[]> {
    const isGerman = options.language === "de" || /deutsch|goethe|dw|cefr/i.test(options.query);
    const domainFilter = isGerman
      ? ["goethe.de", "dw.com", "vhs-lernportal.de", "coe.int", "duden.de"]
      : ["chinesetest.cn", "tocfl.edu.tw", "mandarin.ac.cn", "blcu.edu.cn", "ntnu.edu.tw"];

    return this.search({
      ...options,
      domainFilter,
    });
  }

  /**
   * Search for curriculum updates & examination specification revisions (Mode A)
   */
  async searchCurriculumUpdates(options: SearchOptions): Promise<SearchResultItem[]> {
    const isGerman = options.language === "de";
    const updateKeywords = isGerman
      ? "Prüfungsordnung Lehrplan Modelltest Aktualisierung Descriptors"
      : "大纲 考试大纲 词汇表 考题标准 规范更新 Syllabus";
    return this.search({
      ...options,
      query: `${options.query} ${updateKeywords}`,
    });
  }

  /**
   * Search educational materials & supplementary practice (Mode B)
   */
  async searchEducationalMaterials(options: SearchOptions): Promise<SearchResultItem[]> {
    return this.search({
      ...options,
      category: options.category || "materials",
    });
  }

  async searchVocabularyResources(options: SearchOptions): Promise<SearchResultItem[]> {
    const suffix = options.language === "de" ? "Wortschatz Vokabeln Beispielsätze" : "生词 词汇 例句 拼音 繁体";
    return this.search({
      ...options,
      query: `${options.query} ${suffix}`,
      category: "vocabulary",
    });
  }

  async searchGrammarResources(options: SearchOptions): Promise<SearchResultItem[]> {
    const suffix = options.language === "de" ? "Grammatik Regeln Satzbau Übungen" : "语法 句型 补语 结构 练习";
    return this.search({
      ...options,
      query: `${options.query} ${suffix}`,
      category: "grammar",
    });
  }

  async searchListeningResources(options: SearchOptions): Promise<SearchResultItem[]> {
    const suffix = options.language === "de" ? "Hörverstehen Dialog Transkript Audio" : "听力 对话 录音材料 问答";
    return this.search({
      ...options,
      query: `${options.query} ${suffix}`,
      category: "listening",
    });
  }

  async searchReadingResources(options: SearchOptions): Promise<SearchResultItem[]> {
    const suffix = options.language === "de" ? "Lesetext Leseverstehen Leseverständnis Aufgaben" : "阅读理解 短文 题目 答案";
    return this.search({
      ...options,
      query: `${options.query} ${suffix}`,
      category: "reading",
    });
  }

  async searchTeachingResearch(options: SearchOptions): Promise<SearchResultItem[]> {
    const suffix = options.language === "de" ? "Fachdidaktik Deutsch als Fremdsprache DaF" : "对外汉语 教学法 教学设计 语言研究";
    return this.search({
      ...options,
      query: `${options.query} ${suffix}`,
      category: "pedagogy",
    });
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

export class EducationalSearchService extends SearchService {}

export const searchService = new SearchService();
export const educationalSearchService = new EducationalSearchService();
