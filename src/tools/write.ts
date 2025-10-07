import fs from 'fs-extra';
import path from 'path';

/**
 * Options for the write tool
 */
export interface WriteOptions {
  /** The file path to write to */
  filePath: string;
  /** The content to write to the file */
  content: string;
  /** Whether to create directories if they don't exist (default: true) */
  createDirectories?: boolean;
  /** Whether to append to the file instead of overwriting (default: false) */
  append?: boolean;
  /** File encoding (default: 'utf8') */
  encoding?: BufferEncoding;
}

/**
 * Result of the write operation
 */
export interface WriteResult {
  /** Whether the operation was successful */
  success: boolean;
  /** The file path that was written to */
  filePath: string;
  /** Number of bytes written */
  bytesWritten: number;
  /** Error message if the operation failed */
  error?: string;
}

/**
 * Write content to a file, creating directories as needed
 * 
 * @param options - The write options
 * @returns Promise<WriteResult> - The result of the write operation
 */
export async function writeToFile(options: WriteOptions): Promise<WriteResult> {
  const {
    filePath,
    content,
    createDirectories = true,
    append = false,
    encoding = 'utf8'
  } = options;

  try {
    // Resolve the file path to an absolute path
    const absolutePath = path.resolve(filePath);
    
    // Create directories if they don't exist
    if (createDirectories) {
      const dir = path.dirname(absolutePath);
      await fs.ensureDir(dir);
    }
    
    // Write the file
    const buffer = Buffer.from(content, encoding);
    await fs.writeFile(absolutePath, buffer, { encoding, flag: append ? 'a' : 'w' });
    
    return {
      success: true,
      filePath: absolutePath,
      bytesWritten: buffer.length
    };
  } catch (error) {
    return {
      success: false,
      filePath,
      bytesWritten: 0,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Default export for the write tool
 */
export default writeToFile;