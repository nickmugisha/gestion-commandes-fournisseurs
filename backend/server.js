const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./src/config/db');

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const fournisseurRoutes = require('./src/routes/fournisseurRoutes');
const stockRoutes = require('./src/routes/stockRoutes');
const commandeRoutes = require('./src/routes/commandeRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const alerteRoutes = require('./src/routes/alerteRoutes');
const rapportRoutes = require('./src/routes/rapportRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');

dotenv.config();

connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is healthy' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/fournisseurs', fournisseurRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/commandes', commandeRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/alertes', alerteRoutes);
app.use('/api/rapports', rapportRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route introuvable' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AGC-APP backend running on port ${PORT}`);
});
