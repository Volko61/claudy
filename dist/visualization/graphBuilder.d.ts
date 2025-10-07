import { FileAnalysis } from './analyzer.js';
/**
 * Types of graph nodes
 */
export declare enum NodeType {
    FILE = "file",
    FUNCTION = "function",
    CLASS = "class",
    MODULE = "module",
    INTERFACE = "interface"
}
/**
 * Types of graph edges
 */
export declare enum EdgeType {
    IMPORTS = "imports",
    CALLS = "calls",
    EXTENDS = "extends",
    IMPLEMENTS = "implements",
    CONTAINS = "contains",
    DEPENDS_ON = "depends_on"
}
/**
 * Graph node interface
 */
export interface GraphNode {
    /** Unique identifier for the node */
    id: string;
    /** Type of the node */
    type: NodeType;
    /** Display name of the node */
    name: string;
    /** File path where this node is located */
    filePath: string;
    /** Line number where this node is defined */
    lineNumber: number;
    /** Additional metadata */
    metadata: Record<string, any>;
    /** Node weight for layout algorithms */
    weight?: number;
    /** Node color for visualization */
    color?: string;
}
/**
 * Graph edge interface
 */
export interface GraphEdge {
    /** Unique identifier for the edge */
    id: string;
    /** Source node ID */
    source: string;
    /** Target node ID */
    target: string;
    /** Type of the edge */
    type: EdgeType;
    /** Edge label */
    label?: string;
    /** Edge weight for layout algorithms */
    weight?: number;
    /** Edge color for visualization */
    color?: string;
    /** Whether this edge is directed */
    directed: boolean;
}
/**
 * Graph structure interface
 */
export interface Graph {
    /** Unique identifier for the graph */
    id: string;
    /** Graph name */
    name: string;
    /** Graph description */
    description?: string;
    /** All nodes in the graph */
    nodes: Map<string, GraphNode>;
    /** All edges in the graph */
    edges: Map<string, GraphEdge>;
    /** Graph metadata */
    metadata: Record<string, any>;
}
/**
 * Graph analysis results
 */
export interface GraphAnalysis {
    /** Number of nodes */
    nodeCount: number;
    /** Number of edges */
    edgeCount: number;
    /** Graph density */
    density: number;
    /** Whether the graph has cycles */
    hasCycles: boolean;
    /** Connected components */
    connectedComponents: string[][];
    /** Node degrees (number of connections) */
    nodeDegrees: Map<string, number>;
    /** Centrality measures */
    centrality: Map<string, number>;
}
/**
 * Graph building options
 */
export interface GraphBuilderOptions {
    /** Whether to include function nodes */
    includeFunctions?: boolean;
    /** Whether to include class nodes */
    includeClasses?: boolean;
    /** Whether to include call edges */
    includeCalls?: boolean;
    /** Whether to include inheritance edges */
    includeInheritance?: boolean;
    /** Whether to include dependency edges */
    includeDependencies?: boolean;
    /** Maximum depth for traversal */
    maxDepth?: number;
    /** Whether to group nodes by file */
    groupByFile?: boolean;
    /** Filter for node types */
    nodeTypeFilter?: NodeType[];
    /** Filter for edge types */
    edgeTypeFilter?: EdgeType[];
}
/**
 * Graph Builder class for creating and analyzing code relationship graphs
 */
export declare class GraphBuilder {
    private graphs;
    private nodeIdCounter;
    private edgeIdCounter;
    /**
     * Create a new graph
     */
    createGraph(name: string, description?: string): Graph;
    private graphIdCounter;
    /**
     * Build a dependency graph from file analyses
     */
    buildDependencyGraph(analyses: FileAnalysis[], options?: GraphBuilderOptions): Graph;
    /**
     * Build a call graph from file analyses
     */
    buildCallGraph(analyses: FileAnalysis[], options?: GraphBuilderOptions): Graph;
    /**
     * Build an inheritance graph from file analyses
     */
    buildInheritanceGraph(analyses: FileAnalysis[], options?: GraphBuilderOptions): Graph;
    /**
     * Create a file node
     */
    private createFileNode;
    /**
     * Create a function node
     */
    private createFunctionNode;
    /**
     * Create a class node
     */
    private createClassNode;
    /**
     * Create an edge between two nodes
     */
    private createEdge;
    /**
     * Generate a unique node ID
     */
    private getNodeId;
    /**
     * Generate a unique edge ID
     */
    private getEdgeId;
    /**
     * Get color for node type
     */
    private getNodeColor;
    /**
     * Get color for edge type
     */
    private getEdgeColor;
    /**
     * Analyze graph properties
     */
    analyzeGraph(graph: Graph): GraphAnalysis;
    /**
     * Find connected components in the graph
     */
    private findConnectedComponents;
    /**
     * Depth-first search for connected components
     */
    private dfs;
    /**
     * Check if the graph has cycles
     */
    private hasCycles;
    /**
     * Utility function for cycle detection
     */
    private hasCyclesUtil;
    /**
     * Find shortest path between two nodes
     */
    findShortestPath(graph: Graph, sourceId: string, targetId: string): string[] | null;
    /**
     * Get all graphs
     */
    getGraphs(): Map<string, Graph>;
    /**
     * Get a specific graph by ID
     */
    getGraph(id: string): Graph | undefined;
    /**
     * Delete a graph
     */
    deleteGraph(id: string): boolean;
    /**
     * Clear all graphs
     */
    clearGraphs(): void;
}
/**
 * Default export for the graph builder
 */
export default GraphBuilder;
//# sourceMappingURL=graphBuilder.d.ts.map