/**
 * Tool Integration for the claudy application
 *
 * This module creates a system that allows the AI to use the 4 core tools,
 * implements function calling capabilities, parses AI responses to determine
 * when tools should be used, executes the appropriate tools, and returns
 * tool results back to the AI for further processing.
 */
import { ToolCall } from './client.js';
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
export declare class ToolIntegration {
    private context;
    /**
     * Create a new tool integration instance
     *
     * @param context - Tool execution context
     */
    constructor(context?: ToolExecutionContext);
    /**
     * Execute a tool call
     *
     * @param toolCall - The tool call to execute
     * @returns Promise<ToolExecutionResult> - The result of the tool execution
     */
    executeTool(toolCall: ToolCall): Promise<ToolExecutionResult>;
    /**
     * Execute multiple tool calls in parallel or sequence
     *
     * @param toolCalls - Array of tool calls to execute
     * @param parallel - Whether to execute tools in parallel (default: false)
     * @returns Promise<ToolExecutionResult[]> - Array of execution results
     */
    executeTools(toolCalls: ToolCall[], parallel?: boolean): Promise<ToolExecutionResult[]>;
    /**
     * Execute the write tool
     *
     * @param args - Arguments for the write tool
     * @returns Promise<any> - Result of the write operation
     */
    private executeWriteTool;
    /**
     * Execute the read tool
     *
     * @param args - Arguments for the read tool
     * @returns Promise<any> - Result of the read operation
     */
    private executeReadTool;
    /**
     * Execute the shell tool
     *
     * @param args - Arguments for the shell tool
     * @returns Promise<any> - Result of the shell command
     */
    private executeShellTool;
    /**
     * Execute the context7 tool
     *
     * @param args - Arguments for the context7 tool
     * @returns Promise<any> - Result of the context analysis
     */
    private executeContext7Tool;
    /**
     * Format tool execution results for the AI
     *
     * @param results - Array of tool execution results
     * @returns Formatted string representation of the results
     */
    formatResultsForAI(results: ToolExecutionResult[]): string;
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
    }>;
    /**
     * Update the tool execution context
     *
     * @param newContext - New context options to merge
     */
    updateContext(newContext: Partial<ToolExecutionContext>): void;
    /**
     * Get the current tool execution context
     *
     * @returns The current context
     */
    getContext(): ToolExecutionContext;
}
/**
 * Create a default tool integration instance
 *
 * @param context - Optional tool execution context
 * @returns A new tool integration instance
 */
export declare function createToolIntegration(context?: ToolExecutionContext): ToolIntegration;
/**
 * Default export for the tool integration
 */
export default ToolIntegration;
//# sourceMappingURL=toolIntegration.d.ts.map