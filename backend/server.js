const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB, disconnectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const seedData = require('./utils/seedData');
const User = require('./models/User');

// Route files
const authRoutes = require('./routes/auth');
const leadRoutes = require('./routes/leads');
const customerRoutes = require('./routes/customers');
const propertyRoutes = require('./routes/properties');
const dealRoutes = require('./routes/deals');
const siteVisitRoutes = require('./routes/siteVisits');
const followUpRoutes = require('./routes/followUps');
const taskRoutes = require('./routes/tasks');
const communicationRoutes = require('./routes/communications');
const documentRoutes = require('./routes/documents');
const paymentRoutes = require('./routes/payments');
const reportRoutes = require('./routes/reports');
const dashboardRoutes = require('./routes/dashboard');
const notificationRoutes = require('./routes/notifications');
const searchRoutes = require('./routes/search');
const userRoutes = require('./routes/users');

const app = express();

// Body parser
app.use(express.json());
app.use(cors());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'EstateFlow CRM API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Reseed endpoint for testing
app.post('/api/reseed', async (req, res, next) => {
  try {
    await seedData();
    res.status(200).json({ success: true, message: 'Database reseeded successfully' });
  } catch (error) {
    next(error);
  }
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/site-visits', siteVisitRoutes);
app.use('/api/follow-ups', followUpRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/users', userRoutes);

// 404 for undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route ${req.originalUrl} not found on EstateFlow Server.`,
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5050;

const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed if database is empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('No users found in database. Automatically initializing seed data...');
      await seedData();
    } else {
      console.log(`Database ready with ${userCount} existing users.`);
    }

    const server = app.listen(PORT, () => {
      console.log(`EstateFlow CRM Backend running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received. Closing EstateFlow server gracefully...`);
      server.close(async () => {
        if (typeof disconnectDB === 'function') await disconnectDB();
        process.exit(0);
      });
    };
    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
    return server;
  } catch (error) {
    console.error('Fatal Server Initialization Error:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };