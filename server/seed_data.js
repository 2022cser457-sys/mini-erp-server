const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbPath = path.resolve(__dirname, 'construction_erp.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to SQLite database for seeding...');
    }
});

const runQuery = (query, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(query, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

const seed = async () => {
    try {
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Seed Users (Telugu Names)
        const users = [
            ['Ram', 'Admin'],
            ['Sneha', 'Manager'],
            ['Sanjay', 'Accountant'],
            ['Lakshmi', 'Engineer']
        ];

        console.log('Seeding Users...');
        for (const [username, role] of users) {
            try {
                const userExists = await new Promise(resolve => {
                    db.get("SELECT id FROM users WHERE username = ?", [username], (err, row) => {
                        resolve(!!row);
                    });
                });

                if (!userExists) {
                    await runQuery(
                        `INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)`,
                        [username, hashedPassword, role]
                    );
                    console.log(`User created: ${username}`);
                } else {
                    console.log(`User exists: ${username}`);
                }
            } catch (err) {
                console.error(`Failed to seed user ${username}:`, err.message);
            }
        }

        // Seed Accounts
        const accounts = [
            ['101', 'Cash in Hand', 'Asset', 500000],
            ['102', 'HDFC Bank', 'Asset', 1200000],
            ['201', 'Accounts Payable', 'Liability', 0],
            ['401', 'Sales Revenue', 'Income', 2500000],
            ['501', 'Construction Materials', 'Expense', 450000],
            ['502', 'Labor Costs', 'Expense', 300000]
        ];

        console.log('Seeding Accounts...');
        for (const acc of accounts) {
            try {
                // Using pure INSERT OR IGNORE might fail if strict constraints exist elsewhere, but usually fine for PKs
                // Let's try explicit check for robustness if needed, but OR IGNORE is usually standard.
                // If it failed before, it might be due to a weird constraint. 
                // Let's try catch around it.
                await runQuery(
                    `INSERT OR IGNORE INTO accounts (code, name, type, balance) VALUES (?, ?, ?, ?)`,
                    acc
                );
            } catch (err) {
                console.error(`Failed to seed account ${acc[0]}:`, err.message);
            }
        }
        console.log('Accounts seeded.');

        // Seed Projects (Local Names)
        const projects = [
            ['Amaravati Heights', 5000000, 1200000, 'Active', '2024-01-01', '2024-12-31'],
            ['Vizag Beach Resort', 8000000, 200000, 'Planning', '2024-06-01', '2025-06-01']
        ];

        console.log('Seeding Projects...');
        for (const [name, budget, spent, status, start, end] of projects) {
            try {
                const projExists = await new Promise(resolve => {
                    db.get("SELECT id FROM projects WHERE name = ?", [name], (err, row) => resolve(!!row));
                });

                if (!projExists) {
                    await runQuery(`
                        INSERT INTO projects (name, budget, spent, status, start_date, end_date) 
                        VALUES (?, ?, ?, ?, ?, ?)
                    `, [name, budget, spent, status, start, end]);
                    console.log(`Project created: ${name}`);
                } else {
                    console.log(`Project exists: ${name}`);
                }
            } catch (err) {
                console.error(`Failed to seed project ${name}:`, err.message);
            }
        }

        // Seed Risk Logs (for Dashboard) linked to Amaravati Heights
        try {
            const projectId = await new Promise(resolve => {
                db.get("SELECT id FROM projects WHERE name = 'Amaravati Heights'", [], (err, row) => resolve(row ? row.id : null));
            });

            if (projectId) {
                await runQuery(`DELETE FROM risk_logs WHERE project_id = ?`, [projectId]);
                await runQuery(`
                    INSERT INTO risk_logs (project_id, risk_score, risk_level) 
                    VALUES (?, 25, 'Low')
                `, [projectId]);
                console.log('Risk logs seeded.');
            }
        } catch (err) {
            console.error('Failed to seed risk logs:', err.message);
        }

    } catch (err) {
        console.error('Error in seeding process:', err);
    } finally {
        db.close();
    }
};

seed();
