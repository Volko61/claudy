/**
 * Options for the shell tool
 */
export interface ShellOptions {
    /** The command to execute */
    command: string;
    /** Working directory for the command (default: current working directory) */
    cwd?: string;
    /** Environment variables for the command */
    env?: Record<string, string>;
    /** Timeout in milliseconds (default: 30000) */
    timeout?: number;
    /** Whether to stream output in real-time (default: false) */
    stream?: boolean;
    /** Callback function for real-time output when streaming is enabled */
    onOutput?: (data: string, isError: boolean) => void;
}
/**
 * Result of the shell command execution
 */
export interface ShellResult {
    /** Whether the command was executed successfully */
    success: boolean;
    /** The command that was executed */
    command: string;
    /** Standard output */
    stdout: string;
    /** Standard error */
    stderr: string;
    /** Exit code of the command */
    exitCode: number | null;
    /** Whether the command was timed out */
    timedOut: boolean;
    /** Execution time in milliseconds */
    executionTime: number;
    /** Error message if the operation failed */
    error?: string;
}
/**
 * Execute a shell command using node-pty for proper terminal emulation
 *
 * @param options - The shell options
 * @returns Promise<ShellResult> - The result of the command execution
 */
export declare function executeShellCommand(options: ShellOptions): Promise<ShellResult>;
/**
 * Execute a shell command interactively (for commands that require user input)
 *
 * @param options - The shell options
 * @returns Promise<ShellResult> - The result of the command execution
 */
export declare function executeInteractiveCommand(options: ShellOptions): Promise<ShellResult>;
/**
 * Default export for the shell tool
 */
export default executeShellCommand;
//# sourceMappingURL=shell.d.ts.map