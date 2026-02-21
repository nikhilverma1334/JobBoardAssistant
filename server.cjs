const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Temporary in-memory storage for synced jobs
let syncedJobs = [];

// Endpoint for the browser extension to push data
app.post('/api/sync', (req, res) => {
    const { jobs, platform } = req.body;

    if (!Array.isArray(jobs)) {
        return res.status(400).json({ error: 'Invalid data format' });
    }

    console.log(`Received ${jobs.length} jobs from ${platform}`);

    // Tag them with platform info
    const taggedJobs = jobs.map(job => ({
        ...job,
        platform,
        syncedAt: new Date().toISOString()
    }));

    // Add to the list (in a real app we might use a DB here, but we'll let the React app pull)
    syncedJobs = [...taggedJobs, ...syncedJobs];

    // Keep only the last 100 to avoid memory issues
    if (syncedJobs.length > 100) {
        syncedJobs = syncedJobs.slice(0, 100);
    }

    res.json({ success: true, count: jobs.length });
});

// Endpoint for the React app to pull pending jobs
app.get('/api/pending', (req, res) => {
    res.json(syncedJobs);
});

// Clear synced jobs after they are processed by the React app
app.post('/api/clear', (req, res) => {
    const { ids } = req.body;
    if (Array.isArray(ids)) {
        syncedJobs = syncedJobs.filter(job => !ids.includes(job.externalId));
    } else {
        syncedJobs = [];
    }
    res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sync Server running at http://127.0.0.1:${PORT}`);
});
