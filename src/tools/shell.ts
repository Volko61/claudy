import { spawn } from 'node-pty';
import os from 'os';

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
export async function executeShellCommand(options: ShellOptions): Promise<ShellResult> {
  const {
    command,
    cwd = process.cwd(),
    env = process.env as Record<string, string>,
    timeout = 30000,
    stream = false,
    onOutput
  } = options;

  const startTime = Date.now();
  let stdout = '';
  let stderr = '';
  let exitCode: number | null = null;
  let timedOut = false;
  let resolved = false;

  return new Promise<ShellResult>((resolve) => {
    try {
      // Determine the shell to use based on the platform
      const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';
      
      // Create a pseudo-terminal
      const ptyProcess = spawn(shell, [], {
        name: 'xterm-color',
        cols: 80,
        rows: 30,
        cwd,
        env: { ...process.env, ...env }
      });

      // Set up timeout
      const timeoutId = setTimeout(() => {
        if (!resolved) {
          timedOut = true;
          resolved = true;
          ptyProcess.kill();
          resolve({
            success: false,
            command,
            stdout,
            stderr,
            exitCode: null,
            timedOut: true,
            executionTime: Date.now() - startTime,
            error: `Command timed out after ${timeout}ms`
          });
        }
      }, timeout);

      // Handle data from the pseudo-terminal
      ptyProcess.onData((data) => {
        stdout += data;
        if (stream && onOutput) {
          onOutput(data, false);
        }
      });

      // Handle errors
      ptyProcess.onExit(({ exitCode: code, signal }) => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeoutId);
          exitCode = code;
          
          // Check if command failed
          const success = exitCode === 0;
          
          resolve({
            success,
            command,
            stdout,
            stderr,
            exitCode,
            timedOut,
            executionTime: Date.now() - startTime,
            error: !success ? `Command exited with code ${exitCode}` : undefined
          });
        }
      });

      // Send the command to the pseudo-terminal
      ptyProcess.write(`${command}\r`);
      
      // Send exit command to close the shell
      ptyProcess.write('exit\r');
    } catch (error) {
      if (!resolved) {
        resolved = true;
        resolve({
          success: false,
          command,
          stdout,
          stderr,
          exitCode: null,
          timedOut,
          executionTime: Date.now() - startTime,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
  });
}

/**
 * Execute a shell command interactively (for commands that require user input)
 * 
 * @param options - The shell options
 * @returns Promise<ShellResult> - The result of the command execution
 */
export async function executeInteractiveCommand(options: ShellOptions): Promise<ShellResult> {
  // For interactive commands, we need to handle them differently
  // This is a simplified implementation - in a real scenario, you might want to
  // handle user input through a different mechanism
  
  const { command, ...rest } = options;
  
  // For now, we'll just execute the command without special handling
  // In a full implementation, you might want to set up a proper interactive session
  return executeShellCommand({
    command,
    ...rest,
    stream: true // Enable streaming by default for interactive commands
  });
}

/**
 * Default export for the shell tool
 */
export default executeShellCommand;