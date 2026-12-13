const db = require('../db');

// POST /api/auth/login
exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password || !email.trim()) {
        return res.status(400).json({ error: 'Invalid credentials' });
    }

    db.get('SELECT * FROM User WHERE email = ?', [email.trim()], (err, userRecord) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!userRecord || userRecord.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const { password: _, ...safeUser } = userRecord;
        res.json({ message: 'Login successful', user: safeUser });
    });
};

// POST /api/auth/logout
exports.logout = (req, res) => {
    res.json({ message: 'Session cleared' });
};