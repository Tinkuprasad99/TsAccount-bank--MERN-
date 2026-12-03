require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectToDatabase = require('./config/database');
const loginRoute = require('./routes/auth/loginRoute');
const adminLoginRoute = require('./routes/auth/adminLoginRoute');
const signupRoute = require('./routes/auth/signupRoute');
const errorHandler = require('./errorHandler');
const requestLogger = require('./middleware/requestLogger');
const accountRoute = require('./routes/accountRoute');
const adminRoute = require('./routes/adminRoute');
const managerRoute = require('./routes/managerRoute');
const adminSetupRoute = require('./routes/adminSetupRoute');
const publicStatsRoute = require('./routes/publicStatsRoute');
const migrateLegacyAccounts = require('./config/migrateLegacyAccounts');
const initializeAdminSetup = require('./config/initializeAdminSetup');

const app = express();
const port = Number(process.env.PORT) || 3000;
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters.');
}

app.use(requestLogger);
app.use(cors({ origin: frontendOrigin }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/login', loginRoute);
app.use('/api/signup', signupRoute);
app.use('/api/admin/login', adminLoginRoute);
app.use('/api/me', accountRoute);
app.use('/api/manager', managerRoute);
app.use('/api/admin/setup', adminSetupRoute);
app.use('/api/public/stats', publicStatsRoute);
app.use('/api/admin', adminRoute);
app.use(errorHandler);

connectToDatabase()
  .then(migrateLegacyAccounts)
  .then(initializeAdminSetup)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  });