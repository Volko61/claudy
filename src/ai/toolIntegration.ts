/**
 * Tool Integration for the claudy application
 * 
 * This module creates a system that allows the AI to use the 4 core tools,
 * implements function calling capabilities, parses AI responses to determine
 * when tools should be used, executes the appropriate tools, and returns
 * tool results back to the AI for further processing.
 */

import { ToolCall } from './client.js';
import { 
  writeToFile, 
  readFromFile, 
  executeShellCommand, 
  analyzeProjectContext 
} from '../tools/index.js';

/**
 * Tool execution result interface
 */
export interface ToolExecutionResult {
  /** The tool call that was executed */
  toolCall: ToolCall;
  /** Whether the tool execution was successful */
  success: boolean;
  /** The result of the tool execution */
  result: any;
  /** Error message if the execution failed */
  error?: string;
  /** Execution time in milliseconds */
  executionTime: number;
}

/**
 * Tool execution context
 */
export interface ToolExecutionContext {
  /** Current working directory */
  cwd?: string;
  /** Environment variables */
  env?: Record<string, string>;
  /** Whether to stream output for shell commands */
  streamOutput?: boolean;
  /** Callback for real-time output */
  onOutput?: (toolName: string, output: string) => void;
}

/**
 * Tool Integration class
 */
export class ToolIntegration {
  private context: ToolExecutionContext;

  /**
   * Create a new tool integration instance
   * 
   * @param context - Tool execution context
   */
  constructor(context: ToolExecutionContext = {}) {
    this.context = context;
  }

  /**
   * Execute a tool call
   * 
   * @param toolCall - The tool call to execute
   * @returns Promise<ToolExecutionResult> - The result of the tool execution
   */
  async executeTool(toolCall: ToolCall): Promise<ToolExecutionResult> {
    const startTime = Date.now();
    
    try {
      let result: any;
      let success = true;
      let error: string | undefined;

      switch (toolCall.name) {
        case 'write':
          result = await this.executeWriteTool(toolCall.arguments);
          break;
        case 'read':
          result = await this.executeReadTool(toolCall.arguments);
          break;
        case 'shell':
          result = await this.executeShellTool(toolCall.arguments);
          break;
        case 'context7':
          result = await this.executeContext7Tool(toolCall.arguments);
          break;
        default:
          throw new Error(`Unknown tool: ${toolCall.name}`);
      }

      // Check if the tool result indicates failure
      if (result && typeof result === 'object' && result.success === false) {
        success = false;
        error = result.error;
      }

      return {
        toolCall,
        success,
        result,
        error,
        executionTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        toolCall,
        success: false,
        result: null,
        error: error instanceof Error ? error.message : String(error),
        executionTime: Date.now() - startTime
      };
    }
  }

  /**
   * Execute multiple tool calls in parallel or sequence
   * 
   * @param toolCalls - Array of tool calls to execute
   * @param parallel - Whether to execute tools in parallel (default: false)
   * @returns Promise<ToolExecutionResult[]> - Array of execution results
   */
  async executeTools(
    toolCalls: ToolCall[], 
    parallel: boolean = false
  ): Promise<ToolExecutionResult[]> {
    if (parallel) {
      // Execute all tools in parallel
      const promises = toolCalls.map(toolCall => this.executeTool(toolCall));
      return await Promise.all(promises);
    } else {
      // Execute tools sequentially
      const results: ToolExecutionResult[] = [];
      for (const toolCall of toolCalls) {
        const result = await this.executeTool(toolCall);
        results.push(result);
        
        // If a tool fails, stop execution (unless it's a read operation)
        if (!result.success && toolCall.name !== 'read') {
          break;
        }
      }
      return results;
    }
  }

  /**
   * Execute the write tool
   * 
   * @param args - Arguments for the write tool
   * @returns Promise<any> - Result of the write operation
   */
  private async executeWriteTool(args: any): Promise<any> {
    const {
      filePath,
      content,
      createDirectories = true,
      append = false,
      encoding = 'utf8'
    } = args;

    if (!filePath || content === undefined) {
      throw new Error('Write tool requires filePath and content arguments');
    }

    return await writeToFile({
      filePath,
      content,
      createDirectories,
      append,
      encoding
    });
  }

  /**
   * Execute the read tool
   * 
   * @param args - Arguments for the read tool
   * @returns Promise<any> - Result of the read operation
   */
  private async executeReadTool(args: any): Promise<any> {
    const {
      filePath,
      encoding = 'utf8',
      includeLineNumbers = false,
      maxLines,
      startLine = 1
    } = args;

    if (!filePath) {
      throw new Error('Read tool requires filePath argument');
    }

    return await readFromFile({
      filePath,
      encoding,
      includeLineNumbers,
      maxLines,
      startLine
    });
  }

  /**
   * Execute the shell tool
   * 
   * @param args - Arguments for the shell tool
   * @returns Promise<any> - Result of the shell command
   */
  private async executeShellTool(args: any): Promise<any> {
    const {
      command,
      cwd = this.context.cwd || process.cwd(),
      timeout = 30000,
      stream = this.context.streamOutput || false
    } = args;

    if (!command) {
      throw new Error('Shell tool requires command argument');
    }

    return await executeShellCommand({
      command,
      cwd,
      env: this.context.env,
      timeout,
      stream,
      onOutput: (data: string, isError: boolean) => {
        if (this.context.onOutput) {
          this.context.onOutput('shell', isError ? `STDERR: ${data}` : data);
        }
      }
    });
  }

  /**
   * Execute the context7 tool
   * 
   * @param args - Arguments for the context7 tool
   * @returns Promise<any> - Result of the context analysis
   */
  private async executeContext7Tool(args: any): Promise<any> {
    const {
      directory = this.context.cwd || process.cwd(),
      maxDepth = 3,
      includeFileContents = false,
      includePatterns = ['*'],
      excludePatterns = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt'],
      maxFileSize = 10240
    } = args;

    return await analyzeProjectContext({
      directory,
      maxDepth,
      includeFileContents,
      includePatterns,
      excludePatterns,
      maxFileSize
    });
  }

  /**
   * Format tool execution results for the AI
   * 
   * @param results - Array of tool execution results
   * @returns Formatted string representation of the results
   */
  formatResultsForAI(results: ToolExecutionResult[]): string {
    let formatted = '';
    
    for (const result of results) {
      formatted += `Tool: ${result.toolCall.name}\n`;
      formatted += `Arguments: ${JSON.stringify(result.toolCall.arguments, null, 2)}\n`;
      formatted += `Success: ${result.success}\n`;
      
      if (result.success) {
        formatted += `Result: ${JSON.stringify(result.result, null, 2)}\n`;
      } else {
        formatted += `Error: ${result.error}\n`;
      }
      
      formatted += `Execution Time: ${result.executionTime}ms\n`;
      formatted += '---\n';
    }
    
    return formatted;
  }

  /**
   * Convert tool execution results to AI messages
   * 
   * @param results - Array of tool execution results
   * @returns Array of AI messages representing the tool results
   */
  resultsToAIMessages(results: ToolExecutionResult[]): Array<{
    role: 'tool';
    content: string;
    toolCallId: string;
    toolName: string;
  }> {
    return results.map(result => ({
      role: 'tool' as const,
      content: result.success 
        ? JSON.stringify(result.result)
        : `Error: ${result.error}`,
      toolCallId: result.toolCall.id,
      toolName: result.toolCall.name
    }));
  }

  /**
   * Update the tool execution context
   * 
   * @param newContext - New context options to merge
   */
  updateContext(newContext: Partial<ToolExecutionContext>): void {
    this.context = { ...this.context, ...newContext };
  }

  /**
   * Get the current tool execution context
   * 
   * @returns The current context
   */
  getContext(): ToolExecutionContext {
    return { ...this.context };
  }
}

/**
 * Create a default tool integration instance
 * 
 * @param context - Optional tool execution context
 * @returns A new tool integration instance
 */
export function createToolIntegration(context?: ToolExecutionContext): ToolIntegration {
  return new ToolIntegration(context);
}

/**
 * Default export for the tool integration
 */
export default ToolIntegration;