import * as fs from 'fs-extra';
import * as path from 'path';
/**
 * Supported programming languages for analysis
 */
export var SupportedLanguage;
(function (SupportedLanguage) {
    SupportedLanguage["JAVASCRIPT"] = "javascript";
    SupportedLanguage["TYPESCRIPT"] = "typescript";
    SupportedLanguage["PYTHON"] = "python";
    SupportedLanguage["JAVA"] = "java";
    SupportedLanguage["CSHARP"] = "csharp";
    SupportedLanguage["CPP"] = "cpp";
    SupportedLanguage["GO"] = "go";
    SupportedLanguage["RUST"] = "rust";
    SupportedLanguage["PHP"] = "php";
    SupportedLanguage["RUBY"] = "ruby";
})(SupportedLanguage || (SupportedLanguage = {}));
/**
 * Code Analyzer class for extracting relationships and structure from code files
 */
export class CodeAnalyzer {
    languageFileExtensions = {
        [SupportedLanguage.JAVASCRIPT]: ['.js', '.jsx', '.mjs', '.cjs'],
        [SupportedLanguage.TYPESCRIPT]: ['.ts', '.tsx'],
        [SupportedLanguage.PYTHON]: ['.py', '.pyw'],
        [SupportedLanguage.JAVA]: ['.java'],
        [SupportedLanguage.CSHARP]: ['.cs'],
        [SupportedLanguage.CPP]: ['.cpp', '.cxx', '.cc', '.c', '.hpp', '.hxx', '.hh', '.h'],
        [SupportedLanguage.GO]: ['.go'],
        [SupportedLanguage.RUST]: ['.rs'],
        [SupportedLanguage.PHP]: ['.php', '.phtml'],
        [SupportedLanguage.RUBY]: ['.rb', '.rbw']
    };
    /**
     * Detect the programming language based on file extension
     */
    detectLanguage(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        for (const [language, extensions] of Object.entries(this.languageFileExtensions)) {
            if (extensions.includes(ext)) {
                return language;
            }
        }
        return null;
    }
    /**
     * Analyze a single file and extract its structure
     */
    async analyzeFile(filePath, options = {}) {
        try {
            const language = this.detectLanguage(filePath);
            if (!language) {
                return null;
            }
            const content = await fs.readFile(filePath, 'utf8');
            const stats = await fs.stat(filePath);
            const analysis = {
                filePath,
                language,
                functions: [],
                classes: [],
                imports: [],
                exports: [],
                calls: [],
                dependencies: [],
                size: stats.size,
                lastModified: stats.mtime
            };
            // Parse based on language
            switch (language) {
                case SupportedLanguage.JAVASCRIPT:
                case SupportedLanguage.TYPESCRIPT:
                    this.parseJavaScriptTypeScript(content, analysis);
                    break;
                case SupportedLanguage.PYTHON:
                    this.parsePython(content, analysis);
                    break;
                case SupportedLanguage.JAVA:
                    this.parseJava(content, analysis);
                    break;
                // Add more language parsers as needed
                default:
                    // Basic parsing for unsupported languages
                    this.parseGeneric(content, analysis);
            }
            // Extract dependencies from imports
            analysis.dependencies = analysis.imports.map(imp => imp.module);
            return analysis;
        }
        catch (error) {
            console.error(`Error analyzing file ${filePath}:`, error);
            return null;
        }
    }
    /**
     * Parse JavaScript/TypeScript files
     */
    parseJavaScriptTypeScript(content, analysis) {
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            const lineNumber = index + 1;
            // Parse imports
            this.parseJSImport(trimmedLine, analysis, lineNumber);
            // Parse exports
            this.parseJSExport(trimmedLine, analysis, lineNumber);
            // Parse function declarations
            this.parseJSFunction(trimmedLine, analysis, lineNumber);
            // Parse class declarations
            this.parseJSClass(trimmedLine, analysis, lineNumber);
            // Parse function calls if enabled
            if (analysis.calls !== undefined) {
                this.parseJSCall(trimmedLine, analysis, lineNumber);
            }
        });
    }
    /**
     * Parse import statements in JavaScript/TypeScript
     */
    parseJSImport(line, analysis, lineNumber) {
        // ES6 imports
        const es6ImportRegex = /^import\s+(?:(?:\*\s+as\s+([^]+))|(?:(?:{([^}]+)})|(?:([^,\s]+)))\s+from\s+)?['"`]([^'"`]+)['"`]/;
        const match = line.match(es6ImportRegex);
        if (match) {
            const [, defaultImport, namedImports, singleImport, module] = match;
            const imports = [];
            if (defaultImport)
                imports.push(defaultImport);
            if (namedImports) {
                imports.push(...namedImports.split(',').map(s => s.trim().replace(/^.*as\s+/, '')));
            }
            if (singleImport)
                imports.push(singleImport);
            analysis.imports.push({
                module,
                imports: imports.length > 0 ? imports : ['default'],
                isDefault: !!defaultImport,
                isDynamic: false,
                lineNumber,
                filePath: analysis.filePath
            });
            return;
        }
        // Dynamic imports
        const dynamicImportRegex = /import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/;
        const dynamicMatch = line.match(dynamicImportRegex);
        if (dynamicMatch) {
            analysis.imports.push({
                module: dynamicMatch[1],
                imports: ['*'],
                isDefault: false,
                isDynamic: true,
                lineNumber,
                filePath: analysis.filePath
            });
        }
        // CommonJS require
        const requireRegex = /(?:const|let|var)\s+(?:{([^}]+)}|([^=\s]+))\s*=\s*require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/;
        const requireMatch = line.match(requireRegex);
        if (requireMatch) {
            const [, namedImports, defaultImport, module] = requireMatch;
            const imports = [];
            if (namedImports) {
                imports.push(...namedImports.split(',').map(s => s.trim()));
            }
            if (defaultImport)
                imports.push(defaultImport);
            analysis.imports.push({
                module,
                imports: imports.length > 0 ? imports : ['default'],
                isDefault: !!defaultImport,
                isDynamic: false,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse export statements in JavaScript/TypeScript
     */
    parseJSExport(line, analysis, lineNumber) {
        // Named exports
        const namedExportRegex = /^export\s+(?:const|let|var|function|class)\s+([^(\s{]+)/;
        const namedMatch = line.match(namedExportRegex);
        if (namedMatch) {
            analysis.exports.push({
                name: namedMatch[1],
                isDefault: false,
                isReExport: false,
                lineNumber,
                filePath: analysis.filePath
            });
            return;
        }
        // Default exports
        const defaultExportRegex = /^export\s+default\s+(?:class|function)?\s*([^(\s{]*)?/;
        const defaultMatch = line.match(defaultExportRegex);
        if (defaultMatch) {
            const name = defaultMatch[1] || 'default';
            analysis.exports.push({
                name,
                isDefault: true,
                isReExport: false,
                lineNumber,
                filePath: analysis.filePath
            });
            return;
        }
        // Re-exports
        const reExportRegex = /^export\s+{([^}]+)}\s+from\s+['"`]([^'"`]+)['"`]/;
        const reExportMatch = line.match(reExportRegex);
        if (reExportMatch) {
            const exports = reExportMatch[1].split(',').map(s => s.trim());
            exports.forEach(exp => {
                const [originalName, exportName] = exp.split(' as ').map(s => s.trim());
                analysis.exports.push({
                    name: exportName || originalName,
                    isDefault: false,
                    isReExport: true,
                    originalName: originalName !== exportName ? originalName : undefined,
                    lineNumber,
                    filePath: analysis.filePath
                });
            });
        }
    }
    /**
     * Parse function declarations in JavaScript/TypeScript
     */
    parseJSFunction(line, analysis, lineNumber) {
        // Function declarations
        const funcRegex = /^(?:export\s+)?(?:async\s+)?function\s+([^(\s]+)\s*\(([^)]*)\)/;
        const funcMatch = line.match(funcRegex);
        if (funcMatch) {
            const isAsync = line.includes('async');
            const isExported = line.includes('export');
            const params = this.parseParameters(funcMatch[2]);
            analysis.functions.push({
                name: funcMatch[1],
                parameters: params,
                isAsync,
                isExported,
                lineNumber,
                filePath: analysis.filePath
            });
            return;
        }
        // Arrow functions assigned to variables
        const arrowFuncRegex = /^(?:export\s+)?(?:const|let|var)\s+([^=\s]+)\s*=\s*(?:async\s+)?\(([^)]*)\)\s*=>/;
        const arrowMatch = line.match(arrowFuncRegex);
        if (arrowMatch) {
            const isAsync = line.includes('async');
            const isExported = line.includes('export');
            const params = this.parseParameters(arrowMatch[2]);
            analysis.functions.push({
                name: arrowMatch[1],
                parameters: params,
                isAsync,
                isExported,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse class declarations in JavaScript/TypeScript
     */
    parseJSClass(line, analysis, lineNumber) {
        const classRegex = /^(?:export\s+)?(?:abstract\s+)?class\s+([^(\s{]+)(?:\s+extends\s+([^\s{]+))?(?:\s+implements\s+([^{]+))?/;
        const match = line.match(classRegex);
        if (match) {
            const isExported = line.includes('export');
            const extendsClause = match[2];
            const implementsClause = match[3];
            const implementsList = implementsClause
                ? implementsClause.split(',').map(s => s.trim())
                : [];
            analysis.classes.push({
                name: match[1],
                isInterface: false,
                extends: extendsClause,
                implements: implementsList.length > 0 ? implementsList : undefined,
                methods: [],
                properties: [],
                isExported,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse function calls in JavaScript/TypeScript
     */
    parseJSCall(line, analysis, lineNumber) {
        // Simple function calls
        const callRegex = /(?:([^.()\s]+)\.)?([^\s(]+)\s*\(([^)]*)\)/g;
        let match;
        while ((match = callRegex.exec(line)) !== null) {
            const [, object, functionName, args] = match;
            // Skip if this is a function declaration
            if (line.includes('function') || line.includes('=>') || line.includes('=')) {
                continue;
            }
            const callArgs = args ? this.parseParameters(args) : [];
            analysis.calls.push({
                functionName,
                object: object || undefined,
                arguments: callArgs,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse Python files
     */
    parsePython(content, analysis) {
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            const lineNumber = index + 1;
            // Parse imports
            this.parsePythonImport(trimmedLine, analysis, lineNumber);
            // Parse function definitions
            this.parsePythonFunction(trimmedLine, analysis, lineNumber);
            // Parse class definitions
            this.parsePythonClass(trimmedLine, analysis, lineNumber);
            // Parse function calls
            if (analysis.calls !== undefined) {
                this.parsePythonCall(trimmedLine, analysis, lineNumber);
            }
        });
    }
    /**
     * Parse import statements in Python
     */
    parsePythonImport(line, analysis, lineNumber) {
        // Regular imports
        const importRegex = /^import\s+([^#\s]+)/;
        const importMatch = line.match(importRegex);
        if (importMatch) {
            const modules = importMatch[1].split(',').map(s => s.trim());
            modules.forEach(module => {
                analysis.imports.push({
                    module,
                    imports: [module],
                    isDefault: true,
                    isDynamic: false,
                    lineNumber,
                    filePath: analysis.filePath
                });
            });
            return;
        }
        // From imports
        const fromRegex = /^from\s+([^#\s]+)\s+import\s+(.+)/;
        const fromMatch = line.match(fromRegex);
        if (fromMatch) {
            const module = fromMatch[1];
            const imports = fromMatch[2].split(',').map(s => s.trim().replace(/^.*as\s+/, ''));
            analysis.imports.push({
                module,
                imports,
                isDefault: false,
                isDynamic: false,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse function definitions in Python
     */
    parsePythonFunction(line, analysis, lineNumber) {
        const funcRegex = /^(?:@[\w.]+\s+)*def\s+([^\s(]+)\s*\(([^)]*)\)/;
        const match = line.match(funcRegex);
        if (match) {
            const params = this.parseParameters(match[2]);
            analysis.functions.push({
                name: match[1],
                parameters: params,
                isAsync: line.includes('async'),
                isExported: true, // In Python, all functions are "exported"
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse class definitions in Python
     */
    parsePythonClass(line, analysis, lineNumber) {
        const classRegex = /^class\s+([^\s(]+)(?:\s*\(\s*([^\s)]+)\s*\))?/;
        const match = line.match(classRegex);
        if (match) {
            analysis.classes.push({
                name: match[1],
                isInterface: false,
                extends: match[2],
                methods: [],
                properties: [],
                isExported: true, // In Python, all classes are "exported"
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse function calls in Python
     */
    parsePythonCall(line, analysis, lineNumber) {
        // Simple function calls
        const callRegex = /(?:([^.()\s]+)\.)?([^\s(]+)\s*\(([^)]*)\)/g;
        let match;
        while ((match = callRegex.exec(line)) !== null) {
            const [, object, functionName, args] = match;
            // Skip if this is a function definition
            if (line.includes('def ') || line.includes('lambda ')) {
                continue;
            }
            const callArgs = args ? this.parseParameters(args) : [];
            analysis.calls.push({
                functionName,
                object: object || undefined,
                arguments: callArgs,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse Java files
     */
    parseJava(content, analysis) {
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            const lineNumber = index + 1;
            // Parse imports
            this.parseJavaImport(trimmedLine, analysis, lineNumber);
            // Parse class definitions
            this.parseJavaClass(trimmedLine, analysis, lineNumber);
            // Parse method definitions
            this.parseJavaMethod(trimmedLine, analysis, lineNumber);
        });
    }
    /**
     * Parse import statements in Java
     */
    parseJavaImport(line, analysis, lineNumber) {
        const importRegex = /^import\s+(?:static\s+)?([^;\s]+);?/;
        const match = line.match(importRegex);
        if (match) {
            const importPath = match[1];
            const parts = importPath.split('.');
            const name = parts[parts.length - 1];
            analysis.imports.push({
                module: importPath,
                imports: [name],
                isDefault: false,
                isDynamic: false,
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse class definitions in Java
     */
    parseJavaClass(line, analysis, lineNumber) {
        const classRegex = /^(?:public\s+|private\s+|protected\s+)?(?:abstract\s+|final\s+)?(?:class|interface)\s+([^\s<]+)(?:\s+extends\s+([^\s<]+))?(?:\s+implements\s+([^{]+))?/;
        const match = line.match(classRegex);
        if (match) {
            const isInterface = line.includes('interface');
            const extendsClause = match[2];
            const implementsClause = match[3];
            const implementsList = implementsClause
                ? implementsClause.split(',').map(s => s.trim())
                : [];
            analysis.classes.push({
                name: match[1],
                isInterface,
                extends: extendsClause,
                implements: implementsList.length > 0 ? implementsList : undefined,
                methods: [],
                properties: [],
                isExported: line.includes('public'),
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Parse method definitions in Java
     */
    parseJavaMethod(line, analysis, lineNumber) {
        const methodRegex = /^(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:final\s+)?(?:abstract\s+)?(?:[\w<>]+\s+)?([^\s(]+)\s*\(([^)]*)\)(?:\s*throws\s+[^{]+)?/;
        const match = line.match(methodRegex);
        if (match) {
            const params = this.parseParameters(match[2]);
            analysis.functions.push({
                name: match[1],
                parameters: params,
                isAsync: false,
                isExported: line.includes('public'),
                lineNumber,
                filePath: analysis.filePath
            });
        }
    }
    /**
     * Generic parsing for unsupported languages
     */
    parseGeneric(content, analysis) {
        // Basic regex patterns that work across many languages
        const lines = content.split('\n');
        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            const lineNumber = index + 1;
            // Try to find function-like patterns
            const funcPatterns = [
                /function\s+([^\s(]+)/,
                /def\s+([^\s(]+)/,
                /func\s+([^\s(]+)/,
                /([^\s(]+)\s*\([^)]*\)\s*{/
            ];
            for (const pattern of funcPatterns) {
                const match = trimmedLine.match(pattern);
                if (match) {
                    analysis.functions.push({
                        name: match[1],
                        parameters: [],
                        isAsync: false,
                        isExported: true,
                        lineNumber,
                        filePath: analysis.filePath
                    });
                    break;
                }
            }
        });
    }
    /**
     * Parse parameters from a parameter string
     */
    parseParameters(paramString) {
        if (!paramString.trim()) {
            return [];
        }
        return paramString
            .split(',')
            .map(param => param.trim())
            .map(param => {
            // Remove type annotations and default values
            const parts = param.split(/[=:]/);
            return parts[0].trim();
        })
            .filter(param => param.length > 0);
    }
    /**
     * Analyze a directory and return analysis for all supported files
     */
    async analyzeDirectory(options = {}) {
        const { directory = process.cwd(), maxDepth = 3, includePatterns = Object.values(this.languageFileExtensions).flat().map(ext => `*${ext}`), excludePatterns = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt'], followSymlinks = false } = options;
        const analyses = [];
        const rootPath = path.resolve(directory);
        // Recursive function to scan directories
        const scanDirectory = async (dirPath, currentDepth = 0) => {
            if (currentDepth > maxDepth)
                return;
            try {
                const items = await fs.readdir(dirPath);
                for (const item of items) {
                    const itemPath = path.join(dirPath, item);
                    const relativePath = path.relative(rootPath, itemPath);
                    // Check if item should be excluded
                    const shouldExclude = excludePatterns.some(pattern => {
                        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
                        return regex.test(item) || regex.test(relativePath);
                    });
                    if (shouldExclude)
                        continue;
                    // Check if item should be included
                    const shouldInclude = includePatterns.some(pattern => {
                        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
                        return regex.test(item) || regex.test(relativePath);
                    });
                    if (!shouldInclude)
                        continue;
                    const stats = await fs.stat(itemPath);
                    if (stats.isDirectory()) {
                        await scanDirectory(itemPath, currentDepth + 1);
                    }
                    else if (stats.isFile() || (followSymlinks && stats.isSymbolicLink())) {
                        const analysis = await this.analyzeFile(itemPath, options);
                        if (analysis) {
                            analyses.push(analysis);
                        }
                    }
                }
            }
            catch (error) {
                console.error(`Error scanning directory ${dirPath}:`, error);
            }
        };
        await scanDirectory(rootPath);
        return analyses;
    }
}
/**
 * Default export for the code analyzer
 */
export default CodeAnalyzer;
//# sourceMappingURL=analyzer.js.map