const db = require('../config/db');

// Get all Accounts
exports.getAccounts = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM accounts ORDER BY code');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create Invoice & Update GL
exports.createInvoice = async (req, res) => {
    const { project_id, entity_id, amount, due_date, type, description } = req.body; // type: 'Payable' or 'Receivable'

    const client = await db.pool.connect(); // Need transaction
    try {
        await client.query('BEGIN');

        // 1. Create Invoice
        const invResult = await client.query(
            'INSERT INTO invoices (project_id, entity_id, amount, due_date, type, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [project_id, entity_id, amount, due_date, type, 'Pending']
        );
        const invoiceId = invResult.rows[0].id;

        // 2. Create Journal Entry
        const jeResult = await client.query(
            'INSERT INTO journal_entries (date, description, reference) VALUES (CURRENT_DATE, $1, $2) RETURNING id',
            [description || `Invoice #${invoiceId}`, `INV-${invoiceId}`]
        );
        const entryId = jeResult.rows[0].id;

        // 3. Create Journal Lines (Simplified Logic)
        // If Payable (Bill): Dr Expense, Cr AP
        // If Receivable (Inv): Dr AR, Cr Income
        // NOTE: Here we hardcode Account IDs for demo. In real app, look them up.
        // Assume: 100=Asset(Cash), 110=AR, 200=Liability(AP), 400=Income, 500=Expense

        // 3. Create Journal Lines (Look up Account IDs by Code)
        // Codes: 501 (Mat Exp), 201 (AP), 102 (Bank/AR for now?), 401 (Revenue)
        // Mapping: 
        // Payable: Dr Expense (501) or Project Cost, Cr AP (201)
        // Receivable: Dr AR/Bank (102 for now, or need 110 seeded), Cr Income (401)

        // Let's safe-guard by fetching IDs for codes.
        const getAccId = async (code) => {
            const res = await client.query('SELECT id FROM accounts WHERE code = $1', [code]);
            return res.rows[0] ? res.rows[0].id : null;
        };

        let debitAccountUrl, creditAccountUrl;
        let debitCode, creditCode;

        if (type === 'Payable') {
            debitCode = '501'; // Materials Expense
            creditCode = '201'; // Accounts Payable
        } else {
            debitCode = '102'; // Using HDFC Bank as Asset/AR proxy for demo
            creditCode = '401'; // Sales Revenue
        }

        debitAccount = await getAccId(debitCode);
        creditAccount = await getAccId(creditCode);

        if (!debitAccount || !creditAccount) {
            throw new Error(`Missing account configuration for codes ${debitCode} or ${creditCode}`);
        }

        await client.query(
            'INSERT INTO journal_lines (entry_id, account_id, debit, credit) VALUES ($1, $2, $3, 0), ($1, $4, 0, $3)',
            [entryId, debitAccount, amount, creditAccount]
        );

        // Update Project Spend if Payable
        if (type === 'Payable' && project_id) {
            await client.query('UPDATE projects SET spent = spent + $1 WHERE id = $2', [amount, project_id]);
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Invoice created successfully', invoiceId });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        console.error(error);
        res.status(500).json({ error: 'Transaction failed: ' + error.message });
    } finally {
        client.release();
    }
};
