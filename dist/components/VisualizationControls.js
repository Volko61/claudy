import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { VisualizationType, NodeType, EdgeType } from '../visualization/index.js';
const VisualizationControls = ({ visualizationType, graphType, maxDepth, nodeTypeFilters, edgeTypeFilters, showDetails, showEdgeLabels, useColors, showStats, onVisualizationTypeChange, onGraphTypeChange, onMaxDepthChange, onNodeTypeFiltersChange, onEdgeTypeFiltersChange, onShowDetailsChange, onShowEdgeLabelsChange, onUseColorsChange, onShowStatsChange }) => {
    const [activeSection, setActiveSection] = useState('viz');
    // Visualization types
    const visualizationTypes = [
        { type: VisualizationType.ASCII_TREE, label: 'Tree View' },
        { type: VisualizationType.ASCII_GRAPH, label: 'Graph View' },
        { type: VisualizationType.ASCII_HIERARCHY, label: 'Hierarchy' },
        { type: VisualizationType.COMPACT_GRAPH, label: 'Compact' },
        { type: VisualizationType.DETAILED_GRAPH, label: 'Detailed' },
        { type: VisualizationType.MATRIX, label: 'Matrix' },
        { type: VisualizationType.CIRCULAR, label: 'Circular' }
    ];
    // Graph types
    const graphTypes = [
        { type: 'dependency', label: 'Dependencies' },
        { type: 'call', label: 'Function Calls' },
        { type: 'inheritance', label: 'Inheritance' }
    ];
    // Node types
    const nodeTypes = [
        { type: NodeType.FILE, label: 'Files' },
        { type: NodeType.FUNCTION, label: 'Functions' },
        { type: NodeType.CLASS, label: 'Classes' },
        { type: NodeType.INTERFACE, label: 'Interfaces' },
        { type: NodeType.MODULE, label: 'Modules' }
    ];
    // Edge types
    const edgeTypes = [
        { type: EdgeType.IMPORTS, label: 'Imports' },
        { type: EdgeType.CALLS, label: 'Calls' },
        { type: EdgeType.EXTENDS, label: 'Extends' },
        { type: EdgeType.IMPLEMENTS, label: 'Implements' },
        { type: EdgeType.CONTAINS, label: 'Contains' },
        { type: EdgeType.DEPENDS_ON, label: 'Dependencies' }
    ];
    // Handle keyboard input
    useInput((input, key) => {
        if (key.tab) {
            // Switch between sections
            const sections = ['viz', 'graph', 'filters', 'options'];
            const currentIndex = sections.indexOf(activeSection);
            const nextIndex = (currentIndex + 1) % sections.length;
            setActiveSection(sections[nextIndex]);
            return;
        }
        switch (activeSection) {
            case 'viz':
                if (key.leftArrow) {
                    const currentIndex = visualizationTypes.findIndex(v => v.type === visualizationType);
                    const prevIndex = currentIndex > 0 ? currentIndex - 1 : visualizationTypes.length - 1;
                    onVisualizationTypeChange(visualizationTypes[prevIndex].type);
                }
                else if (key.rightArrow) {
                    const currentIndex = visualizationTypes.findIndex(v => v.type === visualizationType);
                    const nextIndex = (currentIndex + 1) % visualizationTypes.length;
                    onVisualizationTypeChange(visualizationTypes[nextIndex].type);
                }
                break;
            case 'graph':
                if (key.leftArrow) {
                    const currentIndex = graphTypes.findIndex(g => g.type === graphType);
                    const prevIndex = currentIndex > 0 ? currentIndex - 1 : graphTypes.length - 1;
                    onGraphTypeChange(graphTypes[prevIndex].type);
                }
                else if (key.rightArrow) {
                    const currentIndex = graphTypes.findIndex(g => g.type === graphType);
                    const nextIndex = (currentIndex + 1) % graphTypes.length;
                    onGraphTypeChange(graphTypes[nextIndex].type);
                }
                break;
            case 'filters':
                if (key.upArrow && maxDepth < 10) {
                    onMaxDepthChange(maxDepth + 1);
                }
                else if (key.downArrow && maxDepth > 1) {
                    onMaxDepthChange(maxDepth - 1);
                }
                else if (input >= '1' && input <= '5') {
                    const index = parseInt(input) - 1;
                    if (index < nodeTypes.length) {
                        const nodeType = nodeTypes[index].type;
                        const newFilters = nodeTypeFilters.includes(nodeType)
                            ? nodeTypeFilters.filter(f => f !== nodeType)
                            : [...nodeTypeFilters, nodeType];
                        onNodeTypeFiltersChange(newFilters);
                    }
                }
                else if (input >= '6' && input <= '0') {
                    const edgeIndex = input === '0' ? 5 : parseInt(input) - 6;
                    if (edgeIndex < edgeTypes.length) {
                        const edgeType = edgeTypes[edgeIndex].type;
                        const newFilters = edgeTypeFilters.includes(edgeType)
                            ? edgeTypeFilters.filter(f => f !== edgeType)
                            : [...edgeTypeFilters, edgeType];
                        onEdgeTypeFiltersChange(newFilters);
                    }
                }
                break;
            case 'options':
                if (input === 'd') {
                    onShowDetailsChange(!showDetails);
                }
                else if (input === 'e') {
                    onShowEdgeLabelsChange(!showEdgeLabels);
                }
                else if (input === 'c') {
                    onUseColorsChange(!useColors);
                }
                else if (input === 's') {
                    onShowStatsChange(!showStats);
                }
                break;
        }
    });
    return (_jsxs(Box, { flexDirection: "column", width: 30, marginRight: 1, borderStyle: "single", borderColor: "blue", children: [_jsx(Box, { flexDirection: "row", justifyContent: "center", borderBottom: true, borderColor: "blue", paddingBottom: 1, marginBottom: 1, children: _jsx(Text, { color: "blue", bold: true, children: "Visualization Controls" }) }), _jsxs(Box, { flexDirection: "column", flexGrow: 1, children: [_jsxs(Box, { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: activeSection === 'viz' ? 'bold' : undefined, borderColor: activeSection === 'viz' ? 'cyan' : undefined, backgroundColor: activeSection === 'viz' ? 'gray' : undefined, children: [_jsx(Text, { color: activeSection === 'viz' ? 'cyan' : 'white', bold: true, children: "\uD83D\uDCCA Visualization Type" }), _jsx(Text, { color: activeSection === 'viz' ? 'cyan' : 'gray', dimColor: true, children: visualizationTypes.find(v => v.type === visualizationType)?.label }), _jsx(Text, { color: "gray", dimColor: true, children: "\u2190 \u2192 to change" })] }), _jsxs(Box, { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: activeSection === 'graph' ? 'bold' : undefined, borderColor: activeSection === 'graph' ? 'cyan' : undefined, backgroundColor: activeSection === 'graph' ? 'gray' : undefined, children: [_jsx(Text, { color: activeSection === 'graph' ? 'cyan' : 'white', bold: true, children: "\uD83D\uDD17 Graph Type" }), _jsx(Text, { color: activeSection === 'graph' ? 'cyan' : 'gray', dimColor: true, children: graphTypes.find(g => g.type === graphType)?.label }), _jsx(Text, { color: "gray", dimColor: true, children: "\u2190 \u2192 to change" })] }), _jsxs(Box, { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: activeSection === 'filters' ? 'bold' : undefined, borderColor: activeSection === 'filters' ? 'cyan' : undefined, backgroundColor: activeSection === 'filters' ? 'gray' : undefined, children: [_jsx(Text, { color: activeSection === 'filters' ? 'cyan' : 'white', bold: true, children: "\uD83D\uDD0D Filters" }), _jsxs(Text, { color: activeSection === 'filters' ? 'cyan' : 'gray', dimColor: true, children: ["Depth: ", maxDepth] }), _jsx(Text, { color: "gray", dimColor: true, children: "\u2191 \u2193 to adjust depth" }), _jsx(Text, { color: activeSection === 'filters' ? 'cyan' : 'gray', dimColor: true, children: "Node Filters:" }), nodeTypes.map((nodeType, index) => (_jsxs(Text, { color: nodeTypeFilters.includes(nodeType.type) ? 'green' : 'gray', children: [index + 1, ". ", nodeType.label] }, nodeType.type))), _jsx(Text, { color: activeSection === 'filters' ? 'cyan' : 'gray', dimColor: true, children: "Edge Filters:" }), edgeTypes.map((edgeType, index) => (_jsxs(Text, { color: edgeTypeFilters.includes(edgeType.type) ? 'green' : 'gray', children: [index === 5 ? '0' : index + 6, ". ", edgeType.label] }, edgeType.type)))] }), _jsxs(Box, { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: activeSection === 'options' ? 'bold' : undefined, borderColor: activeSection === 'options' ? 'cyan' : undefined, backgroundColor: activeSection === 'options' ? 'gray' : undefined, children: [_jsx(Text, { color: activeSection === 'options' ? 'cyan' : 'white', bold: true, children: "\u2699\uFE0F Options" }), _jsxs(Text, { color: showDetails ? 'green' : 'gray', children: ["d. Details: ", showDetails ? 'ON' : 'OFF'] }), _jsxs(Text, { color: showEdgeLabels ? 'green' : 'gray', children: ["e. Edge Labels: ", showEdgeLabels ? 'ON' : 'OFF'] }), _jsxs(Text, { color: useColors ? 'green' : 'gray', children: ["c. Colors: ", useColors ? 'ON' : 'OFF'] }), _jsxs(Text, { color: showStats ? 'green' : 'gray', children: ["s. Statistics: ", showStats ? 'ON' : 'OFF'] })] })] }), _jsxs(Box, { flexDirection: "column", borderTop: true, borderColor: "blue", paddingTop: 1, marginTop: 1, paddingX: 1, children: [_jsx(Text, { color: "gray", dimColor: true, children: "Tab to switch sections" }), _jsx(Text, { color: "gray", dimColor: true, children: "Use arrow keys & numbers" })] })] }));
};
export default VisualizationControls;
//# sourceMappingURL=VisualizationControls.js.map