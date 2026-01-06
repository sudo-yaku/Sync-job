import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OracleModule } from './common/database/oracle.module';
import { RestClientModule } from './common/utils/restClient/restClient.module';
import { MsSqlModule } from './common/database/mssql.module';

@Module({
  imports: [OracleModule, RestClientModule,MsSqlModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
