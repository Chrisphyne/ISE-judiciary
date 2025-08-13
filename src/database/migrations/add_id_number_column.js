import { getDatabase } from '../connection.js';
import logger from '../../utils/logger.js';

/**
 * Migration script to add id_number column to users table
 * This script should be run once to update existing databases
 */
const migrateAddIdNumberColumn = () => {
  try {
    const db = getDatabase();

    // Check if users table exists
    const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();

    if (!tableExists) {
      logger.info('Users table does not exist yet, skipping migration');
      return true;
    }

    // Check if id_number column exists
    const tableInfo = db.prepare("PRAGMA table_info(users)").all();
    const idNumberExists = tableInfo.some(column => column.name === 'id_number');

    if (!idNumberExists) {
      logger.info('Adding id_number column to users table...');

      // Add the column
      db.exec(`ALTER TABLE users ADD COLUMN id_number TEXT;`);

      logger.info('id_number column added successfully');
    } else {
      logger.info('id_number column already exists in users table');
    }

    return true;
  } catch (error) {
    logger.error('Migration failed:', error);
    return false;
  }
};

export default migrateAddIdNumberColumn;
