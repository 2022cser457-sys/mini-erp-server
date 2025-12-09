const db = require('../config/db');

exports.getUsers = async (req, res) => {
    try {
        const result = await db.query('SELECT id, username, role, created_at FROM users');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    // Basic delete implementation
    const { id } = req.params;
    try {
        await db.query('DELETE FROM users WHERE id = $1', [id]);
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const bcrypt = require('bcryptjs');

exports.createUser = async (req, res) => {
    const { username, password, role } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)', [username, hashedPassword, role]);
        res.status(201).json({ message: 'User created' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create user. Username may already exist.' });
    }
};
