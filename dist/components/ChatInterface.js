import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
const ChatInterface = ({ messages }) => {
    return (_jsxs(Box, { flexDirection: "column", flexGrow: 1, paddingX: 1, borderStyle: "single", borderColor: "blue", children: [_jsx(Box, { flexDirection: "row", justifyContent: "center", borderBottom: true, borderColor: "blue", paddingBottom: 1, marginBottom: 1, children: _jsx(Text, { color: "blue", bold: true, children: "Chat Interface" }) }), _jsx(Box, { flexDirection: "column", flexGrow: 1, children: messages.map((message, index) => (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsx(Text, { color: message.role === 'user' ? 'green' : 'yellow', bold: true, children: message.role === 'user' ? 'You:' : 'Claudy:' }), _jsx(Text, { children: message.content })] }, `${message.role}-${index}`))) })] }));
};
export default ChatInterface;
//# sourceMappingURL=ChatInterface.js.map