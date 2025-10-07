/**
 * Documentation Manager
 *
 * This module provides the main manager class that orchestrates the documentation system,
 * integrating with the AI manager to automatically document completed tasks and providing
 * search and retrieval functionality.
 */
import { DocumentationStorage } from './storage.js';
import { VectorEmbeddings } from './embeddings.js';
import { DocumentationGenerator } from './generator.js';
import { DocumentationRetriever } from './retriever.js';
/**
 * Default documentation manager configuration
 */
const DEFAULT_CONFIG = {
    autoDocument: true,
    autoUpdateEmbeddings: true,
    retrievalOptions: {
        maxResults: 10,
        useSemanticSearch: true,
        useKeywordSearch: true
    },
    generationOptions: {
        includeCodeSnippets: true,
        includeExplanations: true,
        autoGenerateTags: true
    },
    embeddingOptions: {
        maxVocabularySize: 10000,
        minTermFrequency: 1,
        includeCodeSnippets: true,
        includeTags: true
    }
};
/**
 * Documentation Manager class
 */
export class DocumentationManager {
    storage;
    embeddings;
    generator;
    retriever;
    config;
    initialized = false;
    /**
     * Create a new documentation manager instance
     *
     * @param config - Configuration options
     */
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        // Initialize components
        this.storage = new DocumentationStorage(this.config.databasePath);
        this.embeddings = new VectorEmbeddings(this.config.embeddingOptions);
        this.generator = new DocumentationGenerator(this.config.generationOptions);
        this.retriever = new DocumentationRetriever(this.storage, this.embeddings, this.config.retrievalOptions);
    }
    /**
     * Initialize the documentation manager
     */
    async initialize() {
        if (this.initialized)
            return;
        try {
            // Initialize storage
            await this.storage.initialize();
            // Initialize embeddings
            this.embeddings.initialize();
            // Load existing embeddings if available
            await this.loadExistingEmbeddings();
            this.initialized = true;
        }
        catch (error) {
            throw new Error(`Failed to initialize documentation manager: ${error}`);
        }
    }
    /**
     * Document a completed task
     *
     * @param context - Task completion context
     * @returns Created documentation entry ID
     */
    async documentTask(context) {
        if (!this.initialized) {
            await this.initialize();
        }
        try {
            // Generate documentation
            const documentation = this.generator.generateDocumentation(context);
            // Create entry in storage
            const entry = await this.storage.createEntry(documentation);
            // Update embeddings if enabled
            if (this.config.autoUpdateEmbeddings) {
                this.embeddings.addDocument(entry);
            }
            return entry.id;
        }
        catch (error) {
            throw new Error(`Failed to document task: ${error}`);
        }
    }
    /**
     * Search documentation
     *
     * @param query - Search query
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    async searchDocumentation(query, options) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.retriever.retrieveDocumentation(query, options);
    }
    /**
     * Get documentation by tags
     *
     * @param tags - Tags to search for
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    async getDocumentationByTags(tags, options) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.retriever.retrieveByTags(tags, options);
    }
    /**
     * Get recent documentation
     *
     * @param limit - Maximum number of results
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    async getRecentDocumentation(limit = 10, options) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.retriever.retrieveRecent(limit, options);
    }
    /**
     * Get related documentation
     *
     * @param entryId - Reference entry ID
     * @param options - Search options
     * @returns Array of formatted documentation results
     */
    async getRelatedDocumentation(entryId, options) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.retriever.retrieveRelated(entryId, options);
    }
    /**
     * Get a specific documentation entry
     *
     * @param id - Entry ID
     * @returns Documentation entry or null if not found
     */
    async getDocumentationEntry(id) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.storage.getEntry(id);
    }
    /**
     * Update a documentation entry
     *
     * @param id - Entry ID
     * @param updates - Fields to update
     * @returns Updated documentation entry
     */
    async updateDocumentationEntry(id, updates) {
        if (!this.initialized) {
            await this.initialize();
        }
        const updatedEntry = await this.storage.updateEntry(id, updates);
        // Update embeddings if enabled
        if (this.config.autoUpdateEmbeddings) {
            this.embeddings.updateDocument(updatedEntry);
        }
        return updatedEntry;
    }
    /**
     * Delete a documentation entry
     *
     * @param id - Entry ID
     * @returns True if deleted, false if not found
     */
    async deleteDocumentationEntry(id) {
        if (!this.initialized) {
            await this.initialize();
        }
        const deleted = await this.storage.deleteEntry(id);
        // Remove from embeddings if enabled
        if (deleted && this.config.autoUpdateEmbeddings) {
            this.embeddings.removeDocument(id);
        }
        return deleted;
    }
    /**
     * Get search suggestions
     *
     * @param partialQuery - Partial search query
     * @param limit - Maximum number of suggestions
     * @returns Array of search suggestions
     */
    async getSearchSuggestions(partialQuery, limit = 5) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.retriever.getSearchSuggestions(partialQuery, limit);
    }
    /**
     * Get popular tags
     *
     * @param limit - Maximum number of tags
     * @returns Array of popular tags with counts
     */
    async getPopularTags(limit = 20) {
        if (!this.initialized) {
            await this.initialize();
        }
        return await this.retriever.getPopularTags(limit);
    }
    /**
     * Get documentation statistics
     *
     * @returns Documentation statistics
     */
    async getStatistics() {
        if (!this.initialized) {
            await this.initialize();
        }
        const storageStats = await this.storage.getStatistics();
        const embeddingStats = this.embeddings.getStatistics();
        const totalTasks = storageStats.totalEntries;
        // Compute successfulTasks by counting entries with metadata.success === true
        const allEntries = await this.storage.getAllEntries(1000, 0);
        const successfulTasks = allEntries.filter(e => e.metadata && e.metadata.success === true).length;
        const successRate = totalTasks > 0 ? (successfulTasks / totalTasks) * 100 : 0;
        return {
            totalTasks,
            tasksByType: storageStats.entriesByTaskType,
            successRate,
            averageExecutionTime: 0, // Would need to track this over time
            popularTags: await this.getPopularTags(10),
            recentActivity: [], // Would need to implement activity tracking
            embeddingStats: {
                documentCount: embeddingStats.documentCount,
                vocabularySize: embeddingStats.vocabularySize,
                averageVectorLength: embeddingStats.averageVectorLength,
                memoryUsage: embeddingStats.memoryUsage
            }
        };
    }
    /**
     * Rebuild all embeddings
     */
    async rebuildEmbeddings() {
        if (!this.initialized) {
            await this.initialize();
        }
        // Reset embeddings
        this.embeddings.initialize();
        // Get all entries
        const entries = await this.storage.getAllEntries(1000, 0);
        // Re-add all entries to embeddings
        for (const entry of entries) {
            this.embeddings.addDocument(entry);
        }
    }
    /**
     * Export documentation
     *
     * @param format - Export format ('json' | 'markdown')
     * @param query - Optional query to filter results
     * @returns Exported data as string
     */
    async exportDocumentation(format = 'json', query) {
        if (!this.initialized) {
            await this.initialize();
        }
        let entries;
        if (query) {
            const results = await this.searchDocumentation(query);
            const entryPromises = results.map(result => this.storage.getEntry(result.id));
            const entryResults = await Promise.all(entryPromises);
            entries = entryResults.filter((entry) => entry !== null);
        }
        else {
            entries = await this.storage.getAllEntries(1000, 0);
        }
        if (format === 'json') {
            return JSON.stringify(entries, null, 2);
        }
        else if (format === 'markdown') {
            return this.convertToMarkdown(entries);
        }
        else {
            throw new Error(`Unsupported export format: ${format}`);
        }
    }
    /**
     * Import documentation from JSON
     *
     * @param jsonData - JSON data to import
     * @returns Number of entries imported
     */
    async importDocumentation(jsonData) {
        if (!this.initialized) {
            await this.initialize();
        }
        try {
            const entries = JSON.parse(jsonData);
            let importedCount = 0;
            for (const entry of entries) {
                try {
                    // Create entry in storage
                    const createdEntry = await this.storage.createEntry(entry);
                    // Add to embeddings
                    if (this.config.autoUpdateEmbeddings) {
                        this.embeddings.addDocument(createdEntry);
                    }
                    importedCount++;
                }
                catch (error) {
                    // Skip invalid entries but continue with others
                    console.warn(`Failed to import entry: ${error}`);
                }
            }
            return importedCount;
        }
        catch (error) {
            throw new Error(`Failed to import documentation: ${error}`);
        }
    }
    /**
     * Close the documentation manager
     */
    async close() {
        if (this.initialized) {
            // Save embeddings
            await this.saveEmbeddings();
            // Close storage
            await this.storage.close();
            this.initialized = false;
        }
    }
    /**
     * Load existing embeddings
     */
    async loadExistingEmbeddings() {
        try {
            // Get all entries and add them to embeddings
            const entries = await this.storage.getAllEntries(1000, 0);
            for (const entry of entries) {
                this.embeddings.addDocument(entry);
            }
        }
        catch (error) {
            // If loading fails, start with empty embeddings
            console.warn(`Failed to load existing embeddings: ${error}`);
        }
    }
    /**
     * Save embeddings
     */
    async saveEmbeddings() {
        try {
            // In a real implementation, you might want to save embeddings to a file
            // For now, we'll just skip this as the embeddings are rebuilt on startup
        }
        catch (error) {
            console.warn(`Failed to save embeddings: ${error}`);
        }
    }
    /**
     * Convert documentation entries to markdown format
     *
     * @param entries - Documentation entries
     * @returns Markdown string
     */
    convertToMarkdown(entries) {
        const markdownLines = [];
        for (const entry of entries) {
            markdownLines.push(`# ${entry.taskDescription}`);
            markdownLines.push('');
            if (entry.explanation) {
                markdownLines.push('## Explanation');
                markdownLines.push(entry.explanation);
                markdownLines.push('');
            }
            if (entry.codeSnippets.length > 0) {
                markdownLines.push('## Code Snippets');
                for (const snippet of entry.codeSnippets) {
                    if (snippet.description) {
                        markdownLines.push(`**${snippet.description}**`);
                    }
                    markdownLines.push(`\`\`\`${snippet.language}`);
                    markdownLines.push(snippet.code);
                    markdownLines.push('```');
                    markdownLines.push('');
                }
            }
            if (entry.tags.length > 0) {
                markdownLines.push('## Tags');
                markdownLines.push(entry.tags.map(tag => `\`${tag}\``).join(' '));
                markdownLines.push('');
            }
            markdownLines.push('## Metadata');
            markdownLines.push(`- **Task Type:** ${entry.metadata.taskType}`);
            markdownLines.push(`- **Success:** ${entry.metadata.success ? 'Yes' : 'No'}`);
            markdownLines.push(`- **Created:** ${entry.createdAt.toISOString()}`);
            markdownLines.push(`- **Tools Used:** ${entry.metadata.toolsUsed.join(', ')}`);
            if (entry.metadata.projectName) {
                markdownLines.push(`- **Project:** ${entry.metadata.projectName}`);
            }
            markdownLines.push('---');
            markdownLines.push('');
        }
        return markdownLines.join('\n');
    }
}
/**
 * Create a default documentation manager instance
 *
 * @param config - Optional configuration options
 * @returns Documentation manager instance
 */
export function createDocumentationManager(config) {
    return new DocumentationManager(config);
}
//# sourceMappingURL=manager.js.map