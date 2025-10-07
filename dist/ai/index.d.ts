/**
 * AI Module Index for the claudy application
 *
 * This module exports the AI manager and other necessary components
 * for easy integration with the UI components.
 */
export { AIManager, createAIManager } from './manager.js';
export type { ConversationContext, AIManagerResponse } from './manager.js';
export { AIClient, createAIClient } from './client.js';
export type { AIMessage, AIResponse, ToolCall } from './client.js';
export { ToolIntegration, createToolIntegration } from './toolIntegration.js';
export type { ToolExecutionResult, ToolExecutionContext } from './toolIntegration.js';
export { getAIConfig, getToolDefinitions, defaultAIConfig, toolDefinitions } from './config.js';
export type { AIConfig, ToolDefinition } from './config.js';
export { getSystemPrompt, getTaskPrompt, getCombinedPrompt, SYSTEM_PROMPT, CODE_GENERATION_PROMPT, FILE_OPERATIONS_PROMPT, SHELL_COMMANDS_PROMPT, DOCUMENTATION_PROMPT, PROJECT_CONTEXT_PROMPT } from './prompts.js';
export { PersonalityConfig, PersonalityMode, HumorType, getPersonalityConfig, getPersonalityMode, getHumorType, shouldInjectHumor, getRandomHumorType, defaultPersonalityConfig, personalityModes, humorTypeDefinitions } from './personalityConfig.js';
export { enhanceResponse, createResponseContext, programmingMetaphors, encouragingMessages, funFacts, wittyPhrases, injectHumor, addEncouragement, addFunContent, addGreeting, handleKeywordTriggers, addAchievement } from './personality.js';
export { asciiArt, keywordTriggers, specialResponses, getTimeBasedGreeting, getSpecialDayGreeting, checkForKeywordTriggers, getSpecialResponse, getAsciiArt, achievementMessages, getAchievementMessage, shouldShowEasterEggs } from './easterEggs.js';
export { AIManager as default } from './manager.js';
//# sourceMappingURL=index.d.ts.map