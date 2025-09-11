import express from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import { initDb } from "./storage/sqlite-new";
import { getSession } from "./replitAuth";
import path from "path";

// Import backup utility
const backup = require('./utils/backup');

const app = express();

// Initialize the database
initDb();

// Configure CORS with environment variables
const allowedOrigins = process.env.ALLOWED_ORIGINS ? 
  process.env.ALLOWED_ORIGINS.split(',') : 
  ['http://localhost:3001', 'http://localhost:3002', 'http://localhost:3000', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3005', 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177'];

console.log('CORS allowed origins:', allowedOrigins);

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, etc)
    if (!origin) return callback(null, true);
    
    if (process.env.NODE_ENV === 'development') {
      // In development, allow all origins
      console.log('CORS request from:', origin);
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      console.log(`CORS request allowed from origin: ${origin}`);
      callback(null, true);
    } else {
      console.log('CORS blocked for:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'Cache-Control', 'Pragma', 'Accept'],
  exposedHeaders: ['Set-Cookie'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
};

app.use(cors(corsOptions));
app.use(express.json());

// Allow iframe embedding
app.use((req, res, next) => {
  // Remove X-Frame-Options header to allow embedding in iframes
  res.removeHeader('X-Frame-Options');
  // Set Content-Security-Policy to allow embedding from any origin
  res.setHeader('Content-Security-Policy', "frame-ancestors *");
  next();
});

// Add session middleware
app.use(getSession());

// Register routes
const server = registerRoutes(app);

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
  
  // Start automatic database backups
  if (process.env.NODE_ENV === 'production') {
    console.log('Starting automatic database backups');
    backup.startBackupSchedule();
  } else {
    console.log('Automatic backups disabled in development mode');
    // Create a single backup on server start
    backup.createBackup().catch(err => console.error('Initial backup failed:', err));
  }
});
