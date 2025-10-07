/**
 * AI Configuration for the claudy application
 *
 * This module defines the AI configuration options, model parameters,
 * and tool definitions for function calling.
 */
/**
 * Default AI configuration
 */
export const defaultAIConfig = {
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
export const aiProviders = [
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
export const toolDefinitions = [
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
export function getAIConfig() {
    const apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.AI_GATEWAY_API_KEY;
    const provider = process.env.AI_PROVIDER || 'openai';
    const apiEndpoint = process.env.AI_API_ENDPOINT;
    if (!apiKey) {
        throw new Error('API key is required. Set OPENAI_API_KEY, ANTHROPIC_API_KEY, or AI_GATEWAY_API_KEY environment variable');
    }
    const config = {
        apiKey,
        ...defaultAIConfig,
        provider,
    };
    // Set provider-specific defaults
    if (provider === 'anthropic') {
        config.model = process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229';
    }
    else if (provider === 'gateway') {
        config.model = process.env.AI_MODEL || 'gpt-4';
        config.apiEndpoint = apiEndpoint || 'https://api.openai.com/v1';
        // Parse custom headers if provided
        const customHeadersStr = process.env.AI_CUSTOM_HEADERS;
        if (customHeadersStr) {
            try {
                config.customHeaders = JSON.parse(customHeadersStr);
            }
            catch (error) {
                console.warn('Failed to parse AI_CUSTOM_HEADERS:', error);
            }
        }
        // Parse gateway config if provided
        const gatewayConfigStr = process.env.AI_GATEWAY_CONFIG;
        if (gatewayConfigStr) {
            try {
                config.gatewayConfig = JSON.parse(gatewayConfigStr);
            }
            catch (error) {
                console.warn('Failed to parse AI_GATEWAY_CONFIG:', error);
            }
        }
    }
    return config;
}
/**
 * Get available AI providers
 */
export function getAIProviders() {
    return aiProviders;
}
/**
 * Get AI provider by name
 */
export function getAIProvider(name) {
    return aiProviders.find(provider => provider.name === name);
}
/**
 * Get AI model by ID and provider
 */
export function getAIModel(modelId, provider) {
    for (const aiProvider of aiProviders) {
        if (provider && aiProvider.name !== provider)
            continue;
        const model = aiProvider.models.find(m => m.id === modelId);
        if (model)
            return model;
    }
    return undefined;
}
/**
 * Get all available models
 */
export function getAvailableModels(provider) {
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
        type: 'function',
        function: {
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters
        }
    }));
}
//# sourceMappingURL=config.js.map