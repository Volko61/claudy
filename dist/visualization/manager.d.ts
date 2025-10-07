import { FileAnalysis, AnalysisOptions } from './analyzer.js';
import { Graph, GraphBuilderOptions, GraphAnalysis } from './graphBuilder.js';
import { VisualizationOptions, VisualizationResult, VisualizationType } from './visualizer.js';
import { CodeSnapshot, SnapshotDiff, TrackingOptions } from './tracker.js';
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
export declare class VisualizationManager {
    private analyzer;
    private graphBuilder;
    private visualizer;
    private tracker;
    private config;
    private analysisCache;
    constructor(config?: VisualizationManagerConfig);
    /**
     * Analyze code files and return complete analysis
     */
    analyzeCode(request?: AnalysisRequest): Promise<AnalysisResult>;
    /**
     * Generate a specific type of graph
     */
    generateGraph(request?: GraphRequest): Graph | null;
    /**
     * Generate a visualization
     */
    generateVisualization(request?: VisualizationRequest): VisualizationResult | null;
    /**
     * Create a tracking snapshot
     */
    createSnapshot(request: TrackingRequest): Promise<CodeSnapshot | null>;
    /**
     * Compare two snapshots
     */
    compareSnapshots(sourceId: string, targetId: string): SnapshotDiff | null;
    /**
     * Get all snapshots
     */
    getSnapshots(): CodeSnapshot[];
    /**
     * Get a specific snapshot
     */
    getSnapshot(id: string): CodeSnapshot | undefined;
    /**
     * Delete a snapshot
     */
    deleteSnapshot(id: string): Promise<boolean>;
    /**
     * Generate a comprehensive report
     */
    generateReport(directory?: string): Promise<string>;
    /**
     * Get cache key for analysis options
     */
    private getCacheKey;
    /**
     * Get analysis from cache
     */
    private getFromCache;
    /**
     * Save analysis to cache
     */
    private saveToCache;
    /**
     * Clear cache
     */
    clearCache(): void;
    /**
     * Get cache statistics
     */
    getCacheStats(): {
        size: number;
        entries: Array<{
            key: string;
            timestamp: Date;
            age: number;
        }>;
    };
    /**
     * Start automatic tracking
     */
    startAutoTracking(): void;
    /**
     * Stop automatic tracking
     */
    stopAutoTracking(): void;
    /**
     * Get configuration
     */
    getConfig(): VisualizationManagerConfig;
    /**
     * Update configuration
     */
    updateConfig(newConfig: Partial<VisualizationManagerConfig>): void;
    /**
     * Clean up resources
     */
    cleanup(): Promise<void>;
}
/**
 * Default export for the visualization manager
 */
export default VisualizationManager;
//# sourceMappingURL=manager.d.ts.map