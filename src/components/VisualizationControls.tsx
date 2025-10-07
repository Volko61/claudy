import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { VisualizationType, NodeType, EdgeType } from '../visualization/index.js';

interface VisualizationControlsProps {
  /** Current visualization type */
  visualizationType: VisualizationType;
  /** Current graph type */
  graphType: 'dependency' | 'call' | 'inheritance';
  /** Maximum depth for visualization */
  maxDepth: number;
  /** Node type filters */
  nodeTypeFilters: NodeType[];
  /** Edge type filters */
  edgeTypeFilters: EdgeType[];
  /** Whether to show details */
  showDetails: boolean;
  /** Whether to show edge labels */
  showEdgeLabels: boolean;
  /** Whether to use colors */
  useColors: boolean;
  /** Whether to show statistics */
  showStats: boolean;
  /** Callback when visualization type changes */
  onVisualizationTypeChange: (type: VisualizationType) => void;
  /** Callback when graph type changes */
  onGraphTypeChange: (type: 'dependency' | 'call' | 'inheritance') => void;
  /** Callback when max depth changes */
  onMaxDepthChange: (depth: number) => void;
  /** Callback when node type filters change */
  onNodeTypeFiltersChange: (filters: NodeType[]) => void;
  /** Callback when edge type filters change */
  onEdgeTypeFiltersChange: (filters: EdgeType[]) => void;
  /** Callback when show details changes */
  onShowDetailsChange: (show: boolean) => void;
  /** Callback when show edge labels changes */
  onShowEdgeLabelsChange: (show: boolean) => void;
  /** Callback when use colors changes */
  onUseColorsChange: (use: boolean) => void;
  /** Callback when show statistics changes */
  onShowStatsChange: (show: boolean) => void;
}

const VisualizationControls: React.FC<VisualizationControlsProps> = ({
  visualizationType,
  graphType,
  maxDepth,
  nodeTypeFilters,
  edgeTypeFilters,
  showDetails,
  showEdgeLabels,
  useColors,
  showStats,
  onVisualizationTypeChange,
  onGraphTypeChange,
  onMaxDepthChange,
  onNodeTypeFiltersChange,
  onEdgeTypeFiltersChange,
  onShowDetailsChange,
  onShowEdgeLabelsChange,
  onUseColorsChange,
  onShowStatsChange
}) => {
  const [activeSection, setActiveSection] = useState<'viz' | 'graph' | 'filters' | 'options'>('viz');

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
    { type: 'dependency' as const, label: 'Dependencies' },
    { type: 'call' as const, label: 'Function Calls' },
    { type: 'inheritance' as const, label: 'Inheritance' }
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
      const sections: Array<'viz' | 'graph' | 'filters' | 'options'> = ['viz', 'graph', 'filters', 'options'];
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
        } else if (key.rightArrow) {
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
        } else if (key.rightArrow) {
          const currentIndex = graphTypes.findIndex(g => g.type === graphType);
          const nextIndex = (currentIndex + 1) % graphTypes.length;
          onGraphTypeChange(graphTypes[nextIndex].type);
        }
        break;

      case 'filters':
        if (key.upArrow && maxDepth < 10) {
          onMaxDepthChange(maxDepth + 1);
        } else if (key.downArrow && maxDepth > 1) {
          onMaxDepthChange(maxDepth - 1);
        } else if (input >= '1' && input <= '5') {
          const index = parseInt(input) - 1;
          if (index < nodeTypes.length) {
            const nodeType = nodeTypes[index].type;
            const newFilters = nodeTypeFilters.includes(nodeType)
              ? nodeTypeFilters.filter(f => f !== nodeType)
              : [...nodeTypeFilters, nodeType];
            onNodeTypeFiltersChange(newFilters);
          }
        } else if (input >= '6' && input <= '0') {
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
        } else if (input === 'e') {
          onShowEdgeLabelsChange(!showEdgeLabels);
        } else if (input === 'c') {
          onUseColorsChange(!useColors);
        } else if (input === 's') {
          onShowStatsChange(!showStats);
        }
        break;
    }
  });

  return (
    <Box 
      flexDirection="column" 
      width={30}
      marginRight={1}
      borderStyle="single"
      borderColor="blue"
    >
      <Box 
        flexDirection="row" 
        justifyContent="center"
        borderBottom
        borderColor="blue"
        paddingBottom={1}
        marginBottom={1}
      >
        <Text color="blue" bold>
          Visualization Controls
        </Text>
      </Box>
      
      <Box flexDirection="column" flexGrow={1}>
        {/* Visualization Type Section */}
        <Box
          flexDirection="column"
          paddingX={1}
          paddingY={1}
          borderStyle={activeSection === 'viz' ? 'bold' : undefined}
          borderColor={activeSection === 'viz' ? 'cyan' : undefined}
          backgroundColor={activeSection === 'viz' ? 'gray' : undefined}
        >
          <Text color={activeSection === 'viz' ? 'cyan' : 'white'} bold>
            📊 Visualization Type
          </Text>
          <Text color={activeSection === 'viz' ? 'cyan' : 'gray'} dimColor>
            {visualizationTypes.find(v => v.type === visualizationType)?.label}
          </Text>
          <Text color="gray" dimColor>
            ← → to change
          </Text>
        </Box>

        {/* Graph Type Section */}
        <Box
          flexDirection="column"
          paddingX={1}
          paddingY={1}
          borderStyle={activeSection === 'graph' ? 'bold' : undefined}
          borderColor={activeSection === 'graph' ? 'cyan' : undefined}
          backgroundColor={activeSection === 'graph' ? 'gray' : undefined}
        >
          <Text color={activeSection === 'graph' ? 'cyan' : 'white'} bold>
            🔗 Graph Type
          </Text>
          <Text color={activeSection === 'graph' ? 'cyan' : 'gray'} dimColor>
            {graphTypes.find(g => g.type === graphType)?.label}
          </Text>
          <Text color="gray" dimColor>
            ← → to change
          </Text>
        </Box>

        {/* Filters Section */}
        <Box
          flexDirection="column"
          paddingX={1}
          paddingY={1}
          borderStyle={activeSection === 'filters' ? 'bold' : undefined}
          borderColor={activeSection === 'filters' ? 'cyan' : undefined}
          backgroundColor={activeSection === 'filters' ? 'gray' : undefined}
        >
          <Text color={activeSection === 'filters' ? 'cyan' : 'white'} bold>
            🔍 Filters
          </Text>
          <Text color={activeSection === 'filters' ? 'cyan' : 'gray'} dimColor>
            Depth: {maxDepth}
          </Text>
          <Text color="gray" dimColor>
            ↑ ↓ to adjust depth
          </Text>
          
          <Text color={activeSection === 'filters' ? 'cyan' : 'gray'} dimColor>
            Node Filters:
          </Text>
          {nodeTypes.map((nodeType, index) => (
            <Text key={nodeType.type} color={nodeTypeFilters.includes(nodeType.type) ? 'green' : 'gray'}>
              {index + 1}. {nodeType.label}
            </Text>
          ))}
          
          <Text color={activeSection === 'filters' ? 'cyan' : 'gray'} dimColor>
            Edge Filters:
          </Text>
          {edgeTypes.map((edgeType, index) => (
            <Text key={edgeType.type} color={edgeTypeFilters.includes(edgeType.type) ? 'green' : 'gray'}>
              {index === 5 ? '0' : index + 6}. {edgeType.label}
            </Text>
          ))}
        </Box>

        {/* Options Section */}
        <Box
          flexDirection="column"
          paddingX={1}
          paddingY={1}
          borderStyle={activeSection === 'options' ? 'bold' : undefined}
          borderColor={activeSection === 'options' ? 'cyan' : undefined}
          backgroundColor={activeSection === 'options' ? 'gray' : undefined}
        >
          <Text color={activeSection === 'options' ? 'cyan' : 'white'} bold>
            ⚙️ Options
          </Text>
          <Text color={showDetails ? 'green' : 'gray'}>
            d. Details: {showDetails ? 'ON' : 'OFF'}
          </Text>
          <Text color={showEdgeLabels ? 'green' : 'gray'}>
            e. Edge Labels: {showEdgeLabels ? 'ON' : 'OFF'}
          </Text>
          <Text color={useColors ? 'green' : 'gray'}>
            c. Colors: {useColors ? 'ON' : 'OFF'}
          </Text>
          <Text color={showStats ? 'green' : 'gray'}>
            s. Statistics: {showStats ? 'ON' : 'OFF'}
          </Text>
        </Box>
      </Box>
      
      <Box 
        flexDirection="column" 
        borderTop
        borderColor="blue"
        paddingTop={1}
        marginTop={1}
        paddingX={1}
      >
        <Text color="gray" dimColor>
          Tab to switch sections
        </Text>
        <Text color="gray" dimColor>
          Use arrow keys & numbers
        </Text>
      </Box>
    </Box>
  );
};

export default VisualizationControls;