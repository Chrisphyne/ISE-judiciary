import migrateAddIdNumberColumn from './add_id_number_column.js';
import logger from '../../utils/logger.js';

/**
 * Run all migrations in the correct order
 */
const runMigrations = async () => {
  logger.info('Running database migrations...');
  
  // Run migrations in sequence
  const migrations = [
    { name: 'Add id_number column to users table', run: migrateAddIdNumberColumn }
    // Add new migrations here in the future
  ];
  
  for (const migration of migrations) {
    logger.info(`Running migration: ${migration.name}`);
    const success = await migration.run();
    
    if (!success) {
      logger.error(`Migration failed: ${migration.name}`);
      return false;
    }
    
    logger.info(`Migration completed: ${migration.name}`);
  }
  
  logger.info('All migrations completed successfully');
  return true;
};

export default runMigrations;