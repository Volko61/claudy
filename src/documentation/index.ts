/**
 * Documentation System Index
 * 
 * This module exports all the components of the documentation system
 * for easy integration with the rest of the application.
 */

// Main manager
export {
  DocumentationManager,
  createDocumentationManager,
  type DocumentationManagerConfig,
  type DocumentationStatistics
} from './manager.js';

// Storage system
export {
  DocumentationStorage,
  type DocumentationEntry,
  type CodeSnippet,
  type DocumentationMetadata,
  type SearchQuery,
  type SearchResult
} from './storage.js';

// Vector embeddings
export {
  VectorEmbeddings,
  createVectorEmbeddings,
  type VectorEmbedding,
  type SimilarityResult,
  type EmbeddingConfig
} from './embeddings.js';

// Documentation generator
export {
  DocumentationGenerator,
  createDocumentationGenerator,
  type TaskCompletionContext,
  type DocumentationGenerationOptions
} from './generator.js';

// Documentation retriever
export {
  DocumentationRetriever,
  createDocumentationRetriever,
  type FormattedDocumentationResult,
  type RetrievalOptions,
  type CombinedSearchResult
} from './retriever.js';

// Default export for convenience
export { createDocumentationManager as default } from './manager.js';