import { Injectable, Logger } from '@nestjs/common';
import { Oracle } from './common/database/oracle';
import { queries } from './app.literals';
import { Merge_Queries } from './app.MergeQueries';
import { MsSqlUtil } from './common/database/mssql';
import {
  PM_ACTUALS_DETAILS_V2,
  PM_ACTUALS_HEADER_V2,
  PM_ACTUALS_LIST_HEADER,
  PM_ACTUALS_LIST_DETAILS,
  PM_ACTUALS_USERID_INDEX,
  PM_LIST_DETAIL_UNIVERSE,
  PM_LIST_DETAILS,
  PM_LIST_HEADER,
  PM_TEMPLATES_DETAILS_V2,
  PM_TEMPLATES_HEADER_V2,
  PMBUILDER_JOBS,
} from './data.mappings';
import { writeFileSync } from 'fs';
import { parse } from 'json2csv';
import { join } from 'path';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);
  constructor(
    private readonly oracleService: Oracle,
    private readonly mssqlService: MsSqlUtil,
  ) {}
  async fetchOpsData() {
    this.logger.log('Starting data fetch from OPS DB...');
    try {
      // const table_names = [
      //   'PM_ACTUALS_DETAILS_V2',
      //   'PM_ACTUALS_HEADER_V2',
      //   'PM_ACTUALS_LIST_HEADER',
      //   'PM_ACTUALS_LIST_DETAILS',
      //   'PM_ACTUALS_USERID_INDEX',
      //   'PM_LIST_DETAIL_UNIVERSE',
      //   'PM_LIST_DETAILS',
      //   'PM_LIST_HEADER',
      //   'PM_TEMPLATES_DETAILS_V2',
      //   'PM_TEMPLATES_HEADER_V2',
      //   'PMBUILDER_JOBS',
      // ];
      const table_names = ['PMD_WIDGET_PM_DETAILS'];
      // Object mapping table names to their corresponding functions
      const mappingFunctions = {
        PM_ACTUALS_DETAILS_V2,
        PM_ACTUALS_HEADER_V2,
        PM_ACTUALS_LIST_HEADER,
        PM_ACTUALS_LIST_DETAILS,
        PM_ACTUALS_USERID_INDEX,
        PM_LIST_DETAIL_UNIVERSE,
        PM_LIST_DETAILS,
        PM_LIST_HEADER,
        PM_TEMPLATES_DETAILS_V2,
        PM_TEMPLATES_HEADER_V2,
        PMBUILDER_JOBS,
      };
      for (const tableName of table_names) {
        this.logger.log(`Processing table: ${tableName}`);
        // Use queries[tableName] to dynamically get the query for each table
        const query = queries[tableName];
        if (!query) {
          this.logger.warn(`Query for table ${tableName} not found.`);
          continue; // Skip to the next table if no query is found
        }
        // Execute the query to fetch data
        // const result = await this.mssqlService.executeQuery(query);
        const result = await this.oracleService.executeQuery(query, []);
        console.log('OPS DATA', result);
        const fileName = 'ops_data.csv';
        const filePath = join(__dirname, '..', fileName);
        const csv = parse(result);
        writeFileSync(filePath, csv);
        // this.logger.log(
        //   `Fetched data for table ${tableName}. Rows count: ${result.length}`,
        // );
        // Creation of Temp tables
        // await this.create(tableName);
        // Get the corresponding mapping function from the object
        const mapFunction = mappingFunctions[tableName];
        if (!mapFunction) {
          this.logger.warn(
            `Mapping function for table ${tableName} not found.`,
          );
          continue;
        }
        // Map the data using the corresponding mapping function
        // const mappedData = result.map((item: any) => mapFunction(item));
        // await this.insert(mappedData, tableName);
      }
      this.logger.log('Data fetch and insert completed for all tables.');
      return 'Data fetch and insert completed for all tables.';
    } catch (error) {
      this.logger.error(
        'Error occurred while fetching data from OPS DB',
        error,
      );
      return error;
    }
  }
  async create(table) {
    this.logger.log(`Creating temp table for ${table}...`);
    const query = queries[`${table}_TMP_CREATE`];
    await this.oracleService.executeQuery(query, []);
    this.logger.log(`Temp table for ${table} created successfully.`);
  }
  async insert(data, tableName) {
    this.logger.log(`Inserting data into ${tableName}_TMP...`);
    if (!data || data.length === 0) {
      this.logger.error(`No data found for insert into ${tableName}_TMP.`);
      return;
    }
    // Dynamically create the query name by appending '_TMP_INSERT' to the table name
    const queryName = `${tableName}_TMP_INSERT`;
    // Get the query dynamically from the queries object
    const query = queries[queryName];
    if (!query) {
      this.logger.error(`Insert query for table ${tableName}_TMP not found.`);
      return;
    }
    let errors = [];
    // Using for...of loop to handle async operations correctly
    for (const _data of data) {
      try {
        await this.oracleService.executeQuery(query, _data);
      } catch (err) {
        this.logger.error(
          `Error occurred during the data insert for ${tableName}_TMP Table`,
          err,
        );
        errors.push(err);
      }
    }
    if (errors.length > 0) {
      this.logger.error(
        `Errors occurred during the data insert for ${tableName}_TMP Table`,
        errors,
      );
    } else {
      this.logger.log(`${tableName}_TMP updated successfully!`);
    }
  }
  async merge() {
    this.logger.log('Starting data merge...');
    const query = Merge_Queries.PM_FREQUENCY;
    const result = await this.oracleService.executeQuery(query, []);
    this.logger.log('Data merge completed.');
    return 'Data merged';
  }
  async deleted() {
    this.logger.log('Deleting temporary tables...');
    const query = queries.PM_LIST_HEADER_TMP_DELETE;
    await this.oracleService.executeQuery(query, []);
    this.logger.log('Temporary tables deleted.');
    return 'Deleted table';
  }
  async getColumns() {
    this.logger.log('Fetching columns from various tables...');
    try {
      const tables: Record<string, any> = {};
      // Predefined list of table names you want to run queries for
      const table_names = [
        'PM_TASK_CATEGORY',
        'PM_STATUS',
        'PM_FREQUENCY',
        'PM_SPECIFIC_DATA',
        'PM_TASK_LIST_ITEM',
        'PM_TASK_AVAILABLE_STATUS_ITEM',
        'PM_LIST_TEMPLATE',
        'PM_LOCATION_CONFIG',
        'PM_APPLICABLE_SWITCH_BRAND',
        'PM_APPLIES_TO_SITE',
        'PM_APPLIES_TO_SWITCH',
        'PM_TEMPLATE_TASK',
        'PM_LOCATION_TEMPLATE',
        'PM_LOCATION_TASK',
      ];
      for (const tableName of table_names) {
        this.logger.log(`Populating data for table: ${tableName}`);
        // Dynamically get the query for each table from the queries object
        const query = Merge_Queries[tableName];
        if (!query) {
          this.logger.warn(`Query for table ${tableName} not found.`);
          tables[tableName] = {}; // Optionally add an empty object for missing queries
          continue; // Skip to the next table if no query is found
        }
        try {
          // Execute the query to fetch data
          const result: any = await this.oracleService.executeQuery(query, []);
          this.logger.log(
            `Rows Affected for ${tableName}: ${result.rowsAffected}`,
          );
          tables[tableName] = result;
        } catch (error) {
          this.logger.error(
            `Error occurred while executing query for ${tableName}`,
            error,
          );
          tables[tableName] = {}; // Optionally store an empty object on error
        }
      }
      this.logger.log('Finished fetching columns for all tables.');
      return tables;
    } catch (error) {
      this.logger.error(
        'Error occurred while fetching data from Oracle DB',
        error,
      );
      throw error;
    }
  }
}
