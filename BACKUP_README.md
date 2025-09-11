# Database Backup System

This document explains how the backup system works and how to use it to ensure your data is not lost when you close your computer.

## Automatic Backups

The system is configured to automatically create backups of your database files at regular intervals. This ensures that your data is preserved even if the application crashes or your computer shuts down unexpectedly.

### How Automatic Backups Work

1. When the server starts, it automatically initializes the backup system
2. Backups are created hourly (configurable in .env file)
3. Backups are stored in the `backups` directory, with each backup in its own timestamped folder
4. The system keeps the 20 most recent backups (configurable in .env file)
5. Each backup contains copies of the database files (`sqlite.db` and `sessions.sqlite`)

## Manual Backup and Restore

You can also manually create backups or restore from a previous backup using the provided scripts.

### Creating a Manual Backup

To create a manual backup, simply run the `run-backup.bat` file in the root directory. This will create a new backup in the `backups` directory.

### Restoring from a Backup

To restore from the most recent backup, run the `run-restore.bat` file in the root directory. This will restore your database files from the most recent backup.

If you need to restore from a specific backup, you can run the following command in a terminal:

```
node backup-data.js restore <backup-directory-name>
```

Replace `<backup-directory-name>` with the name of the backup directory you want to restore from (e.g., `backup-2025-09-05T07-14-35-043Z`).

## Configuration

The backup system can be configured by editing the `.env` file in the root directory. The following settings are available:

- `BACKUP_FREQUENCY`: The frequency of automatic backups in milliseconds (default: 3600000, which is 1 hour)
- `MAX_BACKUPS`: The maximum number of backups to keep (default: 20)
- `NODE_ENV`: Set to `production` to enable automatic backups, or `development` to disable them

## Troubleshooting

If you encounter any issues with the backup system, check the following:

1. Make sure the server is running (automatic backups only occur when the server is running)
2. Check that the `backups` directory exists and is writable
3. Verify that the database files (`sqlite.db` and `sessions.sqlite`) exist in the root directory
4. Check the server logs for any error messages related to backups

## Best Practices

1. Create a manual backup before making significant changes to your data
2. Periodically copy the `backups` directory to an external storage device for additional safety
3. If you need to restore from a backup, stop the server before doing so
4. After restoring from a backup, restart the server to ensure all changes take effect