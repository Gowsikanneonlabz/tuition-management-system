import { registerAs } from '@nestjs/config';

const normalizeMongoUri = (uri: string) => {
  const trimmed = uri.trim();

  if (trimmed.startsWith('MONGODB_URI=')) {
    return trimmed.replace(/^MONGODB_URI=/, '');
  }

  return trimmed;
};

/**
 * Database Configuration
 * Exposes a small, production-ready set of options for Mongoose.
 * Keep sensitive values in environment variables and provide sensible defaults.
 */
export const databaseConfig = registerAs('database', () => {
  const mongoUri = normalizeMongoUri(
    process.env.MONGODB_URI || 'mongodb://localhost:27017/tuition-db',
  );

  return {
    uri: mongoUri,
    options: {
      // Pooling
      minPoolSize: parseInt(process.env.MONGODB_MIN_POOL_SIZE || '2', 10),
      maxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE || '10', 10),

      // Retry
      retryWrites: process.env.MONGODB_RETRY_WRITES !== 'false',
      retryReads: process.env.MONGODB_RETRY_READS !== 'false',

      // Timeouts
      serverSelectionTimeoutMS: parseInt(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS || '5000', 10),
      socketTimeoutMS: parseInt(process.env.MONGODB_SOCKET_TIMEOUT_MS || '45000', 10),
      connectTimeoutMS: parseInt(process.env.MONGODB_CONNECT_TIMEOUT_MS || '10000', 10),

      // Replica set and TLS options
      replicaSet: process.env.MONGODB_REPLICA_SET || undefined,
      tls: process.env.MONGODB_TLS === 'true' || false,
      tlsAllowInvalidCertificates: process.env.NODE_ENV === 'development',
    },

    connectionName: process.env.MONGODB_CONNECTION_NAME || 'default',
    retryAttempts: parseInt(process.env.MONGODB_RETRY_ATTEMPTS || '3', 10),
    retryDelay: parseInt(process.env.MONGODB_RETRY_DELAY || '3000', 10),
  };
});

export const getDatabaseConfig = () => databaseConfig;
