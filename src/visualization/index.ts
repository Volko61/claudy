/**
 * Code Visualization System for Claudy
 * 
 * This module provides a comprehensive code analysis and visualization system
 * that can analyze code files, build relationship graphs, and generate visual
 * representations of code structure and dependencies.
 */

// Core components
export { default as CodeAnalyzer } from './analyzer.js';
export { SupportedLanguage } from './analyzer.js';
export type {
  FunctionInfo,
  ClassInfo,
  ImportInfo,
  ExportInfo,
  CallInfo,
  FileAnalysis,
  AnalysisOptions
} from './analyzer.js';

export { default as GraphBuilder, NodeType, EdgeType } from './graphBuilder.js';
export type {
  GraphNode,
  GraphEdge,
  Graph,
  GraphAnalysis,
  GraphBuilderOptions
} from './graphBuilder.js';

export { default as VisualizationGenerator, VisualizationType, Colors } from './visualizer.js';
export type {
  VisualizationOptions,
  VisualizationResult
} from './visualizer.js';

export { default as CodeRelationshipTracker, ChangeType, RelationshipChangeType } from './tracker.js';
export type {
  FileChange,
  RelationshipChange,
  CodeSnapshot,
  SnapshotDiff,
  TrackingOptions
} from './tracker.js';

export { default as VisualizationManager } from './manager.js';
export type {
  VisualizationManagerConfig,
  AnalysisRequest,
  GraphRequest,
  VisualizationRequest,
  TrackingRequest,
  AnalysisResult
} from './manager.js';

// Import for use in this file
import { VisualizationManager } from './manager.js';
import { VisualizationType, Colors } from './visualizer.js';
import { SupportedLanguage } from './analyzer.js';
import { NodeType, EdgeType } from './graphBuilder.js';
import { ChangeType, RelationshipChangeType } from './tracker.js';

/**
 * Default visualization manager instance
 */
export const visualizationManager = new VisualizationManager();

/**
 * Quick analysis function that uses the default manager
 */
export async function analyzeCode(directory?: string) {
  return await visualizationManager.analyzeCode({ directory });
}

/**
 * Quick visualization function that uses the default manager
 */
export function visualizeCode(graph: any, type?: VisualizationType) {
  return visualizationManager.generateVisualization({ graph, type });
}

/**
 * Quick report generation function
 */
export async function generateReport(directory?: string) {
  return await visualizationManager.generateReport(directory);
}

/**
 * Version information
 */
export const VERSION = '1.0.0';

// Import classes for default export
import CodeAnalyzer from './analyzer.js';
import GraphBuilder from './graphBuilder.js';
import VisualizationGeneratorClass from './visualizer.js';
import CodeRelationshipTrackerClass from './tracker.js';

/**
 * Default export containing all components
 */
export default {
  // Classes
  CodeAnalyzer,
  GraphBuilder,
  VisualizationGenerator: VisualizationGeneratorClass,
  CodeRelationshipTracker: CodeRelationshipTrackerClass,
  VisualizationManager,
  
  // Default instance
  visualizationManager,
  
  // Quick functions
  analyzeCode,
  visualizeCode,
  generateReport,
  
  // Types and enums
  SupportedLanguage,
  NodeType,
  EdgeType,
  VisualizationType,
  ChangeType,
  RelationshipChangeType,
  Colors,
  
  // Version
  VERSION
};