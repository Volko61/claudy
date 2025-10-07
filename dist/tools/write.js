import fs from 'fs-extra';
import path from 'path';
/**
 * Write content to a file, creating directories as needed
 *
 * @param options - The write options
 * @returns Promise<WriteResult> - The result of the write operation
 */
export async function writeToFile(options) {
    const { filePath, content, createDirectories = true, append = false, encoding = 'utf8' } = options;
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
    }
    catch (error) {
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
//# sourceMappingURL=write.js.map