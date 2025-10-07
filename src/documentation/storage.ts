/**
 * Documentation Storage System
 * 
 * This module provides a SQLite-based storage system for documentation entries,
 * including CRUD operations, indexing, search capabilities, and versioning.
 */

import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import fs from 'fs-extra';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

/**
 * Documentation entry interface
 */
export interface DocumentationEntry {
  /** Unique identifier for the entry */
  id: string;
  /** Task description */
  taskDescription: string;
  /** Code snippets related to the task */
  codeSnippets: CodeSnippet[];
  /** Explanations and context */
  explanation: string;
  /** Metadata about the entry */
  metadata: DocumentationMetadata;
  /** Version number */
  version: number;
  /** Timestamp when created */
  createdAt: Date;
  /** Timestamp when last updated */
  updatedAt: Date;
  /** Tags for categorization */
  tags: string[];
  /** Search index content */
  searchContent: string;
}

/**
 * Code snippet interface
 */
export interface CodeSnippet {
  /** Language of the code */
  language: string;
  /** Code content */
  code: string;
  /** File path if applicable */
  filePath?: string;
  /** Description of the snippet */
  description?: string;
}

/**
 * Documentation metadata interface
 */
export interface DocumentationMetadata {
  /** Project name */
  projectName?: string;
  /** Type of task */
  taskType: 'code' | 'files' | 'shell' | 'documentation' | 'context' | 'general';
  /** Tools used */
  toolsUsed: string[];
  /** Success status */
  success: boolean;
  /** Execution time in milliseconds */
  executionTime?: number;
  /** User message that triggered the task */
  userMessage?: string;
  /** AI response */
  aiResponse?: string;
  /** Working directory */
  workingDirectory?: string;
  /** Additional context */
  context?: Record<string, any>;
}

/**
 * Search query interface
 */
export interface SearchQuery {
  /** Search terms */
  query: string;
  /** Tags to filter by */
  tags?: string[];
  /** Task type to filter by */
  taskType?: DocumentationMetadata['taskType'];
  /** Date range filter */
  dateRange?: {
    from?: Date;
    to?: Date;
  };
  /** Maximum number of results */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
}

/**
 * Search result interface
 */
export interface SearchResult {
  /** Documentation entry */
  entry: DocumentationEntry;
  /** Relevance score */
  score: number;
  /** Matched terms */
  matchedTerms: string[];
}

/**
 * Documentation Storage class
 */
export class DocumentationStorage {
  private db: Database | null = null;
  private dbPath: string;
  private initialized: boolean = false;

  /**
   * Create a new documentation storage instance
   * 
   * @param dbPath - Path to the SQLite database file
   */
  constructor(dbPath?: string) {
    // Default to a .claudy directory in the user's home
    const defaultDbDir = path.join(process.env.HOME || process.env.USERPROFILE || '', '.claudy');
    this.dbPath = dbPath || path.join(defaultDbDir, 'documentation.db');
  }

  /**
   * Initialize the storage system
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Ensure the directory exists
      await fs.ensureDir(path.dirname(this.dbPath));

      // Open the database
      this.db = await open({
        filename: this.dbPath,
        driver: sqlite3.Database
      });

      // Create tables if they don't exist
      await this.createTables();

      this.initialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize documentation storage: ${error}`);
    }
  }

  /**
   * Create the necessary database tables
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Main documentation entries table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS documentation_entries (
        id TEXT PRIMARY KEY,
        task_description TEXT NOT NULL,
        explanation TEXT,
        metadata TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL,
        tags TEXT,
        search_content TEXT NOT NULL,
        project_name TEXT,
        task_type TEXT NOT NULL,
        success BOOLEAN NOT NULL,
        working_directory TEXT
      )
    `);

    // Code snippets table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS code_snippets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_id TEXT NOT NULL,
        language TEXT NOT NULL,
        code TEXT NOT NULL,
        file_path TEXT,
        description TEXT,
        FOREIGN KEY (entry_id) REFERENCES documentation_entries (id) ON DELETE CASCADE
      )
    `);

    // Full-text search virtual table
    await this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS documentation_fts USING fts5(
        id,
        task_description,
        explanation,
        search_content,
        tags,
        content='documentation_entries',
        content_rowid='rowid'
      )
    `);

    // Create indexes for better performance
    await this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_entries_created_at ON documentation_entries(created_at);
      CREATE INDEX IF NOT EXISTS idx_entries_task_type ON documentation_entries(task_type);
      CREATE INDEX IF NOT EXISTS idx_entries_project_name ON documentation_entries(project_name);
      CREATE INDEX IF NOT EXISTS idx_entries_success ON documentation_entries(success);
      CREATE INDEX IF NOT EXISTS idx_snippets_entry_id ON code_snippets(entry_id);
    `);
  }

  /**
   * Create a new documentation entry
   * 
   * @param entry - Documentation entry to create
   * @returns The created entry with ID
   */
  async createEntry(entry: Omit<DocumentationEntry, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<DocumentationEntry> {
    if (!this.db) throw new Error('Database not initialized');

    const id = uuidv4();
    const now = new Date();
    const version = 1;

    const fullEntry: DocumentationEntry = {
      ...entry,
      id,
      createdAt: now,
      updatedAt: now,
      version
    };

    try {
      await this.db.run('BEGIN TRANSACTION');

      // Insert main entry
      await this.db.run(`
        INSERT INTO documentation_entries (
          id, task_description, explanation, metadata, version, 
          created_at, updated_at, tags, search_content, project_name,
          task_type, success, working_directory
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        entry.taskDescription,
        entry.explanation,
        JSON.stringify(entry.metadata),
        version,
        now.toISOString(),
        now.toISOString(),
        JSON.stringify(entry.tags),
        entry.searchContent,
        entry.metadata.projectName,
        entry.metadata.taskType,
        entry.metadata.success,
        entry.metadata.workingDirectory
      ]);

      // Insert code snippets
      for (const snippet of entry.codeSnippets) {
        await this.db.run(`
          INSERT INTO code_snippets (entry_id, language, code, file_path, description)
          VALUES (?, ?, ?, ?, ?)
        `, [
          id,
          snippet.language,
          snippet.code,
          snippet.filePath,
          snippet.description
        ]);
      }

      // Update full-text search index
      await this.db.run(`
        INSERT INTO documentation_fts (id, task_description, explanation, search_content, tags)
        VALUES (?, ?, ?, ?, ?)
      `, [
        id,
        entry.taskDescription,
        entry.explanation,
        entry.searchContent,
        entry.tags.join(' ')
      ]);

      await this.db.run('COMMIT');

      return fullEntry;
    } catch (error) {
      await this.db.run('ROLLBACK');
      throw new Error(`Failed to create documentation entry: ${error}`);
    }
  }

  /**
   * Get a documentation entry by ID
   * 
   * @param id - Entry ID
   * @returns The documentation entry or null if not found
   */
  async getEntry(id: string): Promise<DocumentationEntry | null> {
    if (!this.db) throw new Error('Database not initialized');

    const entry = await this.db.get(`
      SELECT * FROM documentation_entries WHERE id = ?
    `, [id]);

    if (!entry) return null;

    // Get code snippets
    const snippets = await this.db.all(`
      SELECT language, code, file_path, description FROM code_snippets WHERE entry_id = ?
    `, [id]);

    return {
      id: entry.id,
      taskDescription: entry.task_description,
      codeSnippets: snippets.map((snippet: any) => ({
        language: snippet.language,
        code: snippet.code,
        filePath: snippet.file_path,
        description: snippet.description
      })),
      explanation: entry.explanation,
      metadata: JSON.parse(entry.metadata),
      version: entry.version,
      createdAt: new Date(entry.created_at),
      updatedAt: new Date(entry.updated_at),
      tags: JSON.parse(entry.tags),
      searchContent: entry.search_content
    };
  }

  /**
   * Update an existing documentation entry
   * 
   * @param id - Entry ID
   * @param updates - Fields to update
   * @returns The updated entry
   */
  async updateEntry(id: string, updates: Partial<Omit<DocumentationEntry, 'id' | 'createdAt' | 'version'>>): Promise<DocumentationEntry> {
    if (!this.db) throw new Error('Database not initialized');

    const existing = await this.getEntry(id);
    if (!existing) throw new Error(`Documentation entry not found: ${id}`);

    const updatedEntry: DocumentationEntry = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
      version: existing.version + 1
    };

    try {
      await this.db.run('BEGIN TRANSACTION');

      // Update main entry
      await this.db.run(`
        UPDATE documentation_entries SET
          task_description = ?, explanation = ?, metadata = ?, version = ?,
          updated_at = ?, tags = ?, search_content = ?, project_name = ?,
          task_type = ?, success = ?, working_directory = ?
        WHERE id = ?
      `, [
        updatedEntry.taskDescription,
        updatedEntry.explanation,
        JSON.stringify(updatedEntry.metadata),
        updatedEntry.version,
        updatedEntry.updatedAt.toISOString(),
        JSON.stringify(updatedEntry.tags),
        updatedEntry.searchContent,
        updatedEntry.metadata.projectName,
        updatedEntry.metadata.taskType,
        updatedEntry.metadata.success,
        updatedEntry.metadata.workingDirectory,
        id
      ]);

      // Update code snippets (delete and re-insert)
      await this.db.run('DELETE FROM code_snippets WHERE entry_id = ?', [id]);
      for (const snippet of updatedEntry.codeSnippets) {
        await this.db.run(`
          INSERT INTO code_snippets (entry_id, language, code, file_path, description)
          VALUES (?, ?, ?, ?, ?)
        `, [
          id,
          snippet.language,
          snippet.code,
          snippet.filePath,
          snippet.description
        ]);
      }

      // Update full-text search index
      await this.db.run(`
        UPDATE documentation_fts SET
          task_description = ?, explanation = ?, search_content = ?, tags = ?
        WHERE id = ?
      `, [
        updatedEntry.taskDescription,
        updatedEntry.explanation,
        updatedEntry.searchContent,
        updatedEntry.tags.join(' '),
        id
      ]);

      await this.db.run('COMMIT');

      return updatedEntry;
    } catch (error) {
      await this.db.run('ROLLBACK');
      throw new Error(`Failed to update documentation entry: ${error}`);
    }
  }

  /**
   * Delete a documentation entry
   * 
   * @param id - Entry ID
   * @returns True if deleted, false if not found
   */
  async deleteEntry(id: string): Promise<boolean> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.run('DELETE FROM documentation_entries WHERE id = ?', [id]);
    return !!result && typeof result.changes === 'number' && result.changes > 0;
  }

  /**
   * Search documentation entries
   * 
   * @param query - Search query
   * @returns Array of search results
   */
  async search(query: SearchQuery): Promise<SearchResult[]> {
    if (!this.db) throw new Error('Database not initialized');

    const {
      query: searchTerms,
      tags,
      taskType,
      dateRange,
      limit = 50,
      offset = 0
    } = query;

    let sql = `
      SELECT e.*, 
             CASE 
               WHEN e.search_content LIKE ? THEN 3
               WHEN e.explanation LIKE ? THEN 2
               WHEN e.task_description LIKE ? THEN 1
               ELSE 0
             END as relevance_score
      FROM documentation_entries e
      WHERE 1=1
    `;

    const params: any[] = [];
    const searchTermPattern = `%${searchTerms}%`;
    params.push(searchTermPattern, searchTermPattern, searchTermPattern);

    // Add tag filter
    if (tags && tags.length > 0) {
      sql += ` AND (`;
      for (let i = 0; i < tags.length; i++) {
        if (i > 0) sql += ` OR `;
        sql += `e.tags LIKE ?`;
        params.push(`%"${tags[i]}"%`);
      }
      sql += `)`;
    }

    // Add task type filter
    if (taskType) {
      sql += ` AND e.task_type = ?`;
      params.push(taskType);
    }

    // Add date range filter
    if (dateRange) {
      if (dateRange.from) {
        sql += ` AND e.created_at >= ?`;
        params.push(dateRange.from.toISOString());
      }
      if (dateRange.to) {
        sql += ` AND e.created_at <= ?`;
        params.push(dateRange.to.toISOString());
      }
    }

    // Order by relevance and date
    sql += ` ORDER BY relevance_score DESC, e.created_at DESC`;

    // Add pagination
    sql += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);

    const results: SearchResult[] = [];
    for (const row of rows) {
      const entry = await this.getEntry(row.id);
      if (entry) {
        results.push({
          entry,
          score: row.relevance_score,
          matchedTerms: this.extractMatchedTerms(searchTerms, entry)
        });
      }
    }

    return results;
  }

  /**
   * Get all entries (with pagination)
   * 
   * @param limit - Maximum number of entries
   * @param offset - Offset for pagination
   * @returns Array of documentation entries
   */
  async getAllEntries(limit: number = 100, offset: number = 0): Promise<DocumentationEntry[]> {
    if (!this.db) throw new Error('Database not initialized');

    const rows = await this.db.all(`
      SELECT id FROM documentation_entries 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `, [limit, offset]);

    const entries: DocumentationEntry[] = [];
    for (const row of rows) {
      const entry = await this.getEntry(row.id);
      if (entry) {
        entries.push(entry);
      }
    }

    return entries;
  }

  /**
   * Extract matched search terms from an entry.
   * 
   * @param searchTerms - The search query string
   * @param entry - The documentation entry
   * @returns Array of matched terms
   */
  private extractMatchedTerms(searchTerms: string, entry: DocumentationEntry): string[] {
    if (!searchTerms) return [];
    const terms = searchTerms
      .split(/\s+/)
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const fields = [
      entry.taskDescription,
      entry.explanation,
      entry.searchContent,
      ...(entry.tags || [])
    ].join(' ').toLowerCase();

    return terms.filter(term => fields.includes(term));
  }
  /**
   * Get entries by tags
   * 
   * @param tags - Tags to filter by
   * @param limit - Maximum number of entries
   * @param offset - Offset for pagination
   * @returns Array of documentation entries
   */
  async getEntriesByTags(tags: string[], limit: number = 100, offset: number = 0): Promise<DocumentationEntry[]> {
    if (!this.db) throw new Error('Database not initialized');

    let sql = `
      SELECT id FROM documentation_entries 
      WHERE 1=1
    `;
    const params: any[] = [];

    // Add tag filter
    if (tags && tags.length > 0) {
      sql += ` AND (`;
      for (let i = 0; i < tags.length; i++) {
        if (i > 0) sql += ` OR `;
        sql += `tags LIKE ?`;
        params.push(`%"${tags[i]}"%`);
      }
      sql += `)`;
    }

    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = await this.db.all(sql, params);

    const entries: DocumentationEntry[] = [];
    for (const row of rows) {
      const entry = await this.getEntry(row.id);
      if (entry) {
        entries.push(entry);
      }
    }

    return entries;
  }

  /**
   * Get storage statistics
   * 
   * @returns Statistics about the storage
   */
  async getStatistics(): Promise<{
    totalEntries: number;
    totalSnippets: number;
    entriesByTaskType: Record<string, number>;
    entriesByProject: Record<string, number>;
    averageSnippetsPerEntry: number;
  }> {
    if (!this.db) throw new Error('Database not initialized');

    // Get total entries
    const totalEntriesResult = await this.db.get('SELECT COUNT(*) as count FROM documentation_entries');
    const totalEntries = totalEntriesResult?.count || 0;

    // Get total snippets
    const totalSnippetsResult = await this.db.get('SELECT COUNT(*) as count FROM code_snippets');
    const totalSnippets = totalSnippetsResult?.count || 0;

    // Get entries by task type
    const taskTypeResults = await this.db.all('SELECT task_type, COUNT(*) as count FROM documentation_entries GROUP BY task_type');
    const entriesByTaskType: Record<string, number> = {};
    for (const row of taskTypeResults) {
      entriesByTaskType[row.task_type] = row.count;
    }

    // Get entries by project
    const projectResults = await this.db.all('SELECT project_name, COUNT(*) as count FROM documentation_entries WHERE project_name IS NOT NULL GROUP BY project_name');
    const entriesByProject: Record<string, number> = {};
    for (const row of projectResults) {
      entriesByProject[row.project_name] = row.count;
    }

    // Calculate average snippets per entry
    const averageSnippetsPerEntry = totalEntries > 0 ? totalSnippets / totalEntries : 0;

    return {
      totalEntries,
      totalSnippets,
      entriesByTaskType,
      entriesByProject,
      averageSnippetsPerEntry
    };
  }

  /**
   * Close the database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
      this.initialized = false;
    }
  }
}

/**
 * Create a new documentation storage instance
 * 
 * @param dbPath - Path to the SQLite database file
 * @returns A new DocumentationStorage instance
 */
export function createDocumentationStorage(dbPath?: string): DocumentationStorage {
  return new DocumentationStorage(dbPath);
}
