/**
 * Vector Embeddings System
 *
 * This module provides a lightweight vector embedding system for documentation
 * using TF-IDF (Term Frequency-Inverse Document Frequency) for semantic search.
 */
import { DocumentationEntry } from './storage.js';
/**
 * Vector embedding interface
 */
export interface VectorEmbedding {
    /** Document ID */
    documentId: string;
    /** Vector representation */
    vector: number[];
    /** Vocabulary used for this embedding */
    vocabulary: string[];
    /** Timestamp when created */
    createdAt: Date;
}
/**
 * Similarity result interface
 */
export interface SimilarityResult {
    /** Document ID */
    documentId: string;
    /** Similarity score (0-1) */
    score: number;
    /** Document entry */
    entry: DocumentationEntry;
}
/**
 * Embedding configuration interface
 */
export interface EmbeddingConfig {
    /** Maximum vocabulary size */
    maxVocabularySize: number;
    /** Minimum term frequency */
    minTermFrequency: number;
    /** Whether to include code snippets in embeddings */
    includeCodeSnippets: boolean;
    /** Whether to include tags in embeddings */
    includeTags: boolean;
    /** Weight for different content types */
    contentWeights: {
        taskDescription: number;
        explanation: number;
        codeSnippets: number;
        tags: number;
    };
}
/**
 * Vector Embeddings class
 */
export declare class VectorEmbeddings {
    private tfidf;
    private config;
    private embeddings;
    private vocabulary;
    private documentCount;
    /**
     * Create a new vector embeddings instance
     *
     * @param config - Embedding configuration
     */
    constructor(config?: Partial<EmbeddingConfig>);
    /**
     * Initialize the embeddings system
     */
    initialize(): void;
    /**
     * Add a document to the embedding system
     *
     * @param entry - Documentation entry to add
     * @returns Vector embedding for the document
     */
    addDocument(entry: DocumentationEntry): VectorEmbedding;
    /**
     * Update an existing document embedding
     *
     * @param entry - Updated documentation entry
     * @returns Updated vector embedding
     */
    updateDocument(entry: DocumentationEntry): VectorEmbedding;
    /**
     * Remove a document from the embedding system
     *
     * @param documentId - Document ID to remove
     * @returns True if removed, false if not found
     */
    removeDocument(documentId: string): boolean;
    /**
     * Find similar documents based on a query
     *
     * @param query - Search query
     * @param entries - Documentation entries to search through
     * @param limit - Maximum number of results
     * @returns Array of similarity results
     */
    findSimilarDocuments(query: string, entries: DocumentationEntry[], limit?: number): SimilarityResult[];
    /**
     * Get embedding for a specific document
     *
     * @param documentId - Document ID
     * @returns Vector embedding or null if not found
     */
    getEmbedding(documentId: string): VectorEmbedding | null;
    /**
     * Get all embeddings
     *
     * @returns Array of all vector embeddings
     */
    getAllEmbeddings(): VectorEmbedding[];
    /**
     * Get statistics about the embedding system
     *
     * @returns Statistics object
     */
    getStatistics(): {
        documentCount: number;
        vocabularySize: number;
        averageVectorLength: number;
        memoryUsage: number;
    };
    /**
     * Prepare document text for embedding
     *
     * @param entry - Documentation entry
     * @returns Prepared text
     */
    private prepareDocumentText;
    /**
     * Repeat text to apply weighting
     *
     * @param text - Text to repeat
     * @param weight - Weight factor
     * @returns Repeated text
     */
    private repeatText;
    /**
     * Create vector embedding for a document
     *
     * @param entry - Documentation entry
     * @param documentText - Prepared document text
     * @returns Vector representation
     */
    private createVector;
    /**
     * Create query vector
     *
     * @param query - Search query
     * @returns Query vector
     */
    private createQueryVector;
    /**
     * Extract terms from text
     *
     * @param text - Text to extract terms from
     * @returns Array of terms
     */
    private extractTerms;
    /**
     * Check if a term is a stop word
     *
     * @param term - Term to check
     * @returns True if stop word
     */
    private isStopWord;
    /**
     * Calculate cosine similarity between two vectors
     *
     * @param vectorA - First vector
     * @param vectorB - Second vector
     * @returns Cosine similarity (0-1)
     */
    private calculateCosineSimilarity;
    /**
     * Rebuild the TF-IDF index
     */
    private rebuildIndex;
    /**
     * Save embeddings to storage
     *
     * @param filePath - File path to save to
     */
    saveEmbeddings(filePath: string): Promise<void>;
    /**
     * Load embeddings from storage
     *
     * @param filePath - File path to load from
     */
    loadEmbeddings(filePath: string): Promise<void>;
}
/**
 * Create a default vector embeddings instance
 *
 * @param config - Optional embedding configuration
 * @returns Vector embeddings instance
 */
export declare function createVectorEmbeddings(config?: Partial<EmbeddingConfig>): VectorEmbeddings;
//# sourceMappingURL=embeddings.d.ts.map