require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { ok, fail } = require('./lib/http');
const seed = require('./seed');

seed();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev', { skip: req => req.method === 'GET' }));

app.get('/api/health', (_req, res) => ok(res, { api: 'running', storage: 'JSON file' }, 'FoodFlow is ready'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/restaurant', require('./routes/restaurant'));
app.use('/api/delivery', require('./routes/delivery'));
app.use('/api', require('./routes/account'));
app.use('/api', require('./routes/customer'));
app.use((req, res) => fail(res, 404, `API route not found: ${req.method} ${req.path}`));
app.use((err, _req, res, _next) => { console.error(err); fail(res, 500, 'Something went wrong on the server.'); });

app.listen(PORT, () => console.log(`FoodFlow API running at http://localhost:${PORT}`));
