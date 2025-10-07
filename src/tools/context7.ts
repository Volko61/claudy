import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { VisualizationManager, VisualizationType } from '../visualization/index.js';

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
export async function analyzeProjectContext(options: Context7Options = {}): Promise<Context7Result> {
  const {
    directory = process.cwd(),
    maxDepth = 3,
    includeFileContents = false,
    includePatterns = ['*'],
    excludePatterns = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt'],
    maxFileSize = 10240, // 10KB
    generateVisualization = false,
    visualizationType = VisualizationType.ASCII_GRAPH,
    includeCodeAnalysis = false
  } = options;

  // Initialize visualization manager
  const visualizationManager = new VisualizationManager();

  try {
    const rootPath = path.resolve(directory);
    
    // Check if directory exists
    const exists = await fs.pathExists(rootPath);
    if (!exists) {
      return {
        success: false,
        projectStructure: {
          rootPath,
          files: [],
          directoriesByLevel: {},
          fileTypes: {},
          totalFiles: 0,
          totalDirectories: 0,
          totalSize: 0
        },
        dependencies: {},
        error: `Directory does not exist: ${rootPath}`
      };
    }
    
    // Check if it's a directory
    const stats = await fs.stat(rootPath);
    if (!stats.isDirectory()) {
      return {
        success: false,
        projectStructure: {
          rootPath,
          files: [],
          directoriesByLevel: {},
          fileTypes: {},
          totalFiles: 0,
          totalDirectories: 0,
          totalSize: 0
        },
        dependencies: {},
        error: `Path is not a directory: ${rootPath}`
      };
    }
    
    // Scan the directory structure
    const files: FileInfo[] = [];
    const directoriesByLevel: Record<number, string[]> = {};
    const fileTypes: Record<string, number> = {};
    let totalFiles = 0;
    let totalDirectories = 0;
    let totalSize = 0;
    
    // Recursive function to scan directories
    async function scanDirectory(dirPath: string, currentDepth: number = 0): Promise<void> {
      if (currentDepth > maxDepth) return;
      
      const items = await fs.readdir(dirPath);
      
      for (const item of items) {
        const itemPath = path.join(dirPath, item);
        const relativePath = path.relative(rootPath, itemPath);
        const itemStats = await fs.stat(itemPath);
        
        // Check if item should be excluded
        const shouldExclude = excludePatterns.some(pattern => {
          const regex = new RegExp(pattern.replace(/\*/g, '.*'));
          return regex.test(item) || regex.test(relativePath);
        });
        
        if (shouldExclude) continue;
        
        // Check if item should be included
        const shouldInclude = includePatterns.some(pattern => {
          const regex = new RegExp(pattern.replace(/\*/g, '.*'));
          return regex.test(item) || regex.test(relativePath);
        });
        
        if (!shouldInclude) continue;
        
        const fileInfo: FileInfo = {
          path: relativePath,
          isDirectory: itemStats.isDirectory(),
          size: itemStats.size,
          extension: itemStats.isDirectory() ? '' : path.extname(item),
          lastModified: itemStats.mtime
        };
        
        if (itemStats.isDirectory()) {
          totalDirectories++;
          if (!directoriesByLevel[currentDepth]) {
            directoriesByLevel[currentDepth] = [];
          }
          directoriesByLevel[currentDepth].push(relativePath);
          
          // Recursively scan subdirectories
          await scanDirectory(itemPath, currentDepth + 1);
        } else {
          totalFiles++;
          totalSize += itemStats.size;
          
          // Track file types
          const ext = fileInfo.extension || 'no-extension';
          fileTypes[ext] = (fileTypes[ext] || 0) + 1;
          
          // Read file content if requested and file is not too large
          if (includeFileContents && itemStats.size <= maxFileSize) {
            try {
              fileInfo.content = await fs.readFile(itemPath, 'utf8');
            } catch (error) {
              // Skip files that can't be read as text
              fileInfo.content = `[Binary file or unreadable: ${error instanceof Error ? error.message : String(error)}]`;
            }
          }
        }
        
        files.push(fileInfo);
      }
    }
    
    await scanDirectory(rootPath);
    
    // Analyze dependencies
    const dependencies: DependenciesInfo = {
      packageManager: 'unknown'
    };
    
    // Check for package.json
    const packageJsonPath = path.join(rootPath, 'package.json');
    if (await fs.pathExists(packageJsonPath)) {
      try {
        const packageJson = await fs.readJson(packageJsonPath);
        dependencies.dependencies = packageJson.dependencies || {};
        dependencies.devDependencies = packageJson.devDependencies || {};
        
        // Detect package manager
        if (await fs.pathExists(path.join(rootPath, 'pnpm-lock.yaml'))) {
          dependencies.packageManager = 'pnpm';
        } else if (await fs.pathExists(path.join(rootPath, 'yarn.lock'))) {
          dependencies.packageManager = 'yarn';
        } else if (await fs.pathExists(path.join(rootPath, 'package-lock.json'))) {
          dependencies.packageManager = 'npm';
        }
      } catch (error) {
        // Ignore errors reading package.json
      }
    }
    
    const projectStructure: ProjectStructure = {
      rootPath,
      files,
      directoriesByLevel,
      fileTypes,
      totalFiles,
      totalDirectories,
      totalSize
    };

    // Generate code visualization if requested
    let codeVisualization: CodeVisualizationInfo | undefined;
    if (generateVisualization || includeCodeAnalysis) {
      try {
        const analysisResult = await visualizationManager.analyzeCode({
          directory: rootPath,
          options: {
            maxDepth,
            includePatterns: includePatterns.filter(p => !p.includes('*') || p === '*'),
            excludePatterns,
            includeCalls: true
          }
        });

        if (generateVisualization && analysisResult.graphs.has('dependency')) {
          const dependencyGraph = analysisResult.graphs.get('dependency')!;
          const graphAnalysis = analysisResult.graphAnalyses.get('dependency')!;
          
          const visualization = visualizationManager.generateVisualization({
            graph: dependencyGraph,
            type: visualizationType,
            options: {
              type: visualizationType,
              maxWidth: 100,
              maxHeight: 30,
              showStats: false
            }
          });

          codeVisualization = {
            generated: true,
            type: visualizationType,
            visualization: visualization?.visualization,
            graphStats: {
              nodeCount: graphAnalysis.nodeCount,
              edgeCount: graphAnalysis.edgeCount,
              density: graphAnalysis.density,
              hasCycles: graphAnalysis.hasCycles,
              connectedComponents: graphAnalysis.connectedComponents.length
            }
          };
        } else if (includeCodeAnalysis) {
          const languageBreakdown: Record<string, number> = {};
          for (const analysis of analysisResult.analyses) {
            languageBreakdown[analysis.language] = (languageBreakdown[analysis.language] || 0) + 1;
          }

          codeVisualization = {
            generated: false,
            codeAnalysis: {
              totalFunctions: analysisResult.metadata.totalFunctions,
              totalClasses: analysisResult.metadata.totalClasses,
              totalDependencies: analysisResult.metadata.totalDependencies,
              languageBreakdown
            }
          };
        }
      } catch (error) {
        console.warn('Error generating code visualization:', error);
        codeVisualization = {
          generated: false
        };
      }
    }
    
    return {
      success: true,
      projectStructure,
      dependencies,
      codeVisualization
    };
  } catch (error) {
    return {
      success: false,
      projectStructure: {
        rootPath: path.resolve(directory),
        files: [],
        directoriesByLevel: {},
        fileTypes: {},
        totalFiles: 0,
        totalDirectories: 0,
        totalSize: 0
      },
      dependencies: {},
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Default export for the context7 tool
 */
export default analyzeProjectContext;