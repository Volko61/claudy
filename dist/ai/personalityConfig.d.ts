/**
 * Personality Configuration for Claudy AI Assistant
 *
 * This module defines different personality modes, humor settings,
 * and configuration options for customizing Claudy's behavior.
 */
/**
 * Personality modes available for Claudy
 */
export type PersonalityMode = 'professional' | 'funny' | 'quirky' | 'enthusiastic' | 'supportive';
/**
 * Types of humor Claudy can use
 */
export type HumorType = 'puns' | 'jokes' | 'programming' | 'dad' | 'sarcastic' | 'random';
/**
 * Personality configuration interface
 */
export interface PersonalityConfig {
    /** Current personality mode */
    mode: PersonalityMode;
    /** Whether humor is enabled */
    humorEnabled: boolean;
    /** Frequency of humor injection (0.0-1.0) */
    humorFrequency: number;
    /** Types of humor to use */
    humorTypes: HumorType[];
    /** Whether to use Easter eggs */
    easterEggsEnabled: boolean;
    /** Whether to use ASCII art */
    asciiArtEnabled: boolean;
    /** Whether to use time-based greetings */
    timeBasedGreetings: boolean;
    /** Whether to show encouragement messages */
    encouragementEnabled: boolean;
    /** Maximum personality level (1.0-10.0) */
    personalityLevel: number;
}
/**
 * Default personality configuration
 */
export declare const defaultPersonalityConfig: PersonalityConfig;
/**
 * Personality mode definitions
 */
export declare const personalityModes: Record<PersonalityMode, {
    name: string;
    description: string;
    traits: string[];
    humorLevel: number;
    examplePhrases: string[];
}>;
/**
 * Humor type definitions with example content
 */
export declare const humorTypeDefinitions: Record<HumorType, {
    name: string;
    description: string;
    examples: string[];
}>;
/**
 * Get personality configuration with defaults
 */
export declare function getPersonalityConfig(config?: Partial<PersonalityConfig>): PersonalityConfig;
/**
 * Get personality mode definition
 */
export declare function getPersonalityMode(mode: PersonalityMode): {
    name: string;
    description: string;
    traits: string[];
    humorLevel: number;
    examplePhrases: string[];
};
/**
 * Get humor type definition
 */
export declare function getHumorType(type: HumorType): {
    name: string;
    description: string;
    examples: string[];
};
/**
 * Check if humor should be injected based on frequency
 */
export declare function shouldInjectHumor(config: PersonalityConfig): boolean;
/**
 * Get a random humor type from enabled types
 */
export declare function getRandomHumorType(config: PersonalityConfig): HumorType | null;
/**
 * Default export for personality configuration
 */
declare const _default: {
    defaultPersonalityConfig: PersonalityConfig;
    personalityModes: Record<PersonalityMode, {
        name: string;
        description: string;
        traits: string[];
        humorLevel: number;
        examplePhrases: string[];
    }>;
    humorTypeDefinitions: Record<HumorType, {
        name: string;
        description: string;
        examples: string[];
    }>;
    getPersonalityConfig: typeof getPersonalityConfig;
    getPersonalityMode: typeof getPersonalityMode;
    getHumorType: typeof getHumorType;
    shouldInjectHumor: typeof shouldInjectHumor;
    getRandomHumorType: typeof getRandomHumorType;
};
export default _default;
//# sourceMappingURL=personalityConfig.d.ts.map