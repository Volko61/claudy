/**
 * Documentation Generator
 * 
 * This module provides functions to automatically generate documentation
 * when tasks are completed, extracting relevant information from AI responses
 * and tool executions.
 */

import { ToolExecutionResult } from '../ai/toolIntegration.js';
import { DocumentationEntry, CodeSnippet, DocumentationMetadata } from './storage.js';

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
 * Default documentation generation options
 */
const DEFAULT_OPTIONS: DocumentationGenerationOptions = {
  includeCodeSnippets: true,
  includeExplanations: true,
  autoGenerateTags: true,
  includeToolDetails: true,
  maxSnippetLength: 2000
};

/**
 * Documentation Generator class
 */
export class DocumentationGenerator {
  private options: DocumentationGenerationOptions;

  /**
   * Create a new documentation generator instance
   * 
   * @param options - Generation options
   */
  constructor(options: Partial<DocumentationGenerationOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * Generate documentation from task completion context
   * 
   * @param context - Task completion context
   * @returns Generated documentation entry
   */
  generateDocumentation(context: TaskCompletionContext): Omit<DocumentationEntry, 'id' | 'createdAt' | 'updatedAt' | 'version'> {
    const taskDescription = this.extractTaskDescription(context);
    const codeSnippets = this.extractCodeSnippets(context);
    const explanation = this.generateExplanation(context);
    const metadata = this.generateMetadata(context);
    const tags = this.generateTags(context, taskDescription, explanation);
    const searchContent = this.generateSearchContent(taskDescription, explanation, tags);

    return {
      taskDescription,
      codeSnippets,
      explanation,
      metadata,
      tags,
      searchContent
    };
  }

  /**
   * Extract task description from context
   * 
   * @param context - Task completion context
   * @returns Task description
   */
  private extractTaskDescription(context: TaskCompletionContext): string {
    // Try to extract the main task from the user message
    const userMessage = context.userMessage.trim();
    
    // Look for common task patterns
    const taskPatterns = [
      /^(create|build|implement|write|add|fix|update|modify|remove|delete|generate)\s+(.+)$/i,
      /^(help me|can you|please|could you)\s+(.+)$/i,
      /^(i need|i want|i'd like)\s+(.+)$/i
    ];

    for (const pattern of taskPatterns) {
      const match = userMessage.match(pattern);
      if (match) {
        return match[2].trim();
      }
    }

    // If no pattern matches, use the first sentence of the user message
    const firstSentence = userMessage.split(/[.!?]/)[0];
    return firstSentence.length > 50 ? firstSentence.substring(0, 47) + '...' : firstSentence;
  }

  /**
   * Extract code snippets from tool results
   * 
   * @param context - Task completion context
   * @returns Array of code snippets
   */
  private extractCodeSnippets(context: TaskCompletionContext): CodeSnippet[] {
    const snippets: CodeSnippet[] = [];

    if (!this.options.includeCodeSnippets) {
      return snippets;
    }

    for (const toolResult of context.toolResults) {
      if (!toolResult.success) continue;

      switch (toolResult.toolCall.name) {
        case 'write':
          const writeSnippet = this.extractWriteSnippet(toolResult);
          if (writeSnippet) snippets.push(writeSnippet);
          break;
        
        case 'read':
          const readSnippet = this.extractReadSnippet(toolResult);
          if (readSnippet) snippets.push(readSnippet);
          break;
        
        case 'shell':
          const shellSnippet = this.extractShellSnippet(toolResult);
          if (shellSnippet) snippets.push(shellSnippet);
          break;
      }
    }

    return snippets;
  }

  /**
   * Extract code snippet from write tool result
   * 
   * @param toolResult - Tool execution result
   * @returns Code snippet or null
   */
  private extractWriteSnippet(toolResult: ToolExecutionResult): CodeSnippet | null {
    if (!toolResult.result) return null;

    const filePath = toolResult.toolCall.arguments.path as string;
    const content = toolResult.result as string;
    
    if (!content || content.trim().length === 0) return null;

    // Determine language from file extension
    const language = this.detectLanguage(filePath);
    
    // Truncate if too long
    const truncatedContent = content.length > this.options.maxSnippetLength
      ? content.substring(0, this.options.maxSnippetLength - 3) + '...'
      : content;

    return {
      language,
      code: truncatedContent,
      filePath,
      description: `Created/updated file: ${filePath}`
    };
  }

  /**
   * Extract code snippet from read tool result
   * 
   * @param toolResult - Tool execution result
   * @returns Code snippet or null
   */
  private extractReadSnippet(toolResult: ToolExecutionResult): CodeSnippet | null {
    if (!toolResult.result) return null;

    const filePath = toolResult.toolCall.arguments.path as string;
    const content = toolResult.result as string;
    
    if (!content || content.trim().length === 0) return null;

    const language = this.detectLanguage(filePath);
    
    // For read operations, show a smaller snippet
    const maxLength = Math.min(this.options.maxSnippetLength, 500);
    const truncatedContent = content.length > maxLength
      ? content.substring(0, maxLength - 3) + '...'
      : content;

    return {
      language,
      code: truncatedContent,
      filePath,
      description: `Read from file: ${filePath}`
    };
  }

  /**
   * Extract code snippet from shell tool result
   * 
   * @param toolResult - Tool execution result
   * @returns Code snippet or null
   */
  private extractShellSnippet(toolResult: ToolExecutionResult): CodeSnippet | null {
    const command = toolResult.toolCall.arguments.command as string;
    const result = toolResult.result as string;
    
    if (!command) return null;

    return {
      language: 'shell',
      code: command,
      description: result ? `Command output: ${result.substring(0, 100)}...` : 'Shell command executed'
    };
  }

  /**
   * Detect programming language from file path
   * 
   * @param filePath - File path
   * @returns Language string
   */
  private detectLanguage(filePath: string): string {
    const extension = filePath.split('.').pop()?.toLowerCase();
    
    const languageMap: Record<string, string> = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'cs': 'csharp',
      'php': 'php',
      'rb': 'ruby',
      'go': 'go',
      'rs': 'rust',
      'swift': 'swift',
      'kt': 'kotlin',
      'scala': 'scala',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'sass': 'sass',
      'less': 'less',
      'json': 'json',
      'xml': 'xml',
      'yaml': 'yaml',
      'yml': 'yaml',
      'md': 'markdown',
      'sql': 'sql',
      'sh': 'shell',
      'bash': 'shell',
      'zsh': 'shell',
      'fish': 'shell',
      'ps1': 'powershell'
    };

    return languageMap[extension || ''] || 'text';
  }

  /**
   * Generate explanation from context
   * 
   * @param context - Task completion context
   * @returns Generated explanation
   */
  private generateExplanation(context: TaskCompletionContext): string {
    if (!this.options.includeExplanations) {
      return '';
    }

    const explanationParts: string[] = [];

    // Add task summary
    if (context.success) {
      explanationParts.push('Task completed successfully.');
    } else {
      explanationParts.push('Task encountered issues during execution.');
    }

    // Add AI response summary
    if (context.aiResponse) {
      const aiSummary = this.summarizeText(context.aiResponse, 200);
      explanationParts.push(`AI Response: ${aiSummary}`);
    }

    // Add tool execution summary
    if (this.options.includeToolDetails && context.toolResults.length > 0) {
      const successfulTools = context.toolResults.filter(r => r.success).length;
      const totalTools = context.toolResults.length;
      
      explanationParts.push(`Executed ${successfulTools}/${totalTools} tool operations successfully.`);
      
      // Add details about specific tools
      for (const toolResult of context.toolResults) {
        if (toolResult.success) {
          const toolName = toolResult.toolCall.name;
          const toolSummary = this.summarizeToolResult(toolResult);
          explanationParts.push(`${toolName}: ${toolSummary}`);
        }
      }
    }

    // Add execution time if available
    if (context.executionTime) {
      explanationParts.push(`Execution time: ${context.executionTime}ms`);
    }

    return explanationParts.join(' ');
  }

  /**
   * Generate metadata from context
   * 
   * @param context - Task completion context
   * @returns Generated metadata
   */
  private generateMetadata(context: TaskCompletionContext): DocumentationMetadata {
    const toolsUsed = context.toolResults
      .filter(result => result.success)
      .map(result => result.toolCall.name);

    return {
      projectName: context.projectInfo?.name,
      taskType: this.inferTaskType(context),
      toolsUsed,
      success: context.success,
      executionTime: context.executionTime,
      userMessage: context.userMessage,
      aiResponse: context.aiResponse,
      workingDirectory: context.workingDirectory,
      context: {
        projectType: context.projectInfo?.type,
        technologies: context.projectInfo?.technology,
        toolCount: context.toolResults.length,
        successfulToolCount: toolsUsed.length
      }
    };
  }

  /**
   * Infer task type from context
   * 
   * @param context - Task completion context
   * @returns Inferred task type
   */
  private inferTaskType(context: TaskCompletionContext): DocumentationMetadata['taskType'] {
    const userMessage = context.userMessage.toLowerCase();
    const toolsUsed = context.toolResults.map(r => r.toolCall.name);

    // Check for file operations
    if (toolsUsed.includes('write') || toolsUsed.includes('read')) {
      return 'files';
    }

    // Check for shell operations
    if (toolsUsed.includes('shell')) {
      return 'shell';
    }

    // Check for code-related keywords
    const codeKeywords = ['code', 'function', 'class', 'method', 'variable', 'implement', 'create', 'build'];
    if (codeKeywords.some(keyword => userMessage.includes(keyword))) {
      return 'code';
    }

    // Check for documentation keywords
    const docKeywords = ['document', 'explain', 'describe', 'documentation', 'readme'];
    if (docKeywords.some(keyword => userMessage.includes(keyword))) {
      return 'documentation';
    }

    // Check for context keywords
    const contextKeywords = ['context', 'information', 'details', 'status', 'overview'];
    if (contextKeywords.some(keyword => userMessage.includes(keyword))) {
      return 'context';
    }

    return 'general';
  }

  /**
   * Generate tags from context
   * 
   * @param context - Task completion context
   * @param taskDescription - Task description
   * @param explanation - Explanation text
   * @returns Array of tags
   */
  private generateTags(
    context: TaskCompletionContext,
    taskDescription: string,
    explanation: string
  ): string[] {
    const tags: Set<string> = new Set();

    if (!this.options.autoGenerateTags) {
      return this.options.customTags || [];
    }

    // Add custom tags if provided
    if (this.options.customTags) {
      this.options.customTags.forEach(tag => tags.add(tag));
    }

    // Add task type as tag
    tags.add(this.inferTaskType(context));

    // Add tool names as tags
    context.toolResults.forEach(result => {
      if (result.success) {
        tags.add(result.toolCall.name);
      }
    });

    // Add success/failure tag
    tags.add(context.success ? 'successful' : 'failed');

    // Add project-related tags
    if (context.projectInfo?.name) {
      tags.add(`project:${context.projectInfo.name}`);
    }
    if (context.projectInfo?.type) {
      tags.add(context.projectInfo.type);
    }
    if (context.projectInfo?.technology) {
      context.projectInfo.technology.forEach(tech => tags.add(tech));
    }

    // Extract keywords from task description and explanation
    const keywords = this.extractKeywords(`${taskDescription} ${explanation}`);
    keywords.forEach(keyword => tags.add(keyword));

    return Array.from(tags).slice(0, 20); // Limit to 20 tags
  }

  /**
   * Generate search content
   * 
   * @param taskDescription - Task description
   * @param explanation - Explanation
   * @param tags - Tags array
   * @returns Search content string
   */
  private generateSearchContent(
    taskDescription: string,
    explanation: string,
    tags: string[]
  ): string {
    return `${taskDescription} ${explanation} ${tags.join(' ')}`;
  }

  /**
   * Summarize text to a maximum length
   * 
   * @param text - Text to summarize
   * @param maxLength - Maximum length
   * @returns Summarized text
   */
  private summarizeText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }

    // Try to break at word boundaries
    const truncated = text.substring(0, maxLength - 3);
    const lastSpace = truncated.lastIndexOf(' ');
    
    if (lastSpace > maxLength * 0.8) {
      return truncated.substring(0, lastSpace) + '...';
    }
    
    return truncated + '...';
  }

  /**
   * Summarize tool result
   * 
   * @param toolResult - Tool execution result
   * @returns Summary string
   */
  private summarizeToolResult(toolResult: ToolExecutionResult): string {
    const toolName = toolResult.toolCall.name;
    const args = toolResult.toolCall.arguments;
    const result = toolResult.result as string;

    switch (toolName) {
      case 'write':
        return `Wrote to ${args.path}`;
      case 'read':
        return `Read from ${args.path}`;
      case 'shell':
        return `Executed: ${args.command}`;
      default:
        return `Executed ${toolName}`;
    }
  }

  /**
   * Extract keywords from text
   * 
   * @param text - Text to extract keywords from
   * @returns Array of keywords
   */
  private extractKeywords(text: string): string[] {
    // Simple keyword extraction - in a production system,
    // you might want to use more sophisticated NLP
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3)
      .filter(word => !this.isStopWord(word));

    // Count word frequency
    const wordCount: Map<string, number> = new Map();
    words.forEach(word => {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    });

    // Return top keywords
    return Array.from(wordCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(entry => entry[0]);
  }

  /**
   * Check if a word is a stop word
   * 
   * @param word - Word to check
   * @returns True if stop word
   */
  private isStopWord(word: string): boolean {
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
      'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
      'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that',
      'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
      'what', 'where', 'when', 'why', 'how', 'who', 'which', 'whose'
    ]);
    
    return stopWords.has(word);
  }
}

/**
 * Create a default documentation generator instance
 * 
 * @param options - Optional generation options
 * @returns Documentation generator instance
 */
export function createDocumentationGenerator(options?: Partial<DocumentationGenerationOptions>): DocumentationGenerator {
  return new DocumentationGenerator(options);
}