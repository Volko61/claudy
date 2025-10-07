import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { visualizationManager } from '../visualization/index.js';
import { VisualizationType, NodeType, EdgeType } from '../visualization/index.js';

interface VisualizationPanelProps {
  /** Whether the panel is visible */
  visible: boolean;
  /** Current visualization type */
  visualizationType: VisualizationType;
  /** Graph type to visualize */
  graphType: 'dependency' | 'call' | 'inheritance';
  /** Maximum depth for visualization */
  maxDepth: number;
  /** Node type filters */
  nodeTypeFilters: NodeType[];
  /** Edge type filters */
  edgeTypeFilters: EdgeType[];
  /** Focus node for centered visualization */
  focusNode?: string;
  /** Whether to show details */
  showDetails: boolean;
  /** Whether to show edge labels */
  showEdgeLabels: boolean;
  /** Whether to use colors */
  useColors: boolean;
  /** Current page for pagination */
  currentPage: number;
  /** Whether to show statistics */
  showStats: boolean;
  /** Callback for when analysis is complete */
  onAnalysisComplete?: (result: any) => void;
  /** Callback for when an error occurs */
  onError?: (error: string) => void;
}

const VisualizationPanel: React.FC<VisualizationPanelProps> = ({
  visible,
  visualizationType,
  graphType,
  maxDepth,
  nodeTypeFilters,
  edgeTypeFilters,
  focusNode,
  showDetails,
  showEdgeLabels,
  useColors,
  currentPage,
  showStats,
  onAnalysisComplete,
  onError
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [visualization, setVisualization] = useState<string>('');
  const [metadata, setMetadata] = useState<any>(null);
  const [error, setError] = useState<string>('');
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
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle keyboard input for scrolling
  useInput((input, key) => {
    if (!visible) return;

    if (key.upArrow) {
      setScrollOffset(prev => Math.max(0, prev - 1));
    } else if (key.downArrow) {
      setScrollOffset(prev => Math.min(prev + 1, Math.max(0, visualization.split('\n').length - 30)));
    } else if (key.pageUp) {
      setScrollOffset(prev => Math.max(0, prev - 10));
    } else if (key.pageDown) {
      setScrollOffset(prev => Math.min(prev + 10, Math.max(0, visualization.split('\n').length - 30)));
    } else if (key.return) {
      setScrollOffset(0);
    }
  });

  if (!visible) {
    return null;
  }

  // Render loading state
  if (isLoading) {
    return (
      <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
        <Text color="yellow">Analyzing code and generating visualization...</Text>
        <Text color="gray">This may take a moment for large codebases.</Text>
      </Box>
    );
  }

  // Render error state
  if (error) {
    return (
      <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
        <Text color="red">Error: {error}</Text>
        <Text color="gray">Press any key to retry...</Text>
      </Box>
    );
  }

  // Render visualization
  const lines = visualization.split('\n');
  const visibleLines = lines.slice(scrollOffset, scrollOffset + 30);
  const hasMoreContent = lines.length > scrollOffset + 30;

  return (
    <Box flexDirection="column" flexGrow={1}>
      {/* Header */}
      <Box 
        flexDirection="row" 
        justifyContent="space-between"
        borderBottom
        borderColor="cyan"
        paddingBottom={1}
        marginBottom={1}
        paddingX={1}
      >
        <Text color="cyan" bold>
          {graphType.charAt(0).toUpperCase() + graphType.slice(1)} Visualization 
          ({visualizationType.replace('_', ' ').toUpperCase()})
        </Text>
        {metadata && (
          <Text color="gray">
            {metadata.nodeCount} nodes, {metadata.edgeCount} edges
          </Text>
        )}
      </Box>

      {/* Visualization content */}
      <Box flexDirection="column" flexGrow={1} paddingX={1}>
        {visibleLines.map((line, index) => (
          <Text key={index}>{line}</Text>
        ))}
        
        {hasMoreContent && (
          <Text color="gray" dimColor>
            --- More content below (use arrow keys to scroll) ---
          </Text>
        )}
        
        {lines.length === 0 && (
          <Text color="gray">No visualization data available</Text>
        )}
      </Box>

      {/* Footer with scroll indicators */}
      <Box 
        flexDirection="row" 
        justifyContent="space-between"
        borderTop
        borderColor="cyan"
        paddingTop={1}
        marginTop={1}
        paddingX={1}
      >
        <Text color="gray" dimColor>
          Line {scrollOffset + 1}-{Math.min(scrollOffset + 30, lines.length)} of {lines.length}
        </Text>
        <Text color="gray" dimColor>
          Use ↑↓ to scroll, PgUp/PgDn for faster scrolling
        </Text>
      </Box>
    </Box>
  );
};

export default VisualizationPanel;