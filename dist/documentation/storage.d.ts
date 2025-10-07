/**
 * Documentation Storage System
 *
 * This module provides a SQLite-based storage system for documentation entries,
 * including CRUD operations, indexing, search capabilities, and versioning.
 */
/**
 * Documentation entry interface
 */
export interface DocumentationEntry {
    /** Unique identifier for the entry */
    id: string;
    /** Task description */
    taskDescription: string;
    /** Code snippets related to the task */
    codeSnippets: CodeSnippet[];
    /** Explanations and context */
    explanation: string;
    /** Metadata about the entry */
    metadata: DocumentationMetadata;
    /** Version number */
    version: number;
    /** Timestamp when created */
    createdAt: Date;
    /** Timestamp when last updated */
    updatedAt: Date;
    /** Tags for categorization */
    tags: string[];
    /** Search index content */
    searchContent: string;
}
/**
 * Code snippet interface
 */
export interface CodeSnippet {
    /** Language of the code */
    language: string;
    /** Code content */
    code: string;
    /** File path if applicable */
    filePath?: string;
    /** Description of the snippet */
    description?: string;
}
/**
 * Documentation metadata interface
 */
export interface DocumentationMetadata {
    /** Project name */
    projectName?: string;
    /** Type of task */
    taskType: 'code' | 'files' | 'shell' | 'documentation' | 'context' | 'general';
    /** Tools used */
    toolsUsed: string[];
    /** Success status */
    success: boolean;
    /** Execution time in milliseconds */
    executionTime?: number;
    /** User message that triggered the task */
    userMessage?: string;
    /** AI response */
    aiResponse?: string;
    /** Working directory */
    workingDirectory?: string;
    /** Additional context */
    context?: Record<string, any>;
}
/**
 * Search query interface
 */
export interface SearchQuery {
    /** Search terms */
    query: string;
    /** Tags to filter by */
    tags?: string[];
    /** Task type to filter by */
    taskType?: DocumentationMetadata['taskType'];
    /** Date range filter */
    dateRange?: {
        from?: Date;
        to?: Date;
    };
    /** Maximum number of results */
    limit?: number;
    /** Offset for pagination */
    offset?: number;
}
/**
 * Search result interface
 */
export interface SearchResult {
    /** Documentation entry */
    entry: DocumentationEntry;
    /** Relevance score */
    score: number;
    /** Matched terms */
    matchedTerms: string[];
}
/**
 * Documentation Storage class
 */
export declare class DocumentationStorage {
    private db;
    private dbPath;
    private initialized;
    /**
     * Create a new documentation storage instance
     *
     * @param dbPath - Path to the SQLite database file
     */
    constructor(dbPath?: string);
    /**
     * Initialize the storage system
     */
    initialize(): Promise<void>;
    /**
     * Create the necessary database tables
     */
    private createTables;
    /**
     * Create a new documentation entry
     *
     * @param entry - Documentation entry to create
     * @returns The created entry with ID
     */
    createEntry(entry: Omit<DocumentationEntry, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<DocumentationEntry>;
    /**
     * Get a documentation entry by ID
     *
     * @param id - Entry ID
     * @returns The documentation entry or null if not found
     */
    getEntry(id: string): Promise<DocumentationEntry | null>;
    /**
     * Update an existing documentation entry
     *
     * @param id - Entry ID
     * @param updates - Fields to update
     * @returns The updated entry
     */
    updateEntry(id: string, updates: Partial<Omit<DocumentationEntry, 'id' | 'createdAt' | 'version'>>): Promise<DocumentationEntry>;
    /**
     * Delete a documentation entry
     *
     * @param id - Entry ID
     * @returns True if deleted, false if not found
     */
    deleteEntry(id: string): Promise<boolean>;
    /**
     * Search documentation entries
     *
     * @param query - Search query
     * @returns Array of search results
     */
    search(query: SearchQuery): Promise<SearchResult[]>;
    /**
     * Get all entries (with pagination)
     *
     * @param limit - Maximum number of entries
     * @param offset - Offset for pagination
     * @returns Array of documentation entries
     */
    getAllEntries(limit?: number, offset?: number): Promise<DocumentationEntry[]>;
    /**
     * Extract matched search terms from an entry.
     *
     * @param searchTerms - The search query string
     * @param entry - The documentation entry
     * @returns Array of matched terms
     */
    private extractMatchedTerms;
    /**
     * Get entries by tags
     *
     * @param tags - Tags to filter by
     * @param limit - Maximum number of entries
     * @param offset - Offset for pagination
     * @returns Array of documentation entries
     */
    getEntriesByTags(tags: string[], limit?: number, offset?: number): Promise<DocumentationEntry[]>;
    /**
     * Get storage statistics
     *
     * @returns Statistics about the storage
     */
    getStatistics(): Promise<{
        totalEntries: number;
        totalSnippets: number;
        entriesByTaskType: Record<string, number>;
        entriesByProject: Record<string, number>;
        averageSnippetsPerEntry: number;
    }>;
    /**
     * Close the database connection
     */
    close(): Promise<void>;
}
/**
 * Create a new documentation storage instance
 *
 * @param dbPath - Path to the SQLite database file
 * @returns A new DocumentationStorage instance
 */
export declare function createDocumentationStorage(dbPath?: string): DocumentationStorage;
//# sourceMappingURL=storage.d.ts.map