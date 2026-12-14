const crypto = require('crypto');
const db = require('../db');

// POST /api/auth/login
exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password || !email.trim()) {
        return res.status(400).json({ error: 'Invalid credentials' });
    }

    try {
        const [rows] = await db.execute('SELECT * FROM User WHERE email = ?', [email.trim()]);
        const userRecord = rows[0];

        if (!userRecord || userRecord.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const { password: _, ...safeUser } = userRecord;
        res.json({ message: 'Login successful', user: safeUser });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
    res.json({ message: 'Session cleared' });
};

// PUT /api/auth/change-password (Module 1)
exports.changePassword = async (req, res) => {
    const { userID, currentPassword, newPassword } = req.body;

    if (!userID || !currentPassword?.trim() || !newPassword?.trim()) {
        return res.status(400).json({ error: 'All password fields are required' });
    }

    try {
        const [rows] = await db.execute('SELECT password FROM User WHERE userID = ?', [userID]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        if (rows[0].password !== currentPassword) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }

        await db.execute('UPDATE User SET password = ? WHERE userID = ?', [newPassword.trim(), userID]);
        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/auth/reset-password (Module 1)
exports.resetPassword = async (req, res) => {
    const { email, newPassword } = req.body;

    if (!email?.trim() || !newPassword?.trim()) {
        return res.status(400).json({ error: 'Email and new password are required' });
    }

    try {
        const [result] = await db.execute(
            'UPDATE User SET password = ? WHERE email = ?',
            [newPassword.trim(), email.trim()]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'No account found with this email' });
        }

        res.json({ message: 'Password reset successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/auth/users (Module 2 - Administrator)
exports.listUsers = async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT userID, name, email, role FROM User ORDER BY role ASC, name ASC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/auth/users (Module 2 - Administrator)
exports.createAccount = async (req, res) => {
    const { name, email, password, role } = req.body;
    const validRoles = ['Administrator', 'Coach', 'Player'];

    if (!name?.trim() || !email?.trim() || !password?.trim() || !validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid account details' });
    }

    try {
        const [existing] = await db.execute('SELECT userID FROM User WHERE email = ?', [email.trim()]);
        if (existing.length > 0) {
            return res.status(409).json({ error: 'An account with this email already exists' });
        }

        const userID = crypto.randomUUID();
        await db.execute(
            'INSERT INTO User (userID, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
            [userID, name.trim(), email.trim(), password.trim(), role]
        );

        res.status(201).json({ message: 'Account created', userID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/auth/users/:userID/role (Module 2 - Administrator)
exports.updatePermissions = async (req, res) => {
    const { userID } = req.params;
    const { role } = req.body;
    const validRoles = ['Administrator', 'Coach', 'Player'];

    if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
    }

    try {
        const [result] = await db.execute(
            'UPDATE User SET role = ? WHERE userID = ?',
            [role, userID]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Account not found' });
        res.json({ message: 'Permissions updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/auth/users/:userID (Module 2 - Administrator)
exports.deleteAccount = async (req, res) => {
    const { userID } = req.params;

    try {
        const [result] = await db.execute('DELETE FROM User WHERE userID = ?', [userID]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Account not found' });
        }
        res.json({ message: 'Account deleted' });
    } catch (err) {
        res.status(409).json({
            error: 'Cannot delete this account because it is linked to existing tasks or submissions.'
        });
    }
};