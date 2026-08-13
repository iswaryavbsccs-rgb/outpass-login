const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, getDBState } = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health & System Info Route
app.get('/api/health', (req, res) => {
  const dbState = getDBState();
  res.json({
    status: 'ONLINE',
    system: 'Gobi Arts & Science College (Autonomous) Outpass Management System',
    established: 1968,
    affiliation: 'Bharathiar University, Coimbatore',
    accreditation: 'NAAC Re-accredited A Grade',
    timestamp: new Date().toISOString(),
    database: dbState.isInMemoryMode ? 'InMemory (Fallback Mode Active)' : 'MongoDB Connected',
  });
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/outpasses', require('./routes/outpassRoutes'));
app.use('/api/gate', require('./routes/gateRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=============================================================`);
  console.log(`  Gobi Arts & Science College Outpass System Backend Server   `);
  console.log(`  Affiliated to Bharathiar University | Established 1968     `);
  console.log(`  Listening on Port: http://localhost:${PORT}                 `);
  console.log(`=============================================================`);
});
