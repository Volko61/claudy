/**
 * Documentation Retriever
 *
 * This module provides a system to retrieve relevant documentation based on queries,
 * implementing both keyword and semantic search with result ranking and formatting.
 */
import { DocumentationStorage, DocumentationEntry } from './storage.js';
import { VectorEmbeddings } from './embeddings.js';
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
    mostCommonTags: Array<{
        tag: string;
        count: number;
    }>;
    recentActivity: Array<{
        date: string;
        count: number;
    }>;
}
export interface AdditionalFormatEntryData {
    relevanceScore?: number;
    matchedTerms?: string[];
}
/**
 * Documentation Retriever class
 */
export declare class DocumentationRetriever {
    private storage;
    private embeddings;
    private options;
    /**
     * Create a new documentation retriever instance
     *
     * @param storage - Documentation storage instance
     * @param embeddings - Vector embeddings instance
     * @param options - Retrieval options
     */
    constructor(storage: DocumentationStorage, embeddings: VectorEmbeddings, options?: Partial<RetrievalOptions>);
    /**
     * Retrieve relevant documentation for a query
     *
     * @param query - Search query
     * @param options - Override options for this search
     * @returns Array of formatted documentation results
     */
    retrieveDocumentation(query: string, options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Retrieve documentation by tags
     *
     * @param tags - Tags to search for
     * @param options - Retrieval options
     * @returns Array of formatted documentation results
     */
    retrieveByTags(tags: string[], options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Retrieve recent documentation
     *
     * @param limit - Maximum number of results
     * @param options - Retrieval options
     * @returns Array of formatted documentation results
     */
    retrieveRecent(limit?: number, options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Get related documentation for a given entry
     *
     * @param entryId - ID of the reference entry
     * @param options - Retrieval options
     * @returns Array of formatted documentation results
     */
    retrieveRelated(entryId: string, options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Perform keyword search
     *
     * @param query - Search query
     * @returns Array of search results
     */
    private performKeywordSearch;
    /**
     * Perform semantic search
     *
     * @param query - Search query
     * @returns Array of similarity results
     */
    private performSemanticSearch;
    /**
     * Combine keyword and semantic search results
     *
     * @param keywordResults - Results from keyword search
     * @param semanticResults - Results from semantic search
     * @param options - Retrieval options
     * @returns Array of combined search results
     */
    private combineSearchResults;
    /**
     * Format a combined search result
     *
     * @param result - Combined search result
     * @param options - Retrieval options
     * @returns Formatted documentation result
     */
    private formatResult;
    /**
     * Format a documentation entry
     *
     * @param entry - Documentation entry
     * @param options - Retrieval options
     * @param additionalData - Additional data to include
     * @returns Formatted documentation result
     */
    private formatEntry;
    /**
     * Truncate text to maximum length
     *
     * @param text - Text to truncate
     * @param maxLength - Maximum length
     * @returns Truncated text
     */
    private truncateText;
    /**
     * Summarize text
     *
     * @param text - Text to summarize
     * @param maxLength - Maximum length
     * @returns Summarized text
     */
    private summarizeText;
    /**
     * Get search suggestions based on partial query
     *
     * @param partialQuery - Partial search query
     * @param limit - Maximum number of suggestions
     * @returns Array of search suggestions
     */
    getSearchSuggestions(partialQuery: string, limit?: number): Promise<string[]>;
    /**
     * Get popular tags
     *
     * @param limit - Maximum number of tags
     * @returns Array of popular tags with counts
     */
    getPopularTags(limit?: number): Promise<Array<{
        tag: string;
        count: number;
    }>>;
    /**
     * Get retrieval statistics
     *
     * @returns Retrieval statistics
     */
    getRetrievalStatistics(): Promise<RetrievalStatistics>;
}
/**
 * Create a default documentation retriever instance
 *
 * @param storage - Documentation storage instance
 * @param embeddings - Vector embeddings instance
 * @param options - Optional retrieval options
 * @returns Documentation retriever instance
 */
export declare function createDocumentationRetriever(storage: DocumentationStorage, embeddings: VectorEmbeddings, options?: Partial<RetrievalOptions>): DocumentationRetriever;
//# sourceMappingURL=retriever.d.ts.map