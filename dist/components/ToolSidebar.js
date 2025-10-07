import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
const ToolSidebar = ({ selectedTool, onToolSelect }) => {
    const tools = [
        { id: 'write', name: 'Write', description: 'Create and write files', icon: '✏️' },
        { id: 'read', name: 'Read', description: 'Read file contents', icon: '📖' },
        { id: 'shell', name: 'Shell', description: 'Execute shell commands', icon: '🖥️' },
        { id: 'context7', name: 'Context7', description: 'Manage project context', icon: '🔍' },
        { id: 'visualize', name: 'Visualize', description: 'View code relationships', icon: '🔗' },
        { id: 'analyze', name: 'Analyze', description: 'Code analysis & statistics', icon: '📊' }
    ];
    return (_jsxs(Box, { flexDirection: "column", width: 30, marginRight: 1, borderStyle: "single", borderColor: "magenta", children: [_jsx(Box, { flexDirection: "row", justifyContent: "center", borderBottom: true, borderColor: "magenta", paddingBottom: 1, marginBottom: 1, children: _jsx(Text, { color: "magenta", bold: true, children: "Tools" }) }), _jsx(Box, { flexDirection: "column", flexGrow: 1, children: tools.map((tool, index) => (_jsxs(Box, { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: selectedTool === tool.id ? 'bold' : undefined, borderColor: selectedTool === tool.id ? 'cyan' : undefined, backgroundColor: selectedTool === tool.id ? 'gray' : undefined, children: [_jsx(Box, { flexDirection: "row", alignItems: "center", children: _jsxs(Text, { color: selectedTool === tool.id ? 'cyan' : 'white', bold: true, children: [tool.icon, " ", tool.name] }) }), _jsx(Text, { color: selectedTool === tool.id ? 'cyan' : 'gray', dimColor: true, children: tool.description })] }, `${tool.id}-${index}`))) }), _jsx(Box, { flexDirection: "column", borderTop: true, borderColor: "magenta", paddingTop: 1, marginTop: 1, children: _jsx(Text, { color: "gray", dimColor: true, children: "Use arrow keys or number keys (1-6) to select tools" }) })] }));
};
export default ToolSidebar;
//# sourceMappingURL=ToolSidebar.js.map