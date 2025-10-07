/**
 * Documentation Retriever
 * 
 * This module provides a system to retrieve relevant documentation based on queries,
 * implementing both keyword and semantic search with result ranking and formatting.
 */

import { DocumentationStorage, SearchQuery, SearchResult, DocumentationEntry } from './storage.js';
import { VectorEmbeddings, SimilarityResult } from './embeddings.js';

/**
 * Retrieval options interface
 */
export interface RetrievalOptions {
  /** Maximum number of results to return */
  maxResults: number;
  /** Minimum similarity score for semantic search */
  minSimilarityScore: number;
  /** Whether to use semantic search */
  useSemanticSearch: boolean;
  /** Whether to use keyword search */
  useKeywordSearch: boolean;
  /** Weight for semantic search results */
  semanticWeight: number;
  /** Weight for keyword search results */
  keywordWeight: number;
  /** Whether to include code snippets in results */
  includeCodeSnippets: boolean;
  /** Maximum code snippet length in results */
  maxSnippetLength: number;
}

/**
 * Formatted documentation result interface
 */
export interface FormattedDocumentationResult {
  /** Document ID */
  id: string;
  /** Task description */
  taskDescription: string;
  /** Explanation summary */
  explanation: string;
  /** Relevant code snippets */
  codeSnippets: Array<{
    language: string;
    code: string;
    filePath?: string;
    description?: string;
  }>;
  /** Tags */
  tags: string[];
  /** Relevance score */
  relevanceScore: number;
  /** Creation date */
  createdAt: Date;
  /** Task type */
  taskType: string;
  /** Whether the task was successful */
  success: boolean;
  /** Matched terms */
  matchedTerms: string[];
}

/**
 * Combined search result interface
 */
export interface CombinedSearchResult {
  /** Documentation entry */
  entry: DocumentationEntry;
  /** Combined relevance score */
  combinedScore: number;
  /** Keyword search score */
  keywordScore: number;
  /** Semantic search score */
  semanticScore: number;
  /** Matched terms from keyword search */
  matchedTerms: string[];
}

export interface RetrievalStatistics {
  totalDocuments: number;
  averageKeywordScore: number;
  averageSemanticScore: number;
  mostCommonTags: Array<{ tag: string; count: number }>;
  recentActivity: Array<{ date: string; count: number }>;
}

export interface AdditionalFormatEntryData {
  relevanceScore?: number;
  matchedTerms?: string[];
}

/**
 * Default retrieval options
 */
const DEFAULT_OPTIONS: RetrievalOptions = {
  maxResults: 10,
  minSimilarityScore: 0.1,
  useSemanticSearch: true,
  useKeywordSearch: true,
  semanticWeight: 0.6,
  keywordWeight: 0.4,
  includeCodeSnippets: true,
  maxSnippetLength: 500
};

/**
 * Documentation Retriever class
 */
export class DocumentationRetriever {
  private storage: DocumentationStorage;
  private embeddings: VectorEmbeddings;
  private options: RetrievalOptions;

  /**
   * Create a new documentation retriever instance
   * 
   * @param storage - Documentation storage instance
   * @param embeddings - Vector embeddings instance
   * @param options - Retrieval options
   */
  constructor(
    storage: DocumentationStorage,
    embeddings: VectorEmbeddings,
    options: Partial<RetrievalOptions> = {}
  ) {
    this.storage = storage;
    this.embeddings = embeddings;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * Retrieve relevant documentation for a query
   * 
   * @param query - Search query
   * @param options - Override options for this search
   * @returns Array of formatted documentation results
   */
  async retrieveDocumentation(
    query: string,
    options: Partial<RetrievalOptions> = {}
  ): Promise<FormattedDocumentationResult[]> {
    const searchOptions: RetrievalOptions = { ...this.options, ...options };
    
    // Perform both keyword and semantic search
    const keywordResults: SearchResult[] = searchOptions.useKeywordSearch 
      ? await this.performKeywordSearch(query)
      : [];
    
    const semanticResults: SimilarityResult[] = searchOptions.useSemanticSearch
      ? await this.performSemanticSearch(query)
      : [];

    // Combine and rank results
    const combinedResults: CombinedSearchResult[] = this.combineSearchResults(
      keywordResults,
      semanticResults,
      searchOptions
    );

    // Format results
    const formattedResults: FormattedDocumentationResult[] = combinedResults
      .slice(0, searchOptions.maxResults)
      .map((result: CombinedSearchResult): FormattedDocumentationResult => this.formatResult(result, searchOptions));

    return formattedResults;
  }

  /**
   * Retrieve documentation by tags
   * 
   * @param tags - Tags to search for
   * @param options - Retrieval options
   * @returns Array of formatted documentation results
   */
  async retrieveByTags(
    tags: string[],
    options: Partial<RetrievalOptions> = {}
  ): Promise<FormattedDocumentationResult[]> {
    const searchOptions: RetrievalOptions = { ...this.options, ...options };
    
    const entries: DocumentationEntry[] = await this.storage.getEntriesByTags(tags, searchOptions.maxResults);
    
    return entries
      .map((entry: DocumentationEntry): FormattedDocumentationResult => this.formatEntry(entry, searchOptions))
      .slice(0, searchOptions.maxResults);
  }

  /**
   * Retrieve recent documentation
   * 
   * @param limit - Maximum number of results
   * @param options - Retrieval options
   * @returns Array of formatted documentation results
   */
  async retrieveRecent(
    limit: number = 10,
    options: Partial<RetrievalOptions> = {}
  ): Promise<FormattedDocumentationResult[]> {
    const searchOptions: RetrievalOptions = { ...this.options, ...options };
    
    const entries: DocumentationEntry[] = await this.storage.getAllEntries(limit, 0);
    
    return entries
      .map((entry: DocumentationEntry): FormattedDocumentationResult => this.formatEntry(entry, searchOptions))
      .slice(0, limit);
  }

  /**
   * Get related documentation for a given entry
   * 
   * @param entryId - ID of the reference entry
   * @param options - Retrieval options
   * @returns Array of formatted documentation results
   */
  async retrieveRelated(
    entryId: string,
    options: Partial<RetrievalOptions> = {}
  ): Promise<FormattedDocumentationResult[]> {
    const searchOptions: RetrievalOptions = { ...this.options, ...options };
    
    // Get the reference entry
    const referenceEntry: DocumentationEntry | null = await this.storage.getEntry(entryId);
    if (!referenceEntry) {
      return [];
    }

    // Create a query from the reference entry
    const query: string = `${referenceEntry.taskDescription} ${referenceEntry.tags.join(' ')}`;
    
    // Search for similar documents
    const results: FormattedDocumentationResult[] = await this.retrieveDocumentation(query, {
      ...searchOptions,
      maxResults: searchOptions.maxResults + 1 // +1 to account for the reference entry
    });

    // Remove the reference entry from results
    return results.filter((result: FormattedDocumentationResult) => result.id !== entryId);
  }

  /**
   * Perform keyword search
   * 
   * @param query - Search query
   * @returns Array of search results
   */
  private async performKeywordSearch(query: string): Promise<SearchResult[]> {
    const searchQuery: SearchQuery = {
      query,
      limit: this.options.maxResults * 2 // Get more results for better combination
    };

    return await this.storage.search(searchQuery);
  }

  /**
   * Perform semantic search
   * 
   * @param query - Search query
   * @returns Array of similarity results
   */
  private async performSemanticSearch(query: string): Promise<SimilarityResult[]> {
    // Get all entries for semantic search
    const allEntries: DocumentationEntry[] = await this.storage.getAllEntries(1000); // Limit for performance
    
    return this.embeddings.findSimilarDocuments(query, allEntries, this.options.maxResults * 2);
  }

  /**
   * Combine keyword and semantic search results
   * 
   * @param keywordResults - Results from keyword search
   * @param semanticResults - Results from semantic search
   * @param options - Retrieval options
   * @returns Array of combined search results
   */
  private combineSearchResults(
    keywordResults: SearchResult[],
    semanticResults: SimilarityResult[],
    options: RetrievalOptions
  ): CombinedSearchResult[] {
    const combinedMap: Map<string, CombinedSearchResult> = new Map<string, CombinedSearchResult>();

    // Process keyword results
    for (const keywordResult of keywordResults) {
      combinedMap.set(keywordResult.entry.id, {
        entry: keywordResult.entry,
        combinedScore: keywordResult.score * options.keywordWeight,
        keywordScore: keywordResult.score,
        semanticScore: 0,
        matchedTerms: keywordResult.matchedTerms
      });
    }

    // Process semantic results
    for (const semanticResult of semanticResults) {
      const existing: CombinedSearchResult | undefined = combinedMap.get(semanticResult.documentId);
      
      if (existing) {
        // Combine with existing result
        existing.semanticScore = semanticResult.score;
        existing.combinedScore += semanticResult.score * options.semanticWeight;
      } else {
        // Add new result
        combinedMap.set(semanticResult.documentId, {
          entry: semanticResult.entry,
          combinedScore: semanticResult.score * options.semanticWeight,
          keywordScore: 0,
          semanticScore: semanticResult.score,
          matchedTerms: []
        });
      }
    }

    // Filter by minimum similarity score and sort
    return Array.from(combinedMap.values())
      .filter((result: CombinedSearchResult) => result.combinedScore >= options.minSimilarityScore)
      .sort((a: CombinedSearchResult, b: CombinedSearchResult) => b.combinedScore - a.combinedScore);
  }

  /**
   * Format a combined search result
   * 
   * @param result - Combined search result
   * @param options - Retrieval options
   * @returns Formatted documentation result
   */
  private formatResult(
    result: CombinedSearchResult,
    options: RetrievalOptions
  ): FormattedDocumentationResult {
    return this.formatEntry(result.entry, options, {
      relevanceScore: result.combinedScore,
      matchedTerms: result.matchedTerms
    });
  }

  /**
   * Format a documentation entry
   * 
   * @param entry - Documentation entry
   * @param options - Retrieval options
   * @param additionalData - Additional data to include
   * @returns Formatted documentation result
   */
  private formatEntry(
    entry: DocumentationEntry,
    options: RetrievalOptions,
    additionalData: AdditionalFormatEntryData = {}
  ): FormattedDocumentationResult {
    // Process code snippets
    const codeSnippets: Array<{
      language: string;
      code: string;
      filePath?: string;
      description?: string;
    }> = options.includeCodeSnippets
      ? entry.codeSnippets.map((snippet): {
          language: string;
          code: string;
          filePath?: string;
          description?: string;
        } => ({
          language: snippet.language,
          code: this.truncateText(snippet.code, options.maxSnippetLength),
          filePath: snippet.filePath,
          description: snippet.description
        }))
      : [];

    // Create explanation summary
    const explanation: string = this.summarizeText(entry.explanation, 200);

    return {
      id: entry.id,
      taskDescription: entry.taskDescription,
      explanation,
      codeSnippets,
      tags: entry.tags,
      relevanceScore: additionalData.relevanceScore || 0,
      createdAt: entry.createdAt,
      taskType: entry.metadata.taskType,
      success: entry.metadata.success,
      matchedTerms: additionalData.matchedTerms || []
    };
  }

  /**
   * Truncate text to maximum length
   * 
   * @param text - Text to truncate
   * @param maxLength - Maximum length
   * @returns Truncated text
   */
  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }

    const truncated: string = text.substring(0, maxLength - 3);
    const lastNewline: number = truncated.lastIndexOf('\n');
    const lastSpace: number = truncated.lastIndexOf(' ');
    
    // Prefer breaking at newlines, then spaces
    let breakPoint: number = lastNewline;
    if (breakPoint < maxLength * 0.7) {
      breakPoint = lastSpace;
    }
    
    if (breakPoint > maxLength * 0.8) {
      return truncated.substring(0, breakPoint) + '...';
    }
    
    return truncated + '...';
  }

  /**
   * Summarize text
   * 
   * @param text - Text to summarize
   * @param maxLength - Maximum length
   * @returns Summarized text
   */
  private summarizeText(text: string, maxLength: number): string {
    if (!text || text.length <= maxLength) {
      return text;
    }

    // Try to find sentence boundaries
    const sentences: string[] = text.split(/[.!?]+/);
    let summary: string = '';
    
    for (const sentence of sentences) {
      const trimmed: string = sentence.trim();
      if (trimmed && summary.length + trimmed.length + 1 <= maxLength) {
        summary += (summary ? '. ' : '') + trimmed;
      } else if (summary) {
        break;
      }
    }
    
    if (!summary) {
      // Fallback to word boundary truncation
      return this.truncateText(text, maxLength);
    }
    
    return summary + '.';
  }

  /**
   * Get search suggestions based on partial query
   * 
   * @param partialQuery - Partial search query
   * @param limit - Maximum number of suggestions
   * @returns Array of search suggestions
   */
  async getSearchSuggestions(partialQuery: string, limit: number = 5): Promise<string[]> {
    // This is a simple implementation - in a production system,
    // you might want to use more sophisticated suggestion algorithms
    
    const suggestions: Set<string> = new Set();
    
    // Get recent entries and extract keywords
    const recentEntries: DocumentationEntry[] = await this.storage.getAllEntries(50, 0);
    
    for (const entry of recentEntries) {
      // Extract words from task description and tags
      const text: string = `${entry.taskDescription} ${entry.tags.join(' ')}`.toLowerCase();
      const words: string[] = text.split(/\s+/);
      
      for (const word of words) {
        if (word.startsWith(partialQuery.toLowerCase()) && word.length > partialQuery.length) {
          suggestions.add(word);
        }
      }
    }
    
    return Array.from(suggestions).slice(0, limit);
  }

  /**
   * Get popular tags
   * 
   * @param limit - Maximum number of tags
   * @returns Array of popular tags with counts
   */
  async getPopularTags(limit: number = 20): Promise<Array<{ tag: string; count: number }>> {
    // This is a simplified implementation
    const tagCounts: Map<string, number> = new Map();
    
    const entries: DocumentationEntry[] = await this.storage.getAllEntries(200, 0);
    
    for (const entry of entries) {
      for (const tag of entry.tags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }
    
    return Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));
  }

  /**
   * Get retrieval statistics
   * 
   * @returns Retrieval statistics
   */
  async getRetrievalStatistics(): Promise<RetrievalStatistics> {
    // Fallback: gather stats from getAllEntries
    const entries = await this.storage.getAllEntries(1000, 0);
    const totalDocuments = entries.length;
    // Most common tags
    const tagCounts: Map<string, number> = new Map();
    for (const entry of entries) {
      for (const tag of entry.tags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }
    const mostCommonTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    return {
      totalDocuments,
      averageKeywordScore: 0, // Would need to track this over time
      averageSemanticScore: 0, // Would need to track this over time
      mostCommonTags,
      recentActivity: [] // Would need to implement activity tracking
    };
  }
}

/**
 * Create a default documentation retriever instance
 * 
 * @param storage - Documentation storage instance
 * @param embeddings - Vector embeddings instance
 * @param options - Optional retrieval options
 * @returns Documentation retriever instance
 */
export function createDocumentationRetriever(
  storage: DocumentationStorage,
  embeddings: VectorEmbeddings,
  options?: Partial<RetrievalOptions>
): DocumentationRetriever {
  return new DocumentationRetriever(storage, embeddings, options);
}