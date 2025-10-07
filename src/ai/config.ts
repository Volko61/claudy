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
export const defaultAIConfig: Partial<AIConfig> = {
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 4096,
  topP: 1.0,
  frequencyPenalty: 0.0,
  presencePenalty: 0.0,
  timeout: 60000,
  provider: 'openai',
};

/**
 * Available AI providers
 */
export const aiProviders: AIProvider[] = [
  {
    name: 'openai',
    displayName: 'OpenAI',
    defaultModel: 'gpt-4',
    models: [
      {
        id: 'gpt-4',
        displayName: 'GPT-4',
        provider: 'openai',
        maxContext: 8192,
        capabilities: ['text', 'function-calling'],
        costPer1KInput: 0.03,
        costPer1KOutput: 0.06,
      },
      {
        id: 'gpt-4-turbo',
        displayName: 'GPT-4 Turbo',
        provider: 'openai',
        maxContext: 128000,
        capabilities: ['text', 'function-calling', 'vision'],
        costPer1KInput: 0.01,
        costPer1KOutput: 0.03,
      },
      {
        id: 'gpt-3.5-turbo',
        displayName: 'GPT-3.5 Turbo',
        provider: 'openai',
        maxContext: 16384,
        capabilities: ['text', 'function-calling'],
        costPer1KInput: 0.001,
        costPer1KOutput: 0.002,
      },
    ],
  },
  {
    name: 'anthropic',
    displayName: 'Anthropic',
    defaultModel: 'claude-3-sonnet-20240229',
    models: [
      {
        id: 'claude-3-opus-20240229',
        displayName: 'Claude 3 Opus',
        provider: 'anthropic',
        maxContext: 200000,
        capabilities: ['text', 'function-calling', 'vision'],
        costPer1KInput: 0.015,
        costPer1KOutput: 0.075,
      },
      {
        id: 'claude-3-sonnet-20240229',
        displayName: 'Claude 3 Sonnet',
        provider: 'anthropic',
        maxContext: 200000,
        capabilities: ['text', 'function-calling', 'vision'],
        costPer1KInput: 0.003,
        costPer1KOutput: 0.015,
      },
      {
        id: 'claude-3-haiku-20240307',
        displayName: 'Claude 3 Haiku',
        provider: 'anthropic',
        maxContext: 200000,
        capabilities: ['text', 'function-calling', 'vision'],
        costPer1KInput: 0.00025,
        costPer1KOutput: 0.00125,
      },
    ],
  },
  {
    name: 'gateway',
    displayName: 'AI Gateway',
    defaultModel: 'gpt-4',
    apiEndpoint: 'https://api.openai.com/v1',
    requiredHeaders: ['Authorization'],
    models: [
      {
        id: 'gpt-4',
        displayName: 'GPT-4 (Gateway)',
        provider: 'gateway',
        maxContext: 8192,
        capabilities: ['text', 'function-calling'],
      },
      {
        id: 'gpt-4-turbo',
        displayName: 'GPT-4 Turbo (Gateway)',
        provider: 'gateway',
        maxContext: 128000,
        capabilities: ['text', 'function-calling', 'vision'],
      },
      {
        id: 'claude-3-sonnet-20240229',
        displayName: 'Claude 3 Sonnet (Gateway)',
        provider: 'gateway',
        maxContext: 200000,
        capabilities: ['text', 'function-calling', 'vision'],
      },
    ],
  },
];

/**
 * Tool definitions for the AI
 */
export const toolDefinitions: ToolDefinition[] = [
  {
    name: 'write',
    description: 'Write content to a file, creating directories as needed',
    parameters: {
      type: 'object',
      properties: {
        filePath: {
          type: 'string',
          description: 'The file path to write to'
        },
        content: {
          type: 'string',
          description: 'The content to write to the file'
        },
        createDirectories: {
          type: 'boolean',
          description: 'Whether to create directories if they don\'t exist (default: true)'
        },
        append: {
          type: 'boolean',
          description: 'Whether to append to the file instead of overwriting (default: false)'
        },
        encoding: {
          type: 'string',
          description: 'File encoding (default: \'utf8\')',
          enum: ['utf8', 'ascii', 'utf16le', 'ucs2', 'base64', 'latin1', 'binary', 'hex']
        }
      },
      required: ['filePath', 'content']
    }
  },
  {
    name: 'read',
    description: 'Read content from a file with various options',
    parameters: {
      type: 'object',
      properties: {
        filePath: {
          type: 'string',
          description: 'The file path to read from'
        },
        encoding: {
          type: 'string',
          description: 'File encoding (default: \'utf8\')',
          enum: ['utf8', 'ascii', 'utf16le', 'ucs2', 'base64', 'latin1', 'binary', 'hex']
        },
        includeLineNumbers: {
          type: 'boolean',
          description: 'Whether to include line numbers in the result (default: false)'
        },
        maxLines: {
          type: 'number',
          description: 'Maximum number of lines to read (default: all)'
        },
        startLine: {
          type: 'number',
          description: 'Start reading from this line number (1-indexed, default: 1)'
        }
      },
      required: ['filePath']
    }
  },
  {
    name: 'shell',
    description: 'Execute a shell command and return the output',
    parameters: {
      type: 'object',
      properties: {
        command: {
          type: 'string',
          description: 'The command to execute'
        },
        cwd: {
          type: 'string',
          description: 'Working directory for the command (default: current working directory)'
        },
        timeout: {
          type: 'number',
          description: 'Timeout in milliseconds (default: 30000)'
        },
        stream: {
          type: 'boolean',
          description: 'Whether to stream output in real-time (default: false)'
        }
      },
      required: ['command']
    }
  },
  {
    name: 'context7',
    description: 'Analyze and provide context about the current project structure',
    parameters: {
      type: 'object',
      properties: {
        directory: {
          type: 'string',
          description: 'The directory to analyze (default: current working directory)'
        },
        maxDepth: {
          type: 'number',
          description: 'Maximum depth to scan (default: 3)'
        },
        includeFileContents: {
          type: 'boolean',
          description: 'Whether to include file contents (default: false)'
        },
        includePatterns: {
          type: 'array',
          items: {
            type: 'string'
          },
          description: 'File patterns to include (default: all files)'
        },
        excludePatterns: {
          type: 'array',
          items: {
            type: 'string'
          },
          description: 'File patterns to exclude (default: [\'node_modules\', \'.git\', \'dist\'])'
        },
        maxFileSize: {
          type: 'number',
          description: 'Maximum file size to read in bytes (default: 10240)'
        }
      },
      required: []
    }
  }
];

/**
 * Get AI configuration from environment variables and defaults
 */
export function getAIConfig(): AIConfig {
  const apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.AI_GATEWAY_API_KEY;
  const provider = (process.env.AI_PROVIDER as 'openai' | 'anthropic' | 'gateway') || 'openai';
  const apiEndpoint = process.env.AI_API_ENDPOINT;
  
  if (!apiKey) {
    throw new Error('API key is required. Set OPENAI_API_KEY, ANTHROPIC_API_KEY, or AI_GATEWAY_API_KEY environment variable');
  }
  
  const config: AIConfig = {
    apiKey,
    ...defaultAIConfig,
    provider,
  };

  // Set provider-specific defaults
  if (provider === 'anthropic') {
    config.model = process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229';
  } else if (provider === 'gateway') {
    config.model = process.env.AI_MODEL || 'gpt-4';
    config.apiEndpoint = apiEndpoint || 'https://api.openai.com/v1';
    
    // Parse custom headers if provided
    const customHeadersStr = process.env.AI_CUSTOM_HEADERS;
    if (customHeadersStr) {
      try {
        config.customHeaders = JSON.parse(customHeadersStr);
      } catch (error) {
        console.warn('Failed to parse AI_CUSTOM_HEADERS:', error);
      }
    }
    
    // Parse gateway config if provided
    const gatewayConfigStr = process.env.AI_GATEWAY_CONFIG;
    if (gatewayConfigStr) {
      try {
        config.gatewayConfig = JSON.parse(gatewayConfigStr);
      } catch (error) {
        console.warn('Failed to parse AI_GATEWAY_CONFIG:', error);
      }
    }
  }
  
  return config;
}

/**
 * Get available AI providers
 */
export function getAIProviders(): AIProvider[] {
  return aiProviders;
}

/**
 * Get AI provider by name
 */
export function getAIProvider(name: string): AIProvider | undefined {
  return aiProviders.find(provider => provider.name === name);
}

/**
 * Get AI model by ID and provider
 */
export function getAIModel(modelId: string, provider?: string): AIModel | undefined {
  for (const aiProvider of aiProviders) {
    if (provider && aiProvider.name !== provider) continue;
    
    const model = aiProvider.models.find(m => m.id === modelId);
    if (model) return model;
  }
  return undefined;
}

/**
 * Get all available models
 */
export function getAvailableModels(provider?: string): AIModel[] {
  if (provider) {
    const aiProvider = getAIProvider(provider);
    return aiProvider?.models || [];
  }
  
  return aiProviders.flatMap(p => p.models);
}

/**
 * Get tool definitions in the format expected by the AI SDK
 */
export function getToolDefinitions() {
  return toolDefinitions.map(tool => ({
    type: 'function' as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters
    }
  }));
}