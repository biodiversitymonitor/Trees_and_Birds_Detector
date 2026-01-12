// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const biodiversityRoutes = require('./routes/biodiversities');
const uploadRoutes = require('./routes/uploads');
const regionRoutes = require('./routes/regions'); // renamed for clarity

dotenv.config();

const app = express();
connectDB();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Skip JSON parser for uploads
app.use('/api/uploads', (req, res, next) => {
  if (req.method === 'POST') next();
  else express.json()(req, res, next);
});

// Test route
app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to Biodiversity Counter API v1.0' });
});

// ALL API ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/biodiversities', biodiversityRoutes);
app.use('/api/regions', regionRoutes);
app.use('/api/uploads', uploadRoutes);

// // TEMPORARY SEED ROUTE — MUST BE BEFORE 404
// app.get('/seed-admin', async (req, res) => {
//   try {
//     const User = require('./models/User'); // Import inside to avoid circular dependency
//     const adminExists = await User.findOne({ email: 'admin@example.com' });
//     if (adminExists) {
//       return res.json({ message: 'Admin already exists' });
//     }

//     await User.create({
//       name: 'Admin',
//       email: 'admin@example.com',
//       password: 'admin123',
//       role: 'admin',
//     });

//     res.json({ message: 'Admin user created: admin@example.com / admin123' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: err.message });
//   }
// });

// 404 handler — AFTER all routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});