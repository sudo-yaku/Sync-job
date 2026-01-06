import { Global, Module } from '@nestjs/common';
import { MsSqlUtil } from './mssql';

@Global()
@Module({
  providers: [MsSqlUtil],
  exports: [MsSqlUtil],
})
export class MsSqlModule {}
