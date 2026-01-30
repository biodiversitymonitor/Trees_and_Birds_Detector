const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const biodiversityRoutes = require('./routes/biodiversities');
const uploadRoutes = require('./routes/uploads');
const regionRoutes = require('./routes/regions');

dotenv.config();

const app = express();
connectDB();

// CORS NOT REQUIRED for same-origin, but safe to keep open
app.use(cors());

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

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/biodiversities', biodiversityRoutes);
app.use('/api/regions', regionRoutes);
app.use('/api/uploads', uploadRoutes);

// Serve React build
app.use(express.static(path.join(__dirname, '../frontend/build')));

app.use((req, res) => {
  res.sendFile(
    path.join(__dirname, '../frontend/build', 'index.html')
  );
});



// Error handlers
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
