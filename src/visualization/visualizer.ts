import { Graph, GraphNode, GraphEdge, NodeType, EdgeType } from './graphBuilder.js';

/**
 * Visualization types
 */
export enum VisualizationType {
  ASCII_TREE = 'ascii_tree',
  ASCII_GRAPH = 'ascii_graph',
  ASCII_HIERARCHY = 'ascii_hierarchy',
  COMPACT_GRAPH = 'compact_graph',
  DETAILED_GRAPH = 'detailed_graph',
  MATRIX = 'matrix',
  CIRCULAR = 'circular'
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
export const Colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m'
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
export class VisualizationGenerator {
  private nodeSymbols: Record<NodeType, string> = {
    [NodeType.FILE]: '📄',
    [NodeType.FUNCTION]: '⚡',
    [NodeType.CLASS]: '🏗️',
    [NodeType.INTERFACE]: '🔌',
    [NodeType.MODULE]: '📦'
  };

  private edgeSymbols: Record<EdgeType, string> = {
    [EdgeType.IMPORTS]: '→',
    [EdgeType.CALLS]: '⇢',
    [EdgeType.EXTENDS]: '⤴',
    [EdgeType.IMPLEMENTS]: '⤵',
    [EdgeType.CONTAINS]: '⊃',
    [EdgeType.DEPENDS_ON]: '↝'
  };

  /**
   * Generate visualization for a graph
   */
  generateVisualization(graph: Graph, options: VisualizationOptions): VisualizationResult {
    const {
      type = VisualizationType.ASCII_GRAPH,
      maxWidth = 120,
      maxHeight = 40,
      showDetails = true,
      showEdgeLabels = true,
      useColors = true,
      nodeTypeFilter,
      edgeTypeFilter,
      focusNode,
      maxDepth = 3,
      showStats = true
    } = options;

    // Filter nodes and edges if filters are provided
    const filteredGraph = this.filterGraph(graph, nodeTypeFilter, edgeTypeFilter, focusNode, maxDepth);

    let visualization: string;
    let width = 0;
    let height = 0;

    switch (type) {
      case VisualizationType.ASCII_TREE:
        const treeResult = this.generateASCIITree(filteredGraph, options);
        visualization = treeResult.visualization;
        width = treeResult.width;
        height = treeResult.height;
        break;

      case VisualizationType.ASCII_GRAPH:
        const graphResult = this.generateASCIIGraph(filteredGraph, options);
        visualization = graphResult.visualization;
        width = graphResult.width;
        height = graphResult.height;
        break;

      case VisualizationType.ASCII_HIERARCHY:
        const hierarchyResult = this.generateASCIIHierarchy(filteredGraph, options);
        visualization = hierarchyResult.visualization;
        width = hierarchyResult.width;
        height = hierarchyResult.height;
        break;

      case VisualizationType.COMPACT_GRAPH:
        const compactResult = this.generateCompactGraph(filteredGraph, options);
        visualization = compactResult.visualization;
        width = compactResult.width;
        height = compactResult.height;
        break;

      case VisualizationType.DETAILED_GRAPH:
        const detailedResult = this.generateDetailedGraph(filteredGraph, options);
        visualization = detailedResult.visualization;
        width = detailedResult.width;
        height = detailedResult.height;
        break;

      case VisualizationType.MATRIX:
        const matrixResult = this.generateMatrix(filteredGraph, options);
        visualization = matrixResult.visualization;
        width = matrixResult.width;
        height = matrixResult.height;
        break;

      case VisualizationType.CIRCULAR:
        const circularResult = this.generateCircular(filteredGraph, options);
        visualization = circularResult.visualization;
        width = circularResult.width;
        height = circularResult.height;
        break;

      default:
        const defaultResult = this.generateASCIIGraph(filteredGraph, options);
        visualization = defaultResult.visualization;
        width = defaultResult.width;
        height = defaultResult.height;
    }

    // Add statistics if requested
    let finalVisualization = visualization;
    if (showStats) {
      const stats = this.generateStats(filteredGraph);
      finalVisualization = visualization + '\n\n' + stats;
    }

    return {
      visualization: finalVisualization,
      metadata: {
        type,
        nodeCount: filteredGraph.nodes.size,
        edgeCount: filteredGraph.edges.size,
        width,
        height
      },
      stats: showStats ? this.calculateStats(filteredGraph) : undefined
    };
  }

  /**
   * Filter graph based on provided criteria
   */
  private filterGraph(
    graph: Graph,
    nodeTypeFilter?: NodeType[],
    edgeTypeFilter?: EdgeType[],
    focusNode?: string,
    maxDepth?: number
  ): Graph {
    const filteredGraph: Graph = {
      ...graph,
      nodes: new Map(),
      edges: new Map()
    };

    // Filter nodes
    for (const [nodeId, node] of graph.nodes.entries()) {
      if (nodeTypeFilter && !nodeTypeFilter.includes(node.type)) {
        continue;
      }
      filteredGraph.nodes.set(nodeId, node);
    }

    // If focus node is specified, include only nodes within maxDepth
    if (focusNode && maxDepth) {
      const reachableNodes = this.getReachableNodes(graph, focusNode, maxDepth);
      const finalNodes = new Map<string, GraphNode>();
      
      for (const nodeId of reachableNodes) {
        if (filteredGraph.nodes.has(nodeId)) {
          finalNodes.set(nodeId, filteredGraph.nodes.get(nodeId)!);
        }
      }
      
      filteredGraph.nodes = finalNodes;
    }

    // Filter edges
    for (const [edgeId, edge] of graph.edges.entries()) {
      if (edgeTypeFilter && !edgeTypeFilter.includes(edge.type)) {
        continue;
      }
      
      if (filteredGraph.nodes.has(edge.source) && filteredGraph.nodes.has(edge.target)) {
        filteredGraph.edges.set(edgeId, edge);
      }
    }

    return filteredGraph;
  }

  /**
   * Get nodes reachable from a focus node within maxDepth
   */
  private getReachableNodes(graph: Graph, focusNodeId: string, maxDepth: number): Set<string> {
    const reachable = new Set<string>([focusNodeId]);
    const queue: { nodeId: string; depth: number }[] = [{ nodeId: focusNodeId, depth: 0 }];

    while (queue.length > 0) {
      const { nodeId, depth } = queue.shift()!;
      
      if (depth >= maxDepth) continue;

      for (const edge of graph.edges.values()) {
        let neighborId: string | null = null;
        
        if (edge.source === nodeId) {
          neighborId = edge.target;
        } else if (edge.target === nodeId) {
          neighborId = edge.source;
        }

        if (neighborId && !reachable.has(neighborId)) {
          reachable.add(neighborId);
          queue.push({ nodeId: neighborId, depth: depth + 1 });
        }
      }
    }

    return reachable;
  }

  /**
   * Generate ASCII tree visualization
   */
  private generateASCIITree(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const lines: string[] = [];
    const visited = new Set<string>();
    
    // Find root nodes (nodes with no incoming edges)
    const rootNodes = this.findRootNodes(graph);
    
    if (rootNodes.length === 0 && graph.nodes.size > 0) {
      rootNodes.push(Array.from(graph.nodes.keys())[0]);
    }

    for (const rootNodeId of rootNodes) {
      const treeLines = this.generateTreeLines(graph, rootNodeId, '', visited, options);
      lines.push(...treeLines);
    }

    const visualization = lines.join('\n');
    const width = Math.max(...lines.map(line => line.length));
    const height = lines.length;

    return { visualization, width, height };
  }

  /**
   * Generate tree lines recursively
   */
  private generateTreeLines(
    graph: Graph,
    nodeId: string,
    prefix: string,
    visited: Set<string>,
    options: VisualizationOptions
  ): string[] {
    if (visited.has(nodeId)) {
      return [];
    }

    visited.add(nodeId);
    const node = graph.nodes.get(nodeId);
    if (!node) return [];

    const lines: string[] = [];
    const nodeSymbol = this.nodeSymbols[node.type] || '•';
    const nodeText = options.useColors ? 
      this.colorizeNode(`${nodeSymbol} ${node.name}`, node) : 
      `${nodeSymbol} ${node.name}`;
    
    lines.push(`${prefix}${nodeText}`);

    // Get children (outgoing edges)
    const children = Array.from(graph.edges.values())
      .filter(edge => edge.source === nodeId)
      .map(edge => edge.target);

    for (let i = 0; i < children.length; i++) {
      const isLast = i === children.length - 1;
      const childPrefix = prefix + (isLast ? '└── ' : '├── ');
      const nextPrefix = prefix + (isLast ? '    ' : '│   ');
      
      const childLines = this.generateTreeLines(graph, children[i], childPrefix, visited, options);
      lines.push(...childLines);
    }

    return lines;
  }

  /**
   * Generate ASCII graph visualization
   */
  private generateASCIIGraph(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const lines: string[] = [];
    const nodePositions = this.calculateNodePositions(graph);
    
    // Create a grid
    const width = options.maxWidth || 120;
    const height = options.maxHeight || 40;
    const grid: string[][] = Array(height).fill(null).map(() => Array(width).fill(' '));

    // Place nodes
    for (const [nodeId, node] of graph.nodes.entries()) {
      const pos = nodePositions.get(nodeId);
      if (pos) {
        const nodeSymbol = this.nodeSymbols[node.type] || '•';
        const nodeText = node.name.length > 10 ? node.name.substring(0, 9) + '…' : node.name;
        
        // Place node symbol
        if (pos.y < height && pos.x < width) {
          grid[pos.y][pos.x] = options.useColors ? 
            this.colorizeNode(nodeSymbol, node) : nodeSymbol;
        }
        
        // Place node name
        for (let i = 0; i < nodeText.length && pos.x + i + 2 < width; i++) {
          if (pos.y < height) {
            grid[pos.y][pos.x + i + 2] = nodeText[i];
          }
        }
      }
    }

    // Draw edges
    for (const edge of graph.edges.values()) {
      const sourcePos = nodePositions.get(edge.source);
      const targetPos = nodePositions.get(edge.target);
      
      if (sourcePos && targetPos) {
        this.drawEdge(grid, sourcePos, targetPos, edge, options);
      }
    }

    // Convert grid to lines
    for (let y = 0; y < height; y++) {
      lines.push(grid[y].join(''));
    }

    const visualization = lines.join('\n');
    return { visualization, width, height };
  }

  /**
   * Calculate node positions for graph layout
   */
  private calculateNodePositions(graph: Graph): Map<string, { x: number; y: number }> {
    const positions = new Map<string, { x: number; y: number }>();
    const nodeIds = Array.from(graph.nodes.keys());
    
    // Simple circular layout
    const centerX = 50;
    const centerY = 20;
    const radius = Math.min(centerX, centerY) - 5;
    
    nodeIds.forEach((nodeId, index) => {
      const angle = (2 * Math.PI * index) / nodeIds.length;
      const x = Math.round(centerX + radius * Math.cos(angle));
      const y = Math.round(centerY + radius * Math.sin(angle));
      positions.set(nodeId, { x: Math.max(0, x), y: Math.max(0, y) });
    });

    return positions;
  }

  /**
   * Draw edge on grid
   */
  private drawEdge(
    grid: string[][],
    source: { x: number; y: number },
    target: { x: number; y: number },
    edge: GraphEdge,
    options: VisualizationOptions
  ): void {
    const edgeSymbol = this.edgeSymbols[edge.type] || '→';
    
    // Simple line drawing
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    
    if (steps === 0) return;
    
    for (let i = 1; i < steps; i++) {
      const x = Math.round(source.x + (dx * i) / steps);
      const y = Math.round(source.y + (dy * i) / steps);
      
      if (y >= 0 && y < grid.length && x >= 0 && x < grid[0].length) {
        if (grid[y][x] === ' ') {
          grid[y][x] = options.useColors ? 
            this.colorizeEdge(edgeSymbol, edge) : edgeSymbol;
        }
      }
    }
  }

  /**
   * Generate ASCII hierarchy visualization
   */
  private generateASCIIHierarchy(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const lines: string[] = [];
    const levels = this.calculateHierarchyLevels(graph);
    
    for (const [level, nodeIds] of levels.entries()) {
      const levelLine = `Level ${level}: `;
      const nodeNames = nodeIds.map(nodeId => {
        const node = graph.nodes.get(nodeId);
        return node ? (options.useColors ? this.colorizeNode(node.name, node) : node.name) : nodeId;
      });
      
      lines.push(levelLine + nodeNames.join(' | '));
    }

    const visualization = lines.join('\n');
    const width = Math.max(...lines.map(line => line.length));
    const height = lines.length;

    return { visualization, width, height };
  }

  /**
   * Calculate hierarchy levels for nodes
   */
  private calculateHierarchyLevels(graph: Graph): Map<number, string[]> {
    const levels = new Map<number, string[]>();
    const visited = new Set<string>();
    const nodeLevels = new Map<string, number>();
    
    // Find root nodes
    const rootNodes = this.findRootNodes(graph);
    
    // BFS to assign levels
    const queue: { nodeId: string; level: number }[] = rootNodes.map(nodeId => ({ nodeId, level: 0 }));
    
    while (queue.length > 0) {
      const { nodeId, level } = queue.shift()!;
      
      if (visited.has(nodeId)) continue;
      
      visited.add(nodeId);
      nodeLevels.set(nodeId, level);
      
      if (!levels.has(level)) {
        levels.set(level, []);
      }
      levels.get(level)!.push(nodeId);
      
      // Add children to queue
      const children = Array.from(graph.edges.values())
        .filter(edge => edge.source === nodeId)
        .map(edge => edge.target);
      
      for (const child of children) {
        if (!visited.has(child)) {
          queue.push({ nodeId: child, level: level + 1 });
        }
      }
    }
    
    return levels;
  }

  /**
   * Generate compact graph visualization
   */
  private generateCompactGraph(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const lines: string[] = [];
    
    // Node list
    lines.push('Nodes:');
    for (const [nodeId, node] of graph.nodes.entries()) {
      const nodeSymbol = this.nodeSymbols[node.type] || '•';
      const nodeText = options.useColors ? 
        this.colorizeNode(`${nodeSymbol} ${node.name}`, node) : 
        `${nodeSymbol} ${node.name}`;
      lines.push(`  ${nodeText}`);
    }
    
    lines.push('');
    
    // Edge list
    lines.push('Edges:');
    for (const edge of graph.edges.values()) {
      const sourceNode = graph.nodes.get(edge.source);
      const targetNode = graph.nodes.get(edge.target);
      const edgeSymbol = this.edgeSymbols[edge.type] || '→';
      
      const sourceName = sourceNode ? sourceNode.name : edge.source;
      const targetName = targetNode ? targetNode.name : edge.target;
      
      const edgeText = options.useColors ? 
        this.colorizeEdge(`${sourceName} ${edgeSymbol} ${targetName}`, edge) : 
        `${sourceName} ${edgeSymbol} ${targetName}`;
      
      lines.push(`  ${edgeText}`);
    }

    const visualization = lines.join('\n');
    const width = Math.max(...lines.map(line => line.length));
    const height = lines.length;

    return { visualization, width, height };
  }

  /**
   * Generate detailed graph visualization
   */
  private generateDetailedGraph(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const lines: string[] = [];
    
    lines.push(`Graph: ${graph.name}`);
    if (graph.description) {
      lines.push(`Description: ${graph.description}`);
    }
    lines.push('');
    
    // Detailed node information
    lines.push('Nodes:');
    for (const [nodeId, node] of graph.nodes.entries()) {
      lines.push(`  ${node.name} (${node.type})`);
      lines.push(`    ID: ${nodeId}`);
      lines.push(`    File: ${node.filePath}:${node.lineNumber}`);
      
      if (options.showDetails && Object.keys(node.metadata).length > 0) {
        lines.push('    Metadata:');
        for (const [key, value] of Object.entries(node.metadata)) {
          lines.push(`      ${key}: ${JSON.stringify(value)}`);
        }
      }
      lines.push('');
    }
    
    // Detailed edge information
    lines.push('Edges:');
    for (const edge of graph.edges.values()) {
      const sourceNode = graph.nodes.get(edge.source);
      const targetNode = graph.nodes.get(edge.target);
      
      lines.push(`  ${edge.type}: ${sourceNode?.name || edge.source} → ${targetNode?.name || edge.target}`);
      lines.push(`    ID: ${edge.id}`);
      if (edge.label) {
        lines.push(`    Label: ${edge.label}`);
      }
      lines.push(`    Weight: ${edge.weight}`);
      lines.push('');
    }

    const visualization = lines.join('\n');
    const width = Math.max(...lines.map(line => line.length));
    const height = lines.length;

    return { visualization, width, height };
  }

  /**
   * Generate matrix visualization
   */
  private generateMatrix(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const nodeIds = Array.from(graph.nodes.keys());
    const matrix: string[][] = Array(nodeIds.length + 1).fill(null).map(() => Array(nodeIds.length + 1).fill(' '));
    
    // Header row and column
    matrix[0][0] = '';
    for (let i = 0; i < nodeIds.length; i++) {
      const node = graph.nodes.get(nodeIds[i]);
      const name = node ? (node.name.length > 8 ? node.name.substring(0, 7) + '…' : node.name) : nodeIds[i];
      matrix[0][i + 1] = name;
      matrix[i + 1][0] = name;
    }
    
    // Fill matrix
    for (const edge of graph.edges.values()) {
      const sourceIndex = nodeIds.indexOf(edge.source);
      const targetIndex = nodeIds.indexOf(edge.target);
      
      if (sourceIndex !== -1 && targetIndex !== -1) {
        const edgeSymbol = this.edgeSymbols[edge.type] || '•';
        matrix[sourceIndex + 1][targetIndex + 1] = options.useColors ? 
          this.colorizeEdge(edgeSymbol, edge) : edgeSymbol;
      }
    }
    
    // Convert to lines
    const lines: string[] = [];
    for (let i = 0; i < matrix.length; i++) {
      lines.push(matrix[i].join(' '));
    }

    const visualization = lines.join('\n');
    const width = Math.max(...lines.map(line => line.length));
    const height = lines.length;

    return { visualization, width, height };
  }

  /**
   * Generate circular visualization
   */
  private generateCircular(graph: Graph, options: VisualizationOptions): { visualization: string; width: number; height: number } {
    const lines: string[] = [];
    const nodeIds = Array.from(graph.nodes.keys());
    const radius = Math.min(options.maxWidth || 120, options.maxHeight || 40) / 2 - 5;
    
    lines.push('Circular Layout:');
    lines.push('');
    
    // Place nodes in circle
    for (let i = 0; i < nodeIds.length; i++) {
      const angle = (2 * Math.PI * i) / nodeIds.length;
      const x = Math.round(radius * Math.cos(angle));
      const y = Math.round(radius * Math.sin(angle));
      
      const node = graph.nodes.get(nodeIds[i]);
      const nodeSymbol = this.nodeSymbols[node?.type || NodeType.FILE] || '•';
      const nodeText = node ? node.name : nodeIds[i];
      
      const positionText = `(${x.toString().padStart(3)}, ${y.toString().padStart(2)})`;
      const nodeLine = options.useColors ? 
        `${positionText} ${this.colorizeNode(`${nodeSymbol} ${nodeText}`, node!)}` : 
        `${positionText} ${nodeSymbol} ${nodeText}`;
      
      lines.push(nodeLine);
    }
    
    lines.push('');
    
    // Show connections
    lines.push('Connections:');
    for (const edge of graph.edges.values()) {
      const sourceNode = graph.nodes.get(edge.source);
      const targetNode = graph.nodes.get(edge.target);
      const edgeSymbol = this.edgeSymbols[edge.type] || '→';
      
      const sourceName = sourceNode ? sourceNode.name : edge.source;
      const targetName = targetNode ? targetNode.name : edge.target;
      
      const edgeText = options.useColors ? 
        this.colorizeEdge(`${sourceName} ${edgeSymbol} ${targetName}`, edge) : 
        `${sourceName} ${edgeSymbol} ${targetName}`;
      
      lines.push(`  ${edgeText}`);
    }

    const visualization = lines.join('\n');
    const width = Math.max(...lines.map(line => line.length));
    const height = lines.length;

    return { visualization, width, height };
  }

  /**
   * Find root nodes (nodes with no incoming edges)
   */
  private findRootNodes(graph: Graph): string[] {
    const hasIncomingEdge = new Set<string>();
    
    for (const edge of graph.edges.values()) {
      hasIncomingEdge.add(edge.target);
    }
    
    return Array.from(graph.nodes.keys()).filter(nodeId => !hasIncomingEdge.has(nodeId));
  }

  /**
   * Colorize node text
   */
  private colorizeNode(text: string, node: GraphNode): string {
    if (!node.color) return text;
    
    const colorMap: Record<string, string> = {
      '#3498db': Colors.blue,      // Blue
      '#2ecc71': Colors.green,      // Green
      '#e74c3c': Colors.red,        // Red
      '#f39c12': Colors.yellow,     // Orange
      '#9b59b6': Colors.magenta,    // Purple
      '#34495e': Colors.white       // Dark gray
    };
    
    const color = colorMap[node.color] || Colors.white;
    return `${color}${text}${Colors.reset}`;
  }

  /**
   * Colorize edge text
   */
  private colorizeEdge(text: string, edge: GraphEdge): string {
    if (!edge.color) return text;
    
    const colorMap: Record<string, string> = {
      '#3498db': Colors.blue,      // Blue
      '#2ecc71': Colors.green,      // Green
      '#e74c3c': Colors.red,        // Red
      '#f39c12': Colors.yellow,     // Orange
      '#9b59b6': Colors.magenta,    // Purple
      '#34495e': Colors.white       // Dark gray
    };
    
    const color = colorMap[edge.color] || Colors.white;
    return `${color}${text}${Colors.reset}`;
  }

  /**
   * Generate statistics text
   */
  private generateStats(graph: Graph): string {
    const stats = this.calculateStats(graph);
    const lines: string[] = [];
    
    lines.push('Graph Statistics:');
    lines.push(`  Total Nodes: ${stats.totalNodes}`);
    lines.push(`  Total Edges: ${stats.totalEdges}`);
    lines.push(`  Connected Components: ${stats.connectedComponents}`);
    lines.push(`  Has Cycles: ${stats.hasCycles ? 'Yes' : 'No'}`);
    lines.push(`  Max Degree: ${stats.maxDegree}`);
    lines.push(`  Average Degree: ${stats.avgDegree.toFixed(2)}`);
    
    return lines.join('\n');
  }

  /**
   * Calculate graph statistics
   */
  private calculateStats(graph: Graph): {
    totalNodes: number;
    totalEdges: number;
    connectedComponents: number;
    hasCycles: boolean;
    maxDegree: number;
    avgDegree: number;
  } {
    const totalNodes = graph.nodes.size;
    const totalEdges = graph.edges.size;
    
    // Calculate degrees
    const degrees = new Map<string, number>();
    for (const nodeId of graph.nodes.keys()) {
      degrees.set(nodeId, 0);
    }
    
    for (const edge of graph.edges.values()) {
      const sourceDegree = degrees.get(edge.source) || 0;
      const targetDegree = degrees.get(edge.target) || 0;
      degrees.set(edge.source, sourceDegree + 1);
      degrees.set(edge.target, targetDegree + 1);
    }
    
    const degreeValues = Array.from(degrees.values());
    const maxDegree = degreeValues.length > 0 ? Math.max(...degreeValues) : 0;
    const avgDegree = degreeValues.length > 0 ? degreeValues.reduce((a, b) => a + b, 0) / degreeValues.length : 0;
    
    // Find connected components
    const visited = new Set<string>();
    let connectedComponents = 0;
    
    for (const nodeId of graph.nodes.keys()) {
      if (!visited.has(nodeId)) {
        connectedComponents++;
        this.dfsVisit(nodeId, graph, visited);
      }
    }
    
    // Check for cycles (simplified)
    const hasCycles = totalEdges >= totalNodes;
    
    return {
      totalNodes,
      totalEdges,
      connectedComponents,
      hasCycles,
      maxDegree,
      avgDegree
    };
  }

  /**
   * DFS visit for connected components
   */
  private dfsVisit(nodeId: string, graph: Graph, visited: Set<string>): void {
    visited.add(nodeId);
    
    for (const edge of graph.edges.values()) {
      let neighborId: string | null = null;
      
      if (edge.source === nodeId) {
        neighborId = edge.target;
      } else if (edge.target === nodeId) {
        neighborId = edge.source;
      }
      
      if (neighborId && !visited.has(neighborId)) {
        this.dfsVisit(neighborId, graph, visited);
      }
    }
  }
}

/**
 * Default export for the visualization generator
 */
export default VisualizationGenerator;