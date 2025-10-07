import React, { useState, useEffect } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import Header from './Header.js';
import ChatInterface from './ChatInterface.js';
import ToolSidebar from './ToolSidebar.js';
import StatusBar from './StatusBar.js';
import InputArea from './InputArea.js';
import VisualizationPanel from './VisualizationPanel.js';
import VisualizationControls from './VisualizationControls.js';
import CodeAnalysisPanel from './CodeAnalysisPanel.js';
import { VisualizationType, NodeType, EdgeType } from '../visualization/index.js';

const App: React.FC = () => {
  const { exit } = useApp();
  const [selectedTool, setSelectedTool] = useState<string>('write');
  const [status, setStatus] = useState<string>('Ready');
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    { role: 'assistant', content: 'Welcome to Claudy! How can I help you today?' }
  ]);

  // Visualization state
  const [currentMode, setCurrentMode] = useState<'chat' | 'visualization' | 'analysis'>('chat');
  const [visualizationType, setVisualizationType] = useState<VisualizationType>(VisualizationType.ASCII_GRAPH);
  const [graphType, setGraphType] = useState<'dependency' | 'call' | 'inheritance'>('dependency');
  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [nodeTypeFilters, setNodeTypeFilters] = useState<NodeType[]>([]);
  const [edgeTypeFilters, setEdgeTypeFilters] = useState<EdgeType[]>([]);
  const [showDetails, setShowDetails] = useState<boolean>(true);
  const [showEdgeLabels, setShowEdgeLabels] = useState<boolean>(true);
  const [useColors, setUseColors] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(0);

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

  const handleToolSelect = (tool: string) => {
    setSelectedTool(tool);
    
    // Switch to appropriate mode based on tool
    if (tool === 'visualize') {
      setCurrentMode('visualization');
      setStatus('Visualization mode - exploring code relationships');
    } else if (tool === 'analyze') {
      setCurrentMode('analysis');
      setStatus('Analysis mode - examining code statistics');
    } else {
      setCurrentMode('chat');
      setStatus(`Selected tool: ${tool}`);
    }
  };

  const handleSendMessage = (message: string) => {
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

  const handleVisualizationError = (error: string) => {
    setStatus(`Visualization error: ${error}`);
  };

  const handleAnalysisError = (error: string) => {
    setStatus(`Analysis error: ${error}`);
  };

  const handleAnalysisComplete = (result: any) => {
    setStatus('Analysis complete');
  };

  return (
    <Box flexDirection="column" height="100%" width="100%">
      <Header />
      <Box flexGrow={1} flexDirection="row">
        <ToolSidebar
          selectedTool={selectedTool}
          onToolSelect={handleToolSelect}
        />
        
        {currentMode === 'chat' && (
          <ChatInterface messages={messages} />
        )}
        
        {currentMode === 'visualization' && (
          <>
            <VisualizationControls
              visualizationType={visualizationType}
              graphType={graphType}
              maxDepth={maxDepth}
              nodeTypeFilters={nodeTypeFilters}
              edgeTypeFilters={edgeTypeFilters}
              showDetails={showDetails}
              showEdgeLabels={showEdgeLabels}
              useColors={useColors}
              showStats={showStats}
              onVisualizationTypeChange={setVisualizationType}
              onGraphTypeChange={setGraphType}
              onMaxDepthChange={setMaxDepth}
              onNodeTypeFiltersChange={setNodeTypeFilters}
              onEdgeTypeFiltersChange={setEdgeTypeFilters}
              onShowDetailsChange={setShowDetails}
              onShowEdgeLabelsChange={setShowEdgeLabels}
              onUseColorsChange={setUseColors}
              onShowStatsChange={setShowStats}
            />
            <VisualizationPanel
              visible={true}
              visualizationType={visualizationType}
              graphType={graphType}
              maxDepth={maxDepth}
              nodeTypeFilters={nodeTypeFilters}
              edgeTypeFilters={edgeTypeFilters}
              showDetails={showDetails}
              showEdgeLabels={showEdgeLabels}
              useColors={useColors}
              currentPage={currentPage}
              showStats={showStats}
              onAnalysisComplete={handleAnalysisComplete}
              onError={handleVisualizationError}
            />
          </>
        )}
        
        {currentMode === 'analysis' && (
          <CodeAnalysisPanel
            visible={true}
            onAnalysisRefresh={handleAnalysisComplete}
            onError={handleAnalysisError}
          />
        )}
      </Box>
      <InputArea onSendMessage={handleSendMessage} />
      <StatusBar status={status} />
    </Box>
  );
};

export default App;