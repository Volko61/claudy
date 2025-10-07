/**
 * AI Client for the claudy application
 *
 * This module sets up the AI SDK client using @ai-sdk/openai and @ai-sdk/anthropic,
 * configures the client with proper API key handling, and provides
 * functions to generate responses from the AI with error handling.
 */
import { AIConfig } from './config.js';
/**
 * AI message interface
 */
export interface AIMessage {
    /** Role of the message sender */
    role: 'user' | 'assistant' | 'system' | 'tool';
    /** Content of the message */
    content: string;
    /** Tool calls made by the assistant (if any) */
    toolCalls?: ToolCall[];
    /** Tool call ID (for tool response messages) */
    toolCallId?: string;
    /** Name of the tool that was called (for tool response messages) */
    toolName?: string;
}
/**
 * Tool call interface
 */
export interface ToolCall {
    /** ID of the tool call */
    id: string;
    /** Name of the tool to call */
    name: string;
    /** Arguments to pass to the tool */
    arguments: Record<string, any>;
}
/**
 * AI response interface
 */
export interface AIResponse {
    /** The response content from the AI */
    content: string;
    /** Tool calls made by the AI (if any) */
    toolCalls?: ToolCall[];
    /** Usage information */
    usage?: {
        /** Number of prompt tokens used */
        promptTokens: number;
        /** Number of completion tokens used */
        completionTokens: number;
        /** Total number of tokens used */
        totalTokens: number;
    };
    /** Whether the response was truncated */
    truncated?: boolean;
}
/**
 * AI Client class
 */
export declare class AIClient {
    private config;
    private model;
    private provider;
    /**
     * Create a new AI client
     *
     * @param config - AI configuration options
     */
    constructor(config?: Partial<AIConfig>);
    /**
     * Initialize the AI provider based on configuration
     */
    private initializeProvider;
    /**
     * Get the default model for the current provider
     */
    private getDefaultModel;
    /**
     * Generate a response from the AI
     *
     * @param messages - Array of messages in the conversation
     * @param tools - Optional tool definitions to enable function calling
     * @param options - Additional options for the generation
     * @returns Promise<AIResponse> - The AI response
     */
    generateResponse(messages: AIMessage[], tools?: any[], options?: {
        temperature?: number;
        maxTokens?: number;
        topP?: number;
        frequencyPenalty?: number;
        presencePenalty?: number;
    }): Promise<AIResponse>;
    /**
     * Stream a response from the AI
     *
     * @param messages - Array of messages in the conversation
     * @param tools - Optional tool definitions to enable function calling
     * @param options - Additional options for the generation
     * @param onChunk - Callback function for each chunk of the response
     * @returns Promise<AIResponse> - The final AI response
     */
    streamResponse(messages: AIMessage[], tools: any[] | undefined, options?: {
        temperature?: number;
        maxTokens?: number;
        topP?: number;
        frequencyPenalty?: number;
        presencePenalty?: number;
    }, onChunk?: (chunk: string) => void): Promise<AIResponse>;
    /**
     * Format message for different providers
     */
    private formatMessage;
    /**
     * Handle errors from different providers
     */
    private handleError;
    /**
     * Get the current configuration
     *
     * @returns The current AI configuration
     */
    getConfig(): AIConfig;
    /**
     * Update the configuration
     *
     * @param newConfig - New configuration options to merge
     */
    updateConfig(newConfig: Partial<AIConfig>): void;
    /**
     * Switch to a different model
     *
     * @param modelId - The model ID to switch to
     */
    switchModel(modelId: string): void;
    /**
     * Get available models for the current provider
     */
    getAvailableModels(): string[];
    /**
     * Get current provider information
     */
    getProviderInfo(): {
        name: string;
        model: string;
    };
}
/**
 * Create a default AI client
 *
 * @param config - Optional configuration options
 * @returns A new AI client instance
 */
export declare function createAIClient(config?: Partial<AIConfig>): AIClient;
/**
 * Default export for the AI client
 */
export default AIClient;
//# sourceMappingURL=client.d.ts.map