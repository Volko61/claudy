/**
 * AI Manager for the claudy application
 * 
 * This module creates a main AI manager class that orchestrates the AI interactions,
 * handles conversation history and context, processes user messages and generates
 * AI responses, manages tool execution and result integration, and provides a
 * clean interface for the UI components to interact with.
 */

import { AIClient, AIMessage, AIResponse } from './client.js';
import { ToolIntegration, ToolExecutionResult } from './toolIntegration.js';
import { getSystemPrompt, getCombinedPrompt } from './prompts.js';
import { getToolDefinitions } from './config.js';
import { PersonalityConfig, getPersonalityConfig } from './personalityConfig.js';
import { enhanceResponse, createResponseContext } from './personality.js';
import { DocumentationManager, createDocumentationManager, TaskCompletionContext } from '../documentation/index.js';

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
export class AIManager {
  private client: AIClient;
  private toolIntegration: ToolIntegration;
  private conversationHistory: AIMessage[];
  private context: ConversationContext;
  private personalityConfig: PersonalityConfig;
  private messageCount: number;
  private documentationManager: DocumentationManager | null = null;

  /**
   * Create a new AI manager instance
   *
   * @param context - Initial conversation context
   */
  constructor(context: ConversationContext = {}) {
    this.client = new AIClient();
    this.toolIntegration = new ToolIntegration({
      cwd: context.cwd,
      env: context.env
    });
    this.conversationHistory = [];
    this.context = context;
    this.personalityConfig = getPersonalityConfig(context.personality);
    this.messageCount = 0;
    
    // Initialize documentation manager if enabled
    if (context.preferences?.enableDocumentation !== false) {
      this.documentationManager = createDocumentationManager({
        autoDocument: context.preferences?.autoDocumentTasks !== false
      });
    }
    
    // Initialize with system message
    this.initializeConversation();
  }

  /**
   * Initialize the conversation with a system message
   */
  private initializeConversation(): void {
    const systemPrompt = getSystemPrompt(this.getContextPrompt());
    
    this.conversationHistory = [{
      role: 'system',
      content: systemPrompt
    }];
  }

  /**
   * Get context information for the system prompt
   * 
   * @returns Context string for the system prompt
   */
  private getContextPrompt(): string {
    const contextParts: string[] = [];
    
    if (this.context.cwd) {
      contextParts.push(`Current working directory: ${this.context.cwd}`);
    }
    
    if (this.context.projectInfo) {
      const projectInfo = this.context.projectInfo;
      if (projectInfo.name) {
        contextParts.push(`Project name: ${projectInfo.name}`);
      }
      if (projectInfo.type) {
        contextParts.push(`Project type: ${projectInfo.type}`);
      }
      if (projectInfo.technology && projectInfo.technology.length > 0) {
        contextParts.push(`Technologies: ${projectInfo.technology.join(', ')}`);
      }
    }

    // Add personality context
    if (this.personalityConfig.humorEnabled) {
      contextParts.push(`Personality mode: ${this.personalityConfig.mode}`);
      contextParts.push(`Humor frequency: ${this.personalityConfig.humorFrequency}`);
    }
    
    return contextParts.length > 0 ? contextParts.join('\n') : '';
  }

  /**
   * Process a user message and generate an AI response
   * 
   * @param userMessage - The user's message
   * @param onChunk - Optional callback for streaming responses
   * @returns Promise<AIManagerResponse> - The AI response with metadata
   */
  async processMessage(
    userMessage: string,
    onChunk?: (chunk: string) => void
  ): Promise<AIManagerResponse> {
    try {
      this.messageCount++;
      
      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: userMessage
      });

      // Determine if we should stream based on preferences
      const shouldStream = this.context.preferences?.streamResponses ?? false;
      
      let aiResponse: AIResponse;
      let toolResults: ToolExecutionResult[] = [];
      
      if (shouldStream && onChunk) {
        // Stream the response
        aiResponse = await this.client.streamResponse(
          this.conversationHistory,
          getToolDefinitions(),
          {},
          onChunk
        );
      } else {
        // Get the response all at once
        aiResponse = await this.client.generateResponse(
          this.conversationHistory,
          getToolDefinitions()
        );
      }

      // Handle tool calls if any
      if (aiResponse.toolCalls && aiResponse.toolCalls.length > 0) {
        toolResults = await this.handleToolCalls(aiResponse.toolCalls);
        
        // Add tool results to conversation history
        const toolMessages = this.toolIntegration.resultsToAIMessages(toolResults);
        this.conversationHistory.push(...toolMessages);
        
        // Get a follow-up response from the AI with the tool results
        const followUpResponse = await this.client.generateResponse(
          this.conversationHistory,
          getToolDefinitions()
        );
        
        // Add the AI's follow-up response to history
        this.conversationHistory.push({
          role: 'assistant',
          content: followUpResponse.content,
          toolCalls: followUpResponse.toolCalls
        });

        // Apply personality enhancement
        const enhancedContent = this.applyPersonalityEnhancement(
          followUpResponse.content,
          userMessage,
          toolResults,
          false,
          this.wasTaskSuccessful(toolResults)
        );
        
        // Document the task if enabled
        await this.documentTaskIfEnabled(userMessage, enhancedContent, toolResults);
        
        return {
          content: enhancedContent,
          toolResults,
          streamed: shouldStream,
          usage: followUpResponse.usage,
          truncated: followUpResponse.truncated,
          personalityEnhanced: enhancedContent !== followUpResponse.content
        };
      } else {
        // Add the AI's response to history
        this.conversationHistory.push({
          role: 'assistant',
          content: aiResponse.content,
          toolCalls: aiResponse.toolCalls
        });

        // Apply personality enhancement
        const enhancedContent = this.applyPersonalityEnhancement(
          aiResponse.content,
          userMessage,
          toolResults,
          false,
          false
        );
        
        // Document the task if enabled
        await this.documentTaskIfEnabled(userMessage, enhancedContent, toolResults);
        
        return {
          content: enhancedContent,
          toolResults: toolResults.length > 0 ? toolResults : undefined,
          streamed: shouldStream,
          usage: aiResponse.usage,
          truncated: aiResponse.truncated,
          personalityEnhanced: enhancedContent !== aiResponse.content
        };
      }
    } catch (error) {
      // Handle errors gracefully
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Add error message to history
      this.conversationHistory.push({
        role: 'assistant',
        content: `I encountered an error: ${errorMessage}`
      });

      // Apply personality enhancement to error messages
      const enhancedError = this.applyPersonalityEnhancement(
        `I encountered an error: ${errorMessage}`,
        userMessage,
        [],
        true,
        false
      );
      
      return {
        content: enhancedError,
        streamed: false,
        personalityEnhanced: enhancedError !== `I encountered an error: ${errorMessage}`
      };
    }
  }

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
  private applyPersonalityEnhancement(
    originalContent: string,
    userMessage: string,
    toolResults: ToolExecutionResult[],
    isError: boolean,
    isSuccess: boolean
  ): string {
    // Create response context
    const responseContext = createResponseContext(
      originalContent,
      userMessage,
      toolResults.length > 0,
      isError,
      isSuccess,
      {
        isNewConversation: this.messageCount === 1,
        messageCount: this.messageCount
      }
    );

    // Apply personality enhancement
    return enhanceResponse(responseContext, this.personalityConfig);
  }

  /**
   * Check if a task was successful based on tool results
   * 
   * @param toolResults - Tool execution results
   * @returns Whether the task was successful
   */
  private wasTaskSuccessful(toolResults: ToolExecutionResult[]): boolean {
    if (toolResults.length === 0) return false;
    
    return toolResults.every(result => 
      result.success || (result.error && !result.error.includes('Error'))
    );
  }

  /**
   * Handle tool calls from the AI
   * 
   * @param toolCalls - Array of tool calls to execute
   * @returns Promise<ToolExecutionResult[]> - Results of the tool executions
   */
  private async handleToolCalls(toolCalls: any[]): Promise<ToolExecutionResult[]> {
    const results: ToolExecutionResult[] = [];
    
    // Execute tools sequentially (safer for file operations)
    for (const toolCall of toolCalls) {
      try {
        const result = await this.toolIntegration.executeTool({
          id: toolCall.id,
          name: toolCall.name,
          arguments: toolCall.arguments
        });
        
        results.push(result);
        
        // If a tool fails and it's not a read operation, stop execution
        if (!result.success && toolCall.name !== 'read') {
          break;
        }
      } catch (error) {
        results.push({
          toolCall: {
            id: toolCall.id,
            name: toolCall.name,
            arguments: toolCall.arguments
          },
          success: false,
          result: null,
          error: error instanceof Error ? error.message : String(error),
          executionTime: 0
        });
        break;
      }
    }
    
    return results;
  }

  /**
   * Get the current conversation history
   * 
   * @returns Array of messages in the conversation
   */
  getConversationHistory(): AIMessage[] {
    return [...this.conversationHistory];
  }

  /**
   * Clear the conversation history
   */
  clearHistory(): void {
    this.messageCount = 0;
    this.initializeConversation();
  }

  /**
   * Get the current context
   * 
   * @returns The current conversation context
   */
  getContext(): ConversationContext {
    return { ...this.context };
  }

  /**
   * Update the conversation context
   * 
   * @param newContext - New context options to merge
   */
  updateContext(newContext: Partial<ConversationContext>): void {
    this.context = { ...this.context, ...newContext };
    
    // Update personality configuration if provided
    if (newContext.personality) {
      this.personalityConfig = getPersonalityConfig({
        ...this.personalityConfig,
        ...newContext.personality
      });
    }
    
    // Update tool integration context
    this.toolIntegration.updateContext({
      cwd: newContext.cwd,
      env: newContext.env
    });
    
    // Update system message if context changed significantly
    if (newContext.cwd || newContext.projectInfo || newContext.personality) {
      // Replace the system message
      this.conversationHistory[0] = {
        role: 'system',
        content: getSystemPrompt(this.getContextPrompt())
      };
    }
  }

  /**
   * Set user preferences
   * 
   * @param preferences - User preferences to set
   */
  setPreferences(preferences: Partial<ConversationContext['preferences']>): void {
    this.context.preferences = { ...this.context.preferences, ...preferences };
  }

  /**
   * Get user preferences
   * 
   * @returns Current user preferences
   */
  getPreferences(): ConversationContext['preferences'] {
    return { ...this.context.preferences };
  }

  /**
   * Set personality configuration
   * 
   * @param personality - Personality configuration to set
   */
  setPersonality(personality: Partial<PersonalityConfig>): void {
    this.personalityConfig = getPersonalityConfig({
      ...this.personalityConfig,
      ...personality
    });
    
    // Update context and system message
    this.updateContext({ personality: this.personalityConfig });
  }

  /**
   * Get current personality configuration
   * 
   * @returns Current personality configuration
   */
  getPersonality(): PersonalityConfig {
    return { ...this.personalityConfig };
  }

  /**
   * Get a specialized prompt for a specific task type
   * 
   * @param taskType - The type of task
   * @param additionalContext - Additional context for the task
   * @returns The specialized prompt
   */
  getTaskPrompt(
    taskType: 'code' | 'files' | 'shell' | 'documentation' | 'context',
    additionalContext?: string
  ): string {
    return getCombinedPrompt(taskType, additionalContext);
  }

  /**
   * Execute a tool directly without going through the AI
   *
   * @param toolName - Name of the tool to execute
   * @param toolArgs - Arguments for the tool
   * @returns Promise<ToolExecutionResult> - Result of the tool execution
   */
  async executeToolDirectly(
    toolName: string,
    toolArgs: Record<string, any>
  ): Promise<ToolExecutionResult> {
    return await this.toolIntegration.executeTool({
      id: `direct-${Date.now()}`,
      name: toolName,
      arguments: toolArgs
    });
  }

  /**
   * Get information about available tools
   *
   * @returns Array of available tool definitions
   */
  getAvailableTools(): any[] {
    return getToolDefinitions();
  }

  /**
   * Search documentation for relevant information
   *
   * @param query - Search query
   * @returns Promise<Array<FormattedDocumentationResult>> - Search results
   */
  async searchDocumentation(query: string): Promise<any[]> {
    if (!this.documentationManager) {
      return [];
    }
    
    try {
      return await this.documentationManager.searchDocumentation(query);
    } catch (error) {
      console.warn('Failed to search documentation:', error);
      return [];
    }
  }

  /**
   * Get recent documentation entries
   *
   * @param limit - Maximum number of entries
   * @returns Promise<Array<FormattedDocumentationResult>> - Recent documentation
   */
  async getRecentDocumentation(limit: number = 10): Promise<any[]> {
    if (!this.documentationManager) {
      return [];
    }
    
    try {
      return await this.documentationManager.getRecentDocumentation(limit);
    } catch (error) {
      console.warn('Failed to get recent documentation:', error);
      return [];
    }
  }

  /**
   * Get documentation statistics
   *
   * @returns Promise<DocumentationStatistics | null> - Documentation statistics
   */
  async getDocumentationStatistics(): Promise<any | null> {
    if (!this.documentationManager) {
      return null;
    }
    
    try {
      return await this.documentationManager.getStatistics();
    } catch (error) {
      console.warn('Failed to get documentation statistics:', error);
      return null;
    }
  }

  /**
   * Enable or disable documentation
   *
   * @param enabled - Whether to enable documentation
   */
  async setDocumentationEnabled(enabled: boolean): Promise<void> {
    if (enabled && !this.documentationManager) {
      this.documentationManager = createDocumentationManager({
        autoDocument: this.context.preferences?.autoDocumentTasks !== false
      });
      await this.documentationManager.initialize();
    } else if (!enabled && this.documentationManager) {
      await this.documentationManager.close();
      this.documentationManager = null;
    }
    
    // Update preferences
    this.setPreferences({
      ...this.context.preferences,
      enableDocumentation: enabled
    });
  }

  /**
   * Check if documentation is enabled
   *
   * @returns Whether documentation is enabled
   */
  isDocumentationEnabled(): boolean {
    return this.documentationManager !== null;
  }

  /**
   * Document a task if documentation is enabled
   *
   * @param userMessage - User message
   * @param aiResponse - AI response
   * @param toolResults - Tool execution results
   */
  private async documentTaskIfEnabled(
    userMessage: string,
    aiResponse: string,
    toolResults: ToolExecutionResult[]
  ): Promise<void> {
    if (!this.documentationManager || !this.context.preferences?.autoDocumentTasks) {
      return;
    }

    try {
      // Only document tasks that had tool executions
      if (toolResults.length === 0) {
        return;
      }

      const taskContext: TaskCompletionContext = {
        userMessage,
        aiResponse,
        toolResults,
        success: this.wasTaskSuccessful(toolResults),
        workingDirectory: this.context.cwd,
        projectInfo: this.context.projectInfo
      };

      await this.documentationManager.documentTask(taskContext);
    } catch (error) {
      // Don't let documentation errors break the main flow
      console.warn('Failed to document task:', error);
    }
  }

  /**
   * Check if the AI manager is ready to use
   *
   * @returns Whether the AI manager is ready
   */
  async isReady(): Promise<boolean> {
    try {
      // Check if we have a valid API key
      this.client.getConfig();
      
      // Initialize documentation manager if needed
      if (this.documentationManager) {
        await this.documentationManager.initialize();
      }
      
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Close the AI manager and clean up resources
   */
  async close(): Promise<void> {
    if (this.documentationManager) {
      await this.documentationManager.close();
    }
  }
}

/**
 * Create a default AI manager instance
 * 
 * @param context - Optional initial conversation context
 * @returns A new AI manager instance
 */
export function createAIManager(context?: ConversationContext): AIManager {
  return new AIManager(context);
}

/**
 * Default export for the AI manager
 */
export default AIManager;