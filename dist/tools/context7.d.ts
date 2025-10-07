import { VisualizationType } from '../visualization/index.js';
/**
 * Options for the context7 tool
 */
export interface Context7Options {
    /** The directory to analyze (default: current working directory) */
    directory?: string;
    /** Maximum depth to scan (default: 3) */
    maxDepth?: number;
    /** Whether to include file contents (default: false) */
    includeFileContents?: boolean;
    /** File patterns to include (default: all files) */
    includePatterns?: string[];
    /** File patterns to exclude (default: ['node_modules', '.git', 'dist']) */
    excludePatterns?: string[];
    /** Maximum file size to read in bytes (default: 10240) */
    maxFileSize?: number;
    /** Whether to generate code visualization (default: false) */
    generateVisualization?: boolean;
    /** Type of visualization to generate */
    visualizationType?: VisualizationType;
    /** Whether to include code relationship analysis (default: false) */
    includeCodeAnalysis?: boolean;
}
/**
 * Information about a file or directory
 */
export interface FileInfo {
    /** The relative path from the analyzed directory */
    path: string;
    /** Whether this is a directory */
    isDirectory: boolean;
    /** File size in bytes (0 for directories) */
    size: number;
    /** File extension (empty for directories) */
    extension: string;
    /** Last modified timestamp */
    lastModified: Date;
    /** File content (if requested and file is not too large) */
    content?: string;
}
/**
 * Information about the project structure
 */
export interface ProjectStructure {
    /** The absolute path of the analyzed directory */
    rootPath: string;
    /** Information about files and directories */
    files: FileInfo[];
    /** Directories found at each level */
    directoriesByLevel: Record<number, string[]>;
    /** File types found and their counts */
    fileTypes: Record<string, number>;
    /** Total number of files */
    totalFiles: number;
    /** Total number of directories */
    totalDirectories: number;
    /** Total size of all files */
    totalSize: number;
}
/**
 * Information about project dependencies
 */
export interface DependenciesInfo {
    /** Dependencies from package.json if found */
    dependencies?: Record<string, string>;
    /** Dev dependencies from package.json if found */
    devDependencies?: Record<string, string>;
    /** Package manager detected */
    packageManager?: 'npm' | 'yarn' | 'pnpm' | 'unknown';
}
/**
 * Code visualization information
 */
export interface CodeVisualizationInfo {
    /** Whether visualization was generated */
    generated: boolean;
    /** Type of visualization generated */
    type?: VisualizationType;
    /** The visualization string */
    visualization?: string;
    /** Graph analysis statistics */
    graphStats?: {
        nodeCount: number;
        edgeCount: number;
        density: number;
        hasCycles: boolean;
        connectedComponents: number;
    };
    /** Code analysis summary */
    codeAnalysis?: {
        totalFunctions: number;
        totalClasses: number;
        totalDependencies: number;
        languageBreakdown: Record<string, number>;
    };
}
/**
 * Complete context information about the project
 */
export interface Context7Result {
    /** Whether the operation was successful */
    success: boolean;
    /** Project structure information */
    projectStructure: ProjectStructure;
    /** Dependencies information */
    dependencies: DependenciesInfo;
    /** Code visualization information */
    codeVisualization?: CodeVisualizationInfo;
    /** Error message if the operation failed */
    error?: string;
}
/**
 * Analyze and provide context about the current project
 *
 * @param options - The context7 options
 * @returns Promise<Context7Result> - The result of the context analysis
 */
export declare function analyzeProjectContext(options?: Context7Options): Promise<Context7Result>;
/**
 * Default export for the context7 tool
 */
export default analyzeProjectContext;
//# sourceMappingURL=context7.d.ts.map