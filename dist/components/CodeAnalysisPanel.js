import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { visualizationManager } from '../visualization/index.js';
const CodeAnalysisPanel = ({ visible, onAnalysisRefresh, onError }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [analysisStats, setAnalysisStats] = useState(null);
    const [error, setError] = useState('');
    const [currentSection, setCurrentSection] = useState('overview');
    const [scrollOffset, setScrollOffset] = useState(0);
    // Load analysis when panel becomes visible
    useEffect(() => {
        if (visible) {
            loadAnalysis();
        }
    }, [visible]);
    const loadAnalysis = async () => {
        setIsLoading(true);
        setError('');
        try {
            const analysisResult = await visualizationManager.analyzeCode();
            if (!analysisResult) {
                throw new Error('Failed to analyze code');
            }
            // Calculate language breakdown
            const languageBreakdown = {};
            const extensionBreakdown = {};
            for (const analysis of analysisResult.analyses) {
                const lang = analysis.language;
                const ext = analysis.filePath.split('.').pop() || 'no-extension';
                languageBreakdown[lang] = (languageBreakdown[lang] || 0) + 1;
                extensionBreakdown[ext] = (extensionBreakdown[ext] || 0) + 1;
            }
            // Calculate file complexity
            const fileComplexities = analysisResult.analyses.map(analysis => ({
                filePath: analysis.filePath,
                complexity: analysis.functions.length + analysis.classes.length * 2 + analysis.dependencies.length
            })).sort((a, b) => b.complexity - a.complexity);
            // Extract graph statistics
            const graphStats = {
                dependency: {
                    nodeCount: analysisResult.graphs.get('dependency')?.nodes.size || 0,
                    edgeCount: analysisResult.graphs.get('dependency')?.edges.size || 0,
                    density: analysisResult.graphAnalyses.get('dependency')?.density || 0,
                    hasCycles: analysisResult.graphAnalyses.get('dependency')?.hasCycles || false,
                    connectedComponents: analysisResult.graphAnalyses.get('dependency')?.connectedComponents.length || 0
                },
                call: {
                    nodeCount: analysisResult.graphs.get('call')?.nodes.size || 0,
                    edgeCount: analysisResult.graphs.get('call')?.edges.size || 0,
                    density: analysisResult.graphAnalyses.get('call')?.density || 0,
                    hasCycles: analysisResult.graphAnalyses.get('call')?.hasCycles || false,
                    connectedComponents: analysisResult.graphAnalyses.get('call')?.connectedComponents.length || 0
                },
                inheritance: {
                    nodeCount: analysisResult.graphs.get('inheritance')?.nodes.size || 0,
                    edgeCount: analysisResult.graphs.get('inheritance')?.edges.size || 0,
                    density: analysisResult.graphAnalyses.get('inheritance')?.density || 0,
                    hasCycles: analysisResult.graphAnalyses.get('inheritance')?.hasCycles || false,
                    connectedComponents: analysisResult.graphAnalyses.get('inheritance')?.connectedComponents.length || 0
                }
            };
            const stats = {
                totalFiles: analysisResult.metadata.totalFiles,
                totalFunctions: analysisResult.metadata.totalFunctions,
                totalClasses: analysisResult.metadata.totalClasses,
                totalDependencies: analysisResult.metadata.totalDependencies,
                analysisDuration: analysisResult.metadata.analysisDuration,
                languageBreakdown,
                extensionBreakdown,
                topFilesByComplexity: fileComplexities.slice(0, 10),
                graphStats
            };
            setAnalysisStats(stats);
            setScrollOffset(0);
            if (onAnalysisRefresh) {
                onAnalysisRefresh(analysisResult);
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
    // Handle keyboard input
    useInput((input, key) => {
        if (!visible)
            return;
        if (key.tab) {
            // Switch between sections
            const sections = ['overview', 'languages', 'files', 'graphs'];
            const currentIndex = sections.indexOf(currentSection);
            const nextIndex = (currentIndex + 1) % sections.length;
            setCurrentSection(sections[nextIndex]);
            setScrollOffset(0);
        }
        else if (key.upArrow) {
            setScrollOffset(prev => Math.max(0, prev - 1));
        }
        else if (key.downArrow) {
            setScrollOffset(prev => Math.min(prev + 1, getMaxScroll()));
        }
        else if (key.pageUp) {
            setScrollOffset(prev => Math.max(0, prev - 5));
        }
        else if (key.pageDown) {
            setScrollOffset(prev => Math.min(prev + 5, getMaxScroll()));
        }
        else if (key.return) {
            loadAnalysis(); // Refresh on Enter
        }
    });
    const getMaxScroll = () => {
        if (!analysisStats)
            return 0;
        switch (currentSection) {
            case 'overview':
                return 5;
            case 'languages':
                return Math.max(0, Object.keys(analysisStats.languageBreakdown).length + Object.keys(analysisStats.extensionBreakdown).length - 15);
            case 'files':
                return Math.max(0, analysisStats.topFilesByComplexity.length - 10);
            case 'graphs':
                return 5;
            default:
                return 0;
        }
    };
    if (!visible) {
        return null;
    }
    // Render loading state
    if (isLoading) {
        return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, paddingY: 1, children: [_jsx(Text, { color: "yellow", children: "Analyzing codebase..." }), _jsx(Text, { color: "gray", children: "This may take a moment for large codebases." })] }));
    }
    // Render error state
    if (error) {
        return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, paddingY: 1, children: [_jsxs(Text, { color: "red", children: ["Error: ", error] }), _jsx(Text, { color: "gray", children: "Press Enter to retry..." })] }));
    }
    // Render analysis content
    if (!analysisStats) {
        return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, paddingY: 1, children: [_jsx(Text, { color: "gray", children: "No analysis data available" }), _jsx(Text, { color: "gray", children: "Press Enter to analyze..." })] }));
    }
    const renderOverview = () => (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "white", bold: true, children: "Code Analysis Overview" }), _jsx(Text, { color: "gray", children: "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500" }), _jsxs(Text, { color: "cyan", children: ["\uD83D\uDCC1 Total Files: ", analysisStats.totalFiles] }), _jsxs(Text, { color: "cyan", children: ["\u26A1 Total Functions: ", analysisStats.totalFunctions] }), _jsxs(Text, { color: "cyan", children: ["\uD83C\uDFD7\uFE0F Total Classes: ", analysisStats.totalClasses] }), _jsxs(Text, { color: "cyan", children: ["\uD83D\uDD17 Total Dependencies: ", analysisStats.totalDependencies] }), _jsxs(Text, { color: "cyan", children: ["\u23F1\uFE0F Analysis Duration: ", analysisStats.analysisDuration, "ms"] })] }));
    const renderLanguages = () => {
        const languages = Object.entries(analysisStats.languageBreakdown)
            .sort(([, a], [, b]) => b - a);
        const extensions = Object.entries(analysisStats.extensionBreakdown)
            .sort(([, a], [, b]) => b - a);
        return (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "white", bold: true, children: "Language Breakdown" }), _jsx(Text, { color: "gray", children: "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500" }), languages.slice(scrollOffset, scrollOffset + 8).map(([lang, count]) => (_jsxs(Text, { color: "cyan", children: [lang, ": ", count, " files"] }, lang))), _jsx(Text, { color: "white", bold: true, children: "File Extensions" }), _jsx(Text, { color: "gray", children: "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500" }), extensions.slice(scrollOffset, scrollOffset + 7).map(([ext, count]) => (_jsxs(Text, { color: "cyan", children: [".", ext, ": ", count, " files"] }, ext)))] }));
    };
    const renderFiles = () => (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "white", bold: true, children: "Top Files by Complexity" }), _jsx(Text, { color: "gray", children: "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500" }), analysisStats.topFilesByComplexity.slice(scrollOffset, scrollOffset + 10).map((file, index) => (_jsxs(Text, { color: "cyan", children: [index + scrollOffset + 1, ". ", file.filePath.split('/').pop(), " (Complexity: ", file.complexity, ")"] }, file.filePath)))] }));
    const renderGraphs = () => (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "white", bold: true, children: "Graph Statistics" }), _jsx(Text, { color: "gray", children: "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500" }), _jsx(Text, { color: "yellow", bold: true, children: "Dependency Graph:" }), _jsxs(Text, { color: "cyan", children: ["  Nodes: ", analysisStats.graphStats.dependency.nodeCount] }), _jsxs(Text, { color: "cyan", children: ["  Edges: ", analysisStats.graphStats.dependency.edgeCount] }), _jsxs(Text, { color: "cyan", children: ["  Density: ", analysisStats.graphStats.dependency.density.toFixed(3)] }), _jsxs(Text, { color: "cyan", children: ["  Has Cycles: ", analysisStats.graphStats.dependency.hasCycles ? 'Yes' : 'No'] }), _jsxs(Text, { color: "cyan", children: ["  Components: ", analysisStats.graphStats.dependency.connectedComponents] }), _jsx(Text, { color: "yellow", bold: true, children: "Call Graph:" }), _jsxs(Text, { color: "cyan", children: ["  Nodes: ", analysisStats.graphStats.call.nodeCount] }), _jsxs(Text, { color: "cyan", children: ["  Edges: ", analysisStats.graphStats.call.edgeCount] }), _jsxs(Text, { color: "cyan", children: ["  Density: ", analysisStats.graphStats.call.density.toFixed(3)] }), _jsxs(Text, { color: "cyan", children: ["  Has Cycles: ", analysisStats.graphStats.call.hasCycles ? 'Yes' : 'No'] }), _jsxs(Text, { color: "cyan", children: ["  Components: ", analysisStats.graphStats.call.connectedComponents] }), _jsx(Text, { color: "yellow", bold: true, children: "Inheritance Graph:" }), _jsxs(Text, { color: "cyan", children: ["  Nodes: ", analysisStats.graphStats.inheritance.nodeCount] }), _jsxs(Text, { color: "cyan", children: ["  Edges: ", analysisStats.graphStats.inheritance.edgeCount] }), _jsxs(Text, { color: "cyan", children: ["  Density: ", analysisStats.graphStats.inheritance.density.toFixed(3)] }), _jsxs(Text, { color: "cyan", children: ["  Has Cycles: ", analysisStats.graphStats.inheritance.hasCycles ? 'Yes' : 'No'] }), _jsxs(Text, { color: "cyan", children: ["  Components: ", analysisStats.graphStats.inheritance.connectedComponents] })] }));
    const renderContent = () => {
        switch (currentSection) {
            case 'overview':
                return renderOverview();
            case 'languages':
                return renderLanguages();
            case 'files':
                return renderFiles();
            case 'graphs':
                return renderGraphs();
            default:
                return renderOverview();
        }
    };
    return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, children: [_jsxs(Box, { flexDirection: "row", justifyContent: "space-between", borderBottom: true, borderColor: "green", paddingBottom: 1, marginBottom: 1, paddingX: 1, children: [_jsxs(Text, { color: "green", bold: true, children: ["Code Analysis (", currentSection, ")"] }), _jsx(Text, { color: "gray", children: "Tab to switch sections" })] }), _jsx(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, children: renderContent() }), _jsxs(Box, { flexDirection: "row", justifyContent: "space-between", borderTop: true, borderColor: "green", paddingTop: 1, marginTop: 1, paddingX: 1, children: [_jsx(Text, { color: "gray", dimColor: true, children: "Enter to refresh | \u2191\u2193 to scroll" }), _jsx(Text, { color: "gray", dimColor: true, children: currentSection === 'overview' || currentSection === 'graphs'
                            ? ''
                            : `Showing ${scrollOffset + 1}-${Math.min(scrollOffset + 10, getMaxScroll())}` })] })] }));
};
export default CodeAnalysisPanel;
//# sourceMappingURL=CodeAnalysisPanel.js.map