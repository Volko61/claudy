/**
 * Vector Embeddings System
 * 
 * This module provides a lightweight vector embedding system for documentation
 * using TF-IDF (Term Frequency-Inverse Document Frequency) for semantic search.
 */

import natural from 'natural';
import { DocumentationEntry } from './storage.js';

// Extract TfIdf from natural module
const { TfIdf } = natural;

// Type for TfIdf instance
type TfIdfInstance = InstanceType<typeof natural.TfIdf>;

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
 * Default embedding configuration
 */
const DEFAULT_CONFIG: EmbeddingConfig = {
  maxVocabularySize: 10000,
  minTermFrequency: 1,
  includeCodeSnippets: true,
  includeTags: true,
  contentWeights: {
    taskDescription: 1.0,
    explanation: 1.0,
    codeSnippets: 0.5,
    tags: 1.5
  }
};

/**
 * Vector Embeddings class
 */
export class VectorEmbeddings {
  private tfidf: TfIdfInstance;
  private config: EmbeddingConfig;
  private embeddings: Map<string, VectorEmbedding>;
  private vocabulary: Set<string>;
  private documentCount: number;

  /**
   * Create a new vector embeddings instance
   * 
   * @param config - Embedding configuration
   */
  constructor(config: Partial<EmbeddingConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.tfidf = new TfIdf();
    this.embeddings = new Map();
    this.vocabulary = new Set();
    this.documentCount = 0;
  }

  /**
   * Initialize the embeddings system
   */
  initialize(): void {
    this.tfidf = new TfIdf();
    this.embeddings.clear();
    this.vocabulary.clear();
    this.documentCount = 0;
  }

  /**
   * Add a document to the embedding system
   * 
   * @param entry - Documentation entry to add
   * @returns Vector embedding for the document
   */
  addDocument(entry: DocumentationEntry): VectorEmbedding {
    // Prepare document text
    const documentText = this.prepareDocumentText(entry);
    
    // Add to TF-IDF
    this.tfidf.addDocument(documentText);
    
    // Create vector embedding
    const vector = this.createVector(entry, documentText);
    
    // Store embedding
    const embedding: VectorEmbedding = {
      documentId: entry.id,
      vector,
      vocabulary: Array.from(this.vocabulary),
      createdAt: new Date()
    };
    
    this.embeddings.set(entry.id, embedding);
    this.documentCount++;
    
    return embedding;
  }

  /**
   * Update an existing document embedding
   * 
   * @param entry - Updated documentation entry
   * @returns Updated vector embedding
   */
  updateDocument(entry: DocumentationEntry): VectorEmbedding {
    // Remove existing embedding if it exists
    if (this.embeddings.has(entry.id)) {
      this.removeDocument(entry.id);
    }
    
    // Add updated document
    return this.addDocument(entry);
  }

  /**
   * Remove a document from the embedding system
   * 
   * @param documentId - Document ID to remove
   * @returns True if removed, false if not found
   */
  removeDocument(documentId: string): boolean {
    if (!this.embeddings.has(documentId)) {
      return false;
    }
    
    this.embeddings.delete(documentId);
    this.documentCount--;
    
    // Rebuild TF-IDF index (simplified approach)
    this.rebuildIndex();
    
    return true;
  }

  /**
   * Find similar documents based on a query
   * 
   * @param query - Search query
   * @param entries - Documentation entries to search through
   * @param limit - Maximum number of results
   * @returns Array of similarity results
   */
  findSimilarDocuments(
    query: string,
    entries: DocumentationEntry[],
    limit: number = 10
  ): SimilarityResult[] {
    if (this.documentCount === 0) {
      return [];
    }
    
    // Create query vector
    const queryVector = this.createQueryVector(query);
    
    // Calculate similarities
    const similarities: SimilarityResult[] = [];
    
    for (const entry of entries) {
      const embedding = this.embeddings.get(entry.id);
      if (!embedding) continue;
      
      const similarity = this.calculateCosineSimilarity(queryVector, embedding.vector);
      
      similarities.push({
        documentId: entry.id,
        score: similarity,
        entry
      });
    }
    
    // Sort by similarity score (descending) and limit results
    return similarities
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .filter(result => result.score > 0); // Only return results with some similarity
  }

  /**
   * Get embedding for a specific document
   * 
   * @param documentId - Document ID
   * @returns Vector embedding or null if not found
   */
  getEmbedding(documentId: string): VectorEmbedding | null {
    return this.embeddings.get(documentId) || null;
  }

  /**
   * Get all embeddings
   * 
   * @returns Array of all vector embeddings
   */
  getAllEmbeddings(): VectorEmbedding[] {
    return Array.from(this.embeddings.values());
  }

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
  } {
    const vectors = Array.from(this.embeddings.values());
    const averageVectorLength = vectors.length > 0
      ? vectors.reduce((sum, emb) => sum + emb.vector.length, 0) / vectors.length
      : 0;
    
    // Rough memory usage estimation
    const memoryUsage = vectors.reduce((sum, emb) => {
      return sum + (emb.vector.length * 8) + (emb.vocabulary.length * 20); // 8 bytes per number, 20 per string
    }, 0);
    
    return {
      documentCount: this.documentCount,
      vocabularySize: this.vocabulary.size,
      averageVectorLength,
      memoryUsage
    };
  }

  /**
   * Prepare document text for embedding
   * 
   * @param entry - Documentation entry
   * @returns Prepared text
   */
  private prepareDocumentText(entry: DocumentationEntry): string {
    const textParts: string[] = [];
    
    // Add task description with weight
    if (entry.taskDescription) {
      textParts.push(this.repeatText(entry.taskDescription, this.config.contentWeights.taskDescription));
    }
    
    // Add explanation with weight
    if (entry.explanation) {
      textParts.push(this.repeatText(entry.explanation, this.config.contentWeights.explanation));
    }
    
    // Add code snippets if enabled
    if (this.config.includeCodeSnippets && entry.codeSnippets.length > 0) {
      const codeText = entry.codeSnippets
        .map(snippet => `${snippet.language}: ${snippet.code}`)
        .join(' ');
      textParts.push(this.repeatText(codeText, this.config.contentWeights.codeSnippets));
    }
    
    // Add tags if enabled
    if (this.config.includeTags && entry.tags.length > 0) {
      const tagText = entry.tags.join(' ');
      textParts.push(this.repeatText(tagText, this.config.contentWeights.tags));
    }
    
    return textParts.join(' ');
  }

  /**
   * Repeat text to apply weighting
   * 
   * @param text - Text to repeat
   * @param weight - Weight factor
   * @returns Repeated text
   */
  private repeatText(text: string, weight: number): string {
    const times = Math.max(1, Math.floor(weight));
    return Array(times).fill(text).join(' ');
  }

  /**
   * Create vector embedding for a document
   * 
   * @param entry - Documentation entry
   * @param documentText - Prepared document text
   * @returns Vector representation
   */
  private createVector(entry: DocumentationEntry, documentText: string): number[] {
    // Get TF-IDF scores for the document
    const documentIndex = this.documentCount;
    const vector: number[] = [];
    
    // Extract terms and their TF-IDF scores
    const terms = this.extractTerms(documentText);
    
    for (const term of terms) {
      const tfidfScore = this.tfidf.tfidf(term, documentIndex);
      vector.push(tfidfScore);
      
      // Add to vocabulary
      this.vocabulary.add(term);
    }
    
    return vector;
  }

  /**
   * Create query vector
   * 
   * @param query - Search query
   * @returns Query vector
   */
  private createQueryVector(query: string): number[] {
    const terms = this.extractTerms(query);
    const vector: number[] = [];
    
    // For simplicity, use term frequency as query vector
    const termFrequencies: Map<string, number> = new Map();
    
    for (const term of terms) {
      termFrequencies.set(term, (termFrequencies.get(term) || 0) + 1);
    }
    
    // Convert to array aligned with vocabulary
    for (const term of this.vocabulary) {
      vector.push(termFrequencies.get(term) || 0);
    }
    
    return vector;
  }

  /**
   * Extract terms from text
   * 
   * @param text - Text to extract terms from
   * @returns Array of terms
   */
  private extractTerms(text: string): string[] {
    // Simple tokenization - split on whitespace and punctuation
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(term => term.length > 2) // Filter out very short terms
      .filter(term => !this.isStopWord(term)); // Filter stop words
  }

  /**
   * Check if a term is a stop word
   * 
   * @param term - Term to check
   * @returns True if stop word
   */
  private isStopWord(term: string): boolean {
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
      'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
      'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that',
      'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they'
    ]);
    
    return stopWords.has(term);
  }

  /**
   * Calculate cosine similarity between two vectors
   * 
   * @param vectorA - First vector
   * @param vectorB - Second vector
   * @returns Cosine similarity (0-1)
   */
  private calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length === 0 || vectorB.length === 0) {
      return 0;
    }
    
    // Ensure vectors are the same length
    const maxLength = Math.max(vectorA.length, vectorB.length);
    const a = vectorA.concat(Array(maxLength - vectorA.length).fill(0));
    const b = vectorB.concat(Array(maxLength - vectorB.length).fill(0));
    
    // Calculate dot product
    let dotProduct = 0;
    for (let i = 0; i < maxLength; i++) {
      dotProduct += a[i] * b[i];
    }
    
    // Calculate magnitudes
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }

  /**
   * Rebuild the TF-IDF index
   */
  private rebuildIndex(): void {
    // This is a simplified approach - in a production system,
    // you might want to implement incremental updates
    this.tfidf = new TfIdf();
    this.vocabulary.clear();
    
    // Note: In a real implementation, you'd need to re-add all documents
    // For now, we'll just reset and let new documents rebuild the index
  }

  /**
   * Save embeddings to storage
   * 
   * @param filePath - File path to save to
   */
  async saveEmbeddings(filePath: string): Promise<void> {
    const data = {
      config: this.config,
      embeddings: Array.from(this.embeddings.entries()),
      vocabulary: Array.from(this.vocabulary),
      documentCount: this.documentCount
    };
    
    await import('fs-extra').then(fs => {
      return fs.writeJson(filePath, data, { spaces: 2 });
    });
  }

  /**
   * Load embeddings from storage
   * 
   * @param filePath - File path to load from
   */
  async loadEmbeddings(filePath: string): Promise<void> {
    try {
      const data = await import('fs-extra').then(fs => {
        return fs.readJson(filePath);
      });
      
      this.config = data.config || DEFAULT_CONFIG;
      this.embeddings = new Map(data.embeddings || []);
      this.vocabulary = new Set(data.vocabulary || []);
      this.documentCount = data.documentCount || 0;
      
      // Rebuild TF-IDF index
      this.rebuildIndex();
    } catch (error) {
      throw new Error(`Failed to load embeddings: ${error}`);
    }
  }
}

/**
 * Create a default vector embeddings instance
 * 
 * @param config - Optional embedding configuration
 * @returns Vector embeddings instance
 */
export function createVectorEmbeddings(config?: Partial<EmbeddingConfig>): VectorEmbeddings {
  return new VectorEmbeddings(config);
}