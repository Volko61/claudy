import React from 'react';
import { VisualizationType, NodeType, EdgeType } from '../visualization/index.js';
interface VisualizationPanelProps {
    /** Whether the panel is visible */
    visible: boolean;
    /** Current visualization type */
    visualizationType: VisualizationType;
    /** Graph type to visualize */
    graphType: 'dependency' | 'call' | 'inheritance';
    /** Maximum depth for visualization */
    maxDepth: number;
    /** Node type filters */
    nodeTypeFilters: NodeType[];
    /** Edge type filters */
    edgeTypeFilters: EdgeType[];
    /** Focus node for centered visualization */
    focusNode?: string;
    /** Whether to show details */
    showDetails: boolean;
    /** Whether to show edge labels */
    showEdgeLabels: boolean;
    /** Whether to use colors */
    useColors: boolean;
    /** Current page for pagination */
    currentPage: number;
    /** Whether to show statistics */
    showStats: boolean;
    /** Callback for when analysis is complete */
    onAnalysisComplete?: (result: any) => void;
    /** Callback for when an error occurs */
    onError?: (error: string) => void;
}
declare const VisualizationPanel: React.FC<VisualizationPanelProps>;
export default VisualizationPanel;
//# sourceMappingURL=VisualizationPanel.d.ts.map