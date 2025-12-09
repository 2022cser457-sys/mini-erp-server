-- Users Table (Authentication & Roles)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects Table (Core ERP)
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    budget REAL NOT NULL,
    spent REAL DEFAULT 0.00,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'On Hold')),
    start_date TEXT,
    end_date TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chart of Accounts (General Ledger)
CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('Asset', 'Liability', 'Equity', 'Income', 'Expense')) NOT NULL,
    balance REAL DEFAULT 0.00
);

-- Vendors & Customers (AP/AR)
CREATE TABLE IF NOT EXISTS entities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('Vendor', 'Customer')) NOT NULL,
    email TEXT,
    phone TEXT
);

-- Invoices (AP/AR)
CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER REFERENCES projects(id),
    entity_id INTEGER REFERENCES entities(id),
    amount REAL NOT NULL,
    due_date TEXT,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Paid', 'Overdue')),
    type TEXT CHECK (type IN ('Payable', 'Receivable')) NOT NULL, -- Payable = Bill, Receivable = Invoice
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Journal Entries (Double Entry Bookkeeping)
CREATE TABLE IF NOT EXISTS journal_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL DEFAULT CURRENT_DATE,
    description TEXT,
    reference TEXT, -- e.g., Invoice ID
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Journal Lines (Debits & Credits)
CREATE TABLE IF NOT EXISTS journal_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id INTEGER REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id INTEGER REFERENCES accounts(id),
    debit REAL DEFAULT 0.00,
    credit REAL DEFAULT 0.00
);

-- Risk Logs (AI Insights)
CREATE TABLE IF NOT EXISTS risk_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER REFERENCES projects(id),
    risk_score INTEGER,
    risk_level TEXT,
    log_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
