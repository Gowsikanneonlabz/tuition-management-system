import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

/**
 * Payments Module
 * - Payment processing
 * - Payment tracking
 * - Payment reporting
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      // Payment schema will be registered here
    ]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
