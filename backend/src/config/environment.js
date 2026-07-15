export function readEnvironment(env = process.env) {
  const config = {
    nodeEnv: env.NODE_ENV || 'development',
    port: Number(env.PORT || 5000),
    clientUrl: env.CLIENT_URL || 'http://localhost:5173',
    jwtSecret: env.JWT_SECRET || 'change-this-development-secret',
    dbHost: env.DB_HOST || 'localhost',
    dbPort: Number(env.DB_PORT || 5432),
    dbName: env.DB_NAME || 'hmss_database',
    dbUser: env.DB_USER || 'postgres',
    dbPassword: env.DB_PASSWORD || '',
    dbSsl: env.DB_SSL === 'true',
    fileEncryptionKey: env.FILE_ENCRYPTION_KEY || env.JWT_SECRET || 'change-this-development-secret'
  };
  const production = config.nodeEnv === 'production';

  const errors = [];
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) errors.push('PORT must be between 1 and 65535.');
  if (!Number.isInteger(config.dbPort) || config.dbPort < 1 || config.dbPort > 65535) errors.push('DB_PORT must be between 1 and 65535.');
  if (!config.dbName.trim()) errors.push('DB_NAME is required.');
  if (!config.dbUser.trim()) errors.push('DB_USER is required.');
  if (production && config.jwtSecret.length < 32) errors.push('JWT_SECRET must contain at least 32 characters in production.');
  if (production && config.fileEncryptionKey.length < 32) errors.push('FILE_ENCRYPTION_KEY must contain at least 32 characters in production.');
  if (production && !config.dbPassword) errors.push('DB_PASSWORD is required in production.');
  if (errors.length) throw new Error(`Invalid environment configuration:\n- ${errors.join('\n- ')}`);
  return Object.freeze(config);
}

export const environment = readEnvironment();
