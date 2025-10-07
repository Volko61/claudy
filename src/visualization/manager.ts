import * as path from 'path';
import { CodeAnalyzer, FileAnalysis, AnalysisOptions } from './analyzer.js';
import { GraphBuilder, Graph, GraphBuilderOptions, GraphAnalysis } from './graphBuilder.js';
import { VisualizationGenerator, VisualizationOptions, VisualizationResult, VisualizationType } from './visualizer.js';
import { CodeRelationshipTracker, CodeSnapshot, SnapshotDiff, TrackingOptions } from './tracker.js';

/**
 * Visualization manager configuration
 */
export interface VisualizationManagerConfig {
  /** Default analysis options */
  defaultAnalysisOptions?: AnalysisOptions;
  /** Default graph builder options */
  defaultGraphOptions?: GraphBuilderOptions;
  /** Default visualization options */
  defaultVisualizationOptions?: VisualizationOptions;
  /** Default tracking options */
  defaultTrackingOptions?: TrackingOptions;
  /** Cache directory for analysis results */
  cacheDir?: string;
  /** Whether to enable caching */
  enableCache?: boolean;
  /** Maximum cache age in milliseconds */
  maxCacheAge?: number;
}

/**
 * Analysis request interface
 */
export interface AnalysisRequest {
  /** Directory to analyze */
  directory?: string;
  /** Analysis options */
  options?: AnalysisOptions;
  /** Whether to use cache */
  useCache?: boolean;
}

/**
 * Graph generation request interface
 */
export interface GraphRequest {
  /** Analyses to use for graph generation */
  analyses?: FileAnalysis[];
  /** Type of graph to generate */
  graphType?: 'dependency' | 'call' | 'inheritance';
  /** Graph builder options */
  options?: GraphBuilderOptions;
}

/**
 * Visualization request interface
 */
export interface VisualizationRequest {
  /** Graph to visualize */
  graph?: Graph;
  /** Visualization type */
  type?: VisualizationType;
  /** Visualization options */
  options?: VisualizationOptions;
}

/**
 * Tracking request interface
 */
export interface TrackingRequest {
  /** Name for the snapshot */
  name: string;
  /** Description for the snapshot */
  description?: string;
  /** Analyses to include in snapshot */
  analyses?: FileAnalysis[];
  /** Whether to create a snapshot */
  createSnapshot?: boolean;
}

/**
 * Complete analysis result
 */
export interface AnalysisResult {
  /** File analyses */
  analyses: FileAnalysis[];
  /** Generated graphs */
  graphs: Map<string, Graph>;
  /** Visualizations */
  visualizations: Map<string, VisualizationResult>;
  /** Graph analyses */
  graphAnalyses: Map<string, GraphAnalysis>;
  /** Metadata about the analysis */
  metadata: {
    timestamp: Date;
    directory: string;
    totalFiles: number;
    totalFunctions: number;
    totalClasses: number;
    totalDependencies: number;
    analysisDuration: number;
  };
}

/**
 * Visualization Manager class that orchestrates the entire visualization system
 */
export class VisualizationManager {
  private analyzer: CodeAnalyzer;
  private graphBuilder: GraphBuilder;
  private visualizer: VisualizationGenerator;
  private tracker: CodeRelationshipTracker;
  private config: VisualizationManagerConfig;
  private analysisCache: Map<string, { result: FileAnalysis[]; timestamp: Date }> = new Map();

  constructor(config: VisualizationManagerConfig = {}) {
    this.config = {
      defaultAnalysisOptions: {
        maxDepth: 3,
        includePatterns: ['*'],
        excludePatterns: ['node_modules', '.git', 'dist', 'build'],
        includeCalls: true,
        followSymlinks: false
      },
      defaultGraphOptions: {
        includeFunctions: true,
        includeClasses: true,
        includeCalls: false,
        includeInheritance: true,
        includeDependencies: true,
        groupByFile: false
      },
      defaultVisualizationOptions: {
        type: VisualizationType.ASCII_GRAPH,
        maxWidth: 120,
        maxHeight: 40,
        showDetails: true,
        showEdgeLabels: true,
        useColors: true,
        showStats: true
      },
      defaultTrackingOptions: {
        maxSnapshots: 50,
        autoTrack: false,
        trackInterval: 60000
      },
      cacheDir: path.join(process.cwd(), '.claudy', 'cache'),
      enableCache: true,
      maxCacheAge: 30 * 60 * 1000, // 30 minutes
      ...config
    };

    this.analyzer = new CodeAnalyzer();
    this.graphBuilder = new GraphBuilder();
    this.visualizer = new VisualizationGenerator();
    this.tracker = new CodeRelationshipTracker(this.config.defaultTrackingOptions);
  }

  /**
   * Analyze code files and return complete analysis
   */
  async analyzeCode(request: AnalysisRequest = {}): Promise<AnalysisResult> {
    const startTime = Date.now();
    const {
      directory = process.cwd(),
      options = this.config.defaultAnalysisOptions,
      useCache = this.config.enableCache
    } = request;

    // Check cache first
    const cacheKey = this.getCacheKey(directory, options || {});
    let analyses: FileAnalysis[] = [];

    if (useCache) {
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        analyses = cached;
      }
    }

    // Perform analysis if not in cache
    if (analyses.length === 0) {
      analyses = await this.analyzer.analyzeDirectory({ ...options, directory });
      
      if (useCache) {
        this.saveToCache(cacheKey, analyses);
      }
    }

    // Generate graphs
    const graphs = new Map<string, Graph>();
    const graphAnalyses = new Map<string, GraphAnalysis>();

    // Dependency graph
    const dependencyGraph = this.graphBuilder.buildDependencyGraph(analyses, this.config.defaultGraphOptions);
    graphs.set('dependency', dependencyGraph);
    graphAnalyses.set('dependency', this.graphBuilder.analyzeGraph(dependencyGraph));

    // Call graph
    const callGraph = this.graphBuilder.buildCallGraph(analyses, this.config.defaultGraphOptions);
    graphs.set('call', callGraph);
    graphAnalyses.set('call', this.graphBuilder.analyzeGraph(callGraph));

    // Inheritance graph
    const inheritanceGraph = this.graphBuilder.buildInheritanceGraph(analyses, this.config.defaultGraphOptions);
    graphs.set('inheritance', inheritanceGraph);
    graphAnalyses.set('inheritance', this.graphBuilder.analyzeGraph(inheritanceGraph));

    // Generate visualizations
    const visualizations = new Map<string, VisualizationResult>();

    for (const [graphType, graph] of graphs.entries()) {
      const visualization = this.visualizer.generateVisualization(
        graph,
        this.config.defaultVisualizationOptions!
      );
      visualizations.set(graphType, visualization);
    }

    // Calculate metadata
    const endTime = Date.now();
    const metadata = {
      timestamp: new Date(),
      directory,
      totalFiles: analyses.length,
      totalFunctions: analyses.reduce((sum, a) => sum + a.functions.length, 0),
      totalClasses: analyses.reduce((sum, a) => sum + a.classes.length, 0),
      totalDependencies: analyses.reduce((sum, a) => sum + a.dependencies.length, 0),
      analysisDuration: endTime - startTime
    };

    return {
      analyses,
      graphs,
      visualizations,
      graphAnalyses,
      metadata
    };
  }

  /**
   * Generate a specific type of graph
   */
  generateGraph(request: GraphRequest = {}): Graph | null {
    const {
      analyses = [],
      graphType = 'dependency',
      options = this.config.defaultGraphOptions
    } = request;

    if (analyses.length === 0) {
      return null;
    }

    switch (graphType) {
      case 'dependency':
        return this.graphBuilder.buildDependencyGraph(analyses, options);
      case 'call':
        return this.graphBuilder.buildCallGraph(analyses, options);
      case 'inheritance':
        return this.graphBuilder.buildInheritanceGraph(analyses, options);
      default:
        return this.graphBuilder.buildDependencyGraph(analyses, options);
    }
  }

  /**
   * Generate a visualization
   */
  generateVisualization(request: VisualizationRequest = {}): VisualizationResult | null {
    const {
      graph,
      type = this.config.defaultVisualizationOptions!.type,
      options = this.config.defaultVisualizationOptions
    } = request;

    if (!graph) {
      return null;
    }

    return this.visualizer.generateVisualization(graph, { ...options, type });
  }

  /**
   * Create a tracking snapshot
   */
  async createSnapshot(request: TrackingRequest): Promise<CodeSnapshot | null> {
    const {
      name,
      description,
      analyses = [],
      createSnapshot = true
    } = request;

    if (!createSnapshot || analyses.length === 0) {
      return null;
    }

    return await this.tracker.createSnapshot(name, description, analyses);
  }

  /**
   * Compare two snapshots
   */
  compareSnapshots(sourceId: string, targetId: string): SnapshotDiff | null {
    return this.tracker.compareSnapshots(sourceId, targetId);
  }

  /**
   * Get all snapshots
   */
  getSnapshots(): CodeSnapshot[] {
    return this.tracker.getSnapshots();
  }

  /**
   * Get a specific snapshot
   */
  getSnapshot(id: string): CodeSnapshot | undefined {
    return this.tracker.getSnapshot(id);
  }

  /**
   * Delete a snapshot
   */
  async deleteSnapshot(id: string): Promise<boolean> {
    return await this.tracker.deleteSnapshot(id);
  }

  /**
   * Generate a comprehensive report
   */
  async generateReport(directory?: string): Promise<string> {
    const analysisResult = await this.analyzeCode({ directory });
    const lines: string[] = [];

    // Header
    lines.push('='.repeat(80));
    lines.push('CODE VISUALIZATION REPORT');
    lines.push('='.repeat(80));
    lines.push('');

    // Analysis metadata
    lines.push('Analysis Metadata:');
    lines.push(`  Directory: ${analysisResult.metadata.directory}`);
    lines.push(`  Timestamp: ${analysisResult.metadata.timestamp.toISOString()}`);
    lines.push(`  Analysis Duration: ${analysisResult.metadata.analysisDuration}ms`);
    lines.push(`  Total Files: ${analysisResult.metadata.totalFiles}`);
    lines.push(`  Total Functions: ${analysisResult.metadata.totalFunctions}`);
    lines.push(`  Total Classes: ${analysisResult.metadata.totalClasses}`);
    lines.push(`  Total Dependencies: ${analysisResult.metadata.totalDependencies}`);
    lines.push('');

    // Graph analyses
    lines.push('Graph Analyses:');
    for (const [graphType, graphAnalysis] of analysisResult.graphAnalyses.entries()) {
      lines.push(`  ${graphType.charAt(0).toUpperCase() + graphType.slice(1)} Graph:`);
      lines.push(`    Nodes: ${graphAnalysis.nodeCount}`);
      lines.push(`    Edges: ${graphAnalysis.edgeCount}`);
      lines.push(`    Density: ${graphAnalysis.density.toFixed(3)}`);
      lines.push(`    Has Cycles: ${graphAnalysis.hasCycles ? 'Yes' : 'No'}`);
      lines.push(`    Connected Components: ${graphAnalysis.connectedComponents.length}`);
      lines.push(`    Max Degree: ${Math.max(...Array.from(graphAnalysis.nodeDegrees.values()))}`);
      lines.push('');
    }

    // File breakdown
    lines.push('File Breakdown:');
    const languageCounts = new Map<string, number>();
    const extensionCounts = new Map<string, number>();

    for (const analysis of analysisResult.analyses) {
      const lang = analysis.language;
      const ext = path.extname(analysis.filePath) || 'no-extension';

      languageCounts.set(lang, (languageCounts.get(lang) || 0) + 1);
      extensionCounts.set(ext, (extensionCounts.get(ext) || 0) + 1);
    }

    lines.push('  By Language:');
    for (const [lang, count] of Array.from(languageCounts.entries()).sort((a, b) => b[1] - a[1])) {
      lines.push(`    ${lang}: ${count} files`);
    }

    lines.push('  By Extension:');
    for (const [ext, count] of Array.from(extensionCounts.entries()).sort((a, b) => b[1] - a[1])) {
      lines.push(`    ${ext}: ${count} files`);
    }

    lines.push('');

    // Top files by complexity
    lines.push('Top Files by Complexity:');
    const fileComplexities = analysisResult.analyses.map(analysis => ({
      filePath: analysis.filePath,
      complexity: analysis.functions.length + analysis.classes.length * 2 + analysis.dependencies.length
    })).sort((a, b) => b.complexity - a.complexity);

    for (let i = 0; i < Math.min(10, fileComplexities.length); i++) {
      const { filePath, complexity } = fileComplexities[i];
      lines.push(`  ${i + 1}. ${filePath} (Complexity: ${complexity})`);
    }

    lines.push('');

    // Visualizations
    lines.push('Visualizations:');
    for (const [graphType, visualization] of analysisResult.visualizations.entries()) {
      lines.push(`  ${graphType.charAt(0).toUpperCase() + graphType.slice(1)} Graph Visualization:`);
      lines.push('    ' + visualization.visualization.split('\n').join('\n    '));
      lines.push('');
    }

    return lines.join('\n');
  }

  /**
   * Get cache key for analysis options
   */
  private getCacheKey(directory: string, options: AnalysisOptions): string {
    const optionsHash = JSON.stringify(options);
    return `${directory}:${optionsHash}`;
  }

  /**
   * Get analysis from cache
   */
  private getFromCache(key: string): FileAnalysis[] | null {
    const cached = this.analysisCache.get(key);
    
    if (!cached) {
      return null;
    }

    const age = Date.now() - cached.timestamp.getTime();
    if (age > (this.config.maxCacheAge || 30 * 60 * 1000)) {
      this.analysisCache.delete(key);
      return null;
    }

    return cached.result;
  }

  /**
   * Save analysis to cache
   */
  private saveToCache(key: string, result: FileAnalysis[]): void {
    this.analysisCache.set(key, {
      result,
      timestamp: new Date()
    });

    // Clean up old cache entries
    if (this.analysisCache.size > 100) {
      const entries = Array.from(this.analysisCache.entries())
        .sort((a, b) => a[1].timestamp.getTime() - b[1].timestamp.getTime());
      
      // Remove oldest 20 entries
      for (let i = 0; i < 20; i++) {
        this.analysisCache.delete(entries[i][0]);
      }
    }
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.analysisCache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; entries: Array<{ key: string; timestamp: Date; age: number }> } {
    const entries = Array.from(this.analysisCache.entries()).map(([key, value]) => ({
      key,
      timestamp: value.timestamp,
      age: Date.now() - value.timestamp.getTime()
    }));

    return {
      size: this.analysisCache.size,
      entries
    };
  }

  /**
   * Start automatic tracking
   */
  startAutoTracking(): void {
    this.tracker.startAutoTracking();
  }

  /**
   * Stop automatic tracking
   */
  stopAutoTracking(): void {
    this.tracker.stopAutoTracking();
  }

  /**
   * Get configuration
   */
  getConfig(): VisualizationManagerConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<VisualizationManagerConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    await this.tracker.cleanup();
    this.clearCache();
  }
}

/**
 * Default export for the visualization manager
 */
export default VisualizationManager;