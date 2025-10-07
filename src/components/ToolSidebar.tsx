import React from 'react';
import { Box, Text } from 'ink';

interface ToolSidebarProps {
  selectedTool: string;
  onToolSelect: (tool: string) => void;
}

const ToolSidebar: React.FC<ToolSidebarProps> = ({ selectedTool, onToolSelect }) => {
  const tools = [
    { id: 'write', name: 'Write', description: 'Create and write files', icon: '✏️' },
    { id: 'read', name: 'Read', description: 'Read file contents', icon: '📖' },
    { id: 'shell', name: 'Shell', description: 'Execute shell commands', icon: '🖥️' },
    { id: 'context7', name: 'Context7', description: 'Manage project context', icon: '🔍' },
    { id: 'visualize', name: 'Visualize', description: 'View code relationships', icon: '🔗' },
    { id: 'analyze', name: 'Analyze', description: 'Code analysis & statistics', icon: '📊' }
  ];

  return (
    <Box 
      flexDirection="column" 
      width={30}
      marginRight={1}
      borderStyle="single"
      borderColor="magenta"
    >
      <Box 
        flexDirection="row" 
        justifyContent="center"
        borderBottom
        borderColor="magenta"
        paddingBottom={1}
        marginBottom={1}
      >
        <Text color="magenta" bold>
          Tools
        </Text>
      </Box>
      
      <Box flexDirection="column" flexGrow={1}>
        {tools.map((tool, index) => (
          <Box
            key={`${tool.id}-${index}`}
            flexDirection="column"
            paddingX={1}
            paddingY={1}
            borderStyle={selectedTool === tool.id ? 'bold' : undefined}
            borderColor={selectedTool === tool.id ? 'cyan' : undefined}
            backgroundColor={selectedTool === tool.id ? 'gray' : undefined}
          >
            <Box flexDirection="row" alignItems="center">
              <Text color={selectedTool === tool.id ? 'cyan' : 'white'} bold>
                {tool.icon} {tool.name}
              </Text>
            </Box>
            <Text color={selectedTool === tool.id ? 'cyan' : 'gray'} dimColor>
              {tool.description}
            </Text>
          </Box>
        ))}
      </Box>
      
      <Box 
        flexDirection="column" 
        borderTop
        borderColor="magenta"
        paddingTop={1}
        marginTop={1}
      >
        <Text color="gray" dimColor>
          Use arrow keys or number keys (1-6) to select tools
        </Text>
      </Box>
    </Box>
  );
};

export default ToolSidebar;