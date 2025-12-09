const db = require('../config/db');

exports.getProjectRisk = async (req, res) => {
    const { projectId } = req.params;
    try {
        const result = await db.query('SELECT * FROM projects WHERE id = $1', [projectId]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Project not found' });

        const project = result.rows[0];

        // RISK LOGIC
        // 1. Budget Usage
        const budgetUsedPercent = (project.spent / project.budget) * 100;

        // 2. Timeline Usage (Mock calculation)
        const totalDuration = (new Date(project.end_date) - new Date(project.start_date));
        const elapsed = (new Date() - new Date(project.start_date));
        let progressTime = (elapsed / totalDuration) * 100;
        if (progressTime < 0) progressTime = 0;
        if (progressTime > 100) progressTime = 100;

        let riskScore = 0;
        if (budgetUsedPercent > progressTime + 10) riskScore += 20; // Slight overspend
        if (budgetUsedPercent > progressTime + 20) riskScore += 30; // Major overspend
        if (budgetUsedPercent > 90 && progressTime < 80) riskScore += 40; // Critical

        let riskLevel = "Low";
        if (riskScore > 30) riskLevel = "Medium";
        if (riskScore > 60) riskLevel = "High";

        res.json({
            projectId: project.id,
            budgetUsedPercent,
            progressTime,
            riskScore,
            riskLevel
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Risk calculation failed' });
    }
};

exports.getCashFlowForecast = async (req, res) => {
    // Mock Forecast based on last 6 months (simplified)
    // Real implementation would look at 'invoices' table history
    const forecast = {
        currentMonth: 50000,
        nextMonth: 48000,
        trend: "Stable",
        insight: "Cash flow is expected to remain stable based on active milestones."
    };
    res.json(forecast);
};
