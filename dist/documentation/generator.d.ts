/**
 * Documentation Generator
 *
 * This module provides functions to automatically generate documentation
 * when tasks are completed, extracting relevant information from AI responses
 * and tool executions.
 */
import { ToolExecutionResult } from '../ai/toolIntegration.js';
import { DocumentationEntry } from './storage.js';
/**
 * Task completion context interface
 */
export interface TaskCompletionContext {
    /** User message that triggered the task */
    userMessage: string;
    /** AI response */
    aiResponse: string;
    /** Tool execution results */
    toolResults: ToolExecutionResult[];
    /** Whether the task was successful */
    success: boolean;
    /** Task execution time in milliseconds */
    executionTime?: number;
    /** Working directory */
    workingDirectory?: string;
    /** Project information */
    projectInfo?: {
        name?: string;
        type?: string;
        technology?: string[];
    };
}
/**
 * Documentation generation options interface
 */
export interface DocumentationGenerationOptions {
    /** Whether to include code snippets */
    includeCodeSnippets: boolean;
    /** Whether to extract and include explanations */
    includeExplanations: boolean;
    /** Whether to auto-generate tags */
    autoGenerateTags: boolean;
    /** Custom tags to include */
    customTags?: string[];
    /** Whether to include tool execution details */
    includeToolDetails: boolean;
    /** Maximum code snippet length */
    maxSnippetLength: number;
}
/**
 * Documentation Generator class
 */
export declare class DocumentationGenerator {
    private options;
    /**
     * Create a new documentation generator instance
     *
     * @param options - Generation options
     */
    constructor(options?: Partial<DocumentationGenerationOptions>);
    /**
     * Generate documentation from task completion context
     *
     * @param context - Task completion context
     * @returns Generated documentation entry
     */
    generateDocumentation(context: TaskCompletionContext): Omit<DocumentationEntry, 'id' | 'createdAt' | 'updatedAt' | 'version'>;
    /**
     * Extract task description from context
     *
     * @param context - Task completion context
     * @returns Task description
     */
    private extractTaskDescription;
    /**
     * Extract code snippets from tool results
     *
     * @param context - Task completion context
     * @returns Array of code snippets
     */
    private extractCodeSnippets;
    /**
     * Extract code snippet from write tool result
     *
     * @param toolResult - Tool execution result
     * @returns Code snippet or null
     */
    private extractWriteSnippet;
    /**
     * Extract code snippet from read tool result
     *
     * @param toolResult - Tool execution result
     * @returns Code snippet or null
     */
    private extractReadSnippet;
    /**
     * Extract code snippet from shell tool result
     *
     * @param toolResult - Tool execution result
     * @returns Code snippet or null
     */
    private extractShellSnippet;
    /**
     * Detect programming language from file path
     *
     * @param filePath - File path
     * @returns Language string
     */
    private detectLanguage;
    /**
     * Generate explanation from context
     *
     * @param context - Task completion context
     * @returns Generated explanation
     */
    private generateExplanation;
    /**
     * Generate metadata from context
     *
     * @param context - Task completion context
     * @returns Generated metadata
     */
    private generateMetadata;
    /**
     * Infer task type from context
     *
     * @param context - Task completion context
     * @returns Inferred task type
     */
    private inferTaskType;
    /**
     * Generate tags from context
     *
     * @param context - Task completion context
     * @param taskDescription - Task description
     * @param explanation - Explanation text
     * @returns Array of tags
     */
    private generateTags;
    /**
     * Generate search content
     *
     * @param taskDescription - Task description
     * @param explanation - Explanation
     * @param tags - Tags array
     * @returns Search content string
     */
    private generateSearchContent;
    /**
     * Summarize text to a maximum length
     *
     * @param text - Text to summarize
     * @param maxLength - Maximum length
     * @returns Summarized text
     */
    private summarizeText;
    /**
     * Summarize tool result
     *
     * @param toolResult - Tool execution result
     * @returns Summary string
     */
    private summarizeToolResult;
    /**
     * Extract keywords from text
     *
     * @param text - Text to extract keywords from
     * @returns Array of keywords
     */
    private extractKeywords;
    /**
     * Check if a word is a stop word
     *
     * @param word - Word to check
     * @returns True if stop word
     */
    private isStopWord;
}
/**
 * Create a default documentation generator instance
 *
 * @param options - Optional generation options
 * @returns Documentation generator instance
 */
export declare function createDocumentationGenerator(options?: Partial<DocumentationGenerationOptions>): DocumentationGenerator;
//# sourceMappingURL=generator.d.ts.map