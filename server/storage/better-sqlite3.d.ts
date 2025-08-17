declare module "better-sqlite3" {
  export default class Database {
    all<T>(sql: string): Promise<T[]>;
  }
}
