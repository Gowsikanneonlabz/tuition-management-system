import { ConfigService } from '@nestjs/config';
import { ConnectOptions } from 'mongoose';

/**
 * Mongoose Configuration Factory
 * Returns a focused database configuration object that can be consumed by
 * `MongooseModule.forRootAsync`.
 */
export const getMongooseConfig = (configService: ConfigService) => {
  const uri = configService.get<string>('MONGODB_URI') || configService.get<string>('database.uri') || 'mongodb://127.0.0.1:27017/tuition_db';
  const options = configService.get<ConnectOptions>('database.options') || {};

  return {
    uri,
    ...options,
  };
};
