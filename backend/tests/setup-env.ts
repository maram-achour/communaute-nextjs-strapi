// Environnement de test : SQLite jetable, secrets factices, pas de seed.
process.env.NODE_ENV = 'test';
process.env.DATABASE_CLIENT = 'sqlite';
process.env.DATABASE_FILENAME = '.tmp/test.db';
process.env.SEED_DEMO_DATA = 'false';
process.env.APP_KEYS = 'k1,k2,k3,k4';
process.env.API_TOKEN_SALT = 'test-salt';
process.env.ADMIN_JWT_SECRET = 'test-admin-secret';
process.env.TRANSFER_TOKEN_SALT = 'test-transfer-salt';
process.env.ENCRYPTION_KEY = 'test-encryption-key';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.PORT = '0';
