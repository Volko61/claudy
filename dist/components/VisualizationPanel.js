import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { visualizationManager } from '../visualization/index.js';
const VisualizationPanel = ({ visible, visualizationType, graphType, maxDepth, nodeTypeFilters, edgeTypeFilters, focusNode, showDetails, showEdgeLabels, useColors, currentPage, showStats, onAnalysisComplete, onError }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [visualization, setVisualization] = useState('');
    const [metadata, setMetadata] = useState(null);
    const [error, setError] = useState('');
    const [scrollOffset, setScrollOffset] = useState(0);
    // Load visualization when props change
    useEffect(() => {
        if (visible) {
            loadVisualization();
        }
    }, [visible, visualizationType, graphType, maxDepth, nodeTypeFilters, edgeTypeFilters, focusNode]);
    const loadVisualization = async () => {
        setIsLoading(true);
        setError('');
        try {
            // Analyze code
            const analysisResult = await visualizationManager.analyzeCode();
            if (!analysisResult || !analysisResult.graphs.has(graphType)) {
                throw new Error(`No ${graphType} graph available`);
            }
            // Get the appropriate graph
            const graph = analysisResult.graphs.get(graphType);
            if (!graph) {
                throw new Error(`Failed to get ${graphType} graph`);
            }
            // Generate visualization
            const visualizationResult = visualizationManager.generateVisualization({
                graph,
                type: visualizationType,
                options: {
                    type: visualizationType,
                    maxWidth: 120,
                    maxHeight: 40,
                    showDetails,
                    showEdgeLabels,
                    useColors,
                    nodeTypeFilter: nodeTypeFilters.length > 0 ? nodeTypeFilters : undefined,
                    edgeTypeFilter: edgeTypeFilters.length > 0 ? edgeTypeFilters : undefined,
                    focusNode,
                    maxDepth,
                    showStats
                }
            });
            if (!visualizationResult) {
                throw new Error('Failed to generate visualization');
            }
            setVisualization(visualizationResult.visualization);
            setMetadata(visualizationResult.metadata);
            setScrollOffset(0);
            if (onAnalysisComplete) {
                onAnalysisComplete(analysisResult);
            }
        }
        catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
            setError(errorMessage);
            if (onError) {
                onError(errorMessage);
            }
        }
        finally {
            setIsLoading(false);
        }
    };
    // Handle keyboard input for scrolling
    useInput((input, key) => {
        if (!visible)
            return;
        if (key.upArrow) {
            setScrollOffset(prev => Math.max(0, prev - 1));
        }
        else if (key.downArrow) {
            setScrollOffset(prev => Math.min(prev + 1, Math.max(0, visualization.split('\n').length - 30)));
        }
        else if (key.pageUp) {
            setScrollOffset(prev => Math.max(0, prev - 10));
        }
        else if (key.pageDown) {
            setScrollOffset(prev => Math.min(prev + 10, Math.max(0, visualization.split('\n').length - 30)));
        }
        else if (key.return) {
            setScrollOffset(0);
        }
    });
    if (!visible) {
        return null;
    }
    // Render loading state
    if (isLoading) {
        return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, paddingY: 1, children: [_jsx(Text, { color: "yellow", children: "Analyzing code and generating visualization..." }), _jsx(Text, { color: "gray", children: "This may take a moment for large codebases." })] }));
    }
    // Render error state
    if (error) {
        return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, paddingY: 1, children: [_jsxs(Text, { color: "red", children: ["Error: ", error] }), _jsx(Text, { color: "gray", children: "Press any key to retry..." })] }));
    }
    // Render visualization
    const lines = visualization.split('\n');
    const visibleLines = lines.slice(scrollOffset, scrollOffset + 30);
    const hasMoreContent = lines.length > scrollOffset + 30;
    return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, children: [_jsxs(Box, { flexDirection: "row", justifyContent: "space-between", borderBottom: true, borderColor: "cyan", paddingBottom: 1, marginBottom: 1, paddingX: 1, children: [_jsxs(Text, { color: "cyan", bold: true, children: [graphType.charAt(0).toUpperCase() + graphType.slice(1), " Visualization (", visualizationType.replace('_', ' ').toUpperCase(), ")"] }), metadata && (_jsxs(Text, { color: "gray", children: [metadata.nodeCount, " nodes, ", metadata.edgeCount, " edges"] }))] }), _jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, children: [visibleLines.map((line, index) => (_jsx(Text, { children: line }, index))), hasMoreContent && (_jsx(Text, { color: "gray", dimColor: true, children: "--- More content below (use arrow keys to scroll) ---" })), lines.length === 0 && (_jsx(Text, { color: "gray", children: "No visualization data available" }))] }), _jsxs(Box, { flexDirection: "row", justifyContent: "space-between", borderTop: true, borderColor: "cyan", paddingTop: 1, marginTop: 1, paddingX: 1, children: [_jsxs(Text, { color: "gray", dimColor: true, children: ["Line ", scrollOffset + 1, "-", Math.min(scrollOffset + 30, lines.length), " of ", lines.length] }), _jsx(Text, { color: "gray", dimColor: true, children: "Use \u2191\u2193 to scroll, PgUp/PgDn for faster scrolling" })] })] }));
};
export default VisualizationPanel;
//# sourceMappingURL=VisualizationPanel.js.map