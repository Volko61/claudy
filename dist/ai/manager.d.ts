/**
 * AI Manager for the claudy application
 *
 * This module creates a main AI manager class that orchestrates the AI interactions,
 * handles conversation history and context, processes user messages and generates
 * AI responses, manages tool execution and result integration, and provides a
 * clean interface for the UI components to interact with.
 */
import { AIMessage } from './client.js';
import { ToolExecutionResult } from './toolIntegration.js';
import { PersonalityConfig } from './personalityConfig.js';
/**
 * Conversation context interface
 */
export interface ConversationContext {
    /** Current working directory */
    cwd?: string;
    /** Environment variables */
    env?: Record<string, string>;
    /** Project information */
    projectInfo?: {
        name?: string;
        type?: string;
        technology?: string[];
    };
    /** User preferences */
    preferences?: {
        streamResponses?: boolean;
        showToolExecution?: boolean;
        maxHistoryLength?: number;
        enableDocumentation?: boolean;
        autoDocumentTasks?: boolean;
    };
    /** Personality configuration */
    personality?: Partial<PersonalityConfig>;
}
/**
 * AI response with metadata
 */
export interface AIManagerResponse {
    /** The AI response content */
    content: string;
    /** Tool calls that were executed */
    toolResults?: ToolExecutionResult[];
    /** Whether the response was streamed */
    streamed?: boolean;
    /** Token usage information */
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    /** Whether the response was truncated */
    truncated?: boolean;
    /** Whether personality was applied */
    personalityEnhanced?: boolean;
}
/**
 * AI Manager class
 */
export declare class AIManager {
    private client;
    private toolIntegration;
    private conversationHistory;
    private context;
    private personalityConfig;
    private messageCount;
    private documentationManager;
    /**
     * Create a new AI manager instance
     *
     * @param context - Initial conversation context
     */
    constructor(context?: ConversationContext);
    /**
     * Initialize the conversation with a system message
     */
    private initializeConversation;
    /**
     * Get context information for the system prompt
     *
     * @returns Context string for the system prompt
     */
    private getContextPrompt;
    /**
     * Process a user message and generate an AI response
     *
     * @param userMessage - The user's message
     * @param onChunk - Optional callback for streaming responses
     * @returns Promise<AIManagerResponse> - The AI response with metadata
     */
    processMessage(userMessage: string, onChunk?: (chunk: string) => void): Promise<AIManagerResponse>;
    /**
     * Apply personality enhancement to AI responses
     *
     * @param originalContent - The original AI response
     * @param userMessage - The user's message
     * @param toolResults - Tool execution results
     * @param isError - Whether this is an error response
     * @param isSuccess - Whether the task was successful
     * @returns Enhanced response content
     */
    private applyPersonalityEnhancement;
    /**
     * Check if a task was successful based on tool results
     *
     * @param toolResults - Tool execution results
     * @returns Whether the task was successful
     */
    private wasTaskSuccessful;
    /**
     * Handle tool calls from the AI
     *
     * @param toolCalls - Array of tool calls to execute
     * @returns Promise<ToolExecutionResult[]> - Results of the tool executions
     */
    private handleToolCalls;
    /**
     * Get the current conversation history
     *
     * @returns Array of messages in the conversation
     */
    getConversationHistory(): AIMessage[];
    /**
     * Clear the conversation history
     */
    clearHistory(): void;
    /**
     * Get the current context
     *
     * @returns The current conversation context
     */
    getContext(): ConversationContext;
    /**
     * Update the conversation context
     *
     * @param newContext - New context options to merge
     */
    updateContext(newContext: Partial<ConversationContext>): void;
    /**
     * Set user preferences
     *
     * @param preferences - User preferences to set
     */
    setPreferences(preferences: Partial<ConversationContext['preferences']>): void;
    /**
     * Get user preferences
     *
     * @returns Current user preferences
     */
    getPreferences(): ConversationContext['preferences'];
    /**
     * Set personality configuration
     *
     * @param personality - Personality configuration to set
     */
    setPersonality(personality: Partial<PersonalityConfig>): void;
    /**
     * Get current personality configuration
     *
     * @returns Current personality configuration
     */
    getPersonality(): PersonalityConfig;
    /**
     * Get a specialized prompt for a specific task type
     *
     * @param taskType - The type of task
     * @param additionalContext - Additional context for the task
     * @returns The specialized prompt
     */
    getTaskPrompt(taskType: 'code' | 'files' | 'shell' | 'documentation' | 'context', additionalContext?: string): string;
    /**
     * Execute a tool directly without going through the AI
     *
     * @param toolName - Name of the tool to execute
     * @param toolArgs - Arguments for the tool
     * @returns Promise<ToolExecutionResult> - Result of the tool execution
     */
    executeToolDirectly(toolName: string, toolArgs: Record<string, any>): Promise<ToolExecutionResult>;
    /**
     * Get information about available tools
     *
     * @returns Array of available tool definitions
     */
    getAvailableTools(): any[];
    /**
     * Search documentation for relevant information
     *
     * @param query - Search query
     * @returns Promise<Array<FormattedDocumentationResult>> - Search results
     */
    searchDocumentation(query: string): Promise<any[]>;
    /**
     * Get recent documentation entries
     *
     * @param limit - Maximum number of entries
     * @returns Promise<Array<FormattedDocumentationResult>> - Recent documentation
     */
    getRecentDocumentation(limit?: number): Promise<any[]>;
    /**
     * Get documentation statistics
     *
     * @returns Promise<DocumentationStatistics | null> - Documentation statistics
     */
    getDocumentationStatistics(): Promise<any | null>;
    /**
     * Enable or disable documentation
     *
     * @param enabled - Whether to enable documentation
     */
    setDocumentationEnabled(enabled: boolean): Promise<void>;
    /**
     * Check if documentation is enabled
     *
     * @returns Whether documentation is enabled
     */
    isDocumentationEnabled(): boolean;
    /**
     * Document a task if documentation is enabled
     *
     * @param userMessage - User message
     * @param aiResponse - AI response
     * @param toolResults - Tool execution results
     */
    private documentTaskIfEnabled;
    /**
     * Check if the AI manager is ready to use
     *
     * @returns Whether the AI manager is ready
     */
    isReady(): Promise<boolean>;
    /**
     * Close the AI manager and clean up resources
     */
    close(): Promise<void>;
}
/**
 * Create a default AI manager instance
 *
 * @param context - Optional initial conversation context
 * @returns A new AI manager instance
 */
export declare function createAIManager(context?: ConversationContext): AIManager;
/**
 * Default export for the AI manager
 */
export default AIManager;
//# sourceMappingURL=manager.d.ts.map