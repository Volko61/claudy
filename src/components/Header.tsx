import React from 'react';
import { Box, Text } from 'ink';
import figlet from 'figlet';

const Header: React.FC = () => {
  // Generate ASCII art for the logo
  const logo = figlet.textSync('Claudy', {
    font: 'Standard',
    horizontalLayout: 'default',
    verticalLayout: 'default'
  });

  return (
    <Box
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      borderStyle="double"
      borderColor="cyan"
      paddingX={1}
      marginBottom={1}
    >
      <Text color="cyan" bold>
        {logo}
      </Text>
      <Text color="magenta">
        AI-powered CLI Assistant for Development Tasks
      </Text>
      <Text color="gray">
        Press Ctrl+C to exit
      </Text>
    </Box>
  );
};

export default Header;