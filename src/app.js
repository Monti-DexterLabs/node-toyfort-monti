const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
require('dotenv').config();
const session = require("express-session");
const myWebsite = require("../src/config/allowedSites.js");

// Import database connection
const { pool, conn, testConnection } = require('./config/db.config');

// Initialize express app
const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(morgan('dev')); // Logging
// Enable CORS
const corsOptions = {
  origin: myWebsite.url,
  methods: ["GET", "POST"]
};
app.use(cors(corsOptions));

app.use(bodyParser.json()); // Parse JSON bodies
app.use(bodyParser.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Session configuration
let MySQLStore = require("connect-mysql")(session);
const sessionStore = new MySQLStore({ config: conn });

app.use(
  session({
    key: "userId",
    secret: "ToyfortEcommerce34@#@#CRM98T34e#$amd",
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
      maxAge: 1000 * 60 * 60 * 24,
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24)
    },
    store: sessionStore
  })
);


// Import routes
const Routes = require('./routes/app.routes');

// API routes
app.get('/', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Toyfort Node.Js Backend' });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Mount routes
app.use('/api', Routes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

// Test database connection on startup
testConnection()
  .then(connected => {
    if (!connected) {
      console.warn('Warning: Database connection failed. Some features may not work properly.');
    }
  })
  .catch(err => {
    console.error('Database connection error:', err);
  });

// Graceful shutdown
process.on("SIGINT", () => {
  pool.end((err) => {
    if (err) console.error("Error closing MySQL pool:", err);
    else console.log("MySQL pool closed.");
    process.exit(0);
  });
});

// Start server
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app; // For testing 