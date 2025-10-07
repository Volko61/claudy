/**
 * Core tools for the claudy application
 * 
 * This module exports all the core tools that can be used by the AI assistant
 * to perform various operations like reading/writing files, executing commands,
 * and analyzing project context.
 */

// Write tool
export { writeToFile, WriteOptions, WriteResult } from './write.js';
export { default as writeTool } from './write.js';

// Read tool
export { readFromFile, ReadOptions, ReadResult } from './read.js';
export { default as readTool } from './read.js';

// Shell tool
export { executeShellCommand, executeInteractiveCommand, ShellOptions, ShellResult } from './shell.js';
export { default as shellTool } from './shell.js';

// Context7 tool
export { analyzeProjectContext, Context7Options, FileInfo, ProjectStructure, DependenciesInfo, Context7Result } from './context7.js';
export { default as context7Tool } from './context7.js';

// Import the functions for the tools object
import { writeToFile } from './write.js';
import { readFromFile } from './read.js';
import { executeShellCommand, executeInteractiveCommand } from './shell.js';
import { analyzeProjectContext } from './context7.js';

/**
 * Collection of all tools for easy access
 */
export const tools = {
  write: writeToFile,
  read: readFromFile,
  shell: executeShellCommand,
  shellInteractive: executeInteractiveCommand,
  context7: analyzeProjectContext
};

/**
 * Default export containing all tools
 */
export default tools;