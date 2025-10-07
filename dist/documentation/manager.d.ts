/**
 * Documentation Manager
 *
 * This module provides the main manager class that orchestrates the documentation system,
 * integrating with the AI manager to automatically document completed tasks and providing
 * search and retrieval functionality.
 */
import { DocumentationEntry } from './storage.js';
import { TaskCompletionContext } from './generator.js';
import { FormattedDocumentationResult, RetrievalOptions } from './retriever.js';
/**
 * Documentation manager configuration interface
 */
export interface DocumentationManagerConfig {
    /** Database path for storage */
    databasePath?: string;
    /** Whether to automatically document completed tasks */
    autoDocument: boolean;
    /** Whether to automatically update embeddings */
    autoUpdateEmbeddings: boolean;
    /** Retrieval options */
    retrievalOptions: Partial<RetrievalOptions>;
    /** Generation options */
    generationOptions: {
        includeCodeSnippets: boolean;
        includeExplanations: boolean;
        autoGenerateTags: boolean;
        customTags?: string[];
    };
    /** Embedding options */
    embeddingOptions: {
        maxVocabularySize: number;
        minTermFrequency: number;
        includeCodeSnippets: boolean;
        includeTags: boolean;
    };
}
/**
 * Documentation statistics interface
 */
export interface DocumentationStatistics {
    /** Total number of documented tasks */
    totalTasks: number;
    /** Tasks by type */
    tasksByType: Record<string, number>;
    /** Success rate */
    successRate: number;
    /** Average execution time */
    averageExecutionTime: number;
    /** Most common tags */
    popularTags: Array<{
        tag: string;
        count: number;
    }>;
    /** Recent activity */
    recentActivity: Array<{
        date: string;
        count: number;
    }>;
    /** Embedding statistics */
    embeddingStats: {
        documentCount: number;
        vocabularySize: number;
        averageVectorLength: number;
        memoryUsage: number;
    };
}
/**
 * Documentation Manager class
 */
export declare class DocumentationManager {
    private storage;
    private embeddings;
    private generator;
    private retriever;
    private config;
    private initialized;
    /**
     * Create a new documentation manager instance
     *
     * @param config - Configuration options
     */
    constructor(config?: Partial<DocumentationManagerConfig>);
    /**
     * Initialize the documentation manager
     */
    initialize(): Promise<void>;
    /**
     * Document a completed task
     *
     * @param context - Task completion context
     * @returns Created documentation entry ID
     */
    documentTask(context: TaskCompletionContext): Promise<string>;
    /**
     * Search documentation
     *
     * @param query - Search query
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    searchDocumentation(query: string, options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Get documentation by tags
     *
     * @param tags - Tags to search for
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    getDocumentationByTags(tags: string[], options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Get recent documentation
     *
     * @param limit - Maximum number of results
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    getRecentDocumentation(limit?: number, options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Get related documentation
     *
     * @param entryId - Reference entry ID
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    getRelatedDocumentation(entryId: string, options?: Partial<RetrievalOptions>): Promise<FormattedDocumentationResult[]>;
    /**
     * Get a specific documentation entry
     *
     * @param id - Entry ID
     * @returns Documentation entry or null if not found
     */
    getDocumentationEntry(id: string): Promise<DocumentationEntry | null>;
    /**
     * Update a documentation entry
     *
     * @param id - Entry ID
     * @param updates - Fields to update
     * @returns Updated documentation entry
     */
    updateDocumentationEntry(id: string, updates: Partial<DocumentationEntry>): Promise<DocumentationEntry>;
    /**
     * Delete a documentation entry
     *
     * @param id - Entry ID
     * @returns True if deleted, false if not found
     */
    deleteDocumentationEntry(id: string): Promise<boolean>;
    /**
     * Get search suggestions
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
     * Get documentation statistics
     *
     * @returns Documentation statistics
     */
    getStatistics(): Promise<DocumentationStatistics>;
    /**
     * Rebuild all embeddings
     */
    rebuildEmbeddings(): Promise<void>;
    /**
     * Export documentation
     *
     * @param format - Export format ('json' | 'markdown')
     * @param query - Optional query to filter results
     * @returns Exported data as string
     */
    exportDocumentation(format?: 'json' | 'markdown', query?: string): Promise<string>;
    /**
     * Import documentation from JSON
     *
     * @param jsonData - JSON data to import
     * @returns Number of entries imported
     */
    importDocumentation(jsonData: string): Promise<number>;
    /**
     * Close the documentation manager
     */
    close(): Promise<void>;
    /**
     * Load existing embeddings
     */
    private loadExistingEmbeddings;
    /**
     * Save embeddings
     */
    private saveEmbeddings;
    /**
     * Convert documentation entries to markdown format
     *
     * @param entries - Documentation entries
     * @returns Markdown string
     */
    private convertToMarkdown;
}
/**
 * Create a default documentation manager instance
 *
 * @param config - Optional configuration options
 * @returns Documentation manager instance
 */
export declare function createDocumentationManager(config?: Partial<DocumentationManagerConfig>): DocumentationManager;
//# sourceMappingURL=manager.d.ts.map