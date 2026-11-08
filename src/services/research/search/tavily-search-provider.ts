import { SearchOptions, SearchProvider, SearchProviderStatus, SearchResultItem } from "./search-provider.interface";

export class TavilySearchProvider implements SearchProvider {
  name = "Tavily AI Search Engine";
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = process.env.AI_SEARCH_API_KEY || process.env.TAVILY_API_KEY;
  }

  getStatus(): SearchProviderStatus {
    const isConfigured = Boolean(this.apiKey && this.apiKey.length > 5);
    return {
      provider: "Tavily AI Educational Search",
      isConfigured,
      modelOrApi: "https://api.tavily.com/search (Advanced Depth)",
      canPerformLiveSearch: isConfigured,
      manualImportSupported: true,
    };
  }

  async searchWeb(options: SearchOptions): Promise<SearchResultItem[]> {
    if (!this.apiKey) {
      throw new Error("Tavily API key not configured. Please set AI_SEARCH_API_KEY or use manual URL import.");
    }

    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_key: this.apiKey,
          query: options.query,
          search_depth: "advanced",
          include_answer: false,
          include_raw_content: true,
          max_results: options.maxResults || 8,
          include_domains: options.domainFilter,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Tavily Search API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const results: SearchResultItem[] = (data.results || []).map((r: any) => ({
        title: r.title || "Tài liệu ngôn ngữ",
        url: r.url,
        snippet: r.content || "",
        score: r.score ? Math.round(r.score * 100) : 85,
        publishedDate: r.published_date,
        rawContent: r.raw_content,
      }));

      return results;
    } catch (err: any) {
      console.error("[TavilySearchProvider] search failed:", err.message);
      throw err;
    }
  }

  async searchEducationalResources(options: SearchOptions): Promise<SearchResultItem[]> {
    // Append educational filters to prioritize institutional sites
    const eduQuery = options.language === "de"
      ? `${options.query} site:.de OR site:.at OR site:.ch OR "Goethe-Institut" OR "Deutsche Welle"`
      : `${options.query} site:.cn OR site:.tw OR site:.edu OR "HSK" OR "TOCFL"`;

    return this.searchWeb({
      ...options,
      query: eduQuery,
    });
  }
}
