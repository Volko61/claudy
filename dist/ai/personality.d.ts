/**
 * Personality Response Enhancers for Claudy AI Assistant
 *
 * This module adds personality, humor, and charm to AI responses
 * while maintaining functionality and helpfulness.
 */
import { PersonalityConfig } from './personalityConfig.js';
/**
 * Response context for personality enhancement
 */
export interface ResponseContext {
    /** Original AI response */
    originalResponse: string;
    /** User message that triggered the response */
    userMessage: string;
    /** Whether tools were executed */
    hasToolResults: boolean;
    /** Whether the response is an error */
    isError: boolean;
    /** Whether the task was successful */
    isSuccess: boolean;
    /** Current conversation context */
    conversationContext?: any;
}
/**
 * Programming metaphors and analogies
 */
export declare const programmingMetaphors: string[];
/**
 * Encouraging messages for different situations
 */
export declare const encouragingMessages: {
    starting: string[];
    progress: string[];
    completion: string[];
    error: string[];
};
/**
 * Fun facts about programming and technology
 */
export declare const funFacts: string[];
/**
 * Witty programming phrases and quotes
 */
export declare const wittyPhrases: string[];
/**
 * Inject humor into technical explanations
 */
export declare function injectHumor(explanation: string, config: PersonalityConfig): string;
/**
 * Add encouraging message based on context
 */
export declare function addEncouragement(context: ResponseContext, config: PersonalityConfig): string;
/**
 * Add fun fact or programming metaphor
 */
export declare function addFunContent(context: ResponseContext, config: PersonalityConfig): string;
/**
 * Add time-based or special day greeting
 */
export declare function addGreeting(context: ResponseContext, config: PersonalityConfig): string;
/**
 * Handle keyword triggers and special responses
 */
export declare function handleKeywordTriggers(context: ResponseContext, config: PersonalityConfig): string | null;
/**
 * Add achievement message for successful tasks
 */
export declare function addAchievement(context: ResponseContext, config: PersonalityConfig): string;
/**
 * Enhance response with personality based on configuration
 */
export declare function enhanceResponse(context: ResponseContext, config: PersonalityConfig): string;
/**
 * Create response context from available data
 */
export declare function createResponseContext(originalResponse: string, userMessage: string, hasToolResults?: boolean, isError?: boolean, isSuccess?: boolean, conversationContext?: any): ResponseContext;
/**
 * Default export for personality module
 */
declare const _default: {
    enhanceResponse: typeof enhanceResponse;
    createResponseContext: typeof createResponseContext;
    programmingMetaphors: string[];
    encouragingMessages: {
        starting: string[];
        progress: string[];
        completion: string[];
        error: string[];
    };
    funFacts: string[];
    wittyPhrases: string[];
    injectHumor: typeof injectHumor;
    addEncouragement: typeof addEncouragement;
    addFunContent: typeof addFunContent;
    addGreeting: typeof addGreeting;
    handleKeywordTriggers: typeof handleKeywordTriggers;
    addAchievement: typeof addAchievement;
};
export default _default;
//# sourceMappingURL=personality.d.ts.map