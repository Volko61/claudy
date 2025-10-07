/**
 * AI Configuration for the claudy application
 *
 * This module defines the AI configuration options, model parameters,
 * and tool definitions for function calling.
 */
/**
 * AI model configuration options
 */
export interface AIConfig {
    /** OpenAI API key */
    apiKey: string;
    /** Model to use (default: 'gpt-4') */
    model?: string;
    /** Temperature for response generation (0.0-1.0, default: 0.7) */
    temperature?: number;
    /** Maximum tokens to generate (default: 4096) */
    maxTokens?: number;
    /** Top probability sampling (default: 1.0) */
    topP?: number;
    /** Frequency penalty (default: 0.0) */
    frequencyPenalty?: number;
    /** Presence penalty (default: 0.0) */
    presencePenalty?: number;
    /** Timeout for API requests in milliseconds (default: 60000) */
    timeout?: number;
    /** AI provider (openai, anthropic, gateway) */
    provider?: 'openai' | 'anthropic' | 'gateway';
    /** Custom API endpoint for gateway */
    apiEndpoint?: string;
    /** Custom headers for API requests */
    customHeaders?: Record<string, string>;
    /** Gateway configuration */
    gatewayConfig?: {
        /** Gateway provider name */
        provider?: string;
        /** Gateway model mapping */
        modelMapping?: Record<string, string>;
    };
}
/**
 * AI provider information
 */
export interface AIProvider {
    /** Provider name */
    name: string;
    /** Provider display name */
    displayName: string;
    /** Available models */
    models: AIModel[];
    /** Default model */
    defaultModel: string;
    /** API endpoint (if custom) */
    apiEndpoint?: string;
    /** Required headers */
    requiredHeaders?: string[];
}
/**
 * AI model information
 */
export interface AIModel {
    /** Model ID */
    id: string;
    /** Model display name */
    displayName: string;
    /** Model provider */
    provider: string;
    /** Maximum context length */
    maxContext?: number;
    /** Model capabilities */
    capabilities?: string[];
    /** Cost per 1K tokens (input) */
    costPer1KInput?: number;
    /** Cost per 1K tokens (output) */
    costPer1KOutput?: number;
}
/**
 * Tool definition for function calling
 */
export interface ToolDefinition {
    /** Name of the tool */
    name: string;
    /** Description of what the tool does */
    description: string;
    /** Parameters schema for the tool */
    parameters: {
        type: 'object';
        properties: Record<string, {
            type: string;
            description: string;
            enum?: string[];
            items?: {
                type: string;
                enum?: string[];
            };
        }>;
        required: string[];
    };
}
/**
 * Default AI configuration
 */
export declare const defaultAIConfig: Partial<AIConfig>;
/**
 * Available AI providers
 */
export declare const aiProviders: AIProvider[];
/**
 * Tool definitions for the AI
 */
export declare const toolDefinitions: ToolDefinition[];
/**
 * Get AI configuration from environment variables and defaults
 */
export declare function getAIConfig(): AIConfig;
/**
 * Get available AI providers
 */
export declare function getAIProviders(): AIProvider[];
/**
 * Get AI provider by name
 */
export declare function getAIProvider(name: string): AIProvider | undefined;
/**
 * Get AI model by ID and provider
 */
export declare function getAIModel(modelId: string, provider?: string): AIModel | undefined;
/**
 * Get all available models
 */
export declare function getAvailableModels(provider?: string): AIModel[];
/**
 * Get tool definitions in the format expected by the AI SDK
 */
export declare function getToolDefinitions(): {
    type: "function";
    function: {
        name: string;
        description: string;
        parameters: {
            type: "object";
            properties: Record<string, {
                type: string;
                description: string;
                enum?: string[];
                items?: {
                    type: string;
                    enum?: string[];
                };
            }>;
            required: string[];
        };
    };
}[];
//# sourceMappingURL=config.d.ts.map