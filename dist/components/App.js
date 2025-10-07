import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Box, useApp, useInput } from 'ink';
import Header from './Header.js';
import ChatInterface from './ChatInterface.js';
import ToolSidebar from './ToolSidebar.js';
import StatusBar from './StatusBar.js';
import InputArea from './InputArea.js';
import VisualizationPanel from './VisualizationPanel.js';
import VisualizationControls from './VisualizationControls.js';
import CodeAnalysisPanel from './CodeAnalysisPanel.js';
import { VisualizationType } from '../visualization/index.js';
const App = () => {
    const { exit } = useApp();
    const [selectedTool, setSelectedTool] = useState('write');
    const [status, setStatus] = useState('Ready');
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Welcome to Claudy! How can I help you today?' }
    ]);
    // Visualization state
    const [currentMode, setCurrentMode] = useState('chat');
    const [visualizationType, setVisualizationType] = useState(VisualizationType.ASCII_GRAPH);
    const [graphType, setGraphType] = useState('dependency');
    const [maxDepth, setMaxDepth] = useState(3);
    const [nodeTypeFilters, setNodeTypeFilters] = useState([]);
    const [edgeTypeFilters, setEdgeTypeFilters] = useState([]);
    const [showDetails, setShowDetails] = useState(true);
    const [showEdgeLabels, setShowEdgeLabels] = useState(true);
    const [useColors, setUseColors] = useState(true);
    const [showStats, setShowStats] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    // Handle keyboard shortcuts
    useEffect(() => {
        // We'll handle Ctrl+C in the InputArea component
        return () => {
            // Cleanup if needed
        };
    }, [exit]);
    // Handle global keyboard input for mode switching
    useInput((input, key) => {
        // Switch modes with Ctrl+1, Ctrl+2, Ctrl+3
        if (key.ctrl) {
            switch (input) {
                case '1':
                    setCurrentMode('chat');
                    setSelectedTool('write');
                    setStatus('Switched to chat mode');
                    break;
                case '2':
                    setCurrentMode('visualization');
                    setSelectedTool('visualize');
                    setStatus('Switched to visualization mode');
                    break;
                case '3':
                    setCurrentMode('analysis');
                    setSelectedTool('analyze');
                    setStatus('Switched to analysis mode');
                    break;
            }
        }
    });
    const handleToolSelect = (tool) => {
        setSelectedTool(tool);
        // Switch to appropriate mode based on tool
        if (tool === 'visualize') {
            setCurrentMode('visualization');
            setStatus('Visualization mode - exploring code relationships');
        }
        else if (tool === 'analyze') {
            setCurrentMode('analysis');
            setStatus('Analysis mode - examining code statistics');
        }
        else {
            setCurrentMode('chat');
            setStatus(`Selected tool: ${tool}`);
        }
    };
    const handleSendMessage = (message) => {
        // Add user message
        setMessages(prev => [...prev, { role: 'user', content: message }]);
        setStatus('Processing...');
        // Simulate AI response (placeholder)
        setTimeout(() => {
            setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: `I received your message: "${message}". Using the ${selectedTool} tool to process your request.`
                }]);
            setStatus('Ready');
        }, 1000);
    };
    const handleVisualizationError = (error) => {
        setStatus(`Visualization error: ${error}`);
    };
    const handleAnalysisError = (error) => {
        setStatus(`Analysis error: ${error}`);
    };
    const handleAnalysisComplete = (result) => {
        setStatus('Analysis complete');
    };
    return (_jsxs(Box, { flexDirection: "column", height: "100%", width: "100%", children: [_jsx(Header, {}), _jsxs(Box, { flexGrow: 1, flexDirection: "row", children: [_jsx(ToolSidebar, { selectedTool: selectedTool, onToolSelect: handleToolSelect }), currentMode === 'chat' && (_jsx(ChatInterface, { messages: messages })), currentMode === 'visualization' && (_jsxs(_Fragment, { children: [_jsx(VisualizationControls, { visualizationType: visualizationType, graphType: graphType, maxDepth: maxDepth, nodeTypeFilters: nodeTypeFilters, edgeTypeFilters: edgeTypeFilters, showDetails: showDetails, showEdgeLabels: showEdgeLabels, useColors: useColors, showStats: showStats, onVisualizationTypeChange: setVisualizationType, onGraphTypeChange: setGraphType, onMaxDepthChange: setMaxDepth, onNodeTypeFiltersChange: setNodeTypeFilters, onEdgeTypeFiltersChange: setEdgeTypeFilters, onShowDetailsChange: setShowDetails, onShowEdgeLabelsChange: setShowEdgeLabels, onUseColorsChange: setUseColors, onShowStatsChange: setShowStats }), _jsx(VisualizationPanel, { visible: true, visualizationType: visualizationType, graphType: graphType, maxDepth: maxDepth, nodeTypeFilters: nodeTypeFilters, edgeTypeFilters: edgeTypeFilters, showDetails: showDetails, showEdgeLabels: showEdgeLabels, useColors: useColors, currentPage: currentPage, showStats: showStats, onAnalysisComplete: handleAnalysisComplete, onError: handleVisualizationError })] })), currentMode === 'analysis' && (_jsx(CodeAnalysisPanel, { visible: true, onAnalysisRefresh: handleAnalysisComplete, onError: handleAnalysisError }))] }), _jsx(InputArea, { onSendMessage: handleSendMessage }), _jsx(StatusBar, { status: status })] }));
};
export default App;
//# sourceMappingURL=App.js.map