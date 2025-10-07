import * as fs from 'fs-extra';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
/**
 * Change types for tracking
 */
export var ChangeType;
(function (ChangeType) {
    ChangeType["ADDED"] = "added";
    ChangeType["REMOVED"] = "removed";
    ChangeType["MODIFIED"] = "modified";
    ChangeType["RENAMED"] = "renamed";
})(ChangeType || (ChangeType = {}));
/**
 * Relationship change types
 */
export var RelationshipChangeType;
(function (RelationshipChangeType) {
    RelationshipChangeType["DEPENDENCY_ADDED"] = "dependency_added";
    RelationshipChangeType["DEPENDENCY_REMOVED"] = "dependency_removed";
    RelationshipChangeType["CALL_ADDED"] = "call_added";
    RelationshipChangeType["CALL_REMOVED"] = "call_removed";
    RelationshipChangeType["INHERITANCE_ADDED"] = "inheritance_added";
    RelationshipChangeType["INHERITANCE_REMOVED"] = "inheritance_removed";
    RelationshipChangeType["IMPLEMENTATION_ADDED"] = "implementation_added";
    RelationshipChangeType["IMPLEMENTATION_REMOVED"] = "implementation_removed";
})(RelationshipChangeType || (RelationshipChangeType = {}));
/**
 * Code Relationship Tracker class for tracking changes in code relationships over time
 */
export class CodeRelationshipTracker {
    snapshots = new Map();
    fileChanges = [];
    relationshipChanges = [];
    options;
    trackingInterval;
    lastSnapshot;
    constructor(options = {}) {
        this.options = {
            directory: process.cwd(),
            maxSnapshots: 50,
            storageDir: path.join(process.cwd(), '.claudy', 'tracking'),
            autoTrack: false,
            trackInterval: 60000, // 1 minute
            includePatterns: ['*'],
            excludePatterns: ['node_modules', '.git', 'dist', 'build'],
            ...options
        };
        this.initializeStorage();
    }
    /**
     * Initialize storage directory
     */
    async initializeStorage() {
        try {
            await fs.ensureDir(this.options.storageDir);
            await this.loadTrackingData();
        }
        catch (error) {
            console.error('Error initializing tracking storage:', error);
        }
    }
    /**
     * Load existing tracking data from storage
     */
    async loadTrackingData() {
        try {
            const snapshotsFile = path.join(this.options.storageDir, 'snapshots.json');
            const changesFile = path.join(this.options.storageDir, 'changes.json');
            const relationshipsFile = path.join(this.options.storageDir, 'relationships.json');
            if (await fs.pathExists(snapshotsFile)) {
                const snapshotsData = await fs.readJson(snapshotsFile);
                this.snapshots = new Map(Object.entries(snapshotsData));
            }
            if (await fs.pathExists(changesFile)) {
                this.fileChanges = await fs.readJson(changesFile);
            }
            if (await fs.pathExists(relationshipsFile)) {
                this.relationshipChanges = await fs.readJson(relationshipsFile);
            }
            // Set the most recent snapshot as the last snapshot
            if (this.snapshots.size > 0) {
                const sortedSnapshots = Array.from(this.snapshots.values())
                    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
                this.lastSnapshot = sortedSnapshots[0];
            }
        }
        catch (error) {
            console.error('Error loading tracking data:', error);
        }
    }
    /**
     * Save tracking data to storage
     */
    async saveTrackingData() {
        try {
            const snapshotsFile = path.join(this.options.storageDir, 'snapshots.json');
            const changesFile = path.join(this.options.storageDir, 'changes.json');
            const relationshipsFile = path.join(this.options.storageDir, 'relationships.json');
            const snapshotsObject = Object.fromEntries(this.snapshots);
            await Promise.all([
                fs.writeJson(snapshotsFile, snapshotsObject, { spaces: 2 }),
                fs.writeJson(changesFile, this.fileChanges, { spaces: 2 }),
                fs.writeJson(relationshipsFile, this.relationshipChanges, { spaces: 2 })
            ]);
        }
        catch (error) {
            console.error('Error saving tracking data:', error);
        }
    }
    /**
     * Create a snapshot of the current codebase
     */
    async createSnapshot(name, description, analyses) {
        const snapshot = {
            id: uuidv4(),
            timestamp: new Date(),
            name,
            description,
            analyses: new Map(),
            graph: {
                id: uuidv4(),
                name: `${name} Graph`,
                description: description ? `${description} - Graph` : undefined,
                nodes: new Map(),
                edges: new Map(),
                metadata: {}
            },
            metadata: {}
        };
        // Store analyses
        if (analyses) {
            for (const analysis of analyses) {
                snapshot.analyses.set(analysis.filePath, analysis);
            }
        }
        // Clean up old snapshots if we exceed the limit
        if (this.snapshots.size >= (this.options.maxSnapshots || 50)) {
            const sortedSnapshots = Array.from(this.snapshots.entries())
                .sort(([, a], [, b]) => a.timestamp.getTime() - b.timestamp.getTime());
            // Remove oldest snapshots
            const toRemove = sortedSnapshots.slice(0, sortedSnapshots.length - (this.options.maxSnapshots || 50) + 1);
            for (const [id] of toRemove) {
                this.snapshots.delete(id);
            }
        }
        this.snapshots.set(snapshot.id, snapshot);
        this.lastSnapshot = snapshot;
        await this.saveTrackingData();
        return snapshot;
    }
    /**
     * Compare two snapshots and generate a diff
     */
    compareSnapshots(sourceSnapshotId, targetSnapshotId) {
        const sourceSnapshot = this.snapshots.get(sourceSnapshotId);
        const targetSnapshot = this.snapshots.get(targetSnapshotId);
        if (!sourceSnapshot || !targetSnapshot) {
            return null;
        }
        const sourceFiles = new Set(sourceSnapshot.analyses.keys());
        const targetFiles = new Set(targetSnapshot.analyses.keys());
        // Find file changes
        const addedFiles = Array.from(targetFiles).filter(file => !sourceFiles.has(file));
        const removedFiles = Array.from(sourceFiles).filter(file => !targetFiles.has(file));
        const modifiedFiles = [];
        const renamedFiles = [];
        // Find modified and renamed files
        for (const targetFile of targetFiles) {
            if (sourceFiles.has(targetFile)) {
                const sourceAnalysis = sourceSnapshot.analyses.get(targetFile);
                const targetAnalysis = targetSnapshot.analyses.get(targetFile);
                if (!this.areAnalysesEqual(sourceAnalysis, targetAnalysis)) {
                    modifiedFiles.push(targetFile);
                }
            }
        }
        // Simple rename detection (can be improved with content similarity)
        for (const removedFile of removedFiles) {
            const removedAnalysis = sourceSnapshot.analyses.get(removedFile);
            for (const addedFile of addedFiles) {
                const addedAnalysis = targetSnapshot.analyses.get(addedFile);
                if (this.areAnalysesSimilar(removedAnalysis, addedAnalysis)) {
                    renamedFiles.push({ from: removedFile, to: addedFile });
                    // Remove from added and removed files
                    const addedIndex = addedFiles.indexOf(addedFile);
                    if (addedIndex !== -1)
                        addedFiles.splice(addedIndex, 1);
                    const removedIndex = removedFiles.indexOf(removedFile);
                    if (removedIndex !== -1)
                        removedFiles.splice(removedIndex, 1);
                    break;
                }
            }
        }
        // Find relationship changes
        const relationshipChanges = this.findRelationshipChanges(sourceSnapshot, targetSnapshot);
        // Calculate summary
        const summary = {
            totalFilesChanged: addedFiles.length + removedFiles.length + modifiedFiles.length + renamedFiles.length,
            totalRelationshipsChanged: relationshipChanges.length,
            newDependencies: relationshipChanges.filter(c => c.type === RelationshipChangeType.DEPENDENCY_ADDED).length,
            removedDependencies: relationshipChanges.filter(c => c.type === RelationshipChangeType.DEPENDENCY_REMOVED).length,
            newFunctions: this.countNewFunctions(targetSnapshot, sourceSnapshot),
            removedFunctions: this.countRemovedFunctions(sourceSnapshot, targetSnapshot),
            newClasses: this.countNewClasses(targetSnapshot, sourceSnapshot),
            removedClasses: this.countRemovedClasses(sourceSnapshot, targetSnapshot)
        };
        return {
            sourceSnapshotId,
            targetSnapshotId,
            addedFiles,
            removedFiles,
            modifiedFiles,
            renamedFiles,
            relationshipChanges,
            summary
        };
    }
    /**
     * Check if two analyses are equal
     */
    areAnalysesEqual(analysis1, analysis2) {
        return (analysis1.filePath === analysis2.filePath &&
            analysis1.language === analysis2.language &&
            analysis1.functions.length === analysis2.functions.length &&
            analysis1.classes.length === analysis2.classes.length &&
            analysis1.imports.length === analysis2.imports.length &&
            analysis1.exports.length === analysis2.exports.length &&
            analysis1.calls.length === analysis2.calls.length &&
            JSON.stringify(analysis1.dependencies) === JSON.stringify(analysis2.dependencies));
    }
    /**
     * Check if two analyses are similar (for rename detection)
     */
    areAnalysesSimilar(analysis1, analysis2) {
        // Simple similarity check based on function and class counts
        const functionSimilarity = Math.abs(analysis1.functions.length - analysis2.functions.length) <= 1;
        const classSimilarity = Math.abs(analysis1.classes.length - analysis2.classes.length) <= 1;
        return functionSimilarity && classSimilarity && analysis1.language === analysis2.language;
    }
    /**
     * Find relationship changes between snapshots
     */
    findRelationshipChanges(sourceSnapshot, targetSnapshot) {
        const changes = [];
        // Compare dependencies
        const sourceDependencies = new Map();
        const targetDependencies = new Map();
        for (const analysis of sourceSnapshot.analyses.values()) {
            sourceDependencies.set(analysis.filePath, new Set(analysis.dependencies));
        }
        for (const analysis of targetSnapshot.analyses.values()) {
            targetDependencies.set(analysis.filePath, new Set(analysis.dependencies));
        }
        // Find added dependencies
        for (const [file, deps] of targetDependencies.entries()) {
            const sourceDeps = sourceDependencies.get(file) || new Set();
            for (const dep of deps) {
                if (!sourceDeps.has(dep)) {
                    changes.push({
                        id: uuidv4(),
                        type: RelationshipChangeType.DEPENDENCY_ADDED,
                        source: file,
                        target: dep,
                        timestamp: new Date(),
                        description: `Added dependency from ${file} to ${dep}`,
                        metadata: {}
                    });
                }
            }
        }
        // Find removed dependencies
        for (const [file, deps] of sourceDependencies.entries()) {
            const targetDeps = targetDependencies.get(file) || new Set();
            for (const dep of deps) {
                if (!targetDeps.has(dep)) {
                    changes.push({
                        id: uuidv4(),
                        type: RelationshipChangeType.DEPENDENCY_REMOVED,
                        source: file,
                        target: dep,
                        timestamp: new Date(),
                        description: `Removed dependency from ${file} to ${dep}`,
                        metadata: {}
                    });
                }
            }
        }
        return changes;
    }
    /**
     * Count new functions in target snapshot compared to source
     */
    countNewFunctions(targetSnapshot, sourceSnapshot) {
        let count = 0;
        for (const [filePath, analysis] of targetSnapshot.analyses.entries()) {
            const sourceAnalysis = sourceSnapshot.analyses.get(filePath);
            if (sourceAnalysis) {
                const sourceFunctionNames = new Set(sourceAnalysis.functions.map(f => f.name));
                const newFunctions = analysis.functions.filter(f => !sourceFunctionNames.has(f.name));
                count += newFunctions.length;
            }
            else {
                // New file
                count += analysis.functions.length;
            }
        }
        return count;
    }
    /**
     * Count removed functions from source snapshot compared to target
     */
    countRemovedFunctions(sourceSnapshot, targetSnapshot) {
        let count = 0;
        for (const [filePath, analysis] of sourceSnapshot.analyses.entries()) {
            const targetAnalysis = targetSnapshot.analyses.get(filePath);
            if (targetAnalysis) {
                const targetFunctionNames = new Set(targetAnalysis.functions.map(f => f.name));
                const removedFunctions = analysis.functions.filter(f => !targetFunctionNames.has(f.name));
                count += removedFunctions.length;
            }
            else {
                // Removed file
                count += analysis.functions.length;
            }
        }
        return count;
    }
    /**
     * Count new classes in target snapshot compared to source
     */
    countNewClasses(targetSnapshot, sourceSnapshot) {
        let count = 0;
        for (const [filePath, analysis] of targetSnapshot.analyses.entries()) {
            const sourceAnalysis = sourceSnapshot.analyses.get(filePath);
            if (sourceAnalysis) {
                const sourceClassNames = new Set(sourceAnalysis.classes.map(c => c.name));
                const newClasses = analysis.classes.filter(c => !sourceClassNames.has(c.name));
                count += newClasses.length;
            }
            else {
                // New file
                count += analysis.classes.length;
            }
        }
        return count;
    }
    /**
     * Count removed classes from source snapshot compared to target
     */
    countRemovedClasses(sourceSnapshot, targetSnapshot) {
        let count = 0;
        for (const [filePath, analysis] of sourceSnapshot.analyses.entries()) {
            const targetAnalysis = targetSnapshot.analyses.get(filePath);
            if (targetAnalysis) {
                const targetClassNames = new Set(targetAnalysis.classes.map(c => c.name));
                const removedClasses = analysis.classes.filter(c => !targetClassNames.has(c.name));
                count += removedClasses.length;
            }
            else {
                // Removed file
                count += analysis.classes.length;
            }
        }
        return count;
    }
    /**
     * Start automatic tracking
     */
    startAutoTracking() {
        if (this.trackingInterval) {
            this.stopAutoTracking();
        }
        this.trackingInterval = setInterval(async () => {
            try {
                // This would typically integrate with the analyzer to get current analyses
                // For now, we'll just create a snapshot with a timestamp
                const timestamp = new Date().toISOString();
                await this.createSnapshot(`Auto-snapshot ${timestamp}`, 'Automatically created snapshot');
            }
            catch (error) {
                console.error('Error in auto-tracking:', error);
            }
        }, this.options.trackInterval);
    }
    /**
     * Stop automatic tracking
     */
    stopAutoTracking() {
        if (this.trackingInterval) {
            clearInterval(this.trackingInterval);
            this.trackingInterval = undefined;
        }
    }
    /**
     * Get all snapshots
     */
    getSnapshots() {
        return Array.from(this.snapshots.values())
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    /**
     * Get a specific snapshot by ID
     */
    getSnapshot(id) {
        return this.snapshots.get(id);
    }
    /**
     * Get the latest snapshot
     */
    getLatestSnapshot() {
        return this.lastSnapshot;
    }
    /**
     * Delete a snapshot
     */
    async deleteSnapshot(id) {
        const deleted = this.snapshots.delete(id);
        if (deleted) {
            if (this.lastSnapshot?.id === id) {
                // Update last snapshot to the most recent one
                const snapshots = this.getSnapshots();
                this.lastSnapshot = snapshots.length > 0 ? snapshots[0] : undefined;
            }
            await this.saveTrackingData();
        }
        return deleted;
    }
    /**
     * Get file changes history
     */
    getFileChanges() {
        return this.fileChanges.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    /**
     * Get relationship changes history
     */
    getRelationshipChanges() {
        return this.relationshipChanges.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    /**
     * Add a file change record
     */
    async addFileChange(change) {
        const fileChange = {
            id: uuidv4(),
            ...change
        };
        this.fileChanges.push(fileChange);
        await this.saveTrackingData();
    }
    /**
     * Add a relationship change record
     */
    async addRelationshipChange(change) {
        const relationshipChange = {
            id: uuidv4(),
            ...change
        };
        this.relationshipChanges.push(relationshipChange);
        await this.saveTrackingData();
    }
    /**
     * Generate a diff visualization
     */
    generateDiffVisualization(diff) {
        const lines = [];
        lines.push(`Diff: ${diff.sourceSnapshotId} → ${diff.targetSnapshotId}`);
        lines.push('');
        // File changes
        lines.push('File Changes:');
        lines.push(`  Added: ${diff.addedFiles.length} files`);
        diff.addedFiles.forEach(file => lines.push(`    + ${file}`));
        lines.push(`  Removed: ${diff.removedFiles.length} files`);
        diff.removedFiles.forEach(file => lines.push(`    - ${file}`));
        lines.push(`  Modified: ${diff.modifiedFiles.length} files`);
        diff.modifiedFiles.forEach(file => lines.push(`    ~ ${file}`));
        lines.push(`  Renamed: ${diff.renamedFiles.length} files`);
        diff.renamedFiles.forEach(rename => lines.push(`    ${rename.from} → ${rename.to}`));
        lines.push('');
        // Relationship changes
        lines.push('Relationship Changes:');
        lines.push(`  Total: ${diff.relationshipChanges.length} changes`);
        const groupedChanges = new Map();
        for (const change of diff.relationshipChanges) {
            if (!groupedChanges.has(change.type)) {
                groupedChanges.set(change.type, []);
            }
            groupedChanges.get(change.type).push(change);
        }
        for (const [type, changes] of groupedChanges.entries()) {
            lines.push(`  ${type}: ${changes.length} changes`);
            changes.slice(0, 10).forEach(change => {
                lines.push(`    ${change.source} → ${change.target}`);
            });
            if (changes.length > 10) {
                lines.push(`    ... and ${changes.length - 10} more`);
            }
        }
        lines.push('');
        // Summary
        lines.push('Summary:');
        lines.push(`  Total files changed: ${diff.summary.totalFilesChanged}`);
        lines.push(`  Total relationships changed: ${diff.summary.totalRelationshipsChanged}`);
        lines.push(`  New dependencies: ${diff.summary.newDependencies}`);
        lines.push(`  Removed dependencies: ${diff.summary.removedDependencies}`);
        lines.push(`  New functions: ${diff.summary.newFunctions}`);
        lines.push(`  Removed functions: ${diff.summary.removedFunctions}`);
        lines.push(`  New classes: ${diff.summary.newClasses}`);
        lines.push(`  Removed classes: ${diff.summary.removedClasses}`);
        return lines.join('\n');
    }
    /**
     * Clean up resources
     */
    async cleanup() {
        this.stopAutoTracking();
        await this.saveTrackingData();
    }
}
/**
 * Default export for the code relationship tracker
 */
export default CodeRelationshipTracker;
//# sourceMappingURL=tracker.js.map