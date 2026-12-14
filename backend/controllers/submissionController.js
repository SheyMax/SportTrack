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

// POST /api/submissions/submit (submitTask)
exports.submitTask = async (req, res) => {
    const { playerID, taskID, filePath } = req.body;

    if (!playerID || !taskID || !filePath || !filePath.trim()) {
        return res.status(400).json({ error: 'Invalid file' });
    }

    const submissionID = crypto.randomUUID();
    const sql = `INSERT INTO TaskSubmission (submissionID, taskID, playerID, filePath, status)
                 VALUES (?, ?, ?, ?, 'Submitted')`;

    try {
        await db.execute(sql, [submissionID, taskID, playerID, filePath.trim()]);
        res.status(201).json({ message: 'Submission saved', submissionID });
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

// PUT /api/submissions/:submissionID/grade (gradeTasks)
exports.gradeTasks = async (req, res) => {
    const { submissionID } = req.params;
    const { score, feedback, maxScore = 100 } = req.body;

    const numericScore = Number(score);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > maxScore) {
        return res.status(400).json({ error: 'Invalid score' });
    }

    const sql = `UPDATE TaskSubmission
                 SET score = ?, feedback = ?, status = 'Graded'
                 WHERE submissionID = ?`;

    try {
        const [result] = await db.execute(sql, [numericScore, feedback || '', submissionID]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Submission not found' });
        res.json({ message: 'Grade saved' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/submissions/tasks (createTask)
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

// PUT /api/submissions/tasks/:taskID (updateTask)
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

