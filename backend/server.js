const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const tacticalRoutes = require('./routes/tacticalRoutes');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/tactical-sheets', tacticalRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'SportTrack API is running' });
});

app.listen(PORT, () => {
    console.log(`SportTrack API running on http://localhost:${PORT}`);
});

