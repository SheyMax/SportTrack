const crypto = require('crypto');
const db = require('../db');

// POST /api/schedules (createSchedule + notification)
exports.createSchedule = async (req, res) => {
    const { title, date, time, location, eventType } = req.body;

    if (!title?.trim() || !date || !time?.trim() || !location?.trim() || !eventType?.trim()) {
        return res.status(400).json({ error: 'Invalid schedule details' });
    }

    try {
        // Check time/venue conflict
        const [existingRows] = await db.execute(
            'SELECT * FROM Schedule WHERE date = ? AND time = ? AND location = ?',
            [date, time.trim(), location.trim()]
        );

        if (existingRows.length > 0) {
            return res.status(409).json({ error: 'Schedule time conflict detected' });
        }

        const scheduleID = crypto.randomUUID();
        const sql = `INSERT INTO Schedule (scheduleID, title, date, time, location, eventType)
                     VALUES (?, ?, ?, ?, ?, ?)`;

        await db.execute(sql, [
            scheduleID,
            title.trim(),
            date,
            time.trim(),
            location.trim(),
            eventType.trim()
        ]);

        // Notify team members (UC-08)
        const notificationID = crypto.randomUUID();
        const notifMsg = `New ${eventType.trim()}: ${title.trim()} on ${date} at ${time.trim()} (${location.trim()})`;
        await db.execute(
            'INSERT INTO Notification (notificationID, message) VALUES (?, ?)',
            [notificationID, notifMsg]
        );

        res.status(201).json({ message: 'Schedule created', scheduleID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/schedules (list all schedules)
exports.listSchedules = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Schedule ORDER BY date ASC, time ASC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/schedules/notifications (recent team notifications)
exports.listNotifications = async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM Notification ORDER BY createdAt DESC LIMIT 10'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/schedules/:scheduleID (viewSchedule)
exports.viewSchedule = async (req, res) => {
    const { scheduleID } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM Schedule WHERE scheduleID = ?', [scheduleID]);
        if (rows.length === 0) return res.status(404).json({ error: 'Schedule not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/schedules/:scheduleID (modifySchedule)
exports.modifySchedule = async (req, res) => {
    const { scheduleID } = req.params;
    const { title, date, time, location, eventType } = req.body;

    if (!title?.trim() || !date || !time?.trim() || !location?.trim() || !eventType?.trim()) {
        return res.status(400).json({ error: 'Invalid schedule details' });
    }

    try {
        const [result] = await db.execute(
            `UPDATE Schedule
             SET title = ?, date = ?, time = ?, location = ?, eventType = ?
             WHERE scheduleID = ?`,
            [title.trim(), date, time.trim(), location.trim(), eventType.trim(), scheduleID]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Schedule not found' });
        res.json({ message: 'Schedule updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/schedules/:scheduleID (deleteSchedule)
exports.deleteSchedule = async (req, res) => {
    const { scheduleID } = req.params;
    try {
        const [result] = await db.execute('DELETE FROM Schedule WHERE scheduleID = ?', [scheduleID]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Schedule not found' });
        res.json({ message: 'Schedule deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};