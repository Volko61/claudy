import { Graph, NodeType, EdgeType } from './graphBuilder.js';
/**
 * Visualization types
 */
export declare enum VisualizationType {
    ASCII_TREE = "ascii_tree",
    ASCII_GRAPH = "ascii_graph",
    ASCII_HIERARCHY = "ascii_hierarchy",
    COMPACT_GRAPH = "compact_graph",
    DETAILED_GRAPH = "detailed_graph",
    MATRIX = "matrix",
    CIRCULAR = "circular"
}
/**
 * Visualization options
 */
export interface VisualizationOptions {
    /** Type of visualization to generate */
    type: VisualizationType;
    /** Maximum width of the visualization */
    maxWidth?: number;
    /** Maximum height of the visualization */
    maxHeight?: number;
    /** Whether to show node details */
    showDetails?: boolean;
    /** Whether to show edge labels */
    showEdgeLabels?: boolean;
    /** Whether to use colors */
    useColors?: boolean;
    /** Filter for node types */
    nodeTypeFilter?: NodeType[];
    /** Filter for edge types */
    edgeTypeFilter?: EdgeType[];
    /** Focus node for centered visualization */
    focusNode?: string;
    /** Maximum depth for traversal */
    maxDepth?: number;
    /** Whether to show statistics */
    showStats?: boolean;
}
/**
 * Color codes for terminal output
 */
export declare const Colors: {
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
/**
 * Visualization result interface
 */
export interface VisualizationResult {
    /** The generated visualization string */
    visualization: string;
    /** Visualization metadata */
    metadata: {
        type: VisualizationType;
        nodeCount: number;
        edgeCount: number;
        width: number;
        height: number;
    };
    /** Statistics about the visualization */
    stats?: {
        totalNodes: number;
        totalEdges: number;
        connectedComponents: number;
        hasCycles: boolean;
        maxDegree: number;
        avgDegree: number;
    };
}
/**
 * Visualization Generator class for creating visual representations of code graphs
 */
export declare class VisualizationGenerator {
    private nodeSymbols;
    private edgeSymbols;
    /**
     * Generate visualization for a graph
     */
    generateVisualization(graph: Graph, options: VisualizationOptions): VisualizationResult;
    /**
     * Filter graph based on provided criteria
     */
    private filterGraph;
    /**
     * Get nodes reachable from a focus node within maxDepth
     */
    private getReachableNodes;
    /**
     * Generate ASCII tree visualization
     */
    private generateASCIITree;
    /**
     * Generate tree lines recursively
     */
    private generateTreeLines;
    /**
     * Generate ASCII graph visualization
     */
    private generateASCIIGraph;
    /**
     * Calculate node positions for graph layout
     */
    private calculateNodePositions;
    /**
     * Draw edge on grid
     */
    private drawEdge;
    /**
     * Generate ASCII hierarchy visualization
     */
    private generateASCIIHierarchy;
    /**
     * Calculate hierarchy levels for nodes
     */
    private calculateHierarchyLevels;
    /**
     * Generate compact graph visualization
     */
    private generateCompactGraph;
    /**
     * Generate detailed graph visualization
     */
    private generateDetailedGraph;
    /**
     * Generate matrix visualization
     */
    private generateMatrix;
    /**
     * Generate circular visualization
     */
    private generateCircular;
    /**
     * Find root nodes (nodes with no incoming edges)
     */
    private findRootNodes;
    /**
     * Colorize node text
     */
    private colorizeNode;
    /**
     * Colorize edge text
     */
    private colorizeEdge;
    /**
     * Generate statistics text
     */
    private generateStats;
    /**
     * Calculate graph statistics
     */
    private calculateStats;
    /**
     * DFS visit for connected components
     */
    private dfsVisit;
}
/**
 * Default export for the visualization generator
 */
export default VisualizationGenerator;
//# sourceMappingURL=visualizer.d.ts.map