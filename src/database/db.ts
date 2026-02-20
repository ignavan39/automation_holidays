import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { SCHEMA } from './schema';

export class DatabaseManager {
  private static instance: DatabaseManager | null = null;
  private db: Database.Database;

  private constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(dbPath, {
      timeout: 30000, // 30 секунд таймаут
    });

    this.db.pragma('journal_mode = WAL');      
    this.db.pragma('synchronous = NORMAL');     
    this.db.pragma('cache_size = -64000');      
    this.db.pragma('foreign_keys = ON');        

    this.db.exec(SCHEMA);
  }

  static getInstance(dbPath: string): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager(dbPath);
    }
    return DatabaseManager.instance;
  }

  getDatabase(): Database.Database {
    return this.db;
  }

  prepare(sql: string): Database.Statement {
    return this.db.prepare(sql);
  }

  exec(sql: string): void {
    this.db.exec(sql);
  }

  
  transaction<T>(fn: () => T): T {
    return this.db.transaction(fn)();
  }

  close(): void {
    this.db.close();
    DatabaseManager.instance = null;
  }
	
  getStats(): Record<string, number> {
    const tables = ['general_holidays', 'orthodox_holidays', 'national_holidays', 'name_days', 'events'];
    const stats: Record<string, number> = {};

    for (const table of tables) {
      const result = this.db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get() as { count: number };
      stats[table] = result.count;
    }

    return stats;
  }
}
