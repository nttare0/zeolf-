const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./sqlite.db');

const resources = [
  {
    title: 'Strategic Consulting Services',
    description: 'Professional consulting services for business strategy and growth planning.',
  },
  {
    title: 'Digital Transformation Solutions',
    description: 'End-to-end digital transformation services to modernize your business operations.',
  },
  {
    title: 'Industry Analysis Reports',
    description: 'Comprehensive market analysis and industry insights for informed decision-making.',
  }
];

const now = Date.now();

resources.forEach(resource => {
  db.run(
    'INSERT INTO resources (title, description, created_at, updated_at) VALUES (?, ?, ?, ?)',
    [resource.title, resource.description, now, now],
    function(err) {
      if (err) {
        console.error('Error inserting resource:', err);
      } else {
        console.log(`Added resource: ${resource.title}`);
      }
    }
  );
});

setTimeout(() => {
  db.close(() => {
    console.log('Database connection closed.');
  });
}, 1000);
