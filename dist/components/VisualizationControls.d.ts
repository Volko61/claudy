import React from 'react';
import { VisualizationType, NodeType, EdgeType } from '../visualization/index.js';
interface VisualizationControlsProps {
    /** Current visualization type */
    visualizationType: VisualizationType;
    /** Current graph type */
    graphType: 'dependency' | 'call' | 'inheritance';
    /** Maximum depth for visualization */
    maxDepth: number;
    /** Node type filters */
    nodeTypeFilters: NodeType[];
    /** Edge type filters */
    edgeTypeFilters: EdgeType[];
    /** Whether to show details */
    showDetails: boolean;
    /** Whether to show edge labels */
    showEdgeLabels: boolean;
    /** Whether to use colors */
    useColors: boolean;
    /** Whether to show statistics */
    showStats: boolean;
    /** Callback when visualization type changes */
    onVisualizationTypeChange: (type: VisualizationType) => void;
    /** Callback when graph type changes */
    onGraphTypeChange: (type: 'dependency' | 'call' | 'inheritance') => void;
    /** Callback when max depth changes */
    onMaxDepthChange: (depth: number) => void;
    /** Callback when node type filters change */
    onNodeTypeFiltersChange: (filters: NodeType[]) => void;
    /** Callback when edge type filters change */
    onEdgeTypeFiltersChange: (filters: EdgeType[]) => void;
    /** Callback when show details changes */
    onShowDetailsChange: (show: boolean) => void;
    /** Callback when show edge labels changes */
    onShowEdgeLabelsChange: (show: boolean) => void;
    /** Callback when use colors changes */
    onUseColorsChange: (use: boolean) => void;
    /** Callback when show statistics changes */
    onShowStatsChange: (show: boolean) => void;
}
declare const VisualizationControls: React.FC<VisualizationControlsProps>;
export default VisualizationControls;
//# sourceMappingURL=VisualizationControls.d.ts.map