import fs from 'fs-extra';
import path from 'path';
/**
 * Read content from a file
 *
 * @param options - The read options
 * @returns Promise<ReadResult> - The result of the read operation
 */
export async function readFromFile(options) {
    const { filePath, encoding = 'utf8', includeLineNumbers = false, maxLines, startLine = 1 } = options;
    try {
        // Resolve the file path to an absolute path
        const absolutePath = path.resolve(filePath);
        // Check if file exists
        const exists = await fs.pathExists(absolutePath);
        if (!exists) {
            return {
                success: false,
                filePath: absolutePath,
                content: '',
                lines: [],
                lineCount: 0,
                fileSize: 0,
                error: `File does not exist: ${absolutePath}`
            };
        }
        // Get file stats
        const stats = await fs.stat(absolutePath);
        // Check if it's a file (not a directory)
        if (!stats.isFile()) {
            return {
                success: false,
                filePath: absolutePath,
                content: '',
                lines: [],
                lineCount: 0,
                fileSize: 0,
                error: `Path is not a file: ${absolutePath}`
            };
        }
        // Read the file content
        const content = await fs.readFile(absolutePath, { encoding });
        // Split into lines
        let lines = content.split(/\r?\n/);
        // Apply line range if specified
        if (startLine > 1 || maxLines) {
            const startIndex = startLine > 1 ? startLine - 1 : 0;
            const endIndex = maxLines ? Math.min(startIndex + maxLines, lines.length) : lines.length;
            lines = lines.slice(startIndex, endIndex);
        }
        // Format content with line numbers if requested
        let formattedContent = lines.join('\n');
        if (includeLineNumbers) {
            formattedContent = lines
                .map((line, index) => {
                const lineNumber = (startLine > 1 ? startLine - 1 : 0) + index + 1;
                return `${lineNumber} | ${line}`;
            })
                .join('\n');
        }
        return {
            success: true,
            filePath: absolutePath,
            content: formattedContent,
            lines,
            lineCount: lines.length,
            fileSize: stats.size
        };
    }
    catch (error) {
        return {
            success: false,
            filePath,
            content: '',
            lines: [],
            lineCount: 0,
            fileSize: 0,
            error: error instanceof Error ? error.message : String(error)
        };
    }
}
/**
 * Default export for the read tool
 */
export default readFromFile;
//# sourceMappingURL=read.js.map