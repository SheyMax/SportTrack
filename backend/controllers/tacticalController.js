const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../db');

// GET /api/tactical-sheets
exports.listSheets = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM TacticalSheet ORDER BY uploadDate DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/tactical-sheets
exports.uploadSheet = async (req, res) => {
    const { title, description, coachID } = req.body;
    const filePath = req.file ? `/uploads/${req.file.filename}` : req.body.filePath;

    if (!title?.trim() || !description?.trim() || !filePath?.trim()) {
        return res.status(400).json({ error: 'Invalid tactical sheet details' });
    }
    try {
        const sheetID = crypto.randomUUID();
        await db.execute(
            'INSERT INTO TacticalSheet (sheetID, title, description, filePath, coachID) VALUES (?, ?, ?, ?, ?)',
            [sheetID, title.trim(), description.trim(), filePath.trim(), coachID || null]
        );
        res.status(201).json({
            message: 'Tactical sheet uploaded',
            sheetID,
            filePath: filePath.trim()
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/tactical-sheets/:sheetID
exports.updateSheet = async (req, res) => {
    const { sheetID } = req.params;
    const { title, description } = req.body;
    const filePath = req.file ? `/uploads/${req.file.filename}` : req.body.filePath;

    if (!title?.trim() || !description?.trim() || !filePath?.trim()) {
        return res.status(400).json({ error: 'Invalid tactical sheet details' });
    }
    try {
        const [result] = await db.execute(
            'UPDATE TacticalSheet SET title = ?, description = ?, filePath = ? WHERE sheetID = ?',
            [title.trim(), description.trim(), filePath.trim(), sheetID]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Tactical sheet not found' });
        res.json({ message: 'Tactical sheet updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/tactical-sheets/:sheetID
exports.deleteSheet = async (req, res) => {
    const { sheetID } = req.params;
    try {
        // 1. Récupérer le filePath avant de supprimer la ligne en base
        const [rows] = await db.execute(
            'SELECT filePath FROM TacticalSheet WHERE sheetID = ?',
            [sheetID]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Tactical sheet not found' });
        }

        const filePath = rows[0].filePath;

        // 2. Supprimer la ligne dans MySQL
        await db.execute('DELETE FROM TacticalSheet WHERE sheetID = ?', [sheetID]);

        // 3. Si c'est un fichier local dans /uploads/, le supprimer aussi du disque
        if (filePath && filePath.startsWith('/uploads/')) {
            const filename = filePath.replace('/uploads/', '');
            const fullPath = path.join(__dirname, '..', 'uploads', filename);
            if (fs.existsSync(fullPath)) {
                fs.unlinkSync(fullPath);
            }
        }

        res.json({ message: 'Tactical sheet and file deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};