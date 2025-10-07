import React from 'react';
interface CodeAnalysisPanelProps {
    /** Whether the panel is visible */
    visible: boolean;
    /** Callback for when analysis is refreshed */
    onAnalysisRefresh?: (result: any) => void;
    /** Callback for when an error occurs */
    onError?: (error: string) => void;
}
declare const CodeAnalysisPanel: React.FC<CodeAnalysisPanelProps>;
export default CodeAnalysisPanel;
//# sourceMappingURL=CodeAnalysisPanel.d.ts.map