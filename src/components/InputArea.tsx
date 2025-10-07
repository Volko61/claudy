import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';

interface InputAreaProps {
  onSendMessage: (message: string) => void;
}

const InputArea: React.FC<InputAreaProps> = ({ onSendMessage }) => {
  const [input, setInput] = useState<string>('');
  const [isComposing, setIsComposing] = useState<boolean>(false);

  useInput((inputChar, key) => {
    if (key.return) {
      if (input.trim()) {
        onSendMessage(input);
        setInput('');
      }
    } else if (key.ctrl && inputChar === 'c') {
      // Let the App component handle Ctrl+C
      return;
    } else if (key.backspace || key.delete) {
      setInput(prev => prev.slice(0, -1));
    } else if (inputChar) {
      setInput(prev => prev + inputChar);
    }
  });

  return (
    <Box 
      flexDirection="column" 
      borderTop
      borderColor="yellow"
      paddingX={1}
      paddingY={1}
    >
      <Box flexDirection="row" alignItems="center">
        <Text color="yellow" bold>
          {'>'}
        </Text>
        <Text color="white">
          {' '}{input || 'Type your message here...'}
        </Text>
        {isComposing && (
          <Text color="gray">_</Text>
        )}
      </Box>
      
      <Box flexDirection="row" justifyContent="space-between">
        <Text color="gray" dimColor>
          Press Enter to send, Ctrl+C to exit
        </Text>
        <Text color="gray" dimColor>
          {input.length} characters
        </Text>
      </Box>
    </Box>
  );
};

export default InputArea;