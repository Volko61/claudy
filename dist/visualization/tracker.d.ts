import { FileAnalysis } from './analyzer.js';
import { Graph } from './graphBuilder.js';
/**
 * Change types for tracking
 */
export declare enum ChangeType {
    ADDED = "added",
    REMOVED = "removed",
    MODIFIED = "modified",
    RENAMED = "renamed"
}
/**
 * Relationship change types
 */
export declare enum RelationshipChangeType {
    DEPENDENCY_ADDED = "dependency_added",
    DEPENDENCY_REMOVED = "dependency_removed",
    CALL_ADDED = "call_added",
    CALL_REMOVED = "call_removed",
    INHERITANCE_ADDED = "inheritance_added",
    INHERITANCE_REMOVED = "inheritance_removed",
    IMPLEMENTATION_ADDED = "implementation_added",
    IMPLEMENTATION_REMOVED = "implementation_removed"
}
/**
 * File change information
 */
export interface FileChange {
    /** Unique identifier for the change */
    id: string;
    /** Type of change */
    type: ChangeType;
    /** File path */
    filePath: string;
    /** Previous file path (for renames) */
    previousPath?: string;
    /** Timestamp of the change */
    timestamp: Date;
    /** Previous analysis (before change) */
    previousAnalysis?: FileAnalysis;
    /** New analysis (after change) */
    newAnalysis?: FileAnalysis;
    /** Change description */
    description: string;
}
/**
 * Relationship change information
 */
export interface RelationshipChange {
    /** Unique identifier for the change */
    id: string;
    /** Type of relationship change */
    type: RelationshipChangeType;
    /** Source file/node */
    source: string;
    /** Target file/node */
    target: string;
    /** Timestamp of the change */
    timestamp: Date;
    /** Description of the change */
    description: string;
    /** Additional metadata */
    metadata: Record<string, any>;
}
/**
 * Snapshot of the codebase at a point in time
 */
export interface CodeSnapshot {
    /** Unique identifier for the snapshot */
    id: string;
    /** Timestamp when snapshot was taken */
    timestamp: Date;
    /** Name/version of the snapshot */
    name: string;
    /** Description of the snapshot */
    description?: string;
    /** File analyses for this snapshot */
    analyses: Map<string, FileAnalysis>;
    /** Graph representation of this snapshot */
    graph: Graph;
    /** Metadata about the snapshot */
    metadata: Record<string, any>;
}
/**
 * Diff result between two snapshots
 */
export interface SnapshotDiff {
    /** ID of the source snapshot */
    sourceSnapshotId: string;
    /** ID of the target snapshot */
    targetSnapshotId: string;
    /** Files that were added */
    addedFiles: string[];
    /** Files that were removed */
    removedFiles: string[];
    /** Files that were modified */
    modifiedFiles: string[];
    /** Files that were renamed */
    renamedFiles: Array<{
        from: string;
        to: string;
    }>;
    /** Relationship changes */
    relationshipChanges: RelationshipChange[];
    /** Summary statistics */
    summary: {
        totalFilesChanged: number;
        totalRelationshipsChanged: number;
        newDependencies: number;
        removedDependencies: number;
        newFunctions: number;
        removedFunctions: number;
        newClasses: number;
        removedClasses: number;
    };
}
/**
 * Tracking options
 */
export interface TrackingOptions {
    /** Directory to track */
    directory?: string;
    /** Maximum number of snapshots to keep */
    maxSnapshots?: number;
    /** Storage directory for tracking data */
    storageDir?: string;
    /** Whether to auto-track changes */
    autoTrack?: boolean;
    /** Tracking interval in milliseconds (for auto-tracking) */
    trackInterval?: number;
    /** File patterns to include */
    includePatterns?: string[];
    /** File patterns to exclude */
    excludePatterns?: string[];
}
/**
 * Code Relationship Tracker class for tracking changes in code relationships over time
 */
export declare class CodeRelationshipTracker {
    private snapshots;
    private fileChanges;
    private relationshipChanges;
    private options;
    private trackingInterval?;
    private lastSnapshot?;
    constructor(options?: TrackingOptions);
    /**
     * Initialize storage directory
     */
    private initializeStorage;
    /**
     * Load existing tracking data from storage
     */
    private loadTrackingData;
    /**
     * Save tracking data to storage
     */
    private saveTrackingData;
    /**
     * Create a snapshot of the current codebase
     */
    createSnapshot(name: string, description?: string, analyses?: FileAnalysis[]): Promise<CodeSnapshot>;
    /**
     * Compare two snapshots and generate a diff
     */
    compareSnapshots(sourceSnapshotId: string, targetSnapshotId: string): SnapshotDiff | null;
    /**
     * Check if two analyses are equal
     */
    private areAnalysesEqual;
    /**
     * Check if two analyses are similar (for rename detection)
     */
    private areAnalysesSimilar;
    /**
     * Find relationship changes between snapshots
     */
    private findRelationshipChanges;
    /**
     * Count new functions in target snapshot compared to source
     */
    private countNewFunctions;
    /**
     * Count removed functions from source snapshot compared to target
     */
    private countRemovedFunctions;
    /**
     * Count new classes in target snapshot compared to source
     */
    private countNewClasses;
    /**
     * Count removed classes from source snapshot compared to target
     */
    private countRemovedClasses;
    /**
     * Start automatic tracking
     */
    startAutoTracking(): void;
    /**
     * Stop automatic tracking
     */
    stopAutoTracking(): void;
    /**
     * Get all snapshots
     */
    getSnapshots(): CodeSnapshot[];
    /**
     * Get a specific snapshot by ID
     */
    getSnapshot(id: string): CodeSnapshot | undefined;
    /**
     * Get the latest snapshot
     */
    getLatestSnapshot(): CodeSnapshot | undefined;
    /**
     * Delete a snapshot
     */
    deleteSnapshot(id: string): Promise<boolean>;
    /**
     * Get file changes history
     */
    getFileChanges(): FileChange[];
    /**
     * Get relationship changes history
     */
    getRelationshipChanges(): RelationshipChange[];
    /**
     * Add a file change record
     */
    addFileChange(change: Omit<FileChange, 'id'>): Promise<void>;
    /**
     * Add a relationship change record
     */
    addRelationshipChange(change: Omit<RelationshipChange, 'id'>): Promise<void>;
    /**
     * Generate a diff visualization
     */
    generateDiffVisualization(diff: SnapshotDiff): string;
    /**
     * Clean up resources
     */
    cleanup(): Promise<void>;
}
/**
 * Default export for the code relationship tracker
 */
export default CodeRelationshipTracker;
//# sourceMappingURL=tracker.d.ts.map