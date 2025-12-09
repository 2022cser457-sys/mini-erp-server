const db = require('../config/db');

exports.getProjects = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createProject = async (req, res) => {
    const { name, budget, status, start_date, end_date } = req.body;
    try {
        const result = await db.query(
            'INSERT INTO projects (name, budget, status, start_date, end_date) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [name, budget, status || 'Active', start_date, end_date]
        );
        res.status(201).json({ message: 'Project created', projectId: result.rows[0].id });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create project: ' + error.message });
    }
};
