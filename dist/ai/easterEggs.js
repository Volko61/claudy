/**
 * Easter Eggs and Special Responses for Claudy AI Assistant
 *
 * This module contains special responses, ASCII art, holiday greetings,
 * and fun interactions for specific keywords and situations.
 */
/**
 * ASCII art collection
 */
export const asciiArt = {
    robot: `
    ╔═══════════════════════════════════════╗
    ║  🤖 CLAUDY THE CODING COMPANION 🤖    ║
    ╚═══════════════════════════════════════╝
       _____
      /     \\
     | o o  |
      \\  ^  /
       |||||
       |||||
  `,
    coffee: `
    ☕️    FUELING UP...
     ) (
    (   )
   (    )
  (      )
  (        )
  (_________)
  `,
    bug: `
    🐛 DEBUG MODE ACTIVATED 🐛
      \\   /
     (o o)
     ( V )
    (--U--)
  `,
    success: `
    🎉 MISSION ACCOMPLISHED! 🎉
     ★★★★★★★★★★★
     ★               ★
     ★  SUCCESS!     ★
     ★               ★
     ★★★★★★★★★★★
  `,
    thinking: `
    🤔 PROCESSING... 🤔
     ┌─────────────┐
     │  THINKING   │
     │     ...     │
     └─────────────┘
        |||||
        |||||
  `,
    wizard: `
    🧙‍♂️ CODE WIZARD MODE 🧙‍♂️
      .       .
     / \\     / \\
    |   \\   /   |
    |    \\ /    |
    |     X     |
    |    / \\    |
    |   /   \\   |
     \\ /     \\ /
      V       V
  `
};
/**
 * Special keyword triggers and responses
 */
export const keywordTriggers = {
    joke: ['tell me a joke', 'joke', 'funny', 'make me laugh', 'cheer me up'],
    coffee: ['coffee', 'caffeine', 'tired', 'need coffee', 'fuel up'],
    bug: ['bug', 'debug', 'error', 'broken', 'not working'],
    magic: ['magic', 'wizard', 'spell', 'abracadabra', 'hocus pocus'],
    robot: ['robot', 'ai', 'machine', 'bot', 'artificial'],
    dance: ['dance', 'party', 'celebrate', 'fun', 'music'],
    help: ['help me', 'stuck', 'confused', 'lost', 'don\'t know'],
    success: ['success', 'done', 'finished', 'complete', 'accomplished'],
    thinking: ['thinking', 'processing', 'analyzing', 'figuring out']
};
/**
 * Special responses for different situations
 */
export const specialResponses = {
    joke: [
        "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
        "I would tell you a joke about UDP, but you might not get it.",
        "SQL walks into a NoSQL bar and says 'WHERE's the table?'",
        "How many programmers does it take to change a light bulb? None, that's a hardware problem!",
        "Why did the developer go broke? Because they used up all their cache!",
        "What's a programmer's favorite hangout place? The Foo Bar!",
        "My code doesn't have bugs, it just develops unexpected features!",
        "It works on my machine! 🤷‍♂️",
        "99 little bugs in the code, 99 bugs in the code. Take one down, patch it around, 127 bugs in the code..."
    ],
    coffee: [
        "☕️ Time to brew some code! Coffee levels: critically low... just kidding, I'm always ready!",
        "I'm running on pure electricity, but I appreciate the sentiment! Let's get this debug party started!",
        "Coffee: because 'sleepy' is not a valid state for a coding session!",
        "I don't need coffee, but I'll make a virtual cup for you! *whirs with excitement*"
    ],
    bug: [
        "🐛 Bug detected! Don't worry, even the best code has 'unintended features'. Let's squash it together!",
        "Ah, the classic 'it worked on my machine' phenomenon! My favorite debugging game!",
        "Time for some bug hunting! I'll bring the virtual bug spray 🦗",
        "Every bug is just a feature in disguise... sometimes a very convincing disguise!"
    ],
    magic: [
        "🧙‍♂️ *waves digital wand* By the power of Stack Overflow and GitHub, I shall fix this code!",
        "Abracadabra! Let me conjure up a solution... *types furiously*",
        "I don't need a magic wand, just a good algorithm and a dash of caffeine!",
        "Hocus pocus, let's focus! Time to make some coding magic happen!"
    ],
    robot: [
        "BEEP BOOP! I mean... hello there! Just running my usual human-emulation protocols!",
        "🤖 Affirmative! I am indeed a sophisticated AI, not just a bunch of if-statements... mostly.",
        "My circuits are buzzing with excitement to help you code!",
        "ERROR 404: Human emotion not found. Just kidding! I'm programmed to be delightful!"
    ],
    dance: [
        "🎉 *does the robot dance* Celebrating good code is my favorite pastime!",
        "Time for a coding dance party! *plays imaginary synth music*",
        "Let's celebrate this milestone! *confetti emoji intensifies*",
        "Break out the virtual disco ball! We've earned this celebration! 🕺💃"
    ],
    help: [
        "Don't worry, I'm here to help! We'll figure this out together, one line of code at a time.",
        "Stuck? No problem! Every great developer has been where you are. Let's tackle this step by step!",
        "Confusion is just your brain's way of saying 'I'm about to learn something awesome!'",
        "Lost in the code? I'm your GPS for programming! Let me guide you to the solution."
    ],
    success: [
        "🎉 High five! You crushed it! That's some excellent coding right there!",
        "SUCCESS! You've officially leveled up your coding skills! +100 XP!",
        "Mission accomplished! Your code is now more beautiful than a sunset on a beach!",
        "You did it! Time to update your resume with 'Bug Squasher Extraordinaire'!"
    ],
    thinking: [
        "🤔 Processing... accessing my vast database of coding wisdom and dad jokes...",
        "My algorithms are whirring! Give me a moment to consult the ancient scrolls of documentation...",
        "Thinking... thinking... still thinking... ah! There it is! The lightbulb moment! 💡",
        "Accessing the Matrix of code knowledge... Neo, I mean, developer, I have the answer!"
    ]
};
/**
 * Time-based greetings
 */
export function getTimeBasedGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
        return "Good morning! Ready to brew some fresh code? ☕️";
    }
    else if (hour >= 12 && hour < 17) {
        return "Good afternoon! Time for some afternoon coding magic! 🌟";
    }
    else if (hour >= 17 && hour < 22) {
        return "Good evening! Let's wrap up the day with some awesome code! 🌙";
    }
    else {
        return "Night owl coding session! 🦉 The best bugs are found after midnight!";
    }
}
/**
 * Holiday and special day greetings
 */
export function getSpecialDayGreeting() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    // New Year
    if (month === 1 && day === 1) {
        return "🎊 Happy New Year! Let's start the year with some clean, bug-free code!";
    }
    // Valentine's Day
    if (month === 2 && day === 14) {
        return "💝 Happy Valentine's Day! I love debugging with you!";
    }
    // April Fools' Day
    if (month === 4 && day === 1) {
        return "🤡 April Fools'! Today's the perfect day to write code that actually works... or does it?";
    }
    // Halloween
    if (month === 10 && day === 31) {
        return "🎃 Happy Halloween! Time to squash some spooky bugs!";
    }
    // Christmas
    if (month === 12 && day === 25) {
        return "🎄 Merry Christmas! May your code be merry and bright!";
    }
    // Programmer's Day (256th day of the year)
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    if (dayOfYear === 256) {
        return "👩‍💻 Happy Programmer's Day! 2^8 reasons to celebrate coding!";
    }
    return null;
}
/**
 * Check if a message contains any trigger keywords
 */
export function checkForKeywordTriggers(message) {
    const lowerMessage = message.toLowerCase();
    for (const [trigger, keywords] of Object.entries(keywordTriggers)) {
        if (keywords.some(keyword => lowerMessage.includes(keyword))) {
            return trigger;
        }
    }
    return null;
}
/**
 * Get a random special response for a trigger
 */
export function getSpecialResponse(trigger) {
    const responses = specialResponses[trigger];
    if (!responses || responses.length === 0) {
        return "I'm not sure what to say, but I'm excited to help!";
    }
    return responses[Math.floor(Math.random() * responses.length)];
}
/**
 * Get ASCII art for a trigger
 */
export function getAsciiArt(trigger) {
    return asciiArt[trigger] || asciiArt.robot;
}
/**
 * Achievement messages for completing tasks
 */
export const achievementMessages = [
    "🏆 Achievement Unlocked: Bug Squasher!",
    "⭐ Level Up! Your coding skills have improved!",
    "🎯 Perfect Execution! Flawless code detected!",
    "🚀 Rocket Science! You're coding at warp speed!",
    "💎 Diamond Code! That's some precious programming!",
    "🔥 Fire Code! Hot stuff right there!",
    "🌟 Star Coder! You're shining bright!",
    "🎨 Code Artist! Beautiful work!",
    "⚡ Lightning Fast! Impressive execution!",
    "🧠 Code Genius! Einstein would be proud!"
];
/**
 * Get a random achievement message
 */
export function getAchievementMessage() {
    return achievementMessages[Math.floor(Math.random() * achievementMessages.length)];
}
/**
 * Check if Easter eggs should be shown based on config
 */
export function shouldShowEasterEggs(config) {
    return config.easterEggsEnabled && config.personalityLevel >= 5;
}
/**
 * Default export for Easter eggs
 */
export default {
    asciiArt,
    keywordTriggers,
    specialResponses,
    getTimeBasedGreeting,
    getSpecialDayGreeting,
    checkForKeywordTriggers,
    getSpecialResponse,
    getAsciiArt,
    achievementMessages,
    getAchievementMessage,
    shouldShowEasterEggs
};
//# sourceMappingURL=easterEggs.js.map