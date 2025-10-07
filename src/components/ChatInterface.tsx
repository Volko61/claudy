import React from 'react';
import { Box, Text } from 'ink';

interface Message {
  role: string;
  content: string;
}

interface ChatInterfaceProps {
  messages: Message[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages }) => {
  return (
    <Box 
      flexDirection="column" 
      flexGrow={1}
      paddingX={1}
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
          Chat Interface
        </Text>
      </Box>
      
      <Box flexDirection="column" flexGrow={1}>
        {messages.map((message, index) => (
          <Box key={`${message.role}-${index}`} flexDirection="column" marginBottom={1}>
            <Text color={message.role === 'user' ? 'green' : 'yellow'} bold>
              {message.role === 'user' ? 'You:' : 'Claudy:'}
            </Text>
            <Text>
              {message.content}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ChatInterface;