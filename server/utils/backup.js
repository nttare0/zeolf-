/**
 * Database Backup Utility
 * 
 * This utility provides functions to backup and restore the SQLite database
 * and session store to prevent data loss.
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// Configuration
const config = {
  // Database files to backup
  dbFiles: [
    { name: 'sqlite.db', path: path.join(process.cwd(), 'sqlite.db') },
    { name: 'sessions.sqlite', path: path.join(process.cwd(), 'sessions.sqlite') }
  ],
  // Backup directory
  backupDir: path.join(process.cwd(), 'backups'),
  // Maximum number of backups to keep
  maxBackups: parseInt(process.env.MAX_BACKUPS) || 20,
  // Backup frequency in milliseconds (default: 1 hour)
  backupFrequency: parseInt(process.env.BACKUP_FREQUENCY) || 60 * 60 * 1000
};

/**
 * Create backup directory if it doesn't exist
 */
function ensureBackupDir() {
  if (!fs.existsSync(config.backupDir)) {
    console.log(`Creating backup directory: ${config.backupDir}`);
    fs.mkdirSync(config.backupDir, { recursive: true });
  }
}

/**
 * Create a backup of the database files
 * @returns {Promise<string>} Backup directory path
 */
async function createBackup() {
  try {
    ensureBackupDir();
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDirName = `backup-${timestamp}`;
    const backupPath = path.join(config.backupDir, backupDirName);
    
    // Create backup directory
    fs.mkdirSync(backupPath, { recursive: true });
    
    console.log(`Starting database backup to ${backupPath}...`);
  
  // Copy each database file
    for (const dbFile of config.dbFiles) {
      if (fs.existsSync(dbFile.path)) {
        const destPath = path.join(backupPath, dbFile.name);
        console.log(`Backing up ${dbFile.name} to ${destPath}`);
        
        try {
          // Create a copy of the database file
          fs.copyFileSync(dbFile.path, destPath);
          console.log(`Successfully backed up ${dbFile.name}`);
        } catch (err) {
          console.error(`Error backing up ${dbFile.name}:`, err);
          throw err; // Rethrow to handle in the outer catch block
        }
      } else {
        console.warn(`Database file not found: ${dbFile.path}`);
      }
    }
    
    // Clean up old backups
    cleanupOldBackups();
    
    console.log(`Backup completed: ${backupPath}`);
    return backupPath;
  } catch (error) {
    console.error('Backup failed:', error);
    throw error;
  }
}

/**
 * Restore from a backup
 * @param {string} backupDir - Directory containing the backup files
 * @returns {Promise<boolean>} Success status
 */
async function restoreBackup(backupDir) {
  try {
    if (!fs.existsSync(backupDir)) {
      console.error(`Backup directory not found: ${backupDir}`);
      return false;
    }
    
    console.log(`Starting database restore from ${backupDir}...`);
    
    // Restore each database file
    for (const dbFile of config.dbFiles) {
      const backupFilePath = path.join(backupDir, dbFile.name);
      
      if (fs.existsSync(backupFilePath)) {
        console.log(`Restoring ${dbFile.name} from ${backupFilePath}`);
        
        try {
          // Create a backup of the current file before restoring
          if (fs.existsSync(dbFile.path)) {
            const tempBackupPath = `${dbFile.path}.bak`;
            fs.copyFileSync(dbFile.path, tempBackupPath);
            console.log(`Created temporary backup: ${tempBackupPath}`);
          }
          
          // Copy the backup file to the original location
          fs.copyFileSync(backupFilePath, dbFile.path);
          console.log(`Successfully restored ${dbFile.name}`);
        } catch (err) {
          console.error(`Error restoring ${dbFile.name}:`, err);
          throw err;
        }
      } else {
        console.warn(`Backup file not found: ${backupFilePath}`);
      }
    }
    
    console.log(`Restore completed from: ${backupDir}`);
    return true;
  } catch (error) {
    console.error('Restore failed:', error);
    return false;
  }
}

/**
 * Clean up old backups, keeping only the most recent ones
 */
function cleanupOldBackups() {
  const backups = fs.readdirSync(config.backupDir)
    .filter(dir => dir.startsWith('backup-'))
    .map(dir => ({
      name: dir,
      path: path.join(config.backupDir, dir),
      time: fs.statSync(path.join(config.backupDir, dir)).mtime.getTime()
    }))
    .sort((a, b) => b.time - a.time); // Sort by time, newest first
  
  // Remove old backups
  if (backups.length > config.maxBackups) {
    console.log(`Cleaning up old backups, keeping ${config.maxBackups} most recent`);
    
    for (let i = config.maxBackups; i < backups.length; i++) {
      const backupToRemove = backups[i];
      console.log(`Removing old backup: ${backupToRemove.path}`);
      
      // Remove all files in the backup directory
      fs.readdirSync(backupToRemove.path).forEach(file => {
        fs.unlinkSync(path.join(backupToRemove.path, file));
      });
      
      // Remove the backup directory
      fs.rmdirSync(backupToRemove.path);
    }
  }
}

/**
 * Start automatic backup schedule
 */
function startBackupSchedule() {
  console.log(`Starting automatic backup schedule (every ${config.backupFrequency / (60 * 60 * 1000)} hours)`);
  
  // Create initial backup
  createBackup();
  
  // Schedule regular backups
  setInterval(createBackup, config.backupFrequency);
}

module.exports = {
  createBackup,
  restoreBackup,
  startBackupSchedule
};