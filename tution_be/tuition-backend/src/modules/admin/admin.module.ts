import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { ResourcesController } from './resources.controller';
import { ResourcesService } from './resources.service';

import { QrModule } from '../qr/qr.module';

/**
 * Admin Module
 */
@Module({
  imports: [QrModule],
  controllers: [AdminController, ResourcesController],
  providers: [AdminService, ResourcesService],
  exports: [AdminService, ResourcesService],
})
export class AdminModule {}
