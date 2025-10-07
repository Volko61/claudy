/**
 * Easter Eggs and Special Responses for Claudy AI Assistant
 *
 * This module contains special responses, ASCII art, holiday greetings,
 * and fun interactions for specific keywords and situations.
 */
import { PersonalityConfig } from './personalityConfig.js';
/**
 * ASCII art collection
 */
export declare const asciiArt: {
    robot: string;
    coffee: string;
    bug: string;
    success: string;
    thinking: string;
    wizard: string;
};
/**
 * Special keyword triggers and responses
 */
export declare const keywordTriggers: Record<string, string[]>;
/**
 * Special responses for different situations
 */
export declare const specialResponses: {
    joke: string[];
    coffee: string[];
    bug: string[];
    magic: string[];
    robot: string[];
    dance: string[];
    help: string[];
    success: string[];
    thinking: string[];
};
/**
 * Time-based greetings
 */
export declare function getTimeBasedGreeting(): string;
/**
 * Holiday and special day greetings
 */
export declare function getSpecialDayGreeting(): string | null;
/**
 * Check if a message contains any trigger keywords
 */
export declare function checkForKeywordTriggers(message: string): string | null;
/**
 * Get a random special response for a trigger
 */
export declare function getSpecialResponse(trigger: string): string;
/**
 * Get ASCII art for a trigger
 */
export declare function getAsciiArt(trigger: string): string;
/**
 * Achievement messages for completing tasks
 */
export declare const achievementMessages: string[];
/**
 * Get a random achievement message
 */
export declare function getAchievementMessage(): string;
/**
 * Check if Easter eggs should be shown based on config
 */
export declare function shouldShowEasterEggs(config: PersonalityConfig): boolean;
/**
 * Default export for Easter eggs
 */
declare const _default: {
    asciiArt: {
        robot: string;
        coffee: string;
        bug: string;
        success: string;
        thinking: string;
        wizard: string;
    };
    keywordTriggers: Record<string, string[]>;
    specialResponses: {
        joke: string[];
        coffee: string[];
        bug: string[];
        magic: string[];
        robot: string[];
        dance: string[];
        help: string[];
        success: string[];
        thinking: string[];
    };
    getTimeBasedGreeting: typeof getTimeBasedGreeting;
    getSpecialDayGreeting: typeof getSpecialDayGreeting;
    checkForKeywordTriggers: typeof checkForKeywordTriggers;
    getSpecialResponse: typeof getSpecialResponse;
    getAsciiArt: typeof getAsciiArt;
    achievementMessages: string[];
    getAchievementMessage: typeof getAchievementMessage;
    shouldShowEasterEggs: typeof shouldShowEasterEggs;
};
export default _default;
//# sourceMappingURL=easterEggs.d.ts.map