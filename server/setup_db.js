const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbPath = path.resolve(__dirname, 'construction_erp.db');

const setup = () => {
    console.log(`Setting up database at: ${dbPath}`);
    const db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Error opening database:', err.message);
            return;
        }
        console.log('Connected to SQLite database...');
    });

    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // SQLite 'exec' runs multiple statements
        db.exec(schemaSql, (err) => {
            if (err) {
                console.error('Error importing schema:', err.message);
            } else {
                console.log('Schema imported successfully!');
            }
            db.close((err) => {
                if (err) console.error('Error closing database:', err.message);
                else console.log('Database connection closed.');
            });
        });
    } catch (err) {
        console.error('Error reading schema file:', err);
        db.close();
    }
};

setup();
