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
export declare function writeToFile(options: WriteOptions): Promise<WriteResult>;
/**
 * Default export for the write tool
 */
export default writeToFile;
//# sourceMappingURL=write.d.ts.map