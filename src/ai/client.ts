/**
 * AI Client for the claudy application
 * 
 * This module sets up the AI SDK client using @ai-sdk/openai and @ai-sdk/anthropic,
 * configures the client with proper API key handling, and provides
 * functions to generate responses from the AI with error handling.
 */

import { openai, createOpenAI } from '@ai-sdk/openai';
import { generateText, streamText } from 'ai';
import { AIConfig, getAIConfig, getToolDefinitions, getAIModel } from './config.js';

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
export class AIClient {
  private config: AIConfig;
  private model: any;
  private provider: any;

  /**
   * Create a new AI client
   * 
   * @param config - AI configuration options
   */
  constructor(config?: Partial<AIConfig>) {
    this.config = { ...getAIConfig(), ...config };
    this.initializeProvider();
  }

  /**
   * Initialize the AI provider based on configuration
   */
  private initializeProvider(): void {
    const { provider, apiKey, apiEndpoint, customHeaders, model } = this.config;

    switch (provider) {
      case 'gateway':
        // For gateway, we use OpenAI provider with custom endpoint
        this.provider = createOpenAI({
          apiKey,
          baseURL: apiEndpoint,
          headers: customHeaders,
        });
        break;
      
    }

    // Set the model
    const selectedModel = model || this.getDefaultModel();
    this.model = this.provider(selectedModel);
  }

  /**
   * Get the default model for the current provider
   */
  private getDefaultModel(): string {
    const { provider } = this.config;
    
    switch (provider) {
      case 'anthropic':
        return 'claude-3-sonnet-20240229';
      case 'gateway':
        return 'openai/gpt-5-nano';
      case 'openai':
      default:
        return 'openai/gpt-5-nano';
    }
  }

  /**
   * Generate a response from the AI
   * 
   * @param messages - Array of messages in the conversation
   * @param tools - Optional tool definitions to enable function calling
   * @param options - Additional options for the generation
   * @returns Promise<AIResponse> - The AI response
   */
  async generateResponse(
    messages: AIMessage[],
    tools?: any[],
    options: {
      temperature?: number;
      maxTokens?: number;
      topP?: number;
      frequencyPenalty?: number;
      presencePenalty?: number;
    } = {}
  ): Promise<AIResponse> {
    try {
      const generationOptions: any = {
        model: this.model,
        messages: messages.map(msg => this.formatMessage(msg)),
        temperature: options.temperature ?? this.config.temperature,
        maxTokens: options.maxTokens ?? this.config.maxTokens,
      };

      // Add provider-specific options
      if (this.config.provider === 'openai' || this.config.provider === 'gateway') {
        generationOptions.topP = options.topP ?? this.config.topP;
        generationOptions.frequencyPenalty = options.frequencyPenalty ?? this.config.frequencyPenalty;
        generationOptions.presencePenalty = options.presencePenalty ?? this.config.presencePenalty;
      }

      // Add tools if provided
      if (tools && tools.length > 0) {
        generationOptions.tools = tools;
      }

      const result = await generateText(generationOptions);

      // Parse tool calls if any
      const toolCalls: ToolCall[] = [];
      if (result.toolCalls && result.toolCalls.length > 0) {
        for (const toolCall of result.toolCalls) {
          if (toolCall.type === 'tool-call') {
            const tc = toolCall as any;
            toolCalls.push({
              id: tc.toolCallId,
              name: tc.args?.name || tc.toolName || 'unknown',
              arguments: tc.args || {}
            });
          }
        }
      }

      // Handle usage information with proper type checking
      let usage: AIResponse['usage'] = undefined;
      if (result.usage) {
        const usageData = result.usage as any;
        if (usageData.promptTokens !== undefined && 
            usageData.completionTokens !== undefined && 
            usageData.totalTokens !== undefined) {
          usage = {
            promptTokens: Number(usageData.promptTokens),
            completionTokens: Number(usageData.completionTokens),
            totalTokens: Number(usageData.totalTokens)
          };
        }
      }

      return {
        content: result.text,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        usage,
        truncated: result.finishReason === 'length'
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Stream a response from the AI
   * 
   * @param messages - Array of messages in the conversation
   * @param tools - Optional tool definitions to enable function calling
   * @param options - Additional options for the generation
   * @param onChunk - Callback function for each chunk of the response
   * @returns Promise<AIResponse> - The final AI response
   */
  async streamResponse(
    messages: AIMessage[],
    tools: any[] | undefined,
    options: {
      temperature?: number;
      maxTokens?: number;
      topP?: number;
      frequencyPenalty?: number;
      presencePenalty?: number;
    } = {},
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    try {
      const generationOptions: any = {
        model: this.model,
        messages: messages.map(msg => this.formatMessage(msg)),
        temperature: options.temperature ?? this.config.temperature,
        maxTokens: options.maxTokens ?? this.config.maxTokens,
      };

      // Add provider-specific options
      if (this.config.provider === 'openai' || this.config.provider === 'gateway') {
        generationOptions.topP = options.topP ?? this.config.topP;
        generationOptions.frequencyPenalty = options.frequencyPenalty ?? this.config.frequencyPenalty;
        generationOptions.presencePenalty = options.presencePenalty ?? this.config.presencePenalty;
      }

      // Add tools if provided
      if (tools && tools.length > 0) {
        generationOptions.tools = tools;
      }

      const result = await streamText(generationOptions);

      let fullContent = '';
      
      // Stream the response
      for await (const chunk of result.textStream) {
        fullContent += chunk;
        if (onChunk) {
          onChunk(chunk);
        }
      }

      // Wait for the completion to get usage info
      const completion = await result.finishReason;

      // Parse tool calls if any
      const toolCalls: ToolCall[] = [];
      const toolCallsArray = await result.toolCalls;
      if (toolCallsArray && toolCallsArray.length > 0) {
        for (const toolCall of toolCallsArray) {
          if (toolCall.type === 'tool-call') {
            const tc = toolCall as any;
            toolCalls.push({
              id: tc.toolCallId,
              name: tc.args?.name || tc.toolName || 'unknown',
              arguments: tc.args || {}
            });
          }
        }
      }

      // Handle usage information with proper type checking
      let usage: AIResponse['usage'] = undefined;
      const usageData = await result.usage;
      if (usageData) {
        const usageObj = usageData as any;
        if (usageObj.promptTokens !== undefined && 
            usageObj.completionTokens !== undefined && 
            usageObj.totalTokens !== undefined) {
          usage = {
            promptTokens: Number(usageObj.promptTokens),
            completionTokens: Number(usageObj.completionTokens),
            totalTokens: Number(usageObj.totalTokens)
          };
        }
      }

      return {
        content: fullContent,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        usage,
        truncated: completion === 'length'
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Format message for different providers
   */
  private formatMessage(msg: AIMessage): any {
    const baseMessage: any = {
      role: msg.role,
      content: msg.content,
    };

    // Add tool-related fields if present
    if (msg.toolCallId) {
      baseMessage.toolCallId = msg.toolCallId;
    }
    if (msg.toolName) {
      baseMessage.toolName = msg.toolName;
    }
    if (msg.toolCalls && msg.toolCalls.length > 0) {
      baseMessage.toolCalls = msg.toolCalls.map(call => ({
        id: call.id,
        type: 'function',
        function: {
          name: call.name,
          arguments: JSON.stringify(call.arguments)
        }
      }));
    }

    return baseMessage;
  }

  /**
   * Handle errors from different providers
   */
  private handleError(error: any): never {
    if (error instanceof Error) {
      // Check for specific API errors
      if (error.message.includes('API key')) {
        throw new Error(`Invalid API key: ${error.message}`);
      } else if (error.message.includes('rate limit')) {
        throw new Error(`Rate limit exceeded: ${error.message}`);
      } else if (error.message.includes('insufficient quota')) {
        throw new Error(`Insufficient quota: ${error.message}`);
      } else if (error.message.includes('model')) {
        throw new Error(`Model error: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Request timeout: ${error.message}`);
      } else if (this.config.provider === 'anthropic' && error.message.includes('anthropic')) {
        throw new Error(`Anthropic API error: ${error.message}`);
      } else {
        throw new Error(`AI API error: ${error.message}`);
      }
    } else {
      throw new Error(`Unknown AI API error: ${String(error)}`);
    }
  }

  /**
   * Get the current configuration
   * 
   * @returns The current AI configuration
   */
  getConfig(): AIConfig {
    return { ...this.config };
  }

  /**
   * Update the configuration
   * 
   * @param newConfig - New configuration options to merge
   */
  updateConfig(newConfig: Partial<AIConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Reinitialize provider if key settings changed
    if (newConfig.provider || newConfig.apiKey || newConfig.apiEndpoint || newConfig.customHeaders || newConfig.model) {
      this.initializeProvider();
    }
  }

  /**
   * Switch to a different model
   * 
   * @param modelId - The model ID to switch to
   */
  switchModel(modelId: string): void {
    const modelInfo = getAIModel(modelId, this.config.provider);
    if (!modelInfo) {
      throw new Error(`Model ${modelId} not found for provider ${this.config.provider}`);
    }
    
    this.config.model = modelId;
    this.model = this.provider(modelId);
  }

  /**
   * Get available models for the current provider
   */
  getAvailableModels(): string[] {
    // This would be implemented to return available models
    // For now, return a basic list based on provider
    switch (this.config.provider) {
      case 'anthropic':
        return [
          'claude-3-opus-20240229',
          'claude-3-sonnet-20240229',
          'claude-3-haiku-20240307'
        ];
      case 'gateway':
        return [
          'gpt-4',
          'gpt-4-turbo',
          'claude-3-sonnet-20240229'
        ];
      case 'openai':
      default:
        return [
          'gpt-4',
          'gpt-4-turbo',
          'gpt-3.5-turbo'
        ];
    }
  }

  /**
   * Get current provider information
   */
  getProviderInfo(): { name: string; model: string } {
    return {
      name: this.config.provider || 'openai',
      model: this.config.model || this.getDefaultModel()
    };
  }
}

/**
 * Create a default AI client
 * 
 * @param config - Optional configuration options
 * @returns A new AI client instance
 */
export function createAIClient(config?: Partial<AIConfig>): AIClient {
  return new AIClient(config);
}

/**
 * Default export for the AI client
 */
export default AIClient;