import { Controller, Logger } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly appService: AppService) {}

  async syncPMTables() {
    try {
      const opsData = await this.appService.fetchOpsData();
      if (opsData.length > 0) {
        const del = await this.appService.deleted();
        if (del.length > 0) {
          console.log('Successfully droped the table');
        }
      }
      console.log('Generated 3 csvs');
    } catch (error) {
      this.logger.error('Error occured while fetching data', error);
      return error;
    }
  }
}
