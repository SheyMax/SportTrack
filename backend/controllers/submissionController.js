const crypto = require('crypto');
const db = require('../db');

// GET /api/submissions/tasks (list tasks for players & coaches)
exports.listTasks = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Task ORDER BY deadline ASC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/submissions/tasks (createTask - Coach)
exports.createTask = async (req, res) => {
    const { title, instructions, deadline, maxScore, coachID } = req.body;

    if (!title?.trim() || !instructions?.trim() || !deadline || !maxScore) {
        return res.status(400).json({ error: 'Invalid task details' });
    }

    try {
        const taskID = crypto.randomUUID();
        await db.execute(
            'INSERT INTO Task (taskID, title, instructions, deadline, maxScore, coachID) VALUES (?, ?, ?, ?, ?, ?)',
            [taskID, title.trim(), instructions.trim(), deadline, Number(maxScore), coachID || null]
        );
        res.status(201).json({ message: 'Task created', taskID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/submissions/tasks/:taskID (updateTask - Coach)
exports.updateTask = async (req, res) => {
    const { taskID } = req.params;
    const { title, instructions, deadline, maxScore } = req.body;

    if (!title?.trim() || !instructions?.trim() || !deadline || !maxScore) {
        return res.status(400).json({ error: 'Invalid task details' });
    }

    try {
        const [result] = await db.execute(
            'UPDATE Task SET title = ?, instructions = ?, deadline = ?, maxScore = ? WHERE taskID = ?',
            [title.trim(), instructions.trim(), deadline, Number(maxScore), taskID]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
        res.json({ message: 'Task updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/submissions/submit (submitTask - Player with real file upload or URL)
exports.submitTask = async (req, res) => {
    const { playerID, taskID } = req.body;
    const filePath = req.file ? `/uploads/${req.file.filename}` : req.body.filePath;

    if (!playerID || !taskID || !filePath || !filePath.trim()) {
        return res.status(400).json({ error: 'Invalid file' });
    }

    const submissionID = crypto.randomUUID();
    const sql = `INSERT INTO TaskSubmission (submissionID, taskID, playerID, filePath, status)
                 VALUES (?, ?, ?, ?, 'Submitted')`;

    try {
        await db.execute(sql, [submissionID, taskID, playerID, filePath.trim()]);
        res.status(201).json({ message: 'Submission saved', submissionID, filePath: filePath.trim() });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/submissions/task/:taskID (seeSubmittedTasks)
exports.seeSubmittedTasks = async (req, res) => {
    const { taskID } = req.params;
    const sql = `
        SELECT ts.*, u.name AS playerName
        FROM TaskSubmission ts
        JOIN User u ON ts.playerID = u.userID
        WHERE ts.taskID = ?
        ORDER BY ts.submissionDate DESC
    `;
    try {
        const [rows] = await db.execute(sql, [taskID]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/submissions/:submissionID/grade (gradeTasks: Draft or Graded)
exports.gradeTasks = async (req, res) => {
    const { submissionID } = req.params;
    const { score, feedback, maxScore = 100, status = 'Graded' } = req.body;

    const numericScore = Number(score);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > maxScore) {
        return res.status(400).json({ error: 'Invalid score' });
    }

    const finalStatus = status === 'Draft' ? 'Draft' : 'Graded';
    const sql = `UPDATE TaskSubmission
                 SET score = ?, feedback = ?, status = ?
                 WHERE submissionID = ?`;

    try {
        const [result] = await db.execute(sql, [numericScore, feedback || '', finalStatus, submissionID]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Submission not found' });
        res.json({ message: finalStatus === 'Draft' ? 'Draft saved' : 'Grade published' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/submissions/:submissionID/flag (Flag for Resubmission - Coach)
exports.flagSubmission = async (req, res) => {
    const { submissionID } = req.params;

    try {
        const [result] = await db.execute(
            "UPDATE TaskSubmission SET status = 'Resubmission Required' WHERE submissionID = ?",
            [submissionID]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Submission not found' });
        res.json({ message: 'Submission flagged for resubmission' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};