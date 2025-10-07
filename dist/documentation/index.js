/**
 * Documentation System Index
 *
 * This module exports all the components of the documentation system
 * for easy integration with the rest of the application.
 */
// Main manager
export { DocumentationManager, createDocumentationManager } from './manager.js';
// Storage system
export { DocumentationStorage } from './storage.js';
// Vector embeddings
export { VectorEmbeddings, createVectorEmbeddings } from './embeddings.js';
// Documentation generator
export { DocumentationGenerator, createDocumentationGenerator } from './generator.js';
// Documentation retriever
export { DocumentationRetriever, createDocumentationRetriever } from './retriever.js';
// Default export for convenience
export { createDocumentationManager as default } from './manager.js';
//# sourceMappingURL=index.js.map