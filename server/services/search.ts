export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

export class SearchService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    // Try multiple environment variable names for search API key
    this.apiKey = process.env.BING_SEARCH_API_KEY || 
                  process.env.SEARCH_API_KEY || 
                  process.env.WEB_SEARCH_API_KEY || "";
    this.baseUrl = "https://api.bing.microsoft.com/v7.0/search";
  }

  async search(query: string, count: number = 5): Promise<SearchResult[]> {
    if (!this.apiKey) {
      throw new Error("Search API key not configured");
    }

    try {
      const url = `${this.baseUrl}?q=${encodeURIComponent(query)}&count=${count}&responseFilter=webPages`;
      
      const response = await fetch(url, {
        headers: {
          'Ocp-Apim-Subscription-Key': this.apiKey,
          'User-Agent': 'GeminiClone/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`Search API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.webPages || !data.webPages.value) {
        return [];
      }

      return data.webPages.value.map((result: any) => ({
        title: result.name,
        url: result.url,
        snippet: result.snippet,
        source: this.extractDomain(result.url)
      }));
    } catch (error) {
      console.error('Search error:', error);
      throw new Error(`Search failed: ${error.message}`);
    }
  }

  async searchWithFallback(query: string, count: number = 5): Promise<SearchResult[]> {
    try {
      return await this.search(query, count);
    } catch (error) {
      console.warn('Primary search failed, trying fallback:', error.message);
      return await this.fallbackSearch(query, count);
    }
  }

  private async fallbackSearch(query: string, count: number): Promise<SearchResult[]> {
    // Fallback to DuckDuckGo Instant Answer API (limited but free)
    try {
      const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error("Fallback search failed");
      }

      const data = await response.json();
      const results: SearchResult[] = [];

      // Add abstract if available
      if (data.Abstract) {
        results.push({
          title: data.Heading || "Search Result",
          url: data.AbstractURL || "#",
          snippet: data.Abstract,
          source: data.AbstractSource || "DuckDuckGo"
        });
      }

      // Add related topics
      if (data.RelatedTopics) {
        data.RelatedTopics.slice(0, count - results.length).forEach((topic: any) => {
          if (topic.Text && topic.FirstURL) {
            results.push({
              title: topic.Text.split(' - ')[0] || "Related Topic",
              url: topic.FirstURL,
              snippet: topic.Text,
              source: this.extractDomain(topic.FirstURL)
            });
          }
        });
      }

      return results;
    } catch (error) {
      console.error('Fallback search failed:', error);
      return [];
    }
  }

  private extractDomain(url: string): string {
    try {
      const domain = new URL(url).hostname;
      return domain.replace('www.', '');
    } catch (error) {
      return 'Unknown';
    }
  }
}

export const searchService = new SearchService();
