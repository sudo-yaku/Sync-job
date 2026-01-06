import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Oracle } from './common/database/oracle';
import { AppController } from './app.controller';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await Oracle.init();
  const appController = app.get(AppController);
  await appController.syncPMTables();
  //await app.listen(3000);
}
bootstrap();
