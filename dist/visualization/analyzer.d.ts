/**
 * Supported programming languages for analysis
 */
export declare enum SupportedLanguage {
    JAVASCRIPT = "javascript",
    TYPESCRIPT = "typescript",
    PYTHON = "python",
    JAVA = "java",
    CSHARP = "csharp",
    CPP = "cpp",
    GO = "go",
    RUST = "rust",
    PHP = "php",
    RUBY = "ruby"
}
/**
 * Information about a function or method
 */
export interface FunctionInfo {
    /** Function name */
    name: string;
    /** Function parameters */
    parameters: string[];
    /** Return type (if available) */
    returnType?: string;
    /** Whether this is an async function */
    isAsync: boolean;
    /** Whether this is an exported function */
    isExported: boolean;
    /** Line number where function is defined */
    lineNumber: number;
    /** The file containing this function */
    filePath: string;
}
/**
 * Information about a class or interface
 */
export interface ClassInfo {
    /** Class name */
    name: string;
    /** Whether this is an interface */
    isInterface: boolean;
    /** Parent class this extends */
    extends?: string;
    /** Interfaces this implements */
    implements?: string[];
    /** Methods in this class */
    methods: FunctionInfo[];
    /** Properties in this class */
    properties: string[];
    /** Whether this is an exported class */
    isExported: boolean;
    /** Line number where class is defined */
    lineNumber: number;
    /** The file containing this class */
    filePath: string;
}
/**
 * Information about an import statement
 */
export interface ImportInfo {
    /** The module being imported */
    module: string;
    /** What is being imported (specific items or default) */
    imports: string[];
    /** Whether this is a default import */
    isDefault: boolean;
    /** Whether this is a dynamic import */
    isDynamic: boolean;
    /** Line number where import is defined */
    lineNumber: number;
    /** The file containing this import */
    filePath: string;
}
/**
 * Information about an export statement
 */
export interface ExportInfo {
    /** What is being exported */
    name: string;
    /** Whether this is a default export */
    isDefault: boolean;
    /** Whether this is a re-export */
    isReExport: boolean;
    /** Original name if different from export name */
    originalName?: string;
    /** Line number where export is defined */
    lineNumber: number;
    /** The file containing this export */
    filePath: string;
}
/**
 * Information about a function call
 */
export interface CallInfo {
    /** Function being called */
    functionName: string;
    /** Object containing the function (if method call) */
    object?: string;
    /** Arguments passed to the function */
    arguments: string[];
    /** Line number where call is made */
    lineNumber: number;
    /** The file containing this call */
    filePath: string;
}
/**
 * Complete analysis of a code file
 */
export interface FileAnalysis {
    /** The file path */
    filePath: string;
    /** The detected language */
    language: SupportedLanguage;
    /** Functions found in the file */
    functions: FunctionInfo[];
    /** Classes found in the file */
    classes: ClassInfo[];
    /** Imports in the file */
    imports: ImportInfo[];
    /** Exports from the file */
    exports: ExportInfo[];
    /** Function calls within the file */
    calls: CallInfo[];
    /** File dependencies (based on imports) */
    dependencies: string[];
    /** File size in bytes */
    size: number;
    /** Last modified timestamp */
    lastModified: Date;
}
/**
 * Options for code analysis
 */
export interface AnalysisOptions {
    /** Directory to analyze (default: current working directory) */
    directory?: string;
    /** Maximum depth to scan (default: 3) */
    maxDepth?: number;
    /** File patterns to include (default: all supported files) */
    includePatterns?: string[];
    /** File patterns to exclude (default: ['node_modules', '.git', 'dist']) */
    excludePatterns?: string[];
    /** Whether to include function calls analysis (default: true) */
    includeCalls?: boolean;
    /** Whether to follow symlinks (default: false) */
    followSymlinks?: boolean;
}
/**
 * Code Analyzer class for extracting relationships and structure from code files
 */
export declare class CodeAnalyzer {
    private languageFileExtensions;
    /**
     * Detect the programming language based on file extension
     */
    detectLanguage(filePath: string): SupportedLanguage | null;
    /**
     * Analyze a single file and extract its structure
     */
    analyzeFile(filePath: string, options?: AnalysisOptions): Promise<FileAnalysis | null>;
    /**
     * Parse JavaScript/TypeScript files
     */
    private parseJavaScriptTypeScript;
    /**
     * Parse import statements in JavaScript/TypeScript
     */
    private parseJSImport;
    /**
     * Parse export statements in JavaScript/TypeScript
     */
    private parseJSExport;
    /**
     * Parse function declarations in JavaScript/TypeScript
     */
    private parseJSFunction;
    /**
     * Parse class declarations in JavaScript/TypeScript
     */
    private parseJSClass;
    /**
     * Parse function calls in JavaScript/TypeScript
     */
    private parseJSCall;
    /**
     * Parse Python files
     */
    private parsePython;
    /**
     * Parse import statements in Python
     */
    private parsePythonImport;
    /**
     * Parse function definitions in Python
     */
    private parsePythonFunction;
    /**
     * Parse class definitions in Python
     */
    private parsePythonClass;
    /**
     * Parse function calls in Python
     */
    private parsePythonCall;
    /**
     * Parse Java files
     */
    private parseJava;
    /**
     * Parse import statements in Java
     */
    private parseJavaImport;
    /**
     * Parse class definitions in Java
     */
    private parseJavaClass;
    /**
     * Parse method definitions in Java
     */
    private parseJavaMethod;
    /**
     * Generic parsing for unsupported languages
     */
    private parseGeneric;
    /**
     * Parse parameters from a parameter string
     */
    private parseParameters;
    /**
     * Analyze a directory and return analysis for all supported files
     */
    analyzeDirectory(options?: AnalysisOptions): Promise<FileAnalysis[]>;
}
/**
 * Default export for the code analyzer
 */
export default CodeAnalyzer;
//# sourceMappingURL=analyzer.d.ts.map