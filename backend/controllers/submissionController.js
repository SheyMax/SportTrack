const crypto = require('crypto');
const db = require('../db');

// GET /api/submissions/tasks (list tasks for players & coaches)
exports.listTasks = (req, res) => {
    db.all('SELECT * FROM Task ORDER BY deadline ASC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// POST /api/submissions/submit (submitTask)
exports.submitTask = (req, res) => {
    const { playerID, taskID, filePath } = req.body;

    if (!playerID || !taskID || !filePath || !filePath.trim()) {
        return res.status(400).json({ error: 'Invalid file' });
    }

    const submissionID = crypto.randomUUID();
    const sql = `INSERT INTO TaskSubmission (submissionID, taskID, playerID, filePath, status)
                 VALUES (?, ?, ?, ?, 'Submitted')`;

    db.run(sql, [submissionID, taskID, playerID, filePath.trim()], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Submission saved', submissionID });
    });
};

// GET /api/submissions/task/:taskID (seeSubmittedTasks)
exports.seeSubmittedTasks = (req, res) => {
    const { taskID } = req.params;
    const sql = `
        SELECT ts.*, u.name AS playerName
        FROM TaskSubmission ts
        JOIN User u ON ts.playerID = u.userID
        WHERE ts.taskID = ?
        ORDER BY ts.submissionDate DESC
    `;
    db.all(sql, [taskID], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// PUT /api/submissions/:submissionID/grade (gradeTasks)
exports.gradeTasks = (req, res) => {
    const { submissionID } = req.params;
    const { score, feedback, maxScore = 100 } = req.body;

    const numericScore = Number(score);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > maxScore) {
        return res.status(400).json({ error: 'Invalid score' });
    }

    const sql = `UPDATE TaskSubmission
                 SET score = ?, feedback = ?, status = 'Graded'
                 WHERE submissionID = ?`;

    db.run(sql, [numericScore, feedback || '', submissionID], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Submission not found' });
        res.json({ message: 'Grade saved' });
    });
};