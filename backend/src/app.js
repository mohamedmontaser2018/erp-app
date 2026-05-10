const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const masterRoutes = require('./routes/master');
const p2pRoutes = require('./routes/p2p');
const o2cRoutes = require('./routes/o2c');
const inventoryRoutes = require('./routes/inventory');
const manufacturingRoutes = require('./routes/manufacturing');
const searchRoutes = require('./routes/search');
const accountingRoutes = require('./routes/accounting');
const workflowRoutes = require('./routes/workflows');
const userRoutes = require('./routes/users');
const chatbotRoutes = require('./routes/chatbot');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 }));

app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'erp-api', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/p2p', p2pRoutes);
app.use('/api/o2c', o2cRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/manufacturing', manufacturingRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: err.message || 'Internal server error' });
});

module.exports = app;
