import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
const InputArea = ({ onSendMessage }) => {
    const [input, setInput] = useState('');
    const [isComposing, setIsComposing] = useState(false);
    useInput((inputChar, key) => {
        if (key.return) {
            if (input.trim()) {
                onSendMessage(input);
                setInput('');
            }
        }
        else if (key.ctrl && inputChar === 'c') {
            // Let the App component handle Ctrl+C
            return;
        }
        else if (key.backspace || key.delete) {
            setInput(prev => prev.slice(0, -1));
        }
        else if (inputChar) {
            setInput(prev => prev + inputChar);
        }
    });
    return (_jsxs(Box, { flexDirection: "column", borderTop: true, borderColor: "yellow", paddingX: 1, paddingY: 1, children: [_jsxs(Box, { flexDirection: "row", alignItems: "center", children: [_jsx(Text, { color: "yellow", bold: true, children: '>' }), _jsxs(Text, { color: "white", children: [' ', input || 'Type your message here...'] }), isComposing && (_jsx(Text, { color: "gray", children: "_" }))] }), _jsxs(Box, { flexDirection: "row", justifyContent: "space-between", children: [_jsx(Text, { color: "gray", dimColor: true, children: "Press Enter to send, Ctrl+C to exit" }), _jsxs(Text, { color: "gray", dimColor: true, children: [input.length, " characters"] })] })] }));
};
export default InputArea;
//# sourceMappingURL=InputArea.js.map