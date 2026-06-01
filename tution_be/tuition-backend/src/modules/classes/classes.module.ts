import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClassesController } from './classes.controller';
import { ClassesService } from './classes.service';

/**
 * Classes Module
 * - Class management
 * - Student enrollment
 * - Class scheduling
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      // Class schema will be registered here
    ]),
  ],
  controllers: [ClassesController],
  providers: [ClassesService],
  exports: [ClassesService],
})
export class ClassesModule {}
