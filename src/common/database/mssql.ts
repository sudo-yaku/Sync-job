import { Injectable } from '@nestjs/common';
import { ConnectionPool, config as SqlConfig, IResult } from 'mssql';
const config = require('config');

@Injectable()
export class MsSqlUtil {
  private pool: ConnectionPool;
  private poolPromise: Promise<ConnectionPool>;
  private readonly dbConfig: SqlConfig = config.mssqlConfig;

  constructor() {
    this.pool = new ConnectionPool(this.dbConfig);
    this.poolPromise = this.pool.connect();
  }

  private async connect(): Promise<void> {
    try {
      await this.poolPromise;
    } catch (error) {
      throw new Error(`Database connection error: ${error.message}`);
    }
  }

  private async disconnect(): Promise<void> {
    try {
      if (this.pool) {
        await this.pool.close();
      }
    } catch (error) {
      throw new Error(`Failed to close database connection: ${error.message}`);
    }
  }

  async getPool(): Promise<ConnectionPool> {
    if (!this.pool) {
      throw new Error('Connection pool is not initialized.');
    }
    return this.pool;
  }

  async executeQuery(sqlQuery: string): Promise<any[]> {
    try {
      await this.connect();
      const result: IResult<any> = await this.pool.request().query(sqlQuery);
      return result.recordset;
    } catch (error) {
      await this.disconnect();
      throw error;
    }
  }
}
