/**
 * Database Backup and Restore Script
 * 
 * This script provides a command-line interface to manually backup or restore
 * the database files. It uses the backup utility from server/utils/backup.js.
 * 
 * Usage:
 *   - To create a backup: node backup-data.js backup
 *   - To restore from the latest backup: node backup-data.js restore
 *   - To restore from a specific backup: node backup-data.js restore <backup-directory-name>
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const backup = require('./server/utils/backup');

// Parse command line arguments
const args = process.argv.slice(2);
const command = args[0];
const backupDir = args[1];

/**
 * Get the latest backup directory
 * @returns {string|null} Path to the latest backup directory or null if none exists
 */
function getLatestBackup() {
  const backupsDir = path.join(process.cwd(), 'backups');
  
  if (!fs.existsSync(backupsDir)) {
    console.error('No backups directory found');
    return null;
  }
  
  const backups = fs.readdirSync(backupsDir)
    .filter(dir => dir.startsWith('backup-'))
    .map(dir => ({
      name: dir,
      path: path.join(backupsDir, dir),
      time: fs.statSync(path.join(backupsDir, dir)).mtime.getTime()
    }))
    .sort((a, b) => b.time - a.time); // Sort by time, newest first
  
  if (backups.length === 0) {
    console.error('No backups found');
    return null;
  }
  
  return backups[0].path;
}

/**
 * Main function
 */
async function main() {
  try {
    if (!command) {
      console.error('Please specify a command: backup or restore');
      process.exit(1);
    }
    
    if (command === 'backup') {
      console.log('Creating a new backup...');
      const backupPath = await backup.createBackup();
      console.log(`Backup created successfully at: ${backupPath}`);
    } else if (command === 'restore') {
      let restoreFrom = backupDir;
      
      if (!restoreFrom) {
        console.log('No backup directory specified, using the latest backup...');
        restoreFrom = getLatestBackup();
        
        if (!restoreFrom) {
          console.error('No backups available to restore from');
          process.exit(1);
        }
      } else {
        // If a directory name was provided, construct the full path
        if (!path.isAbsolute(restoreFrom)) {
          restoreFrom = path.join(process.cwd(), 'backups', restoreFrom);
        }
      }
      
      console.log(`Restoring from backup: ${restoreFrom}`);
      const success = await backup.restoreBackup(restoreFrom);
      
      if (success) {
        console.log('Restore completed successfully');
      } else {
        console.error('Restore failed');
        process.exit(1);
      }
    } else {
      console.error(`Unknown command: ${command}`);
      console.error('Available commands: backup, restore');
      process.exit(1);
    }
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run the main function
main();