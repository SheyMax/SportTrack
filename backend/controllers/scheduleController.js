const crypto = require('crypto');
const db = require('../db');

// POST /api/schedules (createSchedule)
exports.createSchedule = (req, res) => {
    const { title, date, time, location, eventType } = req.body;

    if (!title?.trim() || !date || !time?.trim() || !location?.trim() || !eventType?.trim()) {
        return res.status(400).json({ error: 'Invalid schedule details' });
    }

    // Check time conflict
    db.get(
        'SELECT * FROM Schedule WHERE date = ? AND time = ? AND location = ?',
        [date, time.trim(), location.trim()],
        (conflictErr, existing) => {
            if (conflictErr) return res.status(500).json({ error: conflictErr.message });
            if (existing) {
                return res.status(409).json({ error: 'Schedule time conflict detected' });
            }

            const scheduleID = crypto.randomUUID();
            const sql = `INSERT INTO Schedule (scheduleID, title, date, time, location, eventType)
                         VALUES (?, ?, ?, ?, ?, ?)`;

            db.run(sql, [scheduleID, title.trim(), date, time.trim(), location.trim(), eventType.trim()], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ message: 'Schedule created', scheduleID });
            });
        }
    );
};

// GET /api/schedules (list all schedules)
exports.listSchedules = (req, res) => {
    db.all('SELECT * FROM Schedule ORDER BY date ASC, time ASC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// GET /api/schedules/:scheduleID (viewSchedule)
exports.viewSchedule = (req, res) => {
    const { scheduleID } = req.params;
    db.get('SELECT * FROM Schedule WHERE scheduleID = ?', [scheduleID], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Schedule not found' });
        res.json(row);
    });
};

// DELETE /api/schedules/:scheduleID
exports.deleteSchedule = (req, res) => {
    const { scheduleID } = req.params;
    db.run('DELETE FROM Schedule WHERE scheduleID = ?', [scheduleID], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Schedule not found' });
        res.json({ message: 'Schedule deleted' });
    });
};