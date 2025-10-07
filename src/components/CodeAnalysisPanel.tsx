import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { visualizationManager } from '../visualization/index.js';

interface CodeAnalysisPanelProps {
  /** Whether the panel is visible */
  visible: boolean;
  /** Callback for when analysis is refreshed */
  onAnalysisRefresh?: (result: any) => void;
  /** Callback for when an error occurs */
  onError?: (error: string) => void;
}

interface AnalysisStats {
  totalFiles: number;
  totalFunctions: number;
  totalClasses: number;
  totalDependencies: number;
  analysisDuration: number;
  languageBreakdown: Record<string, number>;
  extensionBreakdown: Record<string, number>;
  topFilesByComplexity: Array<{
    filePath: string;
    complexity: number;
  }>;
  graphStats: {
    dependency: {
      nodeCount: number;
      edgeCount: number;
      density: number;
      hasCycles: boolean;
      connectedComponents: number;
    };
    call: {
      nodeCount: number;
      edgeCount: number;
      density: number;
      hasCycles: boolean;
      connectedComponents: number;
    };
    inheritance: {
      nodeCount: number;
      edgeCount: number;
      density: number;
      hasCycles: boolean;
      connectedComponents: number;
    };
  };
}

const CodeAnalysisPanel: React.FC<CodeAnalysisPanelProps> = ({
  visible,
  onAnalysisRefresh,
  onError
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisStats, setAnalysisStats] = useState<AnalysisStats | null>(null);
  const [error, setError] = useState<string>('');
  const [currentSection, setCurrentSection] = useState<'overview' | 'languages' | 'files' | 'graphs'>('overview');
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
      const languageBreakdown: Record<string, number> = {};
      const extensionBreakdown: Record<string, number> = {};
      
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

      const stats: AnalysisStats = {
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

  // Handle keyboard input
  useInput((input, key) => {
    if (!visible) return;

    if (key.tab) {
      // Switch between sections
      const sections: Array<'overview' | 'languages' | 'files' | 'graphs'> = ['overview', 'languages', 'files', 'graphs'];
      const currentIndex = sections.indexOf(currentSection);
      const nextIndex = (currentIndex + 1) % sections.length;
      setCurrentSection(sections[nextIndex]);
      setScrollOffset(0);
    } else if (key.upArrow) {
      setScrollOffset(prev => Math.max(0, prev - 1));
    } else if (key.downArrow) {
      setScrollOffset(prev => Math.min(prev + 1, getMaxScroll()));
    } else if (key.pageUp) {
      setScrollOffset(prev => Math.max(0, prev - 5));
    } else if (key.pageDown) {
      setScrollOffset(prev => Math.min(prev + 5, getMaxScroll()));
    } else if (key.return) {
      loadAnalysis(); // Refresh on Enter
    }
  });

  const getMaxScroll = () => {
    if (!analysisStats) return 0;
    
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
    return (
      <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
        <Text color="yellow">Analyzing codebase...</Text>
        <Text color="gray">This may take a moment for large codebases.</Text>
      </Box>
    );
  }

  // Render error state
  if (error) {
    return (
      <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
        <Text color="red">Error: {error}</Text>
        <Text color="gray">Press Enter to retry...</Text>
      </Box>
    );
  }

  // Render analysis content
  if (!analysisStats) {
    return (
      <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
        <Text color="gray">No analysis data available</Text>
        <Text color="gray">Press Enter to analyze...</Text>
      </Box>
    );
  }

  const renderOverview = () => (
    <Box flexDirection="column">
      <Text color="white" bold>Code Analysis Overview</Text>
      <Text color="gray">─────────────────────</Text>
      <Text color="cyan">📁 Total Files: {analysisStats.totalFiles}</Text>
      <Text color="cyan">⚡ Total Functions: {analysisStats.totalFunctions}</Text>
      <Text color="cyan">🏗️ Total Classes: {analysisStats.totalClasses}</Text>
      <Text color="cyan">🔗 Total Dependencies: {analysisStats.totalDependencies}</Text>
      <Text color="cyan">⏱️ Analysis Duration: {analysisStats.analysisDuration}ms</Text>
    </Box>
  );

  const renderLanguages = () => {
    const languages = Object.entries(analysisStats.languageBreakdown)
      .sort(([, a], [, b]) => b - a);
    const extensions = Object.entries(analysisStats.extensionBreakdown)
      .sort(([, a], [, b]) => b - a);
    
    return (
      <Box flexDirection="column">
        <Text color="white" bold>Language Breakdown</Text>
        <Text color="gray">─────────────────────</Text>
        {languages.slice(scrollOffset, scrollOffset + 8).map(([lang, count]) => (
          <Text key={lang} color="cyan">
            {lang}: {count} files
          </Text>
        ))}
        
        <Text color="white" bold>File Extensions</Text>
        <Text color="gray">─────────────────────</Text>
        {extensions.slice(scrollOffset, scrollOffset + 7).map(([ext, count]) => (
          <Text key={ext} color="cyan">
            .{ext}: {count} files
          </Text>
        ))}
      </Box>
    );
  };

  const renderFiles = () => (
    <Box flexDirection="column">
      <Text color="white" bold>Top Files by Complexity</Text>
      <Text color="gray">─────────────────────</Text>
      {analysisStats.topFilesByComplexity.slice(scrollOffset, scrollOffset + 10).map((file, index) => (
        <Text key={file.filePath} color="cyan">
          {index + scrollOffset + 1}. {file.filePath.split('/').pop()} (Complexity: {file.complexity})
        </Text>
      ))}
    </Box>
  );

  const renderGraphs = () => (
    <Box flexDirection="column">
      <Text color="white" bold>Graph Statistics</Text>
      <Text color="gray">─────────────────────</Text>
      
      <Text color="yellow" bold>Dependency Graph:</Text>
      <Text color="cyan">  Nodes: {analysisStats.graphStats.dependency.nodeCount}</Text>
      <Text color="cyan">  Edges: {analysisStats.graphStats.dependency.edgeCount}</Text>
      <Text color="cyan">  Density: {analysisStats.graphStats.dependency.density.toFixed(3)}</Text>
      <Text color="cyan">  Has Cycles: {analysisStats.graphStats.dependency.hasCycles ? 'Yes' : 'No'}</Text>
      <Text color="cyan">  Components: {analysisStats.graphStats.dependency.connectedComponents}</Text>
      
      <Text color="yellow" bold>Call Graph:</Text>
      <Text color="cyan">  Nodes: {analysisStats.graphStats.call.nodeCount}</Text>
      <Text color="cyan">  Edges: {analysisStats.graphStats.call.edgeCount}</Text>
      <Text color="cyan">  Density: {analysisStats.graphStats.call.density.toFixed(3)}</Text>
      <Text color="cyan">  Has Cycles: {analysisStats.graphStats.call.hasCycles ? 'Yes' : 'No'}</Text>
      <Text color="cyan">  Components: {analysisStats.graphStats.call.connectedComponents}</Text>
      
      <Text color="yellow" bold>Inheritance Graph:</Text>
      <Text color="cyan">  Nodes: {analysisStats.graphStats.inheritance.nodeCount}</Text>
      <Text color="cyan">  Edges: {analysisStats.graphStats.inheritance.edgeCount}</Text>
      <Text color="cyan">  Density: {analysisStats.graphStats.inheritance.density.toFixed(3)}</Text>
      <Text color="cyan">  Has Cycles: {analysisStats.graphStats.inheritance.hasCycles ? 'Yes' : 'No'}</Text>
      <Text color="cyan">  Components: {analysisStats.graphStats.inheritance.connectedComponents}</Text>
    </Box>
  );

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

  return (
    <Box flexDirection="column" flexGrow={1}>
      {/* Header */}
      <Box 
        flexDirection="row" 
        justifyContent="space-between"
        borderBottom
        borderColor="green"
        paddingBottom={1}
        marginBottom={1}
        paddingX={1}
      >
        <Text color="green" bold>
          Code Analysis ({currentSection})
        </Text>
        <Text color="gray">
          Tab to switch sections
        </Text>
      </Box>

      {/* Content */}
      <Box flexDirection="column" flexGrow={1} paddingX={1}>
        {renderContent()}
      </Box>

      {/* Footer */}
      <Box 
        flexDirection="row" 
        justifyContent="space-between"
        borderTop
        borderColor="green"
        paddingTop={1}
        marginTop={1}
        paddingX={1}
      >
        <Text color="gray" dimColor>
          Enter to refresh | ↑↓ to scroll
        </Text>
        <Text color="gray" dimColor>
          {currentSection === 'overview' || currentSection === 'graphs' 
            ? '' 
            : `Showing ${scrollOffset + 1}-${Math.min(scrollOffset + 10, getMaxScroll())}`}
        </Text>
      </Box>
    </Box>
  );
};

export default CodeAnalysisPanel;