/**
 * Types of graph nodes
 */
export var NodeType;
(function (NodeType) {
    NodeType["FILE"] = "file";
    NodeType["FUNCTION"] = "function";
    NodeType["CLASS"] = "class";
    NodeType["MODULE"] = "module";
    NodeType["INTERFACE"] = "interface";
})(NodeType || (NodeType = {}));
/**
 * Types of graph edges
 */
export var EdgeType;
(function (EdgeType) {
    EdgeType["IMPORTS"] = "imports";
    EdgeType["CALLS"] = "calls";
    EdgeType["EXTENDS"] = "extends";
    EdgeType["IMPLEMENTS"] = "implements";
    EdgeType["CONTAINS"] = "contains";
    EdgeType["DEPENDS_ON"] = "depends_on";
})(EdgeType || (EdgeType = {}));
/**
 * Graph Builder class for creating and analyzing code relationship graphs
 */
export class GraphBuilder {
    graphs = new Map();
    nodeIdCounter = 0;
    edgeIdCounter = 0;
    /**
     * Create a new graph
     */
    createGraph(name, description) {
        const graph = {
            id: `graph_${this.graphIdCounter++}`,
            name,
            description,
            nodes: new Map(),
            edges: new Map(),
            metadata: {}
        };
        this.graphs.set(graph.id, graph);
        return graph;
    }
    graphIdCounter = 0;
    /**
     * Build a dependency graph from file analyses
     */
    buildDependencyGraph(analyses, options = {}) {
        const { includeFunctions = true, includeClasses = true, includeCalls = false, includeInheritance = true, includeDependencies = true, groupByFile = false } = options;
        const graph = this.createGraph('Dependency Graph', 'Code dependency relationships');
        // Create nodes
        for (const analysis of analyses) {
            // Create file node
            const fileNode = this.createFileNode(analysis);
            graph.nodes.set(fileNode.id, fileNode);
            // Create function nodes
            if (includeFunctions) {
                for (const func of analysis.functions) {
                    const funcNode = this.createFunctionNode(func, analysis);
                    graph.nodes.set(funcNode.id, funcNode);
                    // Create contains edge from file to function
                    if (!groupByFile) {
                        const containsEdge = this.createEdge(fileNode.id, funcNode.id, EdgeType.CONTAINS, 'contains');
                        graph.edges.set(containsEdge.id, containsEdge);
                    }
                }
            }
            // Create class nodes
            if (includeClasses) {
                for (const cls of analysis.classes) {
                    const classNode = this.createClassNode(cls, analysis);
                    graph.nodes.set(classNode.id, classNode);
                    // Create contains edge from file to class
                    if (!groupByFile) {
                        const containsEdge = this.createEdge(fileNode.id, classNode.id, EdgeType.CONTAINS, 'contains');
                        graph.edges.set(containsEdge.id, containsEdge);
                    }
                    // Create inheritance edges
                    if (includeInheritance && cls.extends) {
                        const extendsEdge = this.createEdge(classNode.id, this.getNodeId(cls.extends, NodeType.CLASS), EdgeType.EXTENDS, 'extends');
                        graph.edges.set(extendsEdge.id, extendsEdge);
                    }
                    // Create implementation edges
                    if (includeInheritance && cls.implements) {
                        for (const iface of cls.implements) {
                            const implEdge = this.createEdge(classNode.id, this.getNodeId(iface, NodeType.INTERFACE), EdgeType.IMPLEMENTS, 'implements');
                            graph.edges.set(implEdge.id, implEdge);
                        }
                    }
                }
            }
        }
        // Create dependency edges
        if (includeDependencies) {
            for (const analysis of analyses) {
                const sourceNodeId = this.getNodeId(analysis.filePath, NodeType.FILE);
                for (const dependency of analysis.dependencies) {
                    const targetNodeId = this.getNodeId(dependency, NodeType.MODULE);
                    const depEdge = this.createEdge(sourceNodeId, targetNodeId, EdgeType.DEPENDS_ON, 'depends on');
                    graph.edges.set(depEdge.id, depEdge);
                }
            }
        }
        // Create call edges
        if (includeCalls) {
            for (const analysis of analyses) {
                for (const call of analysis.calls) {
                    const sourceNodeId = this.getNodeId(call.object ? `${call.object}.${call.functionName}` : call.functionName, NodeType.FUNCTION);
                    const targetNodeId = this.getNodeId(call.functionName, NodeType.FUNCTION);
                    const callEdge = this.createEdge(sourceNodeId, targetNodeId, EdgeType.CALLS, 'calls');
                    graph.edges.set(callEdge.id, callEdge);
                }
            }
        }
        return graph;
    }
    /**
     * Build a call graph from file analyses
     */
    buildCallGraph(analyses, options = {}) {
        const graph = this.createGraph('Call Graph', 'Function call relationships');
        // Create function nodes
        for (const analysis of analyses) {
            for (const func of analysis.functions) {
                const funcNode = this.createFunctionNode(func, analysis);
                graph.nodes.set(funcNode.id, funcNode);
            }
            // Create method nodes for classes
            for (const cls of analysis.classes) {
                for (const method of cls.methods) {
                    const methodNode = this.createFunctionNode(method, analysis);
                    methodNode.name = `${cls.name}.${method.name}`;
                    graph.nodes.set(methodNode.id, methodNode);
                }
            }
        }
        // Create call edges
        for (const analysis of analyses) {
            for (const call of analysis.calls) {
                const sourceNodeId = this.getNodeId(call.object ? `${call.object}.${call.functionName}` : call.functionName, NodeType.FUNCTION);
                const targetNodeId = this.getNodeId(call.functionName, NodeType.FUNCTION);
                const callEdge = this.createEdge(sourceNodeId, targetNodeId, EdgeType.CALLS, 'calls');
                graph.edges.set(callEdge.id, callEdge);
            }
        }
        return graph;
    }
    /**
     * Build an inheritance graph from file analyses
     */
    buildInheritanceGraph(analyses, options = {}) {
        const graph = this.createGraph('Inheritance Graph', 'Class inheritance relationships');
        // Create class and interface nodes
        for (const analysis of analyses) {
            for (const cls of analysis.classes) {
                const classNode = this.createClassNode(cls, analysis);
                graph.nodes.set(classNode.id, classNode);
            }
        }
        // Create inheritance edges
        for (const analysis of analyses) {
            for (const cls of analysis.classes) {
                if (cls.extends) {
                    const sourceNodeId = this.getNodeId(cls.name, NodeType.CLASS);
                    const targetNodeId = this.getNodeId(cls.extends, NodeType.CLASS);
                    const extendsEdge = this.createEdge(sourceNodeId, targetNodeId, EdgeType.EXTENDS, 'extends');
                    graph.edges.set(extendsEdge.id, extendsEdge);
                }
                if (cls.implements) {
                    for (const iface of cls.implements) {
                        const sourceNodeId = this.getNodeId(cls.name, NodeType.CLASS);
                        const targetNodeId = this.getNodeId(iface, NodeType.INTERFACE);
                        const implEdge = this.createEdge(sourceNodeId, targetNodeId, EdgeType.IMPLEMENTS, 'implements');
                        graph.edges.set(implEdge.id, implEdge);
                    }
                }
            }
        }
        return graph;
    }
    /**
     * Create a file node
     */
    createFileNode(analysis) {
        const fileName = analysis.filePath.split('/').pop() || analysis.filePath;
        return {
            id: this.getNodeId(analysis.filePath, NodeType.FILE),
            type: NodeType.FILE,
            name: fileName,
            filePath: analysis.filePath,
            lineNumber: 1,
            metadata: {
                language: analysis.language,
                size: analysis.size,
                functionCount: analysis.functions.length,
                classCount: analysis.classes.length,
                dependencyCount: analysis.dependencies.length
            },
            weight: 1,
            color: this.getNodeColor(NodeType.FILE)
        };
    }
    /**
     * Create a function node
     */
    createFunctionNode(func, analysis) {
        return {
            id: this.getNodeId(func.name, NodeType.FUNCTION),
            type: NodeType.FUNCTION,
            name: func.name,
            filePath: analysis.filePath,
            lineNumber: func.lineNumber,
            metadata: {
                parameters: func.parameters,
                isAsync: func.isAsync,
                isExported: func.isExported,
                returnType: func.returnType
            },
            weight: 1,
            color: this.getNodeColor(NodeType.FUNCTION)
        };
    }
    /**
     * Create a class node
     */
    createClassNode(cls, analysis) {
        return {
            id: this.getNodeId(cls.name, NodeType.CLASS),
            type: cls.isInterface ? NodeType.INTERFACE : NodeType.CLASS,
            name: cls.name,
            filePath: analysis.filePath,
            lineNumber: cls.lineNumber,
            metadata: {
                isInterface: cls.isInterface,
                extends: cls.extends,
                implements: cls.implements,
                methodCount: cls.methods.length,
                propertyCount: cls.properties.length,
                isExported: cls.isExported
            },
            weight: 2,
            color: this.getNodeColor(cls.isInterface ? NodeType.INTERFACE : NodeType.CLASS)
        };
    }
    /**
     * Create an edge between two nodes
     */
    createEdge(sourceId, targetId, type, label) {
        return {
            id: this.getEdgeId(sourceId, targetId, type),
            source: sourceId,
            target: targetId,
            type,
            label,
            weight: 1,
            color: this.getEdgeColor(type),
            directed: true
        };
    }
    /**
     * Generate a unique node ID
     */
    getNodeId(name, type) {
        return `${type}_${name.replace(/[^a-zA-Z0-9]/g, '_')}_${this.nodeIdCounter++}`;
    }
    /**
     * Generate a unique edge ID
     */
    getEdgeId(sourceId, targetId, type) {
        return `${sourceId}_${type}_${targetId}_${this.edgeIdCounter++}`;
    }
    /**
     * Get color for node type
     */
    getNodeColor(type) {
        const colors = {
            [NodeType.FILE]: '#3498db', // Blue
            [NodeType.FUNCTION]: '#2ecc71', // Green
            [NodeType.CLASS]: '#e74c3c', // Red
            [NodeType.INTERFACE]: '#f39c12', // Orange
            [NodeType.MODULE]: '#9b59b6' // Purple
        };
        return colors[type] || '#95a5a6'; // Gray default
    }
    /**
     * Get color for edge type
     */
    getEdgeColor(type) {
        const colors = {
            [EdgeType.IMPORTS]: '#3498db', // Blue
            [EdgeType.CALLS]: '#2ecc71', // Green
            [EdgeType.EXTENDS]: '#e74c3c', // Red
            [EdgeType.IMPLEMENTS]: '#f39c12', // Orange
            [EdgeType.CONTAINS]: '#9b59b6', // Purple
            [EdgeType.DEPENDS_ON]: '#34495e' // Dark gray
        };
        return colors[type] || '#95a5a6'; // Gray default
    }
    /**
     * Analyze graph properties
     */
    analyzeGraph(graph) {
        const nodeCount = graph.nodes.size;
        const edgeCount = graph.edges.size;
        const maxPossibleEdges = nodeCount * (nodeCount - 1);
        const density = maxPossibleEdges > 0 ? edgeCount / maxPossibleEdges : 0;
        // Calculate node degrees
        const nodeDegrees = new Map();
        for (const node of Array.from(graph.nodes.keys())) {
            nodeDegrees.set(node, 0);
        }
        for (const edge of Array.from(graph.edges.values())) {
            const sourceDegree = nodeDegrees.get(edge.source) || 0;
            const targetDegree = nodeDegrees.get(edge.target) || 0;
            nodeDegrees.set(edge.source, sourceDegree + 1);
            nodeDegrees.set(edge.target, targetDegree + 1);
        }
        // Calculate centrality (simple degree centrality)
        const centrality = new Map();
        const maxDegree = Math.max(...Array.from(nodeDegrees.values()));
        for (const [nodeId, degree] of Array.from(nodeDegrees.entries())) {
            centrality.set(nodeId, maxDegree > 0 ? degree / maxDegree : 0);
        }
        // Find connected components
        const connectedComponents = this.findConnectedComponents(graph);
        // Check for cycles
        const hasCycles = this.hasCycles(graph);
        return {
            nodeCount,
            edgeCount,
            density,
            hasCycles,
            connectedComponents,
            nodeDegrees,
            centrality
        };
    }
    /**
     * Find connected components in the graph
     */
    findConnectedComponents(graph) {
        const visited = new Set();
        const components = [];
        for (const nodeId of Array.from(graph.nodes.keys())) {
            if (!visited.has(nodeId)) {
                const component = [];
                this.dfs(nodeId, graph, visited, component);
                components.push(component);
            }
        }
        return components;
    }
    /**
     * Depth-first search for connected components
     */
    dfs(nodeId, graph, visited, component) {
        visited.add(nodeId);
        component.push(nodeId);
        for (const edge of Array.from(graph.edges.values())) {
            let neighborId = null;
            if (edge.source === nodeId) {
                neighborId = edge.target;
            }
            else if (edge.target === nodeId) {
                neighborId = edge.source;
            }
            if (neighborId && !visited.has(neighborId)) {
                this.dfs(neighborId, graph, visited, component);
            }
        }
    }
    /**
     * Check if the graph has cycles
     */
    hasCycles(graph) {
        const visited = new Set();
        const recursionStack = new Set();
        for (const nodeId of Array.from(graph.nodes.keys())) {
            if (!visited.has(nodeId)) {
                if (this.hasCyclesUtil(nodeId, graph, visited, recursionStack)) {
                    return true;
                }
            }
        }
        return false;
    }
    /**
     * Utility function for cycle detection
     */
    hasCyclesUtil(nodeId, graph, visited, recursionStack) {
        visited.add(nodeId);
        recursionStack.add(nodeId);
        for (const edge of Array.from(graph.edges.values())) {
            if (edge.source === nodeId) {
                if (!visited.has(edge.target)) {
                    if (this.hasCyclesUtil(edge.target, graph, visited, recursionStack)) {
                        return true;
                    }
                }
                else if (recursionStack.has(edge.target)) {
                    return true;
                }
            }
        }
        recursionStack.delete(nodeId);
        return false;
    }
    /**
     * Find shortest path between two nodes
     */
    findShortestPath(graph, sourceId, targetId) {
        if (!graph.nodes.has(sourceId) || !graph.nodes.has(targetId)) {
            return null;
        }
        const queue = [sourceId];
        const visited = new Set([sourceId]);
        const parent = new Map();
        while (queue.length > 0) {
            const current = queue.shift();
            if (current === targetId) {
                // Reconstruct path
                const path = [];
                let node = targetId;
                while (node) {
                    path.unshift(node);
                    node = parent.get(node);
                }
                return path;
            }
            // Visit neighbors
            for (const edge of Array.from(graph.edges.values())) {
                let neighborId = null;
                if (edge.source === current) {
                    neighborId = edge.target;
                }
                else if (edge.target === current) {
                    neighborId = edge.source;
                }
                if (neighborId && !visited.has(neighborId)) {
                    visited.add(neighborId);
                    parent.set(neighborId, current);
                    queue.push(neighborId);
                }
            }
        }
        return null; // No path found
    }
    /**
     * Get all graphs
     */
    getGraphs() {
        return this.graphs;
    }
    /**
     * Get a specific graph by ID
     */
    getGraph(id) {
        return this.graphs.get(id);
    }
    /**
     * Delete a graph
     */
    deleteGraph(id) {
        return this.graphs.delete(id);
    }
    /**
     * Clear all graphs
     */
    clearGraphs() {
        this.graphs.clear();
    }
}
/**
 * Default export for the graph builder
 */
export default GraphBuilder;
//# sourceMappingURL=graphBuilder.js.map