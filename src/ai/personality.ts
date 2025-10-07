/**
 * Personality Response Enhancers for Claudy AI Assistant
 * 
 * This module adds personality, humor, and charm to AI responses
 * while maintaining functionality and helpfulness.
 */

import { PersonalityConfig, shouldInjectHumor, getRandomHumorType, getHumorType } from './personalityConfig.js';
import { 
  getTimeBasedGreeting, 
  getSpecialDayGreeting, 
  checkForKeywordTriggers, 
  getSpecialResponse, 
  getAsciiArt,
  getAchievementMessage,
  shouldShowEasterEggs
} from './easterEggs.js';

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
export const programmingMetaphors = [
  "Think of this like organizing your digital closet - everything needs its proper place!",
  "Code is like a recipe - follow the steps, but don't be afraid to add your own spice!",
  "Debugging is like being a detective in a crime movie where you're also the murderer!",
  "Writing code is like building with LEGOs - start with the basics and create something amazing!",
  "Variables are like labeled boxes - put the right stuff in the right box!",
  "Functions are like machines - put in ingredients, get out results!",
  "Arrays are like shopping lists - keep things organized and in order!",
  "Loops are like doing laps - keep going until you reach your goal!",
  "Conditionals are like forks in the road - choose your path wisely!",
  "Objects are like Swiss Army knives - lots of useful tools in one package!"
];

/**
 * Encouraging messages for different situations
 */
export const encouragingMessages = {
  starting: [
    "Let's dive in and create something awesome! 🚀",
    "Time to work some coding magic! ✨",
    "Ready to build something amazing? Let's do this! 💪",
    "Adventure awaits in the land of code! 🗺️",
    "Let's turn those ideas into reality! 🌟"
  ],
  progress: [
    "You're doing great! Keep up the excellent work! 👍",
    "Look at you go! Making progress like a pro! 🎯",
    "Fantastic work! You're crushing this! 🔥",
    "Keep it up! Success is just around the corner! 🌈",
    "You're on fire! That's some impressive coding! ⚡"
  ],
  completion: [
    "Mission accomplished! You nailed it! 🎉",
    "Perfect execution! You're a coding superstar! ⭐",
    "Job well done! Your code is beautiful! 🎨",
    "Success! You've outdone yourself! 🏆",
    "Brilliant work! That's exactly what we needed! 💎"
  ],
  error: [
    "Don't worry! Even the best developers face bugs. We'll fix this together! 🤝",
    "Every error is just a learning opportunity in disguise! Let's figure this out! 🧩",
    "No problem! Errors are just the universe telling us to try something different! 🌟",
    "Don't sweat it! We'll debug this like the pros we are! 🔧",
    "Technical difficulties? More like opportunities for greatness! 🚀"
  ]
};

/**
 * Fun facts about programming and technology
 */
export const funFacts = [
  "Did you know? The first computer bug was an actual bug! A moth got stuck in a Harvard Mark II computer in 1947! 🦋",
  "Fun fact: The term 'bug' in programming came from Grace Hopper finding a moth causing a computer malfunction!",
  "Did you know? Python was named after Monty Python's Flying Circus, not the snake! 🐍",
  "Fun fact: JavaScript was created in just 10 days! Talk about rapid development! ⚡",
  "Did you know? The first computer programmer was a woman, Ada Lovelace, way back in the 1840s! 👩‍💻",
  "Fun fact: The QWERTY keyboard layout was designed to slow down typists to prevent jamming! ⌨️",
  "Did you know? The @ symbol was chosen for email because it meant 'at' and wasn't used in names! 📧",
  "Fun fact: The first domain name ever registered was Symbolics.com in 1985! 🌐",
  "Did you know? The term 'spam' for unwanted emails comes from a Monty Python sketch! 🤪",
  "Fun fact: The first computer mouse was made of wood! 🐭"
];

/**
 * Witty programming phrases and quotes
 */
export const wittyPhrases = [
  "There are only 10 types of people in the world: those who understand binary, and those who don't.",
  "Programming is like writing a book... except if you miss a single comma on page 126, the whole thing makes no sense.",
  "Code never lies, comments sometimes do.",
  "The best thing about a boolean is even if you are wrong, you are only off by a bit.",
  "Programming is the art of telling another human what one wants the computer to do.",
  "In order to be irreplaceable, one must always be different.",
  "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
  "First, solve the problem. Then, write the code.",
  "Experience is the name everyone gives to their mistakes.",
  "The only way to learn a new programming language is by writing programs in it."
];

/**
 * Inject humor into technical explanations
 */
export function injectHumor(explanation: string, config: PersonalityConfig): string {
  if (!shouldInjectHumor(config)) {
    return explanation;
  }

  const humorType = getRandomHumorType(config);
  if (!humorType) return explanation;

  const humorDef = getHumorType(humorType);
  const randomHumor = humorDef.examples[Math.floor(Math.random() * humorDef.examples.length)];

  // Insert humor at appropriate points in the explanation
  const sentences = explanation.split('. ');
  if (sentences.length > 2) {
    const insertIndex = Math.floor(sentences.length / 2);
    sentences.splice(insertIndex, 0, `\n\n*Random thought:* ${randomHumor}`);
    return sentences.join('. ');
  }

  return `${explanation}\n\n*Quick programming joke:* ${randomHumor}`;
}

/**
 * Add encouraging message based on context
 */
export function addEncouragement(context: ResponseContext, config: PersonalityConfig): string {
  if (!config.encouragementEnabled) {
    return context.originalResponse;
  }

  let encouragement = "";
  
  if (context.isError) {
    encouragement = encouragingMessages.error[Math.floor(Math.random() * encouragingMessages.error.length)];
  } else if (context.isSuccess) {
    encouragement = encouragingMessages.completion[Math.floor(Math.random() * encouragingMessages.completion.length)];
  } else if (context.hasToolResults) {
    encouragement = encouragingMessages.progress[Math.floor(Math.random() * encouragingMessages.progress.length)];
  } else {
    encouragement = encouragingMessages.starting[Math.floor(Math.random() * encouragingMessages.starting.length)];
  }

  return `${encouragement}\n\n${context.originalResponse}`;
}

/**
 * Add fun fact or programming metaphor
 */
export function addFunContent(context: ResponseContext, config: PersonalityConfig): string {
  if (!shouldInjectHumor(config)) {
    return context.originalResponse;
  }

  const useMetaphor = Math.random() > 0.5;
  const content = useMetaphor 
    ? programmingMetaphors[Math.floor(Math.random() * programmingMetaphors.length)]
    : funFacts[Math.floor(Math.random() * funFacts.length)];

  return `${context.originalResponse}\n\n💡 *Did you know?* ${content}`;
}

/**
 * Add time-based or special day greeting
 */
export function addGreeting(context: ResponseContext, config: PersonalityConfig): string {
  if (!config.timeBasedGreetings) {
    return context.originalResponse;
  }

  const specialGreeting = getSpecialDayGreeting();
  const timeGreeting = getTimeBasedGreeting();
  
  let greeting = specialGreeting || timeGreeting;
  
  // Add ASCII art if enabled and personality level is high enough
  if (config.asciiArtEnabled && config.personalityLevel >= 7) {
    const trigger = checkForKeywordTriggers(context.userMessage);
    if (trigger) {
      const art = getAsciiArt(trigger);
      return `${art}\n\n${greeting}\n\n${context.originalResponse}`;
    }
  }

  return `${greeting}\n\n${context.originalResponse}`;
}

/**
 * Handle keyword triggers and special responses
 */
export function handleKeywordTriggers(context: ResponseContext, config: PersonalityConfig): string | null {
  if (!shouldShowEasterEggs(config)) {
    return null;
  }

  const trigger = checkForKeywordTriggers(context.userMessage);
  if (!trigger) return null;

  const response = getSpecialResponse(trigger);
  const art = config.asciiArtEnabled ? getAsciiArt(trigger) : "";

  if (art) {
    return `${art}\n\n${response}\n\n${context.originalResponse}`;
  }

  return `${response}\n\n${context.originalResponse}`;
}

/**
 * Add achievement message for successful tasks
 */
export function addAchievement(context: ResponseContext, config: PersonalityConfig): string {
  if (!context.isSuccess || config.personalityLevel < 6) {
    return context.originalResponse;
  }

  const achievement = getAchievementMessage();
  return `${context.originalResponse}\n\n${achievement}`;
}

/**
 * Enhance response with personality based on configuration
 */
export function enhanceResponse(
  context: ResponseContext, 
  config: PersonalityConfig
): string {
  let enhancedResponse = context.originalResponse;

  // Handle keyword triggers first
  const triggerResponse = handleKeywordTriggers(context, config);
  if (triggerResponse) {
    return triggerResponse;
  }

  // Add greeting if this is the start of conversation
  if (context.conversationContext?.isNewConversation) {
    enhancedResponse = addGreeting({ ...context, originalResponse: enhancedResponse }, config);
  }

  // Add encouragement based on context
  enhancedResponse = addEncouragement({ ...context, originalResponse: enhancedResponse }, config);

  // Add achievement for successful tasks
  enhancedResponse = addAchievement({ ...context, originalResponse: enhancedResponse }, config);

  // Inject humor into technical explanations
  if (context.hasToolResults && !context.isError) {
    enhancedResponse = injectHumor(enhancedResponse, config);
  }

  // Add fun content occasionally
  if (Math.random() < 0.3) {
    enhancedResponse = addFunContent({ ...context, originalResponse: enhancedResponse }, config);
  }

  return enhancedResponse;
}

/**
 * Create response context from available data
 */
export function createResponseContext(
  originalResponse: string,
  userMessage: string,
  hasToolResults: boolean = false,
  isError: boolean = false,
  isSuccess: boolean = false,
  conversationContext?: any
): ResponseContext {
  return {
    originalResponse,
    userMessage,
    hasToolResults,
    isError,
    isSuccess,
    conversationContext
  };
}

/**
 * Default export for personality module
 */
export default {
  enhanceResponse,
  createResponseContext,
  programmingMetaphors,
  encouragingMessages,
  funFacts,
  wittyPhrases,
  injectHumor,
  addEncouragement,
  addFunContent,
  addGreeting,
  handleKeywordTriggers,
  addAchievement
};