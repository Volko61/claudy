import React from 'react';
import { Box, Text } from 'ink';

interface StatusBarProps {
  status: string;
}

const StatusBar: React.FC<StatusBarProps> = ({ status }) => {
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString();
  };

  return (
    <Box 
      flexDirection="row" 
      justifyContent="space-between"
      borderTop
      borderColor="gray"
      paddingX={1}
      paddingY={1}
    >
      <Box flexDirection="row" alignItems="center">
        <Text color="green" bold>
          ●
        </Text>
        <Text color="white">
          {' '}Status: {status}
        </Text>
      </Box>
      
      <Box flexDirection="row" alignItems="center">
        <Text color="cyan">
          Claudy v1.0.0
        </Text>
        <Text color="gray">
          {' '}| {getCurrentTime()}
        </Text>
      </Box>
    </Box>
  );
};

export default StatusBar;