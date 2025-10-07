import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
const StatusBar = ({ status }) => {
    const getCurrentTime = () => {
        return new Date().toLocaleTimeString();
    };
    return (_jsxs(Box, { flexDirection: "row", justifyContent: "space-between", borderTop: true, borderColor: "gray", paddingX: 1, paddingY: 1, children: [_jsxs(Box, { flexDirection: "row", alignItems: "center", children: [_jsx(Text, { color: "green", bold: true, children: "\u25CF" }), _jsxs(Text, { color: "white", children: [' ', "Status: ", status] })] }), _jsxs(Box, { flexDirection: "row", alignItems: "center", children: [_jsx(Text, { color: "cyan", children: "Claudy v1.0.0" }), _jsxs(Text, { color: "gray", children: [' ', "| ", getCurrentTime()] })] })] }));
};
export default StatusBar;
//# sourceMappingURL=StatusBar.js.map