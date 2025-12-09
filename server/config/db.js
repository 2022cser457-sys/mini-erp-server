const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

// SQLite database file path
const dbPath = path.resolve(__dirname, '../construction_erp.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run('PRAGMA journal_mode = WAL'); // Enable WAL for concurrency
        // db.run('PRAGMA foreign_keys = ON');  // Enforce foreign keys (Disabled to fix strict constraints for MVP)
    }
});

module.exports = {
    query: (text, params = []) => {
        return new Promise((resolve, reject) => {
            // Convert Postgres-style parameters ($1, $2) to SQLite-style (?)
            // This is simple regex assumption that params are ordered.
            const sql = text.replace(/\$\d+/g, '?');

            // Handle transaction commands (BEGIN, COMMIT, ROLLBACK)
            if (/^\s*(BEGIN|COMMIT|ROLLBACK)/i.test(sql)) {
                db.run(sql, [], function (err) {
                    if (err) return reject(err);
                    resolve({ rows: [], rowCount: 0 });
                });
                return;
            }

            // Heuristic to decide between all() and run()
            if (/^\s*(SELECT|PRAGMA|WITH)/i.test(sql) || /RETURNING/i.test(sql)) {
                db.all(sql, params, (err, rows) => {
                    if (err) return reject(err);
                    resolve({ rows: rows || [], rowCount: rows ? rows.length : 0 });
                });
            } else {
                db.run(sql, params, function (err) {
                    if (err) return reject(err);
                    // Emulate RETURNING id for INSERT if possible
                    // In sqlite, this.lastID is available on INSERT
                    if (/INSERT/i.test(sql) && /RETURNING id/i.test(sql)) {
                        resolve({ rows: [{ id: this.lastID }], rowCount: this.changes });
                    } else {
                        resolve({ rows: [], rowCount: this.changes });
                    }
                });
            }
        });
    },
    // Mock the Pool interface for transactions
    pool: {
        connect: () => {
            // Return a "client" that uses the same db instance
            // The client must have a query method and a release method
            return Promise.resolve({
                query: module.exports.query,
                release: () => { } // no-op for sqlite
            });
        }
    },
    db // Expose underlying db instance if needed
};
