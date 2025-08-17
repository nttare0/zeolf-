// Temporary script to delete the admin user from the database
require('./storage/sqlite').deleteAdminUser().then(() => {
  console.log('Admin user deleted.');
  process.exit(0);
});
