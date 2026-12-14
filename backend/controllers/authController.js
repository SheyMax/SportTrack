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