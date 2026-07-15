import test from 'node:test';
import assert from 'node:assert/strict';
import { readEnvironment } from '../src/config/environment.js';

test('environment applies safe development defaults', () => {
  const config = readEnvironment({});
  assert.equal(config.port, 5000);
  assert.equal(config.dbName, 'hmss_database');
  assert.equal(config.nodeEnv, 'development');
});

test('environment rejects an invalid port', () => {
  assert.throws(() => readEnvironment({ PORT: '70000' }), /PORT must be between/);
});

test('production requires strong stable secrets', () => {
  assert.throws(() => readEnvironment({ NODE_ENV: 'production', JWT_SECRET: 'short', FILE_ENCRYPTION_KEY: 'short', DB_PASSWORD: '' }), /JWT_SECRET/);
});
