import { Global, Injectable, UseInterceptors } from '@nestjs/common';
import { OracleLoggingInterceptor } from '../interceptor/OracleLogging.interceptor'
import  * as oracledb from 'oracledb';
let config = require('config')
let fs = require('fs')

@Global()
@Injectable()
@UseInterceptors(new OracleLoggingInterceptor())
export class Oracle {
  
  static async init() {
    try {
      let name = config.iopdbConfig.name;
      let env = config.iopdbConfig.env;
      let mode = config.iopdbConfig.mode;
      let instance = config.iopdbConfig.instance;
      let serviceName = config.iopdbConfig.serviceName;
      let newConfig = config.iopdbConfig;
      let data = JSON.parse(fs.readFileSync(config.iopdbConfig.filePath, 'utf8'));
                    data = data.db;
                    for(let i=0; i<data.length; i++){
                        if(data[i].name == name && data[i].env == env && data[i].mode == mode && data[i].instance == instance){
                            let record = data[i];
                            // console.log(" Reco              rd = %j", record);
                            newConfig.user = record.user;
                            newConfig.password = record.password;
                            newConfig.host = record.host;
                            newConfig.port = record.port;
                            newConfig.dbName = record.dbName;
                            newConfig.rac_string = record.rac_string;
                            if (instance == "service" && serviceName) {
                                newConfig.rac_string = record.rac_string.replace("##SERVICE_NAME", serviceName);
                            } 
                        }
                    }
                    // console.log(" ==> ",newConfig)
      let oracleConfig = { user : newConfig.user, password : newConfig.password, connectString : newConfig.rac_string};
    
      await oracledb.createPool(oracleConfig);
      await oracledb.getConnection();
      // logger.info("connected to Oracle db")
      console.log('Connected to Oracle db');
    } catch (error) {
      //logger.error("error while connecting to db",error)
      console.log('error while connecting to db');
      throw error;
    }
  }

  async closeCOnnection() {
    await oracledb.getPool().close(0);
  }
  async executeQuery(query: any, params: any, options?: any) {
    // console.log("=>",params)
    let connection: any;
    try {
      
      connection = await oracledb.getConnection();
      
      const opt = options
        ? options
        : { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: true };
      // console.log("=>",query)
      const result = await new Promise(function (resolve, reject) {
        connection.execute(query, params,opt, (err: any, result: any) => {
          if (err) {
            reject(err);
          } else {
            resolve(result);
          }
        });
      });
      return result;
    } catch (error) {
      //logger.error(error,query)
      if(error.message.includes('ORA-06502')){
        return []
      }else{
      console.log('error while executing query', error);
      throw error;
      }  
    } finally {
      if (connection) {
        try {
          await connection.close();
        } catch (error) {
          //logger.error('error in closing connection', error)
          console.log('error in closing connection', error);
          throw error;
        }
      }
    }
  }
  async executeStream(query: any, params: any, options?: any){
    let rows = [];
    let connection: any;
    try {
      connection = await oracledb.getConnection();
      const stream = await connection.queryStream( query, params, options);
      stream.on('data', data =>{
        rows.push(data);
      })
      const result = await new Promise(function (resolve, reject) {
        connection.queryStream(query, params,options)
        
      });
      // strea
    } catch (error) {
      
    }
  }
  async executeManyQuery(query: any, params: any, options?: any) {
    let connection: any;
    try {
      connection = await oracledb.getConnection();
      const opt = options
        ? options
        : { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: true };
      // console.log('query', query)
      // console.log('query Params', params)
      const result = await new Promise(function (resolve, reject) {
        connection.executeMany(query, params,opt, (err: any, result: any) => {
          if (err) {
            reject(err);
          } else {
            resolve(result);
          }
        });
      });

      return result;
    } catch (error) {
      //logger.error(error,query)
      console.log('error while executing query', error);
      throw error;
    } finally {
      if (connection) {
        try {
          await connection.close();
        } catch (error) {
          //logger.error('error in closing connection', error)
          console.log('error in closing connection', error);
          throw error;
        }
      }
    }
  }

  async executeMergeQuery(query,params,options?:any)
  {
    let connection: any;
    try {
      connection = await oracledb.getConnection();
      const opt = options
        ? options
        : { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: true };
      // console.log('query', query)
      // console.log('query Params', params)
      const result = await new Promise(function (resolve, reject) {
        connection.execute(query, params,opt, (err: any, result: any) => {
          if (err) {
            reject(err);
          } else {
            resolve(result);
          }
        });
      });

      return result;
    } catch (error) {
      //logger.error(error,query)
      console.log('error while executing query', error);
      throw error;
    } finally {
      if (connection) {
        try {
          await connection.close();
        } catch (error) {
          //logger.error('error in closing connection', error)
          console.log('error in closing connection', error);
          throw error;
        }
      }
    }

  }
}

