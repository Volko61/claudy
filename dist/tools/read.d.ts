/**
 * Options for the read tool
 */
export interface ReadOptions {
    /** The file path to read from */
    filePath: string;
    /** File encoding (default: 'utf8') */
    encoding?: BufferEncoding;
    /** Whether to include line numbers in the result (default: false) */
    includeLineNumbers?: boolean;
    /** Maximum number of lines to read (default: all) */
    maxLines?: number;
    /** Start reading from this line number (1-indexed, default: 1) */
    startLine?: number;
}
/**
 * Result of the read operation
 */
export interface ReadResult {
    /** Whether the operation was successful */
    success: boolean;
    /** The file path that was read from */
    filePath: string;
    /** The content of the file */
    content: string;
    /** The content split into lines */
    lines: string[];
    /** Number of lines in the file */
    lineCount: number;
    /** File size in bytes */
    fileSize: number;
    /** Error message if the operation failed */
    error?: string;
}
/**
 * Read content from a file
 *
 * @param options - The read options
 * @returns Promise<ReadResult> - The result of the read operation
 */
export declare function readFromFile(options: ReadOptions): Promise<ReadResult>;
/**
 * Default export for the read tool
 */
export default readFromFile;
//# sourceMappingURL=read.d.ts.map