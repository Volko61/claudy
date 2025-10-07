import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import figlet from 'figlet';
const Header = () => {
    // Generate ASCII art for the logo
    const logo = figlet.textSync('Claudy', {
        font: 'Standard',
        horizontalLayout: 'default',
        verticalLayout: 'default'
    });
    return (_jsxs(Box, { flexDirection: "column", alignItems: "center", justifyContent: "center", borderStyle: "double", borderColor: "cyan", paddingX: 1, marginBottom: 1, children: [_jsx(Text, { color: "cyan", bold: true, children: logo }), _jsx(Text, { color: "magenta", children: "AI-powered CLI Assistant for Development Tasks" }), _jsx(Text, { color: "gray", children: "Press Ctrl+C to exit" })] }));
};
export default Header;
//# sourceMappingURL=Header.js.map