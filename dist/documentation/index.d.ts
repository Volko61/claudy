/**
 * Documentation System Index
 *
 * This module exports all the components of the documentation system
 * for easy integration with the rest of the application.
 */
export { DocumentationManager, createDocumentationManager, type DocumentationManagerConfig, type DocumentationStatistics } from './manager.js';
export { DocumentationStorage, type DocumentationEntry, type CodeSnippet, type DocumentationMetadata, type SearchQuery, type SearchResult } from './storage.js';
export { VectorEmbeddings, createVectorEmbeddings, type VectorEmbedding, type SimilarityResult, type EmbeddingConfig } from './embeddings.js';
export { DocumentationGenerator, createDocumentationGenerator, type TaskCompletionContext, type DocumentationGenerationOptions } from './generator.js';
export { DocumentationRetriever, createDocumentationRetriever, type FormattedDocumentationResult, type RetrievalOptions, type CombinedSearchResult } from './retriever.js';
export { createDocumentationManager as default } from './manager.js';
//# sourceMappingURL=index.d.ts.map