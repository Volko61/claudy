/**
 * Code Visualization System for Claudy
 *
 * This module provides a comprehensive code analysis and visualization system
 * that can analyze code files, build relationship graphs, and generate visual
 * representations of code structure and dependencies.
 */
export { default as CodeAnalyzer } from './analyzer.js';
export { SupportedLanguage } from './analyzer.js';
export type { FunctionInfo, ClassInfo, ImportInfo, ExportInfo, CallInfo, FileAnalysis, AnalysisOptions } from './analyzer.js';
export { default as GraphBuilder, NodeType, EdgeType } from './graphBuilder.js';
export type { GraphNode, GraphEdge, Graph, GraphAnalysis, GraphBuilderOptions } from './graphBuilder.js';
export { default as VisualizationGenerator, VisualizationType, Colors } from './visualizer.js';
export type { VisualizationOptions, VisualizationResult } from './visualizer.js';
export { default as CodeRelationshipTracker, ChangeType, RelationshipChangeType } from './tracker.js';
export type { FileChange, RelationshipChange, CodeSnapshot, SnapshotDiff, TrackingOptions } from './tracker.js';
export { default as VisualizationManager } from './manager.js';
export type { VisualizationManagerConfig, AnalysisRequest, GraphRequest, VisualizationRequest, TrackingRequest, AnalysisResult } from './manager.js';
import { VisualizationManager } from './manager.js';
import { VisualizationType } from './visualizer.js';
import { SupportedLanguage } from './analyzer.js';
import { NodeType, EdgeType } from './graphBuilder.js';
import { ChangeType, RelationshipChangeType } from './tracker.js';
/**
 * Default visualization manager instance
 */
export declare const visualizationManager: VisualizationManager;
/**
 * Quick analysis function that uses the default manager
 */
export declare function analyzeCode(directory?: string): Promise<import("./manager.js").AnalysisResult>;
/**
 * Quick visualization function that uses the default manager
 */
export declare function visualizeCode(graph: any, type?: VisualizationType): import("./visualizer.js").VisualizationResult | null;
/**
 * Quick report generation function
 */
export declare function generateReport(directory?: string): Promise<string>;
/**
 * Version information
 */
export declare const VERSION = "1.0.0";
import CodeAnalyzer from './analyzer.js';
import GraphBuilder from './graphBuilder.js';
import VisualizationGeneratorClass from './visualizer.js';
import CodeRelationshipTrackerClass from './tracker.js';
/**
 * Default export containing all components
 */
declare const _default: {
    CodeAnalyzer: typeof CodeAnalyzer;
    GraphBuilder: typeof GraphBuilder;
    VisualizationGenerator: typeof VisualizationGeneratorClass;
    CodeRelationshipTracker: typeof CodeRelationshipTrackerClass;
    VisualizationManager: typeof VisualizationManager;
    visualizationManager: VisualizationManager;
    analyzeCode: typeof analyzeCode;
    visualizeCode: typeof visualizeCode;
    generateReport: typeof generateReport;
    SupportedLanguage: typeof SupportedLanguage;
    NodeType: typeof NodeType;
    EdgeType: typeof EdgeType;
    VisualizationType: typeof VisualizationType;
    ChangeType: typeof ChangeType;
    RelationshipChangeType: typeof RelationshipChangeType;
    Colors: {
        reset: string;
        bright: string;
        dim: string;
        red: string;
        green: string;
        yellow: string;
        blue: string;
        magenta: string;
        cyan: string;
        white: string;
        bgRed: string;
        bgGreen: string;
        bgYellow: string;
        bgBlue: string;
        bgMagenta: string;
        bgCyan: string;
        bgWhite: string;
    };
    VERSION: string;
};
export default _default;
//# sourceMappingURL=index.d.ts.map